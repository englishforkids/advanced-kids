/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · AKDB — доступ до хмарної бази (Supabase)
   • Викладач: Supabase Auth (email + пароль / magic link), сесія в localStorage
     (Remember me) або sessionStorage (без Remember me).
   • Учень: без облікового запису; device-токен у localStorage (або в
     sessionStorage у режимі Shared Device). Усі запити учня — RPC student_*.
   • Офлайн: ідемпотентні записи (з client_id) стають у чергу ak_outbox і
     надсилаються після відновлення з'єднання. «All changes saved» показуємо
     ЛИШЕ після підтвердження від сервера.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const CFG = window.AK_CONFIG || {};
  const AKDB = window.AKDB = window.AKDB || {};
  const LS = (() => { try { const k = '__ak'; localStorage.setItem(k, k); localStorage.removeItem(k); return localStorage; } catch (e) { return null; } })();

  /* Усі таблиці й функції платформи мають префікс ak_ (проєкт Supabase спільний з іншими застосунками).
     У коді пишемо короткі імена ('groups', 'teacher_dashboard') — префікс додається тут. */
  const PFX = CFG.DB_PREFIX == null ? 'ak_' : CFG.DB_PREFIX;
  const P = n => (n.startsWith(PFX) ? n : PFX + n);
  AKDB.prefix = P;
  AKDB.configured = () => /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test((CFG.SUPABASE_URL || '').trim()) && !!(CFG.SUPABASE_KEY || '').trim();
  AKDB.uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));

  /* ───────── події: статус збереження ───────── */
  const listeners = {};
  AKDB.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); return () => { listeners[ev] = listeners[ev].filter(f => f !== fn); }; };
  const emit = (ev, d) => (listeners[ev] || []).forEach(f => { try { f(d); } catch (e) { console.warn(e); } });
  AKDB.status = 'idle';
  function setStatus(s, detail) { AKDB.status = s; emit('status', { status: s, detail, pending: outbox().length }); }
  AKDB.setStatus = setStatus;

  /* ───────── клієнт Supabase ───────── */
  let libP = null;
  function lib() {
    if (window.AK_SUPABASE_LIB) return Promise.resolve(window.AK_SUPABASE_LIB);
    if (!libP) libP = import(CFG.SUPABASE_JS).catch(e => { libP = null; throw Object.assign(new Error('Could not load the database library. Check the internet connection.'), { offline: true, cause: e }); });
    return libP;
  }
  const remember = () => !LS || LS.getItem('ak_remember') !== '0';
  const authStorage = {
    getItem: k => { try { return (remember() ? localStorage : sessionStorage).getItem(k); } catch (e) { return null; } },
    setItem: (k, v) => { try { (remember() ? localStorage : sessionStorage).setItem(k, v); } catch (e) { /* */ } },
    removeItem: k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) { /* */ } }
  };
  let teacherP = null, studentP = null;
  AKDB.teacherClient = () => {
    if (!AKDB.configured()) return Promise.reject(new Error('Platform requires configuration (core/ak-config.js).'));
    if (!teacherP) teacherP = lib().then(({ createClient }) => createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'ak-teacher-auth', storage: authStorage }
    })).catch(e => { teacherP = null; throw e; });
    return teacherP;
  };
  AKDB.studentClient = () => {
    if (!AKDB.configured()) return Promise.reject(new Error('Platform requires configuration (core/ak-config.js).'));
    if (!studentP) studentP = lib().then(({ createClient }) => createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'ak-student-noauth' }
    })).catch(e => { studentP = null; throw e; });
    return studentP;
  };

  /* ───────── помилки ───────── */
  function norm(error) {
    const msg = (error && (error.message || error.error_description || error.msg)) || String(error);
    const e = new Error(msg.replace(/^.*?ERROR:\s*/, ''));
    e.code = error && error.code; e.details = error && error.details;
    e.offline = !navigator.onLine || /Failed to fetch|NetworkError|Load failed|fetch failed|network/i.test(msg);
    e.auth = e.code === 'P0401' || /JWT|sign in again|not authenticated|teacher access required/i.test(msg);
    e.forbidden = e.code === '42501' || /permission denied|row-level security|not allowed/i.test(msg);
    e.rate = e.code === 'P0429';
    return e;
  }
  AKDB.normError = norm;

  async function rpcWith(clientP, fn, args) {
    let c;
    try { c = await clientP; } catch (e) { throw norm(e); }
    let res;
    try { res = await c.rpc(P(fn), args || {}); } catch (e) { throw norm(e); }
    if (res.error) throw norm(res.error);
    return res.data;
  }
  AKDB.rpc = (fn, args) => rpcWith(AKDB.teacherClient(), fn, args);
  AKDB.srpc = (fn, args) => rpcWith(AKDB.studentClient(), fn, args);

  /* таблиці (лише для викладача; RLS обмежує власними даними) */
  AKDB.table = async (name) => (await AKDB.teacherClient()).from(P(name));
  AKDB.q = async (builderPromise) => {
    let r; try { r = await builderPromise; } catch (e) { throw norm(e); }
    if (r.error) throw norm(r.error);
    return r.data;
  };
  AKDB.select = async (table, cols, filters = {}, opts = {}) => {
    let q = (await AKDB.table(table)).select(cols || '*');
    Object.entries(filters).forEach(([k, v]) => {
      if (v === null) q = q.is(k, null);
      else if (Array.isArray(v)) q = q.in(k, v);
      else q = q.eq(k, v);
    });
    if (opts.order) [].concat(opts.order).forEach(o => { const [c, d] = o.split(' '); q = q.order(c, { ascending: d !== 'desc' }); });
    if (opts.limit) q = q.limit(opts.limit);
    return AKDB.q(q);
  };
  AKDB.insert = async (table, rows) => AKDB.q((await AKDB.table(table)).insert(rows).select());
  AKDB.update = async (table, patch, filters) => {
    let q = (await AKDB.table(table)).update(patch);
    Object.entries(filters).forEach(([k, v]) => { q = q.eq(k, v); });
    return AKDB.q(q.select());
  };
  AKDB.upsert = async (table, rows, onConflict) => AKDB.q((await AKDB.table(table)).upsert(rows, { onConflict }).select());
  AKDB.remove = async (table, filters) => {
    let q = (await AKDB.table(table)).delete();
    Object.entries(filters).forEach(([k, v]) => { q = q.eq(k, v); });
    return AKDB.q(q);
  };

  /* ───────── авторизація викладача ───────── */
  AKDB.auth = {
    async session() { const c = await AKDB.teacherClient(); const { data } = await c.auth.getSession(); return data.session; },
    async signIn(email, password, rememberMe) {
      if (LS) LS.setItem('ak_remember', rememberMe === false ? '0' : '1');
      const c = await AKDB.teacherClient();
      const { data, error } = await c.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw norm(error);
      return data.session;
    },
    async magicLink(email, redirectTo) {
      const c = await AKDB.teacherClient();
      const { error } = await c.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo, shouldCreateUser: false } });
      if (error) throw norm(error);
    },
    async resetPassword(email, redirectTo) {
      const c = await AKDB.teacherClient();
      const { error } = await c.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) throw norm(error);
    },
    async updatePassword(password) {
      const c = await AKDB.teacherClient();
      const { error } = await c.auth.updateUser({ password });
      if (error) throw norm(error);
    },
    async signOut() { const c = await AKDB.teacherClient(); await c.auth.signOut(); },
    async onChange(fn) { const c = await AKDB.teacherClient(); return c.auth.onAuthStateChange((ev, s) => fn(ev, s)); },
    async token() { const s = await AKDB.auth.session(); return s && s.access_token; },
    whoami: () => AKDB.rpc('whoami')
  };

  /* ───────── черга офлайн-записів ───────── */
  const OUT = 'ak_outbox';
  function outbox() { try { return JSON.parse((LS && LS.getItem(OUT)) || '[]'); } catch (e) { return []; } }
  function setOutbox(a) { try { LS && LS.setItem(OUT, JSON.stringify(a.slice(-400))); } catch (e) { /* */ } }
  AKDB.pending = () => outbox().length;

  /* надійний запис: спроба одразу → у разі офлайну в чергу.
     opts.key — однаковий ключ замінює попередній запис у черзі (напр. автозбереження сесії) */
  AKDB.write = async (fn, args, opts = {}) => {
    const who = opts.student ? 'student' : 'teacher';
    setStatus('saving');
    try {
      const data = await (who === 'student' ? AKDB.srpc(fn, args) : AKDB.rpc(fn, args));
      setStatus(AKDB.pending() ? 'syncing' : 'saved');
      if (AKDB.pending()) AKDB.flush();
      return data;
    } catch (e) {
      if (e.offline) {
        const a = outbox().filter(x => !(opts.key && x.key === opts.key));
        a.push({ id: AKDB.uuid(), who, fn, args, key: opts.key || null, ts: Date.now(), tries: 0 });
        setOutbox(a);
        setStatus('offline');
        return { queued: true };
      }
      setStatus('error', e.message);
      throw e;
    }
  };

  let flushing = false;
  AKDB.flush = async () => {
    if (flushing || !navigator.onLine) return;
    let a = outbox(); if (!a.length) return;
    flushing = true; setStatus('syncing');
    try {
      while (a.length) {
        const it = a[0];
        try {
          await (it.who === 'student' ? AKDB.srpc(it.fn, it.args) : AKDB.rpc(it.fn, it.args));
          a = outbox().filter(x => x.id !== it.id); setOutbox(a);
        } catch (e) {
          if (e.offline) { setStatus('offline'); return; }
          it.tries = (it.tries || 0) + 1; it.error = e.message;
          a = outbox();
          if (it.tries >= 5 || e.forbidden) {          // не блокуємо чергу назавжди
            const failed = JSON.parse((LS && LS.getItem('ak_outbox_failed')) || '[]'); failed.push(it);
            try { LS && LS.setItem('ak_outbox_failed', JSON.stringify(failed.slice(-100))); } catch (_) { /* */ }
            a = a.filter(x => x.id !== it.id);
          } else a = a.map(x => x.id === it.id ? it : x);
          setOutbox(a);
          setStatus('error', e.message); return;
        }
      }
      setStatus('saved');
    } finally { flushing = false; }
  };
  window.addEventListener('online', () => AKDB.flush());
  window.addEventListener('offline', () => setStatus('offline'));
  setInterval(() => { if (AKDB.pending()) AKDB.flush(); }, 20000);

  /* ───────── учень: збережений пристрій ───────── */
  const DEV = 'ak_student_devices';
  AKDB.devices = {
    list() { try { return JSON.parse((LS && LS.getItem(DEV)) || '[]').concat(JSON.parse(sessionStorage.getItem(DEV) || '[]')); } catch (e) { return []; } },
    save(d) {   // {token, student_id, name, avatar, group, shared}
      const store = d.shared ? sessionStorage : LS; if (!store) return;
      const a = JSON.parse(store.getItem(DEV) || '[]').filter(x => x.student_id !== d.student_id);
      a.unshift(d); store.setItem(DEV, JSON.stringify(a.slice(0, 6)));
    },
    remove(studentId) {
      [LS, sessionStorage].forEach(s => { if (!s) return; const a = JSON.parse(s.getItem(DEV) || '[]').filter(x => x.student_id !== studentId); s.setItem(DEV, JSON.stringify(a)); });
    }
  };

  /* ───────── дрібниці ───────── */
  AKDB.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* дата/час у часовому поясі групи */
  AKDB.tzParts = (date, tz) => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz || CFG.TIMEZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' });
    const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, x.value]));
    const wd = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, wd, date: `${p.year}-${p.month}-${p.day}` };
  };
  /* UTC-момент для «рік-місяць-день год:хв» у поясі tz (з урахуванням DST) */
  AKDB.zonedToDate = (y, m, d, h, min, tz) => {
    let guess = Date.UTC(y, m - 1, d, h, min);
    for (let i = 0; i < 3; i++) {
      const p = AKDB.tzParts(new Date(guess), tz);
      const asUTC = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min);
      const diff = asUTC - Date.UTC(y, m - 1, d, h, min);
      if (!diff) break; guess -= diff;
    }
    return new Date(guess);
  };
  /* найближче заняття з розкладу: [{weekday,start_time}] → {date, slot} */
  AKDB.nextClass = (schedule, tz, now = new Date(), graceMin = 45) => {
    if (!schedule || !schedule.length) return null;
    const p = AKDB.tzParts(now, tz);
    let best = null;
    for (let add = 0; add <= 7; add++) {
      const base = new Date(Date.UTC(p.y, p.m - 1, p.d + add));
      const wd = ((p.wd - 1 + add) % 7) + 1;
      schedule.filter(s => +s.weekday === wd).forEach(s => {
        const [h, mi] = String(s.start_time).split(':').map(Number);
        const at = AKDB.zonedToDate(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), h, mi, tz);
        if (at.getTime() + graceMin * 60000 >= now.getTime() && (!best || at < best.date)) best = { date: at, slot: s };
      });
      if (best) break;
    }
    return best;
  };
  AKDB.fmtDate = (d, tz, opts) => d ? new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: tz || CFG.TIMEZONE, weekday: 'short', day: 'numeric', month: 'short' }, opts || {})).format(new Date(d)) : '—';
  AKDB.fmtTime = (d, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz || CFG.TIMEZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(d));
  AKDB.WEEKDAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
})();
