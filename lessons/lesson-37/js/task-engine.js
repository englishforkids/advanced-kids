/* ════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · SMART TASK DISTRIBUTION 2.0 — адаптивний рушій
   (Lesson 36: maxStudents / maxMult / minMult / startStudents у cfg, capFor — межа банку, res 'skip')
   (Lesson 37: cfg.eligible(stageId, task) — фільтр сюжетних гілок; task.grp — схожі завдання не призначаються разом;
    reconcile прибирає з черги невиконані завдання, які стали недоступні після зміни гілки)
   Універсальний (не залежить від сюжету) — можна копіювати в нові уроки.

   Учні мають стабільні id (s1, s2…), а не позиції в масиві.
   Для кожного етапу (warmup, vocab, reading, grammar, speaking, listening…):
     ціль учня = множник етапу (×0…×5)
     залишок   = max(0, ціль − виконано)
   Виконане ніколи не стирається і не повторюється. Зміни налаштувань
   застосовуються лише до черги, поточне завдання не переривається.

   create(cfg) → engine
     cfg.stages   : [{ id, name, bank:[task], dist:'round'|'student', hidden?, types?:[...], combineWith? }]
     cfg.presets  : { compact:{stageId:n}, balanced:{…}, intensive:{…} }
     cfg.state    : об’єкт, у якому рушій зберігає стан (частина збереження уроку)
     cfg.save     : функція збереження
     cfg.affinity : (stageId, sid, task, eng) → число (бонус; більше = краще)
   ════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';

const DEF_MAX_MULT = 5, DEF_MAX_STUDENTS = 8;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const typesOf = t => !t || t.k == null ? [] : (Array.isArray(t.k) ? t.k : [t.k]);

function create(cfg) {
  const MAX_MULT = cfg.maxMult || DEF_MAX_MULT, MIN_MULT = cfg.minMult || 0, MAX_STUDENTS = cfg.maxStudents || DEF_MAX_STUDENTS;
  const S = cfg.state;
  const stages = cfg.stages;
  const stageById = Object.fromEntries(stages.map(s => [s.id, s]));
  const taskIndex = {};
  stages.forEach(st => st.bank.forEach(t => { taskIndex[st.id + ':' + t.id] = t; }));

  /* ── початковий стан ── */
  function init(force) {
    if (force || !S.students) {
      S.students = []; S.nextId = 1;
      for (let i = 0; i < (cfg.startStudents || 5); i++) addStudentRaw('');
    }
    S.preset = S.preset || 'compact';
    S.mult = S.mult || Object.assign({}, cfg.presets.compact);
    stages.forEach(st => { if (S.mult[st.id] == null) S.mult[st.id] = cfg.presets.compact[st.id] || 0; });
    S.dist = S.dist || {};
    stages.forEach(st => { if (!S.dist[st.id]) S.dist[st.id] = st.dist || 'round'; });
    S.seed = S.seed || String(Date.now());
    ['assign', 'done', 'retired', 'last', 'skipStage', 'cur', 'res'].forEach(k => { S[k] = S[k] || {}; });
    stages.forEach(st => { S.assign[st.id] = S.assign[st.id] || {}; S.done[st.id] = S.done[st.id] || {}; S.retired[st.id] = S.retired[st.id] || {}; });
  }
  function addStudentRaw(name) {
    const id = 's' + (S.nextId++);
    const n = S.students.length + 1;
    S.students.push({ id, name: (name || '').trim() || ('Student ' + n), active: true, auto: !(name || '').trim() });
    if (cfg.onAddStudent) cfg.onAddStudent(S.students[S.students.length - 1]);
    return id;
  }

  /* ── учні ── */
  const all = () => S.students.slice();
  const active = () => S.students.filter(s => s.active);
  const byId = id => S.students.find(s => s.id === id) || null;
  const nameOf = id => (byId(id) || {}).name || '—';
  function addStudent(name) { if (active().length >= MAX_STUDENTS) return null; const id = addStudentRaw(name); reconcileAll(); save(); return id; }
  function setActive(id, on) {
    const s = byId(id); if (!s) return;
    if (on && !s.active && active().length >= MAX_STUDENTS) return false;
    s.active = !!on; reconcileAll(); save(); return true;
  }
  function rename(id, name) { const s = byId(id); if (!s) return; const v = (name || '').trim().slice(0, 24); s.name = v || s.name; s.auto = !v ? s.auto : false; save(); }
  /* лічильник учнів: зменшення = деактивація останніх активних (історія зберігається) */
  function setCount(n) {
    n = Math.max(1, Math.min(MAX_STUDENTS, n | 0));
    let act = active();
    while (act.length > n) { act[act.length - 1].active = false; act = active(); }
    while (act.length < n) {
      const parked = S.students.find(s => !s.active);
      if (parked) parked.active = true; else addStudentRaw('');
      act = active();
    }
    reconcileAll(); save();
  }

  /* ── множники та пресети ── */
  /* найбільший множник, для якого вистачає різних завдань у банку */
  function capFor(stageId) { const n = stageById[stageId].bank.filter(t => !cfg.eligible || cfg.eligible(stageId, t) !== false).length; return Math.max(MIN_MULT, Math.min(MAX_MULT, Math.floor(n / Math.max(1, active().length)))); }
  function setMult(stageId, v) {
    S.mult[stageId] = Math.max(MIN_MULT, Math.min(capFor(stageId), v | 0));
    S.preset = matchPreset() || 'custom';
    if (S.preset !== 'custom') { /* збіг із пресетом — лишаємо назву пресету */ }
    reconcile(stageId); save();
  }
  function matchPreset() {
    for (const [k, p] of Object.entries(cfg.presets)) if (stages.every(st => st.hidden || (p[st.id] || 0) === S.mult[st.id])) return k;
    return null;
  }
  function applyPreset(name) {
    const p = cfg.presets[name]; if (!p) return;
    stages.forEach(st => { S.mult[st.id] = Math.min(p[st.id] || 0, capFor(st.id)); });
    S.preset = name; reconcileAll(); save();
  }
  /* ручна зміна множника завжди вмикає Custom (як вимагає концепція) */
  function setMultManual(stageId, v) { S.mult[stageId] = Math.max(MIN_MULT, Math.min(capFor(stageId), v | 0)); S.preset = 'custom'; reconcile(stageId); save(); }
  function setDist(stageId, mode) { S.dist[stageId] = mode === 'student' ? 'student' : 'round'; save(); }

  /* ── облік ── */
  const doneMap = st => S.done[st] || {};
  const isDone = (st, tid) => !!doneMap(st)[tid];
  const doneOf = (st, sid) => Object.entries(doneMap(st)).filter(([, v]) => v.sid === sid).map(([k]) => k);
  const listOf = (st, sid) => (S.assign[st][sid] = S.assign[st][sid] || []);
  const pendingOf = (st, sid) => listOf(st, sid).filter(tid => !isDone(st, tid));
  const target = st => S.mult[st] | 0;
  const remainingOf = (st, sid) => S.skipStage[st] ? 0 : Math.max(0, target(st) - doneOf(st, sid).length);
  function usedSet(st) {
    const u = new Set(Object.keys(S.retired[st] || {}));
    Object.values(S.assign[st]).forEach(l => l.forEach(t => u.add(t)));
    Object.keys(doneMap(st)).forEach(t => u.add(t));
    return u;
  }
  const task = (st, tid) => taskIndex[st + ':' + tid] || null;

  /* ── вибір завдань ── */
  const ok = (st, t) => !cfg.eligible || cfg.eligible(st, t) !== false;
  const bankOf = st => stageById[st].bank.filter(t => ok(st, t));
  function pool(st) { const used = usedSet(st); return bankOf(st).filter(t => !used.has(t.id)); }
  function requiredTotal(st) { return active().reduce((n, s) => n + Math.max(target(st), doneOf(st, s.id).length), 0); }
  function stageAssigned(st) { const out = []; Object.entries(S.assign[st]).forEach(([sid, l]) => l.forEach(t => out.push({ sid, t: task(st, t) }))); return out.filter(x => x.t); }

  function pick(st, sid) {
    const cands = pool(st); if (!cands.length) return null;
    const stage = stageById[st];
    const types = stage.types || [];
    const assigned = stageAssigned(st);
    const mine = assigned.filter(x => x.sid === sid).map(x => x.t);
    const total = requiredTotal(st);
    const usePins = cands.some(t => t.pin) && (!types.length || total >= types.length);
    const globalType = {}; types.forEach(k => { globalType[k] = 0; });
    assigned.forEach(x => typesOf(x.t).forEach(k => { globalType[k] = (globalType[k] || 0) + 1; }));
    const uncovered = types.filter(k => !globalType[k]);
    const allD = assigned.map(x => x.t.d || 1);
    const avgD = allD.length ? allD.reduce((a, b) => a + b, 0) / allD.length : 1.6;
    const mySec = mine.reduce((a, t) => a + (t.sec || 20), 0);
    const avgSec = (() => { const per = {}; assigned.forEach(x => { per[x.sid] = (per[x.sid] || 0) + (x.t.sec || 20); }); const v = Object.values(per); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; })();
    const tagCount = {}; assigned.forEach(x => { tagCount[x.t.tag] = (tagCount[x.t.tag] || 0) + 1; });
    const logCount = {}; assigned.forEach(x => { if (x.t.log) logCount[x.t.log] = (logCount[x.t.log] || 0) + 1; });
    const myFormats = new Set(mine.map(t => t.f)), myTypes = {}; mine.forEach(t => typesOf(t).forEach(k => { myTypes[k] = (myTypes[k] || 0) + 1; }));
    const myLogs = new Set(mine.map(t => t.log).filter(Boolean));
    const grpUsed = {}; assigned.forEach(x => { if (x.t.grp) grpUsed[x.t.grp] = 1; }); Object.keys(doneMap(st)).forEach(id => { const d = task(st, id); if (d && d.grp) grpUsed[d.grp] = 1; });
    let best = null, bestScore = Infinity;
    for (const t of cands) {
      let s = 0;
      const tt = typesOf(t);
      if (usePins) { if (t.pin && !(stage.pinFirstOnly && mine.some(x => x.pin))) s -= 100000 - t.pin * 500; }
      else if (types.length && uncovered.length) {
        const cov = tt.filter(k => uncovered.includes(k)).length;
        s -= cov * 400;                                   /* малий бюджет: максимум нових типів */
      }
      if (types.length) {
        s += tt.reduce((a, k) => a + (globalType[k] || 0), 0) / Math.max(1, tt.length) * 40;   /* баланс типів у класі */
        s += tt.reduce((a, k) => a + (myTypes[k] || 0), 0) * 25;                                 /* різні типи в учня */
        if (t.cmp && usePins) s += 30;                                                            /* порівняльні — коли завдань багато */
      }
      if (myFormats.has(t.f)) s += 12;                                                            /* різні формати */
      const n = mine.length + 1;
      s += Math.abs((mine.reduce((a, x) => a + (x.d || 1), 0) + (t.d || 1)) / n - avgD) * 18;       /* баланс складності */
      if (avgSec) s += Math.abs(mySec + (t.sec || 20) - avgSec * (n / Math.max(1, mine.length || 1))) * 0.15;
      s += (tagCount[t.tag] || 0) * 6;                                                             /* покриття слів/тем */
      if (t.log) {
        if (S.dist[st] === 'student' && myLogs.size) s += myLogs.has(t.log) ? -60 : 30;            /* один лог — один учень */
        s += (logCount[t.log] || 0) * 8;
      }
      if (t.grp && grpUsed[t.grp]) s += 5000;                                                     /* однакові за змістом — лише якщо інших немає */
      if (cfg.affinity) s -= cfg.affinity(st, sid, t, api) || 0;
      s += hash(S.seed + st + t.id) * 4;                                                           /* стабільна «випадковість» */
      if (s < bestScore) { bestScore = s; best = t; }
    }
    return best;
  }

  function reconcile(st) {
    if (!stageById[st]) return;
    const cur = S.cur || {};
    const curIds = new Set(Object.values(cur).filter(c => c && c.st === st).map(c => c.tid));
    /* 0) етап ще не почався (нічого не виконано й не показано) — будуємо чергу з нуля */
    if (!Object.keys(doneMap(st)).length && !curIds.size) S.students.forEach(s => { S.assign[st][s.id] = []; });
    /* 0b) завдання, що стали недоступні (змінилась сюжетна гілка) — прибираємо з черги, крім виконаних */
    S.students.forEach(s => { const l = listOf(st, s.id); for (let i = l.length - 1; i >= 0; i--) { const t = task(st, l[i]); if (t && !isDone(st, l[i]) && !ok(st, t)) { l.splice(i, 1); Object.keys(cur).forEach(k => { if (cur[k] && cur[k].tid === t.id) cur[k] = null; }); } } });
    /* 1) зайве (множник зменшився) — прибираємо з кінця, крім поточного */
    S.students.forEach(s => {
      const l = listOf(st, s.id);
      const need = s.active ? remainingOf(st, s.id) : pendingOf(st, s.id).length;
      let pend = pendingOf(st, s.id);
      while (pend.length > need) {
        const drop = [...pend].reverse().find(t => !curIds.has(t));
        if (!drop) break;
        l.splice(l.lastIndexOf(drop), 1); pend = pendingOf(st, s.id);
      }
    });
    /* 2) бракує — добираємо по колу, щоб піни й баланс розподілились рівно */
    let guard = 0, progress = true;
    S.short = S.short || {}; S.short[st] = 0;
    while (progress && guard++ < 200) {
      progress = false;
      for (const s of active()) {
        if (pendingOf(st, s.id).length >= remainingOf(st, s.id)) continue;
        const t = pick(st, s.id);
        if (!t) { S.short[st] = (S.short[st] || 0) + (remainingOf(st, s.id) - pendingOf(st, s.id).length); continue; }
        listOf(st, s.id).push(t.id); progress = true;
      }
    }
  }
  function reconcileAll() { stages.forEach(st => reconcile(st.id)); }

  /* ── черга та хід ── */
  function pendingFor(st, filter) {
    const out = [];
    active().forEach(s => pendingOf(st, s.id).forEach(tid => { const t = task(st, tid); if (t && (!filter || filter(t))) out.push({ sid: s.id, tid, t }); }));
    return out;
  }
  function suggest(st, filter) {
    const pend = pendingFor(st, filter); if (!pend.length) return null;
    const order = active().map(s => s.id);
    const has = sid => pend.find(p => p.sid === sid);
    const last = S.last[st];
    if (S.dist[st] === 'student') {
      if (last && has(last)) return has(last);
      const li = order.indexOf(last);
      for (let i = 1; i <= order.length; i++) { const sid = order[(li + i + order.length) % order.length]; if (has(sid)) return has(sid); }
      return pend[0];
    }
    /* Round by Round: найменше виконано (з цього етапу), далі — по колу після останнього */
    const doneN = sid => doneOf(st, sid).length;
    const min = Math.min(...pend.map(p => doneN(p.sid)));
    const li = last ? order.indexOf(last) : -1;
    for (let i = 1; i <= order.length; i++) {
      const sid = order[(li + i + order.length * 2) % order.length];
      const p = has(sid); if (p && doneN(sid) === min) return p;
    }
    return pend[0];
  }
  /* поточне завдання екрана (зберігається, не змінюється від налаштувань) */
  function current(key, st, filter) {
    const c = S.cur[key];
    if (c && c.st === st && !isDone(st, c.tid) && listOf(st, c.sid).includes(c.tid)) return { sid: c.sid, tid: c.tid, t: task(st, c.tid) };
    const n = suggest(st, filter);
    S.cur[key] = n ? { st, sid: n.sid, tid: n.tid } : null;
    return n;
  }
  function setCurrent(key, st, sid, tid) { S.cur[key] = { st, sid, tid }; save(); }
  function complete(key, st, tid, res) {
    const owner = S.students.find(s => listOf(st, s.id).includes(tid));
    if (!owner) return;
    S.done[st][tid] = { sid: owner.id, at: Date.now(), res: res || 'ok' };
    S.last[st] = owner.id;
    if (S.cur[key] && S.cur[key].tid === tid) S.cur[key] = null;
    reconcile(st); save();
  }
  function undo(st, tid) { if (S.done[st][tid]) { delete S.done[st][tid]; reconcile(st); save(); } }
  /* інше невикористане завдання для того ж учня */
  function replace(key, st, tid) {
    const owner = S.students.find(s => listOf(st, s.id).includes(tid)); if (!owner || isDone(st, tid)) return null;
    const l = listOf(st, owner.id);
    S.retired[st][tid] = 1; l.splice(l.indexOf(tid), 1);
    const t = pick(st, owner.id);
    if (t) { l.push(t.id); S.cur[key] = { st, sid: owner.id, tid: t.id }; } else { S.cur[key] = null; }
    save(); return t;
  }
  /* передати завдання іншому учню (вчитель призначає хід) */
  function reassign(key, st, tid, toSid) {
    const owner = S.students.find(s => listOf(st, s.id).includes(tid)); if (!owner || owner.id === toSid || isDone(st, tid)) return;
    const from = listOf(st, owner.id); from.splice(from.indexOf(tid), 1);
    listOf(st, toSid).unshift(tid);
    /* у нового власника може стати зайве — віддаємо його попередньому власнику, щоб ніхто не втратив хід */
    const extra = pendingOf(st, toSid).filter(t => t !== tid);
    if (pendingOf(st, toSid).length > remainingOf(st, toSid) && extra.length) {
      const mv = extra[extra.length - 1]; const tl = listOf(st, toSid); tl.splice(tl.lastIndexOf(mv), 1); from.push(mv);
    }
    S.cur[key] = { st, sid: toSid, tid };
    reconcile(st); save();
  }
  function later(key, st, tid) {
    const owner = S.students.find(s => listOf(st, s.id).includes(tid)); if (!owner) return;
    const l = listOf(st, owner.id); l.splice(l.indexOf(tid), 1); l.push(tid);
    S.last[st] = owner.id; S.cur[key] = null; save();
  }
  function skipStage(st, on) { S.skipStage[st] = on !== false; reconcile(st); save(); }

  /* ── звіти ── */
  function studentStats(sid) {
    return stages.filter(st => !st.hidden).map(st => ({ st: st.id, name: st.name, target: target(st.id), done: doneOf(st.id, sid).length, remaining: remainingOf(st.id, sid), pending: pendingOf(st.id, sid).length }));
  }
  function stageSummary(st) {
    const a = active().length, m = target(st);
    const cap = bankOf(st).length - Object.keys(S.retired[st] || {}).length;
    return { students: a, mult: m, total: a * m, rounds: m, capacity: bankOf(st).length, available: cap, short: (S.short || {})[st] || 0,
      done: Object.keys(doneMap(st)).length, skipped: !!S.skipStage[st] };
  }
  function results(stageId) {
    let ok = 0, help = 0, skip = 0, n = 0;
    stages.filter(st => !stageId || st.id === stageId).forEach(st => Object.values(doneMap(st.id)).forEach(v => { n++; if (v.res === 'skip') skip++; else if (v.res === 'help') help++; else ok++; }));
    return { done: n, ok, help, skip, completed: ok + help };
  }
  const resOf = (st, tid) => (doneMap(st)[tid] || {}).res || null;
  const save = () => { try { cfg.save && cfg.save(); } catch (e) { console.warn(e); } };

  const api = {
    init, all, active, byId, nameOf, addStudent, setActive, rename, setCount,
    setMult, setMultManual, applyPreset, setDist, matchPreset, capFor, resOf,
    target, doneOf, pendingOf, remainingOf, isDone, task, listOf,
    reconcile, reconcileAll, eligible: ok, pendingFor, suggest, current, setCurrent, complete, undo, replace, reassign, later, skipStage,
    studentStats, stageSummary, results, stages, presets: cfg.presets, state: S, MAX_MULT, MIN_MULT, MAX_STUDENTS
  };
  init();
  return api;
}

/* ── Smart Time Estimator (орієнтовно) ──
   fixed: [{ id, sec }] у порядку уроку; tasks: усі призначені невиконані/виконані завдання
   combine(stA, tA, stB, tB) → true, якщо два завдання одного учня йдуть однією карткою */
function estimate(eng, opt) {
  const fixed = opt.fixed || [];
  const idx = opt.currentIndex || 0;
  const over = opt.overheadSec == null ? 6 : opt.overheadSec;
  let fixedAll = 0, fixedLeft = 0;
  fixed.forEach((f, i) => { fixedAll += f.sec; if (i >= idx) fixedLeft += f.sec; });
  let tasksAll = 0, tasksLeft = 0, combinedSaved = 0;
  const perStudent = {};
  eng.stages.filter(st => !st.hidden).forEach(st => {
    if (eng.state.skipStage[st.id]) return;
    eng.active().forEach(s => {
      const ids = eng.listOf(st.id, s.id).slice(0, Math.max(eng.target(st.id), eng.doneOf(st.id, s.id).length));
      ids.forEach(tid => {
        const t = eng.task(st.id, tid); if (!t) return;
        const sec = (t.sec || 20) + over;
        tasksAll += sec; if (!eng.isDone(st.id, tid)) tasksLeft += sec;
        (perStudent[s.id] = perStudent[s.id] || []).push({ st: st.id, t });
      });
    });
  });
  if (opt.combine) Object.values(perStudent).forEach(list => {
    const used = new Set();
    list.forEach((a, i) => list.forEach((b, j) => {
      if (j <= i || used.has(i) || used.has(j)) return;
      if (opt.combine(a.st, a.t, b.st, b.t)) { used.add(i); used.add(j); combinedSaved += (opt.combineSave || 10); }
    }));
  });
  const total = fixedAll + tasksAll - combinedSaved;
  const left = fixedLeft + tasksLeft - Math.min(combinedSaved, tasksLeft);
  return { totalSec: total, leftSec: Math.max(0, left), fixedSec: fixedAll, tasksSec: tasksAll, combinedSaved, targetSec: (opt.targetMin || 30) * 60, fits: total <= (opt.targetMin || 30) * 60 + 30 };
}

root.AK2TaskEngine = { create, estimate, typesOf };
})(window);
