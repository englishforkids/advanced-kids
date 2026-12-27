/* ════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · SMART TASK DISTRIBUTION 2.0 — Lesson 42 edition (= Lesson 41 + swapTid)
   Сумісний з AK2TaskEngine (міст платформи: all/active/byId/setActive/addStudent/
   rename/setCount/setMultManual/target/doneOf, state.done).

   Модель: для кожного етапу — черга ходів { sid, tid, r } (r — раунд), разом N × R.
     • раунд 1 для всіх → раунд 2 для всіх…; ніхто не відповідає двічі поспіль;
     • виконане ніколи не стирається; зміна складу / множника перебудовує лише майбутні ходи;
     • баланс складності: хто вже має більше / складніше, отримує легше (lvl + len);
     • stage.want(turn, ctx) — вимога етапу (категорія слова, voice, conditional).
   З уроку 41:
     • банк вичерпано → shortage(st); вчитель вирішує: менший множник, allowRepeat(st)
       або власні завдання addCustom(st, {q, a}); без його дозволу повторів немає;
     • учень, який приєднався під час уроку, не отримує завдань уже пройдених етапів
       (cfg.closed(stageId)); невиконані завдання того, хто пішов, зникають;
     • optional-завдання (x) не входять в обов’язковий прогрес;
     • completeTid / pickTid — виконати або вибрати конкретне завдання (відео, картки).
   ════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';

function create(cfg) {
  const S = cfg.state;
  const MAX_STUDENTS = cfg.maxStudents || 12, MAX_MULT = cfg.maxMult || 5, MIN_MULT = 0;
  const stages = cfg.stages, DEF = cfg.defaultPreset || Object.keys(cfg.presets)[0];
  const stageById = Object.fromEntries(stages.map(s => [s.id, s]));
  const taskIndex = {};
  stages.forEach(st => st.bank.forEach(t => { taskIndex[st.id + ':' + t.id] = t; }));
  const base = tid => String(tid).split('~')[0];                       /* 'vp03~2' — дозволений повтор завдання vp03 */
  const save = () => { try { cfg.save && cfg.save(); } catch (e) { console.warn(e); } };

  /* ── учні ── */
  function addRaw(name) {
    const id = 's' + (S.nextId++);
    const n = S.students.length + 1;
    S.students.push({ id, name: (name || '').trim().slice(0, 24) || ('Student ' + n), active: true, auto: !(name || '').trim() });
    return id;
  }
  const all = () => S.students.slice();
  const active = () => S.students.filter(s => s.active);
  const byId = id => S.students.find(s => s.id === id) || null;
  const nameOf = id => (byId(id) || {}).name || '—';
  /* хто приєднався під час уроку, не «доганяє» закриті етапи */
  function join(id) { stages.forEach(st => { const shut = cfg.closed && cfg.closed(st.id); const m = S.exempt[st.id] = S.exempt[st.id] || {}; if (shut) m[id] = 1; }); }
  function addStudent(name) { if (active().length >= MAX_STUDENTS) return null; const id = addRaw(name); join(id); rebuildAll(); save(); return id; }
  function setActive(id, on) {
    const s = byId(id); if (!s) return false;
    if (on && !s.active && active().length >= MAX_STUDENTS) return false;
    if (on && !s.active) join(id);
    s.active = !!on; rebuildAll(); save(); return true;
  }
  function rename(id, name) { const s = byId(id); if (!s) return; const v = (name || '').trim().slice(0, 24); if (v) { s.name = v; s.auto = false; } save(); }
  function remove(id) {                     /* лише тимчасовий учень без виконаних завдань */
    const s = byId(id); if (!s) return false;
    if (stages.some(st => Object.values(S.done[st.id]).some(v => v.sid === id))) { s.active = false; rebuildAll(); save(); return false; }
    S.students = S.students.filter(x => x.id !== id); rebuildAll(); save(); return true;
  }
  function setCount(n) {
    n = Math.max(1, Math.min(MAX_STUDENTS, n | 0));
    let act = active();
    while (act.length > n) { act[act.length - 1].active = false; act = active(); }
    while (act.length < n) { const parked = S.students.find(s => !s.active); if (parked) { join(parked.id); parked.active = true; } else join(addRaw('')); act = active(); }
    rebuildAll(); save();
  }

  /* ── множники ── */
  const custom = st => S.custom[st] || [];
  const avail = st => stageById[st].bank.concat(custom(st));
  const capacity = st => S.repeat[st] ? 999 : avail(st).length;
  const capFor = () => MAX_MULT;                                   /* нічого не обрізаємо мовчки */
  const need = st => active().filter(s => !(S.exempt[st] || {})[s.id]).length * target(st);
  const fits = st => Math.floor(avail(st).length / Math.max(1, active().length));
  const shortage = st => Math.max(0, need(st) - capacity(st));
  function allowRepeat(st, on) { S.repeat[st] = on !== false; rebuild(st); save(); }
  function addCustom(st, t) {
    const q = String(t && t.q || '').trim().slice(0, 300); if (!q) return null;
    const id = stageById[st].bank[0].id.replace(/\d+$/, '') + 'x' + (S.nextCustom = (S.nextCustom || 0) + 1);
    (S.custom[st] = S.custom[st] || []).push({ id, custom: 1, q, a: String(t.a || '').trim().slice(0, 300), lvl: 2, len: 2 }); rebuild(st); save(); return id;
  }
  function removeCustom(st, id) { if (isDone(st, id)) return false; S.custom[st] = custom(st).filter(x => x.id !== id); rebuild(st); save(); return true; }
  const target = st => S.skipStage[st] ? 0 : (S.mult[st] | 0);
  function matchPreset() { for (const [k, p] of Object.entries(cfg.presets)) if (stages.every(st => (p[st.id] || 0) === (S.mult[st.id] || 0))) return k; return 'custom'; }
  function setMult(st, v) { S.mult[st] = Math.max(MIN_MULT, Math.min(capFor(st), v | 0)); S.preset = matchPreset(); rebuild(st); save(); }
  function setMultManual(st, v) { setMult(st, v); }
  function applyPreset(name) {
    const p = cfg.presets[name]; if (!p) return;
    stages.forEach(st => { S.mult[st.id] = Math.min(p[st.id] || 0, capFor(st.id)); });
    S.preset = name; rebuildAll(); save();
  }
  function skipStage(st, on) { S.skipStage[st] = on !== false; rebuild(st); save(); }

  /* ── облік ── */
  const doneMap = st => S.done[st] || {};
  const isDone = (st, tid) => !!doneMap(st)[tid];
  const doneOf = (st, sid) => Object.entries(doneMap(st)).filter(([, v]) => v.sid === sid).map(([k]) => k);
  const task = (st, tid) => taskIndex[st + ':' + base(tid)] || custom(st).find(x => x.id === base(tid)) || null;
  const queue = st => S.q[st] || [];

  /* ── баланс навантаження і випадковий, але сталий порядок ── */
  const weight = t => t ? (t.lvl || 1) + (t.len || 1) : 0;
  function load(sid, st, q) {
    let n = 0;
    stages.forEach(x => {
      Object.entries(doneMap(x.id)).forEach(([tid, v]) => { if (v.sid === sid) n += weight(task(x.id, tid)); });
      (x.id === st ? q || [] : queue(x.id)).forEach(t => { if (t.sid === sid) n += weight(task(x.id, t.tid)); });
    });
    return n;
  }
  const hash = str => { let h = (S.seed || 1) >>> 0; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return h ^ (h >>> 13); };
  function choose(stId, turn, used, q, ctx) {
    const stg = stageById[stId];
    let pool = avail(stId).filter(t => !used.has(t.id));
    if (!pool.length) {                                              /* банк вичерпано: повтор лише з дозволу вчителя */
      if (!S.repeat[stId]) return null;
      const mine = new Set(q.filter(x => x.sid === turn.sid).map(x => base(x.tid)).concat(doneOf(stId, turn.sid).map(base)));
      const n = {}; used.forEach(u => { n[base(u)] = (n[base(u)] || 0) + 1; });
      const all = avail(stId), fresh = all.filter(t => !mine.has(t.id)), src = fresh.length ? fresh : all, m = Math.min(...src.map(t => n[t.id] || 0));
      const t = src.filter(x => (n[x.id] || 0) === m).sort((a, b) => hash(a.id) - hash(b.id))[0]; let k = (n[t.id] || 0) + 1; while (used.has(t.id + '~' + k)) k++;
      return t.id + '~' + k;
    }
    const tests = stg.want ? [].concat(stg.want(turn, Object.assign({ q, task: tid => task(stId, tid), pool }, ctx))) : [];
    tests.forEach(fn => { const p = pool.filter(fn); if (p.length) pool = p; });      /* вимога м’яка: немає таких → будь-яке */
    const act = active(), mine = load(turn.sid, stId, q), mean = act.reduce((a, s) => a + load(s.id, stId, q), 0) / Math.max(1, act.length);
    const wish = 3.4 + Math.max(-1.6, Math.min(1.6, mean - mine));
    return pool.slice().sort((a, b) => (Math.abs(weight(a) - wish) - Math.abs(weight(b) - wish)) || ((hash(a.id) >>> 0) - (hash(b.id) >>> 0)))[0].id;
  }

  /* ── побудова черги ── */
  function rebuild(stId) {
    const st = stageById[stId]; if (!st) return;
    const R = target(stId), act = active().filter(s => !(S.exempt[stId] || {})[s.id]), done = doneMap(stId);
    const doneN = sid => Object.values(done).filter(v => v.sid === sid && !v.x).length;
    const extras = (S.extra[stId] || []).filter(x => !done[x.tid] && (byId(x.sid) || {}).active);
    const used = new Set([...Object.keys(done), ...Object.keys(S.retired[stId] || {}), ...extras.map(x => x.tid)]);
    const old = queue(stId);
    let keep = null;
    if (old.length && S.shown[stId] === old[0].tid && !done[old[0].tid]) { const o = byId(old[0].sid); if (o && o.active) keep = Object.assign({}, old[0]); }
    /* скелет: раунд за раундом, учні в порядку списку */
    const rows = [];
    for (let r = 1; r <= R; r++) { const row = []; act.forEach((s, i) => { if (doneN(s.id) < r) row.push({ sid: s.id, r, i }); }); if (row.length) rows.push(row); }
    if (keep) {                                   /* показаний хід лишається першим */
      for (const row of rows) { const k = row.findIndex(t => t.sid === keep.sid); if (k >= 0) { keep.r = row[k].r; keep.i = row[k].i; row.splice(k, 1); break; } }
    }
    const flat = [];
    let last = keep ? keep.sid : (S.last[stId] || null);
    rows.forEach(row => {
      if (row.length > 1 && row[0].sid === last) row.push(row.shift());   /* ніхто не відповідає двічі поспіль */
      row.forEach(t => flat.push(t)); if (row.length) last = row[row.length - 1].sid;
    });
    const ctx = { eng: api, st: stId, used, S, keep };
    if (st.plan) st.plan(keep ? [keep].concat(flat) : flat, ctx);
    const q = [];
    if (keep) { q.push(keep); used.add(keep.tid); }
    extras.forEach(x => { if (!keep || keep.tid !== x.tid) q.push(Object.assign({ r: 0 }, x)); });
    let short = 0;
    flat.forEach(t => {
      const tid = choose(stId, t, used, q, ctx);
      if (!tid) { short++; return; }
      t.tid = tid; used.add(tid); q.push(t);
    });
    S.q[stId] = q;
    S.short[stId] = short;
  }
  function rebuildAll() { stages.forEach(st => rebuild(st.id)); }

  /* ── хід ── */
  function current(st) { const t = queue(st)[0]; if (!t) return null; return Object.assign({ t: task(st, t.tid), name: nameOf(t.sid) }, t); }
  function markShown(st) { const t = queue(st)[0]; if (t && S.shown[st] !== t.tid) { S.shown[st] = t.tid; save(); } }
  function complete(st, res, info) {
    const t = queue(st).shift(); if (!t) return null;
    S.done[st][t.tid] = Object.assign({ sid: t.sid, r: t.r, at: Date.now(), res: res || 'ok' }, t.x ? { x: 1 } : {}, info || {});
    if (t.x) S.extra[st] = (S.extra[st] || []).filter(x => x.tid !== t.tid);
    (S.hist[st] = S.hist[st] || []).push(t);
    S.last[st] = t.sid; delete S.shown[st];
    save(); return t;
  }
  /* виконати конкретне завдання (наприклад, питання після відео) */
  function completeTid(st, tid, res) { const q = queue(st), i = q.findIndex(x => x.tid === tid); if (i < 0) return null; q.unshift(q.splice(i, 1)[0]); return complete(st, res); }
  /* учень сам вибирає картку: завдання поточного ходу й власника картки міняються місцями */
  function pickTid(st, tid) { const q = queue(st), i = q.findIndex(x => x.tid === tid); if (i < 0) return false; const a = q[0].tid; q[0].tid = tid; q[i].tid = a; if (q[0].x || q[i].x) S.extra[st] = q.filter(x => x.x).map(x => ({ sid: x.sid, tid: x.tid, x: 1 })); S.shown[st] = tid; save(); return true; }
  /* інший учень відповідає на завдання сцени: ходи міняються місцями, кількість у кожного та сама */
  function swapTid(st, tid) { const q = queue(st), i = q.findIndex(x => x.tid === tid), act = active(); if (i < 0 || act.length < 2) return false; const k = act.findIndex(s => s.id === q[i].sid), to = act[(k + 1) % act.length].id, j = q.findIndex((x, n) => n !== i && x.sid === to && !x.x); if (j >= 0) q[j].sid = q[i].sid; q[i].sid = to; save(); return true; }
  function undo(st) {
    const h = S.hist[st] || []; const t = h.pop(); if (!t) return null;
    if (S.done[st][t.tid] && S.done[st][t.tid].x) (S.extra[st] = S.extra[st] || []).push({ sid: t.sid, tid: t.tid, x: 1 });
    delete S.done[st][t.tid]; queue(st).unshift(t); S.shown[st] = t.tid; save(); return t;
  }
  /* «пізніше»: хід переходить до наступного учня; для послідовного читання учні міняються частинами */
  function later(st) {
    const q = queue(st); if (q.length < 2) return false;
    const t = q[0];
    if (stageById[st].sequential && t.r === 1) {
      const j = q.findIndex((x, k) => k > 0 && x.r === 1 && x.sid !== t.sid); if (j < 0) return false;
      const a = t.sid; t.sid = q[j].sid; q[j].sid = a;
    } else {
      const j = q.findIndex((x, k) => k > 0 && x.sid !== t.sid); if (j < 0) return false;
      let end = 0; for (let k = q.length - 1; k > 0; k--) if (q[k].r === t.r) { end = k; break; }
      q.splice(0, 1); q.splice(Math.max(j, end), 0, t);
    }
    delete S.shown[st]; S.last[st] = null; save(); return true;
  }
  /* вчитель вибирає, хто відповідає (обмін ходами — кількість у кожного не змінюється) */
  function reassign(st, toSid) {
    const q = queue(st); const t = q[0]; if (!t || t.sid === toSid || !byId(toSid)) return;
    const seq = stageById[st].sequential && t.r === 1;
    const kindOf = x => (task(st, x.tid) || {}).kind;
    let j = q.findIndex((x, k) => k > 0 && x.sid === toSid && (!seq || x.r === 1) && kindOf(x) === kindOf(t));
    if (j < 0) j = q.findIndex((x, k) => k > 0 && x.sid === toSid && (!seq || x.r === 1));
    if (j > 0) { const a = t.sid; t.sid = toSid; q[j].sid = a; S.shown[st] = t.tid; save(); return; }
    t.sid = toSid; S.shown[st] = t.tid; rebuild(st); save();
  }
  /* інше невикористане завдання для того самого ходу */
  function replace(st) {
    const q = queue(st); const t = q[0]; if (!t) return null;
    const stg = stageById[st];
    const used = new Set([...Object.keys(doneMap(st)), ...Object.keys(S.retired[st]), ...q.map(x => x.tid)]);
    const tid = choose(st, t, used, q.slice(1), { eng: api, st, S, replacing: true });
    if (!tid) return null;
    if (t.x) (S.extra[st] || []).forEach(x => { if (x.tid === t.tid) x.tid = tid; });
    S.retired[st][t.tid] = 1; t.tid = tid; S.shown[st] = tid; save(); return tid;
  }

  /* додаткове (необов’язкове) завдання для учня — стає наступним ходом */
  function addExtra(st, sid, tid) {
    const stg = stageById[st]; if (!stg || !byId(sid)) return null;
    const q = queue(st);
    const used = new Set([...Object.keys(doneMap(st)), ...Object.keys(S.retired[st] || {}), ...q.map(x => x.tid)]);
    const pick = tid && !used.has(tid) ? avail(st).find(b => b.id === tid) : avail(st).find(b => !used.has(b.id));
    if (!pick) return null;
    const t = { sid, tid: pick.id, r: 0, x: 1 };
    (S.extra[st] = S.extra[st] || []).push({ sid, tid: pick.id, x: 1 });
    q.splice(q.length ? 1 : 0, 0, t);
    save(); return pick.id;
  }
  const freeTasks = st => { const q = queue(st); const used = new Set([...Object.keys(doneMap(st)), ...Object.keys(S.retired[st] || {}), ...q.map(x => x.tid)]); return avail(st).filter(b => !used.has(b.id)); };

  /* ── звіти ── */
  const cnt = (st, f) => Object.values(doneMap(st)).filter(f).length;
  function studentStats(sid) { return stages.map(st => ({ st: st.id, name: st.name, target: target(st.id), done: cnt(st.id, v => v.sid === sid && v.res !== 'skip'), skipped: cnt(st.id, v => v.sid === sid && v.res === 'skip'), pending: queue(st.id).filter(x => x.sid === sid).length })); }
  function stageSummary(st) {
    const a = active().length, m = target(st);
    return { students: a, mult: m, total: a * m, done: Object.keys(doneMap(st)).length, ok: cnt(st, v => v.res !== 'skip'), okReq: cnt(st, v => v.res !== 'skip' && !v.x), skipped: cnt(st, v => v.res === 'skip'), left: queue(st).length, leftReq: queue(st).filter(t => !t.x).length, short: (S.short || {})[st] || 0, cap: capacity(st) };
  }
  function totals() { let total = 0, done = 0, skipped = 0; stages.forEach(st => { const D = Object.values(doneMap(st.id)).filter(v => !v.x); total += D.length + queue(st.id).filter(t => !t.x).length; done += D.filter(v => v.res !== 'skip').length; skipped += D.filter(v => v.res === 'skip').length; }); return { total, done, skipped }; }

  /* ── ініціалізація ── */
  function init(force) {
    if (force || !S.students) { S.students = []; S.nextId = 1; for (let i = 0; i < (cfg.startStudents || 5); i++) addRaw(''); }
    S.mult = S.mult || Object.assign({}, cfg.presets[DEF]);
    stages.forEach(st => { if (S.mult[st.id] == null) S.mult[st.id] = cfg.presets[DEF][st.id] || 0; });
    S.preset = S.preset || DEF; S.seed = S.seed || (Date.now() % 1000003) + 7;
    ['q', 'done', 'retired', 'last', 'skipStage', 'shown', 'hist', 'short', 'extra', 'repeat', 'custom', 'exempt'].forEach(k => { S[k] = S[k] || {}; });
    stages.forEach(st => { S.q[st.id] = S.q[st.id] || []; S.done[st.id] = S.done[st.id] || {}; S.retired[st.id] = S.retired[st.id] || {}; S.hist[st.id] = S.hist[st.id] || []; });
    if (force || !S.built) { rebuildAll(); S.built = 1; }
  }
  function reset() { Object.keys(S).forEach(k => delete S[k]); init(true); save(); }

  const api = {
    init, reset, all, active, byId, nameOf, addStudent, setActive, rename, remove, setCount,
    setMult, setMultManual, applyPreset, matchPreset, capFor, target, skipStage,
    doneOf, isDone, task, queue, rebuild, rebuildAll, current, markShown, complete, undo, later, reassign, replace, addExtra, freeTasks, avail, capacity, fits, shortage, need, allowRepeat, addCustom, removeCustom, completeTid, pickTid, swapTid, base, load, weight,
    studentStats, stageSummary, totals, stages, presets: cfg.presets, state: S, MAX_MULT, MAX_STUDENTS
  };
  init();
  return api;
}

root.AK2TaskEngine = { create, edition: 'lesson42' };
})(window);
