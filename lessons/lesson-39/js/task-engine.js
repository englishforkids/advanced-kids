/* ════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · SMART TASK DISTRIBUTION 2.0 — Lesson 39 edition (based on Lesson 38)
   Сумісний з AK2TaskEngine (міст платформи викликає all/active/byId/setActive/
   addStudent/rename/setCount/setMultManual/target/doneOf, читає state.done).

   Модель: для кожного етапу — черга ходів { sid, tid, r } (r — раунд).
     • кожен присутній учень отримує множник R ходів (N × R);
     • раунд 1 для всіх → раунд 2 для всіх… (ніхто не відповідає двічі поспіль);
     • виконане ніколи не стирається і не повторюється (S.done);
     • зміна складу / множника перебудовує лише МАЙБУТНІ ходи; показаний зараз хід зберігається;
     • stage.pick(ctx) / stage.plan(turns, ctx) — правила уроку (вид граматики, частини тексту).
     • addExtra(st, sid) — «Add optional task»: додатковий хід поза N × R (банк → резерв → extra);
       не зменшує обов’язкових ходів учня.
   ════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';

function create(cfg) {
  const S = cfg.state;
  const MAX_STUDENTS = cfg.maxStudents || 10, MAX_MULT = cfg.maxMult || 4, MIN_MULT = 0;
  const stages = cfg.stages;
  const stageById = Object.fromEntries(stages.map(s => [s.id, s]));
  const taskIndex = {};
  stages.forEach(st => st.bank.forEach(t => { taskIndex[st.id + ':' + t.id] = t; }));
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
  function addStudent(name) { if (active().length >= MAX_STUDENTS) return null; const id = addRaw(name); rebuildAll(); save(); return id; }
  function setActive(id, on) {
    const s = byId(id); if (!s) return false;
    if (on && !s.active && active().length >= MAX_STUDENTS) return false;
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
    while (act.length < n) { const parked = S.students.find(s => !s.active); if (parked) parked.active = true; else addRaw(''); act = active(); }
    rebuildAll(); save();
  }

  /* ── множники ── */
  const capFor = st => Math.max(MIN_MULT, Math.min(MAX_MULT, Math.floor(stageById[st].bank.length / Math.max(1, active().length))));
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
  const task = (st, tid) => taskIndex[st + ':' + tid] || null;
  const queue = st => S.q[st] || [];

  /* ── побудова черги ── */
  function rebuild(stId) {
    const st = stageById[stId]; if (!st) return;
    const R = target(stId), act = active(), done = doneMap(stId);
    const doneN = sid => Object.values(done).filter(v => v.sid === sid && !v.x).length;
    const extras = (S.extra[stId] || []).filter(x => !done[x.tid] && byId(x.sid));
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
      const tid = st.pick ? st.pick(Object.assign({ turn: t, q }, ctx)) : (st.bank.find(b => !used.has(b.id)) || {}).id;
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
    const ctx = { eng: api, st, used, S, turn: Object.assign({}, t), q: q.slice(1), replacing: true };
    const tid = stg.pick ? stg.pick(ctx) : (stg.bank.find(b => !used.has(b.id)) || {}).id;
    if (!tid) return null;
    S.retired[st][t.tid] = 1; t.tid = tid; S.shown[st] = tid; save(); return tid;
  }

  /* додаткове (необов’язкове) завдання для учня — стає наступним ходом */
  function addExtra(st, sid, tid) {
    const stg = stageById[st]; if (!stg || !byId(sid)) return null;
    const q = queue(st);
    const used = new Set([...Object.keys(doneMap(st)), ...Object.keys(S.retired[st] || {}), ...q.map(x => x.tid)]);
    const pick = tid && !used.has(tid) ? stg.bank.find(b => b.id === tid) : stg.bank.find(b => !used.has(b.id));
    if (!pick) return null;
    const t = { sid, tid: pick.id, r: 0, x: 1 };
    (S.extra[st] = S.extra[st] || []).push({ sid, tid: pick.id, x: 1 });
    q.splice(q.length ? 1 : 0, 0, t);
    save(); return pick.id;
  }
  const freeTasks = st => { const q = queue(st); const used = new Set([...Object.keys(doneMap(st)), ...Object.keys(S.retired[st] || {}), ...q.map(x => x.tid)]); return stageById[st].bank.filter(b => !used.has(b.id)); };

  /* ── звіти ── */
  function studentStats(sid) { return stages.map(st => ({ st: st.id, name: st.name, target: target(st.id), done: doneOf(st.id, sid).length, pending: queue(st.id).filter(x => x.sid === sid).length })); }
  function stageSummary(st) { const a = active().length, m = target(st); return { students: a, mult: m, total: a * m, done: Object.keys(doneMap(st)).length, left: queue(st).length, short: (S.short || {})[st] || 0, cap: capFor(st) }; }
  function totals() { let total = 0, done = 0; stages.forEach(st => { const x = stageSummary(st.id); total += x.done + x.left; done += x.done; }); return { total, done }; }

  /* ── ініціалізація ── */
  function init(force) {
    if (force || !S.students) { S.students = []; S.nextId = 1; for (let i = 0; i < (cfg.startStudents || 5); i++) addRaw(''); }
    S.mult = S.mult || Object.assign({}, cfg.presets.compact);
    stages.forEach(st => { if (S.mult[st.id] == null) S.mult[st.id] = cfg.presets.compact[st.id] || 0; });
    S.preset = S.preset || 'compact';
    ['q', 'done', 'retired', 'last', 'skipStage', 'shown', 'hist', 'short', 'extra'].forEach(k => { S[k] = S[k] || {}; });
    stages.forEach(st => { S.q[st.id] = S.q[st.id] || []; S.done[st.id] = S.done[st.id] || {}; S.retired[st.id] = S.retired[st.id] || {}; S.hist[st.id] = S.hist[st.id] || []; });
    if (force || !S.built) { rebuildAll(); S.built = 1; }
  }
  function reset() { Object.keys(S).forEach(k => delete S[k]); init(true); save(); }

  const api = {
    init, reset, all, active, byId, nameOf, addStudent, setActive, rename, remove, setCount,
    setMult, setMultManual, applyPreset, matchPreset, capFor, target, skipStage,
    doneOf, isDone, task, queue, rebuild, rebuildAll, current, markShown, complete, undo, later, reassign, replace, addExtra, freeTasks,
    studentStats, stageSummary, totals, stages, presets: cfg.presets, state: S, MAX_MULT, MAX_STUDENTS
  };
  init();
  return api;
}

root.AK2TaskEngine = { create, edition: 'lesson39' };
})(window);
