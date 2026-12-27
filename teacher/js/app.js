/* ═══════════════════════════════════════════════════════════════════════════
   TEACHER DASHBOARD · каркас: вхід, навігація, діалоги, сповіщення, кеш
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const DB = window.AKDB, Core = window.AKCore, CFG = window.AK_CONFIG;
  const TA = window.TA = { views: {}, cache: {} };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = DB.esc;
  TA.$ = $; TA.$$ = $$; TA.esc = esc;

  /* ───────── іконки ───────── */
  const IC = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    groups: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14c2.6 0 4.4 1.6 5 4"/>',
    students: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
    library: '<path d="M4 4h5v16H4zM10 4h5v16h-5z"/><path d="M16.5 4.6l3.9 1-3.9 15-3.9-1"/>',
    progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    attendance: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8 14l2.5 2.5L16 12"/>',
    analytics: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
    reports: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1A2 2 0 1 1 19.7 7l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    play: '<path d="M7 4l13 8-13 8z"/>', plus: '<path d="M12 5v14M5 12h14"/>', more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', check: '<path d="M5 12l5 5L20 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    download: '<path d="M12 4v12M6 11l6 6 6-6M4 21h16"/>', upload: '<path d="M12 20V8M6 13l6-6 6 6M4 3h16"/>', note: '<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>'
  };
  TA.icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

  /* ───────── сповіщення / діалоги ───────── */
  TA.toast = (msg, kind, action) => {
    const t = document.createElement('div'); t.className = 'toast ' + (kind || '');
    t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button class="btn xs" type="button">${esc(action.label)}</button>` : '');
    if (action) t.querySelector('button').onclick = () => { t.remove(); action.fn(); };
    $('#toasts').appendChild(t); setTimeout(() => t.remove(), action ? 9000 : 4200);
  };
  TA.fail = (e, what) => { console.error(e); TA.toast((what ? what + ': ' : '') + (e && e.message || e), 'bad'); };

  /* dialog: {title, body, wide, actions:[{label, kind, value, close:false, fn(root)}], onOpen(root, close)} → Promise(value) */
  TA.dialog = (o) => new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'dlg' + (o.wide ? ' wide' : '');
    d.innerHTML = `<div class="dlg-h"><h2>${o.title}</h2><button class="ib" data-x type="button" aria-label="Close">${TA.icon('x')}</button></div>
      <div class="dlg-b">${o.body || ''}</div>${(o.actions || []).length ? `<div class="dlg-f">${o.actions.map((a, i) =>
        `<button class="btn ${a.kind || ''}" data-i="${i}" type="button">${a.label}</button>`).join('')}</div>` : ''}`;
    document.body.appendChild(d);
    let val = null;
    const close = v => { val = v; d.close(); };
    d.addEventListener('close', () => { d.remove(); resolve(val); });
    d.querySelector('[data-x]').onclick = () => close(null);
    d.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => {
      const a = o.actions[+b.dataset.i];
      if (a.fn) { b.disabled = true; try { const r = await a.fn(d.querySelector('.dlg-b'), close); if (r !== false) close(r === undefined ? a.value : r); } catch (e) { TA.fail(e); } finally { b.disabled = false; } }
      else close(a.value);
    });
    d.showModal();
    if (o.onOpen) o.onOpen(d.querySelector('.dlg-b'), close, d);
    const first = d.querySelector('.dlg-b input, .dlg-b select, .dlg-b textarea'); if (first) first.focus();
  });
  TA.confirm = (title, text, okLabel, danger) => TA.dialog({ title, body: `<p>${text}</p>`,
    actions: [{ label: 'Cancel', kind: 'ghost', value: false }, { label: okLabel || 'Confirm', kind: danger ? 'warn' : 'primary', value: true }] });

  /* меню «⋯» */
  TA.menu = (btn, items) => {
    document.querySelectorAll('.menu-pop').forEach(m => m.remove());
    const pop = document.createElement('div'); pop.className = 'menu-pop'; pop.setAttribute('role', 'menu');
    pop.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : `<button type="button" role="menuitem" data-i="${i}" ${it.private ? 'class="private"' : ''}>${it.icon ? TA.icon(it.icon) : ''}${esc(it.label)}</button>`).join('');
    btn.parentElement.classList.add('menu'); btn.parentElement.appendChild(pop);
    pop.querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); pop.remove(); items[+b.dataset.i].fn(); });
    const first = pop.querySelector('button'); if (first) first.focus();
    setTimeout(() => document.addEventListener('click', function h() { pop.remove(); document.removeEventListener('click', h); }), 0);
    pop.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.remove(); btn.focus(); } });
  };

  TA.copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); TA.toast(ok || 'Copied', 'ok'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); TA.toast(ok || 'Copied', 'ok'); }
  };
  TA.download = (name, text, type) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  TA.csv = rows => '﻿' + rows.map(r => r.map(v => { const s = v == null ? '' : String(v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');

  /* ───────── формати ───────── */
  TA.tz = CFG.TIMEZONE;
  TA.today = () => DB.tzParts(new Date(), TA.tz).date;
  TA.date = (d, o) => d ? DB.fmtDate(d.length === 10 ? d + 'T12:00:00Z' : d, TA.tz, o) : '—';
  TA.ago = d => { if (!d) return '—'; const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago'; if (s < 86400 * 30) return Math.round(s / 86400) + ' d ago'; return TA.date(d); };
  TA.pct = v => v == null ? '—' : Math.round(+v) + '%';
  TA.schedText = (sch) => !sch || !sch.length ? 'No fixed schedule' : sch.map(s => DB.WEEKDAYS[s.weekday].slice(0, 3) + ' ' + s.start_time).join(' · ');
  TA.STATUS = { not_started: 'Not started', in_progress: 'In progress', completed: 'Completed', skipped: 'Skipped' };
  TA.STATUS_ICON = { not_started: '○', in_progress: '◐', completed: '✓', skipped: '⤼' };
  TA.statusPill = (st, extra) => `<span class="pill st-${st}">${TA.STATUS_ICON[st] || ''} ${TA.STATUS[st] || st}</span>${extra || ''}`;
  TA.AVATARS = ['🙂','😎','🦊','🐼','🐯','🦁','🐨','🐸','🐙','🦄','🐲','🐺','🦉','🐬','🚀','⚡','🎧','🎮','🎨','⚽','🏀','🎸','📚','🌟','🔥','🍀','🌈','🛹','🎯','👾'];
  TA.GROUP_COLORS = ['#A78BFA', '#4D7CFE', '#5FE3B3', '#FFC94A', '#FF6B4A', '#FF9F43', '#F472B6', '#38BDF8'];

  /* ───────── дані з кешем ───────── */
  TA.dash = async (force) => {
    if (!force && TA.cache.dash && Date.now() - TA.cache.dashAt < 8000) return TA.cache.dash;
    TA.cache.dash = await DB.rpc('teacher_dashboard'); TA.cache.dashAt = Date.now();
    return TA.cache.dash;
  };
  TA.invalidate = () => { TA.cache.dash = null; TA.cache.summary = {}; };
  TA.cache.summary = {};
  TA.summary = async (gid, force) => {
    if (!force && TA.cache.summary[gid] && Date.now() - TA.cache.summary[gid].at < 5000) return TA.cache.summary[gid].v;
    const v = await Core.getLessonProgress(gid); TA.cache.summary[gid] = { v, at: Date.now() }; return v;
  };
  TA.group = async (gid) => (await TA.dash()).groups.find(g => g.id === gid);

  /* ───────── уроки без сторінки / без юніту (статуси — study/data/course.js) ───────── */
  const COURSE = window.AK_COURSE;
  TA.lessonStatus = (l) => COURSE.STATUS[COURSE.statusOf(l.number, !!l.page_url)];
  TA.isPlaceholder = (l) => !l.page_url && l.title === COURSE.PLACEHOLDER;
  /* підпис під назвою: тип уроку + статус, якщо сторінки ще немає */
  TA.lessonNote = (l) => [(l.lesson_type || l.type) === 'other' ? '' : (l.lesson_type || l.type),
    l.page_url || TA.isPlaceholder(l) ? '' : TA.lessonStatus(l)].filter(Boolean).join(' · ');
  /* «Unit 2 · Назва», а для уроків, які ще не розподілені по юнітах, — «Lessons 52–110 · Coming Soon» */
  TA.unitLabel = (u, title, lessons) => {
    if (u != null) return `Unit ${u} · ${title || ''}`;
    const ns = lessons.map(l => l.number), a = Math.min(...ns), b = Math.max(...ns);
    return (a === b ? `Lesson ${a}` : `Lessons ${a}–${b}`) + (lessons.every(TA.isPlaceholder) ? ' · ' + COURSE.PLACEHOLDER : '');
  };

  /* ───────── карта курсу з сайту → база (додає нові уроки автоматично) ───────── */
  TA.syncCourse = async () => {
    try {
      const html = await (await fetch('../index.html', { cache: 'no-cache' })).text();
      const m = html.match(/const LESSONS = (\[[\s\S]*?\n\]);/);
      window.AK_LESSON_PAGES = m ? new Function('return ' + m[1])() : [];
    } catch (e) { window.AK_LESSON_PAGES = window.AK_LESSON_PAGES || []; }
    const payload = Core.courseMapPayload(); if (!payload) return;
    const sig = JSON.stringify(payload).length + ':' + payload.p_lessons.length + ':' + (window.AK_LESSON_PAGES || []).length;
    if (sessionStorage.getItem('ak_course_sync') === sig) return;
    try { const r = await DB.rpc('teacher_sync_course', payload); sessionStorage.setItem('ak_course_sync', sig);
      if (r && r.added) {                       // нові уроки → свіжі лічильники одразу, без перезавантаження
        TA.toast(`Course map updated: ${r.added} lesson(s) added, ${payload.p_lessons.length} in the course`, 'ok');
        TA.invalidate(); TA.cache.lessons = null; if (!document.querySelector('dialog[open]')) TA.rerender();
      } }
    catch (e) { console.warn('course sync', e); }
  };

  /* ───────── навігація ───────── */
  const NAV = [
    ['dashboard', 'Dashboard', 'home'], ['groups', 'My Groups', 'groups'], ['students', 'All Students', 'students'],
    ['library', 'Course Library', 'library'], ['progress', 'Course Progress', 'progress'], ['attendance', 'Attendance', 'attendance'],
    ['analytics', 'Practice Analytics', 'analytics'], ['reports', 'Reports', 'reports'], ['settings', 'Settings', 'settings']
  ];
  function renderNav(cur) {
    $('#nav').innerHTML = NAV.map(([id, label, ic]) => `<a href="#/${id}" class="${cur === id ? 'on' : ''}" ${cur === id ? 'aria-current="page"' : ''}>${TA.icon(ic)}<span>${label}</span></a>`).join('');
  }
  TA.parse = () => {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    return { name: parts[0] || 'dashboard', parts, q: new URLSearchParams(qs || '') };
  };
  TA.go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };
  TA.crumbs = (items) => { $('#crumbs').innerHTML = items.map((c, i) => i < items.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a> <span>›</span>` : `<b>${esc(c[0])}</b>`).join(' '); };
  TA.rerender = () => render();

  let renderSeq = 0;
  async function render() {
    const r = TA.parse(); const seq = ++renderSeq;
    const navName = { group: 'groups', student: 'students', launch: 'dashboard' }[r.name] || r.name;
    renderNav(navName);
    document.body.classList.remove('nav-open');
    const view = TA.views[r.name] || TA.views.dashboard;
    const main = $('#main');
    main.innerHTML = '<div class="loading"><span class="spin"></span> Loading…</div>';
    try {
      await view(main, r);
      if (seq === renderSeq) { main.focus({ preventScroll: true }); }
    } catch (e) {
      if (seq !== renderSeq) return;
      console.error(e);
      if (e.auth) return showAuth('Your session has expired. Please sign in again.');
      main.innerHTML = `<div class="ghost"><h3>Something went wrong</h3><p>${esc(e.message)}</p>
        ${e.offline ? '<p>You seem to be offline. Changes made in lessons are kept and will sync later.</p>' : ''}
        <button class="btn sm" type="button" id="retry">${TA.icon('undo')} Retry</button></div>`;
      $('#retry').onclick = () => render();
    }
  }

  /* ───────── Presentation Mode ───────── */
  TA.setPresent = (on) => {
    document.body.classList.toggle('present', on);
    $('#presentBtn').setAttribute('aria-pressed', String(on));
    try { localStorage.setItem('ak_present', on ? '1' : '0'); } catch (e) { /* */ }
  };

  /* ───────── вхід ───────── */
  function showAuth(msg, mode) {
    $('#boot').hidden = true; $('#shell').hidden = true; $('#auth').hidden = false;
    const body = $('#authBody');
    if (!DB.configured()) {
      body.innerHTML = `<div class="ghost"><h3>Platform requires configuration</h3><p>Впишіть SUPABASE_URL і публічний ключ у <code>core/ak-config.js</code> та виконайте SQL-міграції (docs/PLATFORM-SETUP.md).</p></div>`;
      return;
    }
    if (mode === 'recovery') {
      body.innerHTML = `<form id="pwForm"><p class="muted">Set a new password.</p>
        <label class="f">New password<input class="in" type="password" name="pw" minlength="8" required autocomplete="new-password"></label>
        <button class="btn primary lg" type="submit">Save password</button><p class="err" id="authErr" role="alert"></p></form>`;
      $('#pwForm').onsubmit = async e => { e.preventDefault(); try { await DB.auth.updatePassword(e.target.pw.value); TA.toast('Password updated', 'ok'); start(); } catch (x) { $('#authErr').textContent = x.message; } };
      return;
    }
    body.innerHTML = `<form id="loginForm" novalidate>
      ${msg ? `<p class="pill warn" role="alert">${esc(msg)}</p>` : ''}
      <label class="f">Email<input class="in" type="email" name="email" autocomplete="username" required></label>
      <label class="f">Password<input class="in" type="password" name="password" autocomplete="current-password"></label>
      <label class="chk"><input type="checkbox" name="remember" checked> Remember me on this device</label>
      <button class="btn primary lg" type="submit">Sign in</button>
      <div class="row between"><button class="btn sm ghost" type="button" id="magic">Email me a sign-in link</button>
        <button class="btn sm ghost" type="button" id="forgot">Forgot password?</button></div>
      <p class="err" id="authErr" role="alert"></p>
      <p class="help">Учні входять не тут, а за персональним посиланням від викладача.</p></form>`;
    const f = $('#loginForm'), err = $('#authErr');
    f.onsubmit = async e => {
      e.preventDefault(); err.textContent = '';
      if (!f.email.value || !f.password.value) { err.textContent = 'Enter your email and password.'; return; }
      const b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Signing in…';
      try { await DB.auth.signIn(f.email.value, f.password.value, f.remember.checked); await start(); }
      catch (x) { err.textContent = /invalid/i.test(x.message) ? 'Wrong email or password.' : x.message; }
      finally { b.disabled = false; b.textContent = 'Sign in'; }
    };
    const back = location.href.split('#')[0];
    $('#magic').onclick = async () => { if (!f.email.value) { err.textContent = 'Enter your email first.'; return; }
      try { await DB.auth.magicLink(f.email.value, back); err.textContent = ''; TA.toast('Check your email for the sign-in link', 'ok'); } catch (x) { err.textContent = x.message; } };
    $('#forgot').onclick = async () => { if (!f.email.value) { err.textContent = 'Enter your email first.'; return; }
      try { await DB.auth.resetPassword(f.email.value, back + '#recovery'); TA.toast('Password reset email sent', 'ok'); } catch (x) { err.textContent = x.message; } };
  }

  async function start() {
    let who;
    try { who = await DB.auth.whoami(); } catch (e) { return showAuth(e.offline ? 'Offline — cannot reach the database.' : e.message); }
    if (who.role === 'anon') return showAuth();
    if (who.role !== 'teacher' && who.role !== 'admin') {
      const s = await DB.auth.session();
      $('#boot').hidden = true; $('#shell').hidden = true; $('#auth').hidden = false;
      $('#authBody').innerHTML = `<div class="ghost"><h3>This account is not a teacher yet</h3>
        <p>Роль викладача призначає лише власник проєкту в Supabase → SQL Editor:</p>
        <p><code>select ak_private.grant_teacher('${esc(s && s.user && s.user.email || 'you@example.com')}', 'Taras');</code></p>
        <button class="btn sm" id="outBtn" type="button">Sign out</button></div>`;
      $('#outBtn').onclick = async () => { await DB.auth.signOut(); showAuth(); };
      return;
    }
    TA.me = who;
    $('#auth').hidden = true; $('#boot').hidden = true; $('#shell').hidden = false;
    $('#who').innerHTML = `<span class="small muted">${esc(who.display_name)}</span>
      <button class="ib" id="logout" title="Log out" aria-label="Log out" type="button">${TA.icon('logout')}</button>`;
    $('#logout').onclick = async () => { if (await TA.confirm('Log out?', 'You will need your password to sign in again.', 'Log out')) { await DB.auth.signOut(); TA.invalidate(); showAuth(); } };
    TA.syncCourse();
    DB.flush();
    render();
  }

  TA.boot = async () => {
    TA.setPresent(localStorage.getItem('ak_present') === '1');
    $('#presentBtn').onclick = () => TA.setPresent(!document.body.classList.contains('present'));
    $('#menuBtn').onclick = () => document.body.classList.toggle('nav-open');
    document.addEventListener('keydown', e => {
      if (e.target.closest('input, textarea, select, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'p' || e.key === 'P') TA.setPresent(!document.body.classList.contains('present'));
    });
    DB.on('status', s => {
      const c = $('#saveChip'); c.dataset.s = s.status;
      c.textContent = { saving: 'Saving…', saved: 'All changes saved', offline: `Offline — ${s.pending} change(s) pending`, syncing: 'Syncing…', error: 'Save failed — Retry', idle: 'Ready' }[s.status] || s.status;
      c.onclick = s.status === 'error' ? () => DB.flush() : null; c.style.cursor = s.status === 'error' ? 'pointer' : '';
    });
    window.addEventListener('hashchange', () => { if (!$('#shell').hidden) render(); });
    if (!DB.configured()) return showAuth();
    try {
      const sess = await DB.auth.session();
      if (/type=recovery/.test(location.hash) || location.hash === '#recovery') return showAuth(null, 'recovery');
      if (!sess) return showAuth();
      await start();
    } catch (e) { showAuth(e.message); }
  };
})();
