/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · TWO TIMELINES: ONE SATURDAY — ЯДРО УРОКУ
   (інфраструктура уроку 41: Smart Task Distribution, панель вчителя, медіа, таймер, міст)
   стан і збереження (окремо для кожної групи) · Smart Task Distribution ·
   розділи історії · навігація · Hybrid Workspace / Focus Mode · панель вчителя ·
   медіа · таймер · звуки · відвідуваність · міст платформи
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.L19_CONFIG, L = window.L19, B = window.L19_BANKS, NOTES = window.L19_NOTES;
const KEY = 'lesson19-v2';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } };

/* ───────── стан ───────── */
function FRESH() {
  return { v: 1, group: null, scr: 'setup', visited: {}, eng: {}, started: false, startedAt: null,
    settings: { sound: true, optional: true, videos: true, motion: true, format: 'teams', roles: false, prepSec: 240, presentSec: 35, kahoot: CFG.KAHOOT_URL || '' },
    marks: {}, readers: {}, rIdx: 0, reveal: {}, chatN: 1, line: {}, seen: {}, pick: {}, typed: {}, cardOpen: null,
    votes: { pred: {}, first: {} }, voteDone: {}, explored: { a: false, b: false }, order: [], tl: null, heard: { a: false, b: false }, unlocked: false,
    sides: {}, firstPick: null, teams: null, plans: {}, ready: {}, presentIdx: 0, presented: {}, solVotes: {}, ended: false,
    clock: { acc: 0, since: null }, completed: false, completedAt: null, quiz: {}, tel: { i: 0, out: [] }, gz: 'menu', vb: { ua: true, def: true, ex: true },
    focus: false, sideOff: false, panel: false, platform: null, presetMapped: null };
}
let S;
try { const st = JSON.parse(localStorage.getItem(KEY) || 'null'); S = st && st.v === 1 ? Object.assign(FRESH(), st) : FRESH(); } catch (e) { S = FRESH(); }
['settings', 'vb', 'votes', 'explored', 'heard', 'clock', 'tel'].forEach(k => { S[k] = Object.assign(FRESH()[k], S[k] || {}); });
const groupKey = g => KEY + '@g' + g;
let saveT = null, saveBlocked = false;
function saveNow() {
  clearTimeout(saveT); saveT = null;
  if (saveBlocked) return;
  try { const raw = JSON.stringify(S); localStorage.setItem(KEY, raw); if (S.group && !bridgeOn()) localStorage.setItem(groupKey(S.group), raw); } catch (e) { console.warn('save', e); }
}
function save() { if (!saveT) saveT = setTimeout(saveNow, 120); }
window.addEventListener('pagehide', saveNow);
const bridgeOn = () => !!(window.AK_BRIDGE_ACTIVE && window.AKBridge && window.AKBridge.P);

/* ───────── Smart Task Distribution 2.0 ───────── */
/* множник на учня: Compact — усе ×1 · Balanced — граматика ×2 · Intensive — усе ×2, крім Warm-up */
const PRESETS = {
  compact:   { warmup: 1, vocab: 1, listening: 1, grammar: 1, speaking: 1 },
  balanced:  { warmup: 1, vocab: 1, listening: 1, grammar: 2, speaking: 1 },
  intensive: { warmup: 1, vocab: 2, listening: 2, grammar: 2, speaking: 2 }
};
const STAGES = [
  { id: 'warmup', name: 'Warm-up', short: 'Warm-up', part: 's1', bank: B.warmup, sec: 15, scr: 's1-warm' },
  { id: 'vocab', name: 'Digital Habits', short: 'Vocabulary', part: 's2', bank: B.vocab, sec: 30, scr: 's2-vocab' },
  { id: 'listening', name: 'Two Future Diaries', short: 'Listening', part: 's4', bank: B.listening, sec: 20, scr: 's4-check' },
  { id: 'grammar', name: 'Report It!', short: 'Grammar', part: 's5', bank: B.grammar, sec: 40, scr: 's5-report' },
  { id: 'speaking', name: 'Choose Your Side', short: 'Speaking', part: 's6', bank: B.speaking, sec: 35, scr: 's6-side' }
];
/* етап уже позаду → новий учень не отримує його завдань */
const stageClosed = id => { if (!S.started) return false; const here = S.scr === 'setup' ? S.resumeAt : S.scr; return idxOf(here) > idxOf(STAGES.find(s => s.id === id).scr); };
const eng = window.AK2TaskEngine.create({ stages: STAGES, presets: PRESETS, defaultPreset: 'compact', state: S.eng, save, closed: id => stageClosed(id), maxStudents: 12, maxMult: 3, startStudents: 5 });
const stageOf = id => STAGES.find(s => s.id === id);

/* ───────── екрани (сцени 1–9 + Game Zone) ───────── */
const PARTS = [
  { k: 'setup', n: 0, t: 'Teacher Setup' },
  { k: 's1', n: 1, t: 'Just Five Minutes', min: 2 },
  { k: 's2', n: 2, t: 'Digital Habits', min: 3 },
  { k: 's3', n: 3, t: 'The Timeline Split', min: 2 },
  { k: 's4', n: 4, t: 'Two Future Diaries', min: 4 },
  { k: 's5', n: 5, t: 'What Did They Say?', min: 5 },
  { k: 's6', n: 6, t: 'Your Screen, Your Rules', min: 3 },
  { k: 's7', n: 7, t: 'Save the Saturday!', min: 4 },
  { k: 's8', n: 8, t: 'Share Your Timeline', min: 2 },
  { k: 's9', n: 9, t: 'Back to Saturday', min: 1 },
  { k: 'games', n: 10, t: 'Game Zone', min: '20–25' }
];
const LAST = 9;
const SCREENS = [
  { id: 'setup', p: 'setup', title: 'Teacher Setup', stage: 'setup' },
  { id: 's1-video', p: 's1', title: 'Just Five Minutes (video)', stage: 'welcome', video: 'intro' },
  { id: 's1-intro', p: 's1', title: 'Saturday Morning', stage: 'welcome', scene: 1 },
  { id: 's1-chat', p: 's1', title: 'The Message', stage: 'welcome' },
  { id: 's1-warm', p: 's1', title: 'What about you?', stage: 'warmup', eng: 'warmup' },
  { id: 's1-vote', p: 's1', title: 'Prediction', stage: 'warmup' },
  { id: 's2-vocab', p: 's2', title: 'Digital Habits', stage: 'vocab', eng: 'vocab' },
  { id: 's2-bridge', p: 's2', title: 'Saturday Replay', stage: 'vocab', scene: 1 },
  { id: 's3-split', p: 's3', title: 'Choose a Timeline', stage: 'story' },
  { id: 's3-predict', p: 's3', title: 'What happened at twelve?', stage: 'story' },
  { id: 's4-listen', p: 's4', title: 'Two Voice Diaries', stage: 'listening' },
  { id: 's4-check', p: 's4', title: 'Diary Check', stage: 'listening', eng: 'listening' },
  { id: 's4-reveal', p: 's4', title: 'Timeline Reveal · 12:00', stage: 'listening' },
  { id: 's5-discover', p: 's5', title: 'Discover the Rule', stage: 'grammar' },
  { id: 's5-report', p: 's5', title: 'Report It!', stage: 'grammar', eng: 'grammar' },
  { id: 's5-challenge', p: 's5', title: 'Reporting Verbs Challenge', stage: 'grammar', opt: 1 },
  { id: 's6-side', p: 's6', title: 'Choose Your Side', stage: 'speaking', eng: 'speaking' },
  { id: 's6-bridge', p: 's6', title: 'Timeline C', stage: 'speaking', scene: 1 },
  { id: 's7-brief', p: 's7', title: 'Mission Briefing', stage: 'breakout' },
  { id: 's7-teams', p: 's7', title: 'Teams & Mission Cards', stage: 'breakout' },
  { id: 's7-work', p: 's7', title: 'Team Workspace', stage: 'breakout' },
  { id: 's8-share', p: 's8', title: 'Share Your Timeline', stage: 'presentations' },
  { id: 's9-rewind', p: 's9', title: 'Rewind', stage: 'finale' },
  { id: 's9-first', p: 's9', title: 'What should Leo do first?', stage: 'finale' },
  { id: 's9-video', p: 's9', title: 'Five Minutes Later (video)', stage: 'finale', video: 'outro' },
  { id: 's9-park', p: 's9', title: 'At the Park · 12:00', stage: 'finale', scene: 1 },
  { id: 's9-pred', p: 's9', title: 'Were You Right?', stage: 'finale' },
  { id: 's9-end', p: 's9', title: 'Timeline C Unlocked', stage: 'finale', scene: 1 },
  { id: 'gz', p: 'games', title: 'Game Zone', stage: 'game' }
];
const VIEWS = {};
const idxOf = id => SCREENS.findIndex(s => s.id === id);
const curScreen = () => SCREENS[Math.max(0, idxOf(S.scr))];
const partOf = k => PARTS.find(p => p.k === k);
/* екран показується в маршруті Next / Previous; вимкнені й ×0 лишаються доступними вручну */
function onRoute(sc) {
  if (sc.video && (!S.settings.videos || AV_OK[MEDIA.videos[sc.video].src] === false)) return false;   /* відео вимкнене або файлу немає */
  if (sc.opt && !S.settings.optional) return false;
  if (sc.eng && !eng.queue(sc.eng).length && !Object.keys(S.eng.done[sc.eng] || {}).length) return false;   /* ×0 → лише індивідуальна практика пропускається */
  return true;
}

/* ───────── розділи: Not opened · Now · Completed · Skipped ───────── */
function partInfo(k) {
  const st = STAGES.find(s => s.part === k), sm = st ? eng.stageSummary(st.id) : null, req = sm && sm.okReq + sm.leftReq + sm.skipped > 0;
  const practised = !sm || (req ? sm.leftReq === 0 && sm.okReq > 0 && sm.okReq >= sm.skipped : sm.mult === 0 && passed(k));
  let done = false;
  const tms = S.teams || [];
  if (S.marks[k] === 'done') done = true;
  else if (k === 's3') done = !!(S.explored.a && S.explored.b);
  else if (k === 's4') done = !!(S.heard.a && S.heard.b) && practised && !!S.unlocked;
  else if (k === 's7') done = tms.length > 0 && tms.every(x => S.ready[x.id] || S.presented[x.id]);
  else if (k === 's8') done = tms.length > 0 && tms.every(x => S.presented[x.id]);
  else if (k === 's9') done = !!S.ended;
  else if (sm) done = practised && (k !== 's1' || !!S.voteDone.pred);
  const cur = curScreen().p === k && S.scr !== 'setup';
  const status = done ? 'completed' : cur ? 'current' : S.marks[k] === 'skipped' ? 'skipped' : 'notstarted';
  const label = { completed: 'Completed', current: 'Now', skipped: 'Skipped', notstarted: 'Not finished' }[status];
  const tot = sm ? sm.okReq + sm.leftReq + sm.skipped : 0;
  return { k, status, label, cur, done, detail: k === 's3' ? ['a', 'b'].filter(x => S.explored[x]).length + '/2' : k === 's8' && tms.length ? tms.filter(x => S.presented[x.id]).length + '/' + tms.length : tot ? sm.okReq + '/' + tot : '' };
}
const partIdx = k => PARTS.findIndex(p => p.k === k);
const passed = k => SCREENS.some(s => S.visited[s.id] && partIdx(s.p) > partIdx(k));
const CH = PARTS.filter(p => p.n >= 1 && p.n <= LAST);
/* досягнення фіналу — лише реальний стан блоків; пропущене ніколи не «виконане» */
function achievement(id) {
  const st = { vocab: 's2', grammar: 's5', speaking: 's6' }[id];
  if (st) { const sm = eng.stageSummary(STAGES.find(s => s.part === st).id); if (S.marks[st] === 'done') return 'done'; if (!sm.mult) return 'off'; return sm.leftReq === 0 && sm.okReq > 0 ? 'done' : sm.okReq > 0 ? 'part' : S.marks[st] === 'skipped' ? 'skip' : 'no'; }
  if (id === 'futures') return S.explored.a && S.explored.b && S.heard.a && S.heard.b ? 'done' : S.explored.a || S.explored.b || S.heard.a || S.heard.b ? 'part' : S.marks.s3 === 'skipped' || S.marks.s4 === 'skipped' ? 'skip' : 'no';
  if (id === 'timeline') { const t = S.teams || []; const n = t.filter(x => S.presented[x.id]).length; return t.length && n === t.length ? 'done' : n ? 'part' : S.marks.s7 === 'skipped' || S.marks.s8 === 'skipped' ? 'skip' : 'no'; }
  return 'no';
}
const chaptersDone = () => CH.filter(p => partInfo(p.k).done).length;
/* назви майбутніх розділів не розкриваються на спільному екрані */
const opened = k => partIdx(k) <= partIdx(curScreen().p) && S.started || SCREENS.some(s => s.p === k && S.visited[s.id]);
/* Smart Time Estimator */
const FIXED = { s1: 50, s2: 20, s3: 120, s4: 135, s5: 90, s6: 20, s7: 20, s8: 15, s9: 60 };
function teamsCount() { const n = eng.active().length, f = S.settings.format; return f === 'solo' ? n : f === 'pairs' ? Math.max(1, Math.floor(n / 2)) : (n <= 3 ? 1 : Math.ceil(n / 3)); }
function partSec(k) {
  let sec = FIXED[k] || 0; const st = STAGES.find(s => s.part === k);
  if (st) sec += eng.active().length * eng.target(st.id) * st.sec;
  if (k === 's7') sec += S.settings.prepSec;
  if (k === 's8') sec += teamsCount() * ((S.settings.format === 'solo' ? 20 : S.settings.presentSec) + 15);
  return sec;
}
function estimate() {
  const n = eng.active().length;
  return { min: Math.round(Object.keys(FIXED).reduce((a, k) => a + partSec(k), 0) / 60), tasks: STAGES.reduce((a, st) => a + n * eng.target(st.id), 0), per: STAGES.reduce((a, st) => a + eng.target(st.id), 0) };
}
/* ───────── Smart Time Indicator: минуло · лишилося · поточний розділ ───────── */
const nowSec = () => Math.round(Date.now() / 1000);
const elapsed = () => S.clock.acc + (S.clock.since ? nowSec() - S.clock.since : 0);
const clockRun = () => !!S.clock.since;
function clockToggle(on) { if (on == null) on = !clockRun(); if (on && !S.clock.since) S.clock.since = nowSec(); else if (!on && S.clock.since) { S.clock.acc = elapsed(); S.clock.since = null; } save(); drawClock(); }
function timeInfo() {
  const sc = curScreen(), ci = partIdx(sc.p), el = elapsed();
  if (S.partAt == null || S.partK !== sc.p) { S.partK = sc.p; S.partAt = el; }
  const inPart = Math.max(0, el - S.partAt);
  let left = 0; CH.forEach(p => { const i = partIdx(p.k); if (i > ci && !partInfo(p.k).done) left += partSec(p.k); });
  const curSec = CH.find(p => p.k === sc.p) ? partSec(sc.p) : 0; left += Math.max(0, curSec - inPart);
  const plan = (S.planMin || estimate().min) * 60, proj = el + left;
  return { el, left, inPart, curSec, plan, proj, over: S.started && sc.p !== 'games' && proj > plan + 120 };
}
function drawClock() {
  const h = $('#clock'); if (!h) return; h.hidden = !S.started;
  if (!S.started) return; const t = timeInfo();
  h.className = 'clock' + (t.over ? ' over' : '') + (clockRun() ? '' : ' paused');
  h.innerHTML = `${icon(clockRun() ? 'clock' : 'pause')}<b>${mmss(t.el)}</b><span>≈ ${Math.max(0, Math.round(t.left / 60))} min left</span>`;
  h.title = 'Lesson time ' + mmss(t.el) + ' · plan ≈ ' + Math.round(t.plan / 60) + ' min · this section ' + mmss(t.inPart) + ' / ≈ ' + mmss(t.curSec) + (t.over ? ' · running late' : '');
}
setInterval(() => { if (S.started) drawClock(); }, 1000);
function timeModal() {
  const t = timeInfo(), sc = curScreen(), gone = k => partIdx(k) < partIdx(sc.p);
  const opts = [];
  if (S.settings.optional && SCREENS.some(s => s.opt && !gone(s.p))) opts.push(['tmOpt', 'Skip optional activities', 'Reporting Verbs Challenge and other extras are left out.']);
  const red = STAGES.slice().reverse().filter(st => !gone(st.part) && eng.target(st.id) > 1);
  if (red.length) opts.push(['tmRounds', 'Reduce rounds', 'Unfinished practice goes down to ×1: ' + red.map(x => x.short).join(', ') + '. Finished work stays.']);
  if (!gone('s7') && S.settings.prepSec > 180) opts.push(['tmPrep', 'Shorter mission preparation', 'Breakout preparation: 3 minutes instead of ' + S.settings.prepSec / 60 + '.']);
  if (!gone('s8') && S.settings.presentSec > 25) opts.push(['tmPres', 'Shorten presentations', '25 seconds per team instead of ' + S.settings.presentSec + '.']);
  if (partIdx(sc.p) < partIdx('s9')) opts.push(['tmFinal', 'Move to the final', 'Go straight to “Back to Saturday”. Skipped sections are shown as skipped.']);
  opts.push(['tmGame', 'Go to Game Zone', 'End the core lesson here.']);
  modal(`<h2>Lesson time</h2><div class="tmg"><div><span>Elapsed</span><b>${mmss(t.el)}</b></div><div><span>Remaining (estimate)</span><b>≈ ${Math.round(t.left / 60)} min</b></div><div><span>Plan</span><b>≈ ${Math.round(t.plan / 60)} min</b></div><div><span>This section</span><b>${mmss(t.inPart)} / ≈ ${mmss(t.curSec)}</b></div></div>
    <div class="row wrap"><button class="btn ${clockRun() ? 'ghost' : 'pri'}" data-a="clockTog">${icon(clockRun() ? 'pause' : 'play')}<span>${clockRun() ? 'Pause lesson clock' : 'Resume lesson clock'}</span></button><button class="btn ghost" data-a="clockAdd" data-s="300">${icon('plus')}<span>Add 5 min to the plan</span></button></div>
    ${t.over ? `<p class="warnt">You are about ${Math.round((t.proj - t.plan) / 60)} min behind the plan. Priority: vocabulary → listening → grammar → speaking → breakout.</p>` : '<p class="muted">You are on time.</p>'}
    <h3>Save time</h3><div class="tmo">${opts.map(o => `<button class="btn ghost" data-a="${o[0]}"><b>${esc(o[1])}</b><em>${esc(o[2])}</em></button>`).join('')}</div>`, { label: 'Lesson time', wide: true });
}

/* ───────── іконки ───────── */
const IC = {
  prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  focus: '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3"/>',
  full: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', book: '<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2z"/><path d="M12 6v14"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>', vol: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h4v16H7zM14 4h4v16h-4z"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', skip: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9"/><path d="M3 3v6h6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>', bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="16" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>', award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>', layers: '<path d="M12 2l10 6-10 6L2 8z"/><path d="M2 16l10 6 10-6M2 12l10 6 10-6"/>',
  film: '<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>', gamepad: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><rect x="2" y="6" width="20" height="12" rx="6"/>',
  bird: '<path d="M3 14c5 0 8-2 10-6 1-3 5-4 7-1l2 1-2 1c0 7-5 11-11 11H4l4-3c-3 0-5-1-5-3z"/><path d="M16 8h.01"/>', door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18"/><path d="M15 12h.01"/>', compass: '<circle cx="12" cy="12" r="10"/><path d="M16 8l-2.5 5.5L8 16l2.5-5.5z"/>', headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"/>', sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>', pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  pot: '<path d="M7 4h10M8 4c0 3-3 4-3 9a7 7 0 0 0 14 0c0-5-3-6-3-9"/><path d="M6 13h12"/>', climb: '<path d="M4 21L20 3"/><circle cx="8" cy="7" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="10" cy="17" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',
  mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><circle cx="17" cy="5" r="2"/>', necklace: '<path d="M5 4c0 7 3 11 7 11s7-4 7-11"/><circle cx="12" cy="18" r="3"/><circle cx="7" cy="11" r="1"/><circle cx="17" cy="11" r="1"/>',
  robot: '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6M3 12v3M21 12v3"/><circle cx="12" cy="3" r="1"/>',
  spray: '<rect x="7" y="9" width="8" height="13" rx="2"/><path d="M9 9V6h4v3M15 4h.01M18 3h.01M18 6h.01M21 4h.01"/>', cake: '<path d="M4 21h16v-8H4zM4 16c2 1 4 1 5 0s3-1 4 0 4 1 7 0"/><path d="M12 13V9M12 6a1 1 0 0 1 0-2"/>',
  skate: '<path d="M3 15c3 1 15 1 18 0"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/>', ball: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2v20M5 5c3 3 3 11 0 14M19 5c-3 3-3 11 0 14"/>',
  guitar: '<path d="M19 2l3 3-6 6"/><path d="M14 9a4 4 0 0 0-5 1 3 3 0 0 0-4 4c-2 2-1 6 2 7s6 0 7-2a3 3 0 0 0 1-4 4 4 0 0 0 1-5z"/><circle cx="10" cy="14" r="1.5"/>',
  brush: '<path d="M18 2l4 4-9 9-4-4z"/><path d="M9 11c-3 0-5 2-5 5 0 2-2 3-2 3s4 1 6 0 4-3 4-5"/>', frame: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15" cy="8" r="2"/>',
  sofa: '<path d="M4 11V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4"/><path d="M2 13a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v6H2z"/><path d="M5 19v2M19 19v2"/>', heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>', cc: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M10 10a2 2 0 1 0 0 4M17 10a2 2 0 1 0 0 4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', side: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  stamp: '<path d="M5 22h14M5 18h14v-3a2 2 0 0 0-2-2h-3l1-6a3 3 0 1 0-6 0l1 6H7a2 2 0 0 0-2 2z"/>', mag: '<path d="M4 3h12l4 4v14H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>', flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>'
};
const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || IC.sparkle}</svg>`;

/* ───────── текст із розміткою ───────── */
const fmt = s => esc(s).replace(/\{\{(.+?)\}\}/g, '<mark>$1</mark>');
const plain = s => String(s).replace(/\{\{|\}\}/g, '');

/* ───────── показ / приховування ───────── */
const isOn = k => !!S.reveal[k];
function revealBtn(k, label, ic, opts) {
  opts = opts || {};
  return `<button class="rv ${opts.cls || ''} ${isOn(k) ? 'on' : ''}" data-a="rv" data-k="${esc(k)}" ${opts.hot ? `data-hot="${opts.hot}"` : ''} ${opts.off ? `data-off="${esc(opts.off)}" data-lab="${esc(label)}"` : ''} aria-expanded="${isOn(k)}">${icon(ic || 'eye')}<span>${esc(isOn(k) && opts.off ? opts.off : label)}</span></button>`;
}
const revealBox = (k, html, cls) => `<div class="rvbox ${cls || ''}" data-rvbox="${esc(k)}" ${isOn(k) ? '' : 'hidden'}>${html}</div>`;

/* ───────── медіа: файлу немає → запасне фото (fb) або спокійна картка з описом ───────── */
const MEDIA = CFG.MEDIA;
const MEDIA_OK = {};
const imgSrc = id => (MEDIA.images[id] || {}).src || '';
const fallbackHTML = id => { const m = MEDIA.images[id] || {}; return m.fb ? img(m.fb) : `<div class="noimg" role="img" aria-label="${esc(m.alt || '')}">${icon('camera')}<span>${esc(m.alt || '')}</span></div>`; };
function img(id, opts) {
  opts = opts || {};
  const m = MEDIA.images[id];
  if (!m || MEDIA_OK[id] === false) return fallbackHTML(id);
  /* фото ще може не бути → спершу запасне, без «битих» картинок */
  if (m.fb && MEDIA_OK[id] == null) { probe(id).then(ok => { if (ok) $$(`[data-fb="${id}"]`).forEach(d => { d.outerHTML = img(id, opts); }); }); return `<span class="fbw" data-fb="${id}">${img(m.fb, opts)}</span>`; }
  return `<img class="${opts.cls || 'ph'}" src="${esc(m.src)}" alt="${esc(opts.alt != null ? opts.alt : m.alt)}" data-mid="${id}" ${opts.eager ? '' : 'loading="lazy"'} decoding="async" ${opts.pos ? `style="object-position:${opts.pos}"` : ''} onerror="L19K.imgFail(this)">`;
}
function imgFail(el) { const id = el.dataset.mid; MEDIA_OK[id] = false; const d = document.createElement('div'); d.innerHTML = fallbackHTML(id); el.replaceWith(d.firstElementChild); }
const probing = {};
function probe(id) {
  if (MEDIA_OK[id] != null) return Promise.resolve(MEDIA_OK[id]);
  if (probing[id]) return probing[id];
  const m = MEDIA.images[id]; if (!m) return Promise.resolve(false);
  return (probing[id] = new Promise(res => { const im = new Image(); im.onload = () => { MEDIA_OK[id] = true; res(true); }; im.onerror = () => { MEDIA_OK[id] = false; res(false); }; im.src = m.src; }));
}
function probeAll() { return Promise.all(Object.keys(MEDIA.images).map(probe)); }
function probeUrl(src) { return fetch(src, { method: 'HEAD' }).then(r => r.ok).catch(() => null); }
const motionOff = () => !S.settings.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ───────── звуки (WebAudio, тихі) ───────── */
let AC = null;
function sfx(kind) {
  if (!S.settings.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime, g = AC.createGain(); g.connect(AC.destination);
    const tone = (f, s, d, type, v) => { const o = AC.createOscillator(); const gg = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; gg.gain.setValueAtTime(0, t0 + s); gg.gain.linearRampToValueAtTime(v || .1, t0 + s + .01); gg.gain.exponentialRampToValueAtTime(.0001, t0 + s + d); o.connect(gg); gg.connect(g); o.start(t0 + s); o.stop(t0 + s + d + .02); };
    if (kind === 'ok') { tone(660, 0, .16); tone(880, .09, .24); }
    else if (kind === 'no') tone(290, 0, .2, 'triangle', .07);
    else if (kind === 'ping') { tone(1046, 0, .14, 'sine', .08); tone(1318, .11, .18, 'sine', .06); }
    else if (kind === 'door') { tone(392, 0, .5, 'sine', .07); tone(587, .14, .6, 'sine', .06); tone(784, .3, .8, 'sine', .05); }
    else if (kind === 'chime') { tone(784, 0, .4, 'sine', .08); tone(988, .2, .5, 'sine', .06); }
    else if (kind === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .1, .35, 'triangle', .07));
    else if (kind === 'tick') tone(1200, 0, .03, 'square', .025);
  } catch (e) { /* без звуку */ }
}

/* ───────── тости й модальні вікна ───────── */
function toast(t, kind) {
  const d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = t;
  $('#toasts').appendChild(d); setTimeout(() => d.classList.add('out'), 2600); setTimeout(() => d.remove(), 3100);
}
let modalClose = null;
function modal(html, opts) {
  opts = opts || {};
  const w = $('#modal');
  w.innerHTML = `<div class="mwrap ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.label || 'Dialog')}"><button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>${html}</div>`;
  w.className = 'on'; modalClose = opts.onClose || null;
  const f = $('.mwrap [data-focus], .mwrap button:not(.mx), .mwrap input', w); if (f) setTimeout(() => f.focus(), 30);
  return $('.mwrap', w);
}
function closeModal() { const w = $('#modal'); if (!w.classList.contains('on')) return false; w.className = ''; w.innerHTML = ''; const c = modalClose; modalClose = null; if (c) c(); return true; }
function confirmBox(title, text, okLabel, fn) {
  const m = modal(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn danger" id="cOk">${esc(okLabel)}</button></div>`, { label: title });
  $('#cOk', m).onclick = () => { closeModal(); fn(); };
}
async function copyText(t, label) {
  try { await navigator.clipboard.writeText(t); toast((label || 'Copied') + ' ✓', 'ok'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast((label || 'Copied') + ' ✓', 'ok'); } catch (e2) { toast('Copy failed — select the text manually', 'warn'); } ta.remove(); }
}

/* ───────── таймер (ніколи не зупиняє активність автоматично) ───────── */
const T = { left: 0, total: 0, running: false, label: '', id: null, onEnd: null };
function timerSet(sec, label, onEnd) { timerStop(); T.left = T.total = sec; T.label = label || 'Timer'; T.onEnd = onEnd || null; drawTimer(); }
function timerStart() { if (T.running || T.left <= 0) return; T.running = true; const end = Date.now() + T.left * 1000; T.end = end; T.id = setInterval(() => {
  T.left = Math.max(0, Math.round((T.end - Date.now()) / 1000)); if (T.left === 30 && T.total > 59) sfx('tick');
  if (T.left <= 0) { T.left = 0; timerStop(); sfx('chime'); toast('Time’s up — finish your sentence', 'warn'); if (T.onEnd) T.onEnd(); }
  drawTimer(); }, 1000); drawTimer(); }
function timerStop() { T.running = false; clearInterval(T.id); T.id = null; drawTimer(); }
function timerAdd(s) { T.left = Math.max(0, T.left + s); T.end = (T.end || 0) + s * 1000; T.total = Math.max(T.total, T.left); drawTimer(); }
function timerEnd() { if (!T.total) return; T.left = 0; timerStop(); if (T.onEnd) T.onEnd(); drawTimer(); }
function timerReset() { timerStop(); T.left = T.total; drawTimer(); }
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function drawTimer() {
  const host = $('#timerChip'); if (host) {
    host.hidden = !T.total; host.classList.toggle('warn', T.left <= 30 && T.total > 59 && T.left > 0); host.classList.toggle('zero', T.total > 0 && T.left === 0); host.classList.toggle('run', T.running);
    host.innerHTML = `${icon('timer')}<b>${mmss(T.left)}</b><span>${esc(T.label)}</span>`;
  }
  $$('[data-timer-view]').forEach(el => { el.textContent = mmss(T.left); const b = el.closest('.tbig'); if (b) { b.classList.toggle('warn', T.left <= 30 && T.total > 59 && T.left > 0); b.classList.toggle('zero', T.total > 0 && T.left === 0); } });
  $$('[data-timer-bar]').forEach(el => { el.style.width = (T.total ? 100 * T.left / T.total : 0) + '%'; });
  $$('[data-a="tToggle"]').forEach(b => { b.innerHTML = T.running ? icon('pause') + '<span>Pause</span>' : icon('play') + `<span>${T.left < T.total && T.left > 0 ? 'Resume' : 'Start'}</span>`; });
}
function timerPanel(label) {
  return `<div class="tbig"><div class="tface"><span class="tl">${esc(label || T.label || 'Timer')}</span><b data-timer-view>${mmss(T.left)}</b><i><em data-timer-bar style="width:${T.total ? 100 * T.left / T.total : 0}%"></em></i></div>
    <div class="tbtns"><button class="btn pri" data-a="tToggle">${T.running ? icon('pause') + '<span>Pause</span>' : icon('play') + '<span>Start</span>'}</button><button class="btn ghost" data-a="tReset">${icon('reset')}<span>Reset</span></button>
<button class="btn ghost" data-a="tAdd" data-s="30">+30 s</button><button class="btn ghost" data-a="tEnd">${icon('check')}<span>End early</span></button></div></div>`;
}
function timerModal() {
  modal(`<h2>Timer</h2><div class="row wrap">${[30, 60, 120, 180, 240, 300, 420].map(s => `<button class="btn ghost sm" data-a="tPreset" data-s="${s}">${s < 60 ? s + ' s' : (s / 60) + ' min'}</button>`).join('')}<input class="inp tmin" id="tMin" type="number" min="0.5" max="60" step="0.5" placeholder="min" aria-label="Custom minutes"><button class="btn ghost sm" data-a="tCustom">Set</button></div>${timerPanel()}<p class="muted sm">The timer never stops an activity and never deletes notes.</p>`, { label: 'Timer' });
}

/* ───────── відео ───────── */
function videoBlock(vid, opts) {
  opts = opts || {};
  const v = MEDIA.videos[vid];
  return `<div class="vp" data-vp="${vid}"><video playsinline preload="metadata" poster="${esc(imgSrc(v.poster))}"><source src="${esc(v.src)}" type="video/mp4"></video><div class="vname" aria-hidden="true"></div>
    <button class="vbig" data-a="vPlay" aria-label="Play video">${icon('play')}</button>
    <div class="vctl"><button class="ib" data-a="vPlay" aria-label="Play or pause" title="Play / Pause">${icon('play')}</button><button class="ib" data-a="vReplay" aria-label="Replay" title="Replay">${icon('replay')}</button>
      <button class="ib" data-a="vMute" aria-label="Mute or unmute">${icon('vol')}</button><i class="vbar"><em></em></i><span class="vt">0:00</span>
      <button class="ib" data-a="vFull" aria-label="Fullscreen">${icon('full')}</button>${opts.skip !== false ? `<button class="btn ghost sm" data-a="vSkip">${icon('skip')}<span>Skip</span></button>` : ''}</div></div>`;
}
function bindVideos(root, opts) {
  $$('.vp[data-vp]', root).forEach(box => {
    const vid = box.dataset.vp, v = $('video', box), meta = MEDIA.videos[vid];
    let failed = false;
    const fail = () => {
      if (failed || !box.isConnected) return; failed = true;
      const d = document.createElement('div'); d.className = 'vp off';
      d.innerHTML = img(opts && opts.fallbackImg || meta.poster, { eager: true }) + `<div class="vnote">${icon('film')}<span>${esc(meta.desc)}</span><em class="tch">Missing file: ${esc(meta.src)}</em></div>`;
      box.replaceWith(d); if (opts && opts.onFail) opts.onFail(vid);
    };
    $('source', box).addEventListener('error', fail); v.addEventListener('error', fail);
    const sync = () => { if (!box.isConnected) return; box.classList.toggle('playing', !v.paused); const b = $$('[data-a="vPlay"]', box)[1]; if (b) b.innerHTML = icon(v.paused ? 'play' : 'pause'); $('[data-a="vMute"]', box).innerHTML = icon(v.muted ? 'mute' : 'vol'); };
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    v.addEventListener('timeupdate', () => { if (!box.isConnected) return; const q = v.currentTime > .15 && (meta.who || []).find(x => v.currentTime >= x.a && v.currentTime < x.b), sb = $('.vname', box); if (sb && sb.textContent !== (q ? q.t : '')) { sb.textContent = q ? q.t : ''; sb.classList.remove('in'); void sb.offsetWidth; sb.classList.add('in'); } const e = $('.vbar em', box); if (e && v.duration) e.style.width = (100 * v.currentTime / v.duration) + '%'; $('.vt', box).textContent = mmss(Math.floor(v.currentTime)) + ' / ' + mmss(Math.floor(v.duration || 0)); });
    v.addEventListener('ended', () => { sync(); box.classList.add('ended'); if (opts && opts.onEnd) opts.onEnd(vid); });
    $('.vbar', box).addEventListener('click', e => { if (!v.duration) return; const r = e.currentTarget.getBoundingClientRect(); v.currentTime = v.duration * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); });
    box._v = v;
  });
}
function vAct(a, btn) {
  const box = btn.closest('.vp'); const v = box && box._v; if (!v) return;
  if (a === 'vPlay') { if (v.paused) { box.classList.remove('ended'); v.play().catch(() => toast('Press play again', 'warn')); } else v.pause(); }
  if (a === 'vReplay') { v.currentTime = 0; box.classList.remove('ended'); v.play().catch(() => {}); }
  if (a === 'vMute') { v.muted = !v.muted; $('[data-a="vMute"]', box).innerHTML = icon(v.muted ? 'mute' : 'vol'); }
  if (a === 'vFull') fullscreen(box);
}
function stopMedia() { $$('#view video, audio').forEach(v => { try { v.pause(); } catch (e) { /* */ } }); try { speechSynthesis.cancel(); } catch (e) { /* */ } }
function fullscreen(el) {
  const d = document;
  if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const t = el || d.documentElement; const f = t.requestFullscreen || t.webkitRequestFullscreen; if (f) f.call(t).catch && f.call(t).catch(() => toast('Fullscreen is not supported here', 'warn'));
}

/* ───────── читачі повідомлень (по черзі між присутніми) ───────── */
function reader(key) {
  const act = eng.active(); if (!act.length) return null;
  let sid = S.readers[key];
  if (!sid || !act.find(s => s.id === sid)) { sid = act[S.rIdx % act.length].id; S.rIdx++; S.readers[key] = sid; save(); }
  return eng.byId(sid);
}
function nextReader(key) { const act = eng.active(); if (!act.length) return; const i = act.findIndex(s => s.id === S.readers[key]); S.readers[key] = act[(i + 1) % act.length].id; save(); }
function readerChip(key, label) {
  const r = reader(key); if (!r) return '';
  return `<span class="rdr"><span class="rk">${esc(label || 'Reader')}</span><b>${esc(r.name)}</b><button class="ib xs tch" data-a="nextReader" data-k="${esc(key)}" title="Another student" aria-label="Choose another student">${icon('shuffle')}</button></span>`;
}

/* ───────── навігація ───────── */
let lastScr = null;
/* перейшли далі, не закінчивши етап → «Skipped», ніколи не «Completed» */
function leaveMarks(toPart) {
  const a = partIdx(curScreen().p), b = partIdx(toPart);
  if (b > a && toPart !== 'games') PARTS.slice(Math.max(1, a), b).forEach(p => { if (!partInfo(p.k).done) S.marks[p.k] = 'skipped'; });
}
function go(id, opts) {
  if (idxOf(id) < 0) return;
  if (id !== 'setup' && !S.started) { toast('Press START LESSON first', 'warn'); return; }
  stopMedia();
  const sc = SCREENS[idxOf(id)];
  if (S.scr !== 'setup') leaveMarks(sc.p);
  if (S.marks[sc.p] === 'skipped') delete S.marks[sc.p];
  if (T.total && !T.running && /^(Preparation|Presenting|Speaking)/.test(T.label) && sc.p !== 's7' && sc.p !== 's8') { T.left = T.total = 0; T.label = ''; }
  S.scr = id; S.visited[id] = 1; if (id !== 'setup') S.resumeAt = id;
  if (id === 's9-end') S.ended = true;
  if (id !== 'setup' && sc.p !== 'games' && !clockRun() && !S.clock.manual) clockToggle(true);
  if (sc.p === 'games' && clockRun()) clockToggle(false);
  save(); draw(true);
  if (!(opts && opts.keepScroll)) { $('#stage').scrollTop = 0; try { $('#view').focus({ preventScroll: true }); } catch (e) { /* */ } }
}
function step(d) { let i = idxOf(S.scr) + d; while (i > 0 && i < SCREENS.length && !onRoute(SCREENS[i])) i += d; return i >= 0 && i < SCREENS.length ? SCREENS[i].id : null; }
function next() { const v = VIEWS[S.scr]; if (v && v.next && v.next() === false) return; const id = step(1); if (id) go(id); }
function prev() { const v = VIEWS[S.scr]; if (v && v.prev && v.prev() === false) return; const id = step(-1); if (id) go(id); }
function skipStage() { const p = curScreen().p; const i = SCREENS.findIndex((s, k) => k > idxOf(S.scr) && s.p !== p && onRoute(s)); if (i < 0) return; const done = partInfo(p).done; go(SCREENS[i].id); if (!done) toast('“' + partOf(p).t + '” is marked as skipped'); }

/* ───────── малювання ───────── */
function draw(full) {
  const b = document.body;
  b.classList.toggle('focus', !!S.focus); b.classList.toggle('pre', !S.started); b.classList.toggle('sideoff', !!S.sideOff); b.classList.toggle('panelon', !!S.panel && !S.focus); b.classList.toggle('still', motionOff());
  b.dataset.scr = S.scr; b.dataset.part = curScreen().p; b.classList.toggle('scene', !!curScreen().scene);
  drawTop(); drawSide(); drawCtrl();
  const v = VIEWS[S.scr], host = $('#view');
  if (full !== false || lastScr !== S.scr) {
    const same = lastScr === S.scr; host.innerHTML = v ? v.render() : `<p>Missing screen ${esc(S.scr)}</p>`;
    host.className = 'view v-' + S.scr + (same ? ' same' : '');
    if (v && v.bind) v.bind(host);
    lastScr = S.scr;
  }
  drawTimer(); drawPanel(); drawClock();
}
const rerender = () => draw(true);
function drawTop() {
  const sc = curScreen(), part = partOf(sc.p);
  $('#crumb').innerHTML = `<span class="ck">${part.n && part.n <= LAST ? 'Scene ' + part.n + ' · ' : ''}${esc(part.t)}</span><b>${esc(sc.title)}</b>`;
  $('#mtrack').innerHTML = CH.map(p => { const i = partInfo(p.k); return `<i class="${i.status}" title="Scene ${p.n} — ${i.label}"></i>`; }).join('') + `<span>${chaptersDone()}/${LAST}</span>`;
  const c = sc.eng && eng.current(sc.eng), wh = $('#whoNow'); wh.hidden = !c; if (c) wh.innerHTML = `${icon('mic')}<b>${esc(c.name)}</b>`;
  const sync = $('#syncTag');
  sync.innerHTML = bridgeOn() ? `<span class="tag ok" title="Progress is synced with the Advanced Kids platform">${icon('link')} Group ${esc(window.AKBridge.P.groupNumber || '')}</span>`
    : `<span class="tag" title="Saved in this browser">${S.group ? 'Group ' + esc(S.group) : 'Local'}</span>`;
  $('#attBtn').innerHTML = icon('users') + `<span class="lbl">${eng.active().length}</span>`;
  $('#sndBtn').innerHTML = icon(S.settings.sound ? 'vol' : 'mute');
}
const ST_IC = { completed: 'check', current: 'play', skipped: 'skip', notstarted: '' };
function drawSide() {
  const sc = curScreen(), tot = eng.totals();
  const row = p => {
    const i = p.n <= LAST ? partInfo(p.k) : null, subs = SCREENS.filter(s => s.p === p.k), cur = sc.p === p.k, open = !i || opened(p.k);
    return `<li class="${cur ? 'cur' : ''} ${i ? i.status : ''} ${open ? '' : 'shut'}"><button class="sn" data-a="goto" data-s="${subs[0].id}" title="${esc(p.t)}" ${cur ? 'aria-current="step"' : ''}><i>${i && ST_IC[i.status] ? icon(ST_IC[i.status]) : i ? p.n : icon('gamepad')}</i>
      <span><b>${open ? esc(p.t) : 'Scene ' + p.n}</b><em>${!i ? 'After the lesson' : open ? i.label + (i.detail ? ' · ' + i.detail : '') : 'Not opened yet'}</em></span><u>${p.k === 'games' ? p.min : Math.max(1, Math.round(partSec(p.k) / 60))}′</u></button>
      ${cur && subs.length > 1 ? `<div class="subs">${subs.map(s => `<button class="ss ${s.id === sc.id ? 'cur' : ''} ${onRoute(s) ? '' : 'offr'}" data-a="goto" data-s="${s.id}">${esc(s.title)}${s.opt ? ' <small>optional</small>' : ''}</button>`).join('')}</div>` : ''}</li>`;
  };
  $('#side').innerHTML = `
    <div class="minij"><b>Saturday Replay</b><ol class="tlm"><li class="mta ${S.explored.a ? 'on' : ''}">A · ${S.explored.a ? 'explored' : 'not explored'}</li><li class="mtb ${S.explored.b ? 'on' : ''}">B · ${S.explored.b ? 'explored' : 'not explored'}</li><li class="mtc ${S.ended ? 'on' : ''}">C · ${S.ended ? 'unlocked' : 'locked'}</li></ol><span>${chaptersDone()} of ${LAST} scenes · ${tot.done}/${tot.total} tasks</span></div>
    <nav aria-label="Lesson scenes"><ol class="snav">${PARTS.filter(p => p.n).map(row).join('')}</ol></nav>
    <div class="sfoot"><button class="btn ghost sm" data-a="skipStage" ${sc.p === 'setup' || sc.p === 'games' ? 'disabled' : ''}>${icon('skip')}<span>Skip this section</span></button>
      <button class="btn ghost sm" data-a="overview">${icon('home')}<span>Lesson Overview</span></button>
      <button class="btn ghost sm" data-a="goto" data-s="setup">${icon('users')}<span>Teacher Setup</span></button></div>`;
}
function drawCtrl() {
  const sc = curScreen(), nx = step(1), v = VIEWS[S.scr];
  $('#prevBtn').disabled = idxOf(S.scr) <= 0;
  const nb = $('#nextBtn');
  nb.innerHTML = `<span>${esc(v && v.nextLabel ? v.nextLabel() : nx ? 'Next' : 'End')}</span>${icon('next')}`;
  nb.disabled = !nx || S.scr === 'setup';
  const subs = SCREENS.filter(s => s.p === sc.p && (onRoute(s) || s.id === sc.id));
  $('#dots').innerHTML = sc.p === 'setup' ? '' : subs.map(s => `<button class="dot ${s.id === sc.id ? 'on' : ''} ${S.visited[s.id] ? 'seen' : ''}" data-a="goto" data-s="${s.id}" aria-label="${esc(s.title)}" title="${esc(s.title)}"></button>`).join('');
}

/* ───────── панель вчителя (Now · Tasks · Bank · Session) ───────── */
let tab = 'now', peek = {};
function openPanel(t) { if (t) tab = t; S.panel = true; if (S.focus) S.focus = false; save(); draw(false); }
function closePanel() { if (!S.panel || S.focus) return false; S.panel = false; save(); draw(false); return true; }
const peekRow = (k, label, html) => html ? `<div class="pk"><button class="rv xs ${peek[k] ? 'on' : ''}" data-a="peek" data-k="${k}">${icon('eye')}<span>${esc(label)}</span></button>${peek[k] ? `<div class="rvbox">${html}</div>` : ''}</div>` : '';
function nowTab() {
  const sc = curScreen(), n = NOTES[sc.id] || { en: [], ua: [] }, st = sc.eng ? stageOf(sc.eng) : null, c = st && eng.current(st.id);
  const last = c ? c.tid : ''; if (peek.id !== last) peek = { id: last, notes: peek.notes };
  const study = eng.active().map(s => { const x = eng.studentStats(s.id), ok = x.reduce((a, y) => a + y.done, 0), sk = x.reduce((a, y) => a + y.skipped, 0), need = x.reduce((a, y) => a + y.done + y.skipped + y.pending, 0);
    return `<li class="${c && c.sid === s.id ? 'cur' : ''}"><button ${st && c ? `data-a="giveTo" data-st="${st.id}" data-sid="${s.id}" title="Give the current task to ${esc(s.name)}"` : 'disabled'}><b>${esc(s.name)}</b><i><em style="width:${need ? 100 * ok / need : 0}%"></em></i><span>${ok}/${need}${sk ? ` · ${sk} skipped` : ''}</span></button></li>`; }).join('');
  let ctl = '';
  if (st) { const sm = eng.stageSummary(st.id);
    ctl = `<div class="pnow"><span class="sk">Now answering</span><b>${c ? esc(c.name) : 'All done'}</b><span class="muted sm">${esc(st.short)} · ${sm.students} × ${sm.mult} = ${sm.total} · ${sm.ok} done · ${sm.left} left${sm.skipped ? ' · ' + sm.skipped + ' skipped' : ''}</span>
      ${sm.short ? `<p class="warnt sm">${sm.short} more unique task(s) needed — see Teacher Setup.</p>` : ''}
      <div class="row wrap"><span class="step"><button class="ib xs" data-a="pMult" data-st="${st.id}" data-d="-1" aria-label="Fewer tasks">${icon('minus')}</button><b>×${sm.mult}</b><button class="ib xs" data-a="pMult" data-st="${st.id}" data-d="1" aria-label="More tasks">${icon('plus')}</button></span>
        ${c ? `<button class="btn ok xs" data-a="tDone" data-st="${st.id}">${icon('check')}<span>Done</span></button><button class="btn ghost xs" data-a="tSkip" data-st="${st.id}">${icon('skip')}<span>Skip</span></button>` : ''}</div>
      ${c ? peekRow('ans', 'Expected answer', esc(answerText(st.id, c.t)).replace(/^(Answer|Possible): /, '')) + peekRow('hint', 'Hint', esc(hintFor(c.t))) + peekRow('fu', 'Follow-up question', esc(followFor(st.id, c.t))) : ''}</div>`; }
  const nt = `<ul class="notes">${n.en.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${n.ua.length ? `<ul class="notes ua" lang="uk">${n.ua.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  return `${ctl}<div class="pk">${`<button class="rv xs ${peek.notes ? 'on' : ''}" data-a="peek" data-k="notes">${icon('book')}<span>Teacher Notes${n.min ? ' · ' + esc(n.min) : ''}</span></button>${peek.notes ? nt : ''}`}</div>
    <h4>Students</h4><ul class="pstud">${study}</ul>
    <button class="btn ghost sm" data-a="attendance">${icon('users')}<span>Change attendance</span></button>
    <h4>Timer</h4><div class="row wrap">${[30, 45, 60, 240].map(s => `<button class="btn ghost xs" data-a="tPreset" data-s="${s}">${s < 60 ? s + ' s' : s / 60 + ' min'}</button>`).join('')}<button class="btn ghost xs" data-a="timer">Open</button></div>
    ${sc.p !== 'setup' && sc.p !== 'games' ? `<h4>This section</h4><button class="btn ghost sm" data-a="markStage">${icon('check')}<span>${partInfo(sc.p).done ? (S.marks[sc.p] === 'done' ? 'Undo “completed”' : 'Completed ✓') : 'Mark section completed'}</span></button>` : ''}
    <p class="muted sm">Keys: → Next · ← Previous · F Focus · H Hint · A Answer · T Translation</p>`;
}
const wordOf = id => L.words.find(w => w.id === id);
function hintFor(t) { if (t.hint) return t.hint; if (t.word) return 'Meaning: ' + wordOf(t.word).def; if (/^gr/.test(t.id || '')) return t.type === 'fix' ? 'Look at the verb after could / would — or at say / tell.' : 'Change the person (I → he / she) and move the verb one step back in time.'; return ''; }
const FOLLOW = { warmup: ['Why?', 'Can you tell us more?'], vocab: ['Is it true about you?', 'Can you make your own sentence with it?', 'Why?'], listening: ['Which words helped you?', 'Would you feel the same as Leo?'], grammar: L.peerCheck, speaking: ['Why?', 'Would Leo choose the same?'] };
const followFor = (st, t) => t.fu || FOLLOW[st][[...t.id].reduce((a, c) => a + c.charCodeAt(0), 0) % FOLLOW[st].length];
function drawPanel() {
  const p = $('#panel'); p.setAttribute('aria-hidden', String(!S.panel || S.focus)); if (!S.panel || S.focus) { p.innerHTML = ''; return; }
  const tabs = [['now', 'Now'], ['tasks', 'Tasks'], ['bank', 'Task bank'], ['session', 'Session']], sc = curScreen();
  let h = '';
  if (tab === 'now') h = nowTab();
  else if (tab === 'tasks') h = STAGES.map(st => { const sm = eng.stageSummary(st.id), q = eng.queue(st.id);
    return `<details ${st.id === sc.eng ? 'open' : ''}><summary><b>${st.short}</b> <span class="muted">${sm.ok}/${sm.done + sm.left}${sm.skipped ? ' · ' + sm.skipped + ' skipped' : ''}</span>${sm.short ? ` <span class="warnt">${sm.short} missing</span>` : ''}</summary><table class="tq"><tbody>${eng.active().map(s => `<tr><th>${esc(s.name)}</th><td>${eng.doneOf(st.id, s.id).map(t => { const v = S.eng.done[st.id][t]; return `<span class="tp ${v.res === 'skip' ? 'sk' : 'ok'}" title="${esc(taskLabel(st.id, t))}">${v.res === 'skip' ? '–' : '✓'} ${esc(t)}</span>`; }).join('')}${q.filter(x => x.sid === s.id).map(x => `<span class="tp" title="${esc(taskLabel(st.id, x.tid))}">${esc(x.tid)}${x.x ? '+' : ''}</span>`).join('')}</td><td><button class="btn ghost xs" data-a="addExtra" data-st="${st.id}" data-sid="${s.id}" title="Add an optional task" aria-label="Add an optional task for ${esc(s.name)}">${icon('plus')}</button></td></tr>`).join('')}</tbody></table><button class="btn ghost xs" data-a="goto" data-s="${st.scr}">Open</button></details>`; }).join('') + '<p class="muted sm">✓ done · – skipped · + optional (not counted in N × R).</p>';
  else if (tab === 'bank') { const st = S.bankTab || sc.eng || 'vocab', q = eng.queue(st), state = t => S.eng.done[st][t.id] ? (S.eng.done[st][t.id].res === 'skip' ? 'skipped' : 'done') : q.find(x => x.tid === t.id) ? 'assigned' : 'free';
    h = `<div class="seg">${STAGES.map(x => `<button class="${x.id === st ? 'on' : ''}" data-a="bankTab" data-st="${x.id}">${x.short}</button>`).join('')}</div><ol class="bank">${eng.avail(st).map(t => `<li class="${state(t)}"><b>${esc(taskLabel(st, t.id))}</b>${t.custom ? '<span class="tier">your task</span>' : ''}<span class="ans">${esc(answerText(st, t))}</span>${state(t) === 'free' ? `<button class="btn ghost xs" data-a="useTask" data-st="${st}" data-tid="${t.id}">Use next</button>` : `<em>${state(t)}</em>`}</li>`).join('')}</ol><button class="btn ghost sm" data-a="addCustom" data-st="${st}">${icon('plus')}<span>Add your own task</span></button>`; }
  else h = `<h4>Sections</h4><ul class="mst">${CH.map(m => { const i = partInfo(m.k); return `<li class="${i.status}"><button data-a="goto" data-s="${SCREENS.find(s => s.p === m.k).id}">${esc(m.t)}</button><em>${i.label}${i.detail ? ' ' + i.detail : ''}</em></li>`; }).join('')}</ul>
      <h4>Lesson</h4><div class="col"><button class="btn ghost sm" data-a="quickFinish">${icon('flag')}<span>Quick Finish → Back to Saturday</span></button>
      <button class="btn ghost sm" data-a="markComplete">${icon('check')}<span>${S.completed ? 'Lesson 19 completed ✓ (undo)' : 'Mark Lesson 19 as completed'}</span></button>
      ${bridgeOn() ? `<button class="btn ghost sm" data-a="bridgeFinish">${icon('flag')}<span>Finish lesson on the platform…</span></button>` : ''}
      <button class="btn ghost sm" data-a="restartStage">${icon('reset')}<span>Restart this section</span></button>
      <button class="btn danger sm" data-a="restartLesson">${icon('trash')}<span>Reset Lesson</span></button>${bridgeOn() ? '' : `<button class="btn ghost sm" data-a="newSession">${icon('plus')}<span>Start New Session</span></button>`}</div>
      <p class="muted sm">${bridgeOn() ? 'Synced with the Advanced Kids platform.' : 'Saved in this browser, separately for each group. For cloud sync start the lesson from Teacher Dashboard.'}</p>
      <h4>Media check</h4><div id="mediaList">${mediaList()}</div>
      <h4>Teacher-Led Mode</h4><p class="muted sm">Students answer orally while you share the screen in Zoom. You enter the votes. Live sync with students’ phones is not connected in this version.</p>
      <p class="muted sm"><a href="lesson-19-v1.html" target="_blank" rel="noopener">Previous version of Lesson 19</a> (with the old phone live room) is kept unchanged.</p>`;
  p.innerHTML = `<div class="dtabs">${tabs.map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-a="dtab" data-t="${k}">${t}</button>`).join('')}<button class="ib" data-a="panel" aria-label="Close teacher panel">${icon('x')}</button></div><div class="dbody">${h}</div>`;
}
const AV_OK = {};
function mediaList() {
  const rows = Object.values(MEDIA.videos).concat(Object.values(MEDIA.audio)).map(v => [v.src, AV_OK[v.src]]), seen = new Set();
  Object.entries(MEDIA.images).forEach(([k, v]) => { if (!seen.has(v.src)) { seen.add(v.src); rows.push([v.src, MEDIA_OK[k]]); } });
  const miss = rows.filter(r => r[1] === false);
  return `<p class="muted sm">${miss.length ? miss.length + ' file(s) not added yet — the lesson shows a fallback instead. Put a file with the same name into the folder; no code changes needed.' : 'All media files found.'}</p><ul class="mfiles">${miss.map(r => `<li><code>${esc(r[0])}</code></li>`).join('')}</ul>`;
}
function checkAV() { return Promise.all(Object.values(MEDIA.videos).concat(Object.values(MEDIA.audio)).map(v => probeUrl(v.src).then(r => { AV_OK[v.src] = r === null ? undefined : r; }))); }
function taskLabel(st, tid) { const t = eng.task(st, tid); return t ? (t.t ? t.t + ': ' : '') + t.q : tid; }
function answerText(st, t) { const a = t.pa || t.full || (Array.isArray(t.a) ? t.a.join(' … ') : t.a); return a ? (st === 'speaking' || st === 'warmup' || t.type === 'open' ? 'Possible: ' : 'Answer: ') + a : ''; }
function customGroups() { try { return JSON.parse(localStorage.getItem('ak_l19_groups') || '[]'); } catch (e) { return []; } }

/* ───────── відвідуваність ───────── */
function attendance() {
  if (bridgeOn()) {
    const P = window.AKBridge.P; const draft = P.roster.map(s => Object.assign({}, s));
    const m = modal(`<h2>Who is here today?</h2><p class="muted">Group ${esc(P.groupNumber || '')} · synced with the platform. Completed tasks stay; only unfinished tasks are redistributed.</p>
      <div class="att">${draft.map((s, i) => `<label class="chk big"><input type="checkbox" data-i="${i}" ${s.present ? 'checked' : ''}> ${esc(s.name)}</label>`).join('')}</div>
      <div class="row end"><button class="btn pri" id="attOk">Apply</button></div>`, { label: 'Attendance' });
    $('#attOk', m).onclick = () => { $$('input[data-i]', m).forEach(c => { const s = draft[+c.dataset.i]; s.present = c.checked; s.status = c.checked ? (s.status === 'absent' ? 'present' : s.status || 'present') : 'absent'; }); closeModal(); window.AKBridge.applyRoster(draft); };
    return;
  }
  const drawA = () => `<h2>Who is here today?</h2><p class="muted">Completed tasks stay. Only unfinished tasks are redistributed — the lesson is not reset.</p>
    <div class="att">${eng.all().map(s => `<div class="arow"><label class="chk big"><input type="checkbox" data-a="attTog" data-sid="${s.id}" ${s.active ? 'checked' : ''}></label>
      <input class="inp" value="${esc(s.name)}" data-sid="${s.id}" aria-label="Student name" maxlength="24"><span class="muted sm">${STAGES.reduce((a, st) => a + eng.doneOf(st.id, s.id).length, 0)} done</span></div>`).join('')}</div>
    <div class="row"><input class="inp" id="newName" placeholder="Add a student (name)" maxlength="24"><button class="btn ghost sm" data-a="attAdd">${icon('plus')}<span>Add</span></button></div>
    <div class="row end"><button class="btn pri" data-a="mclose">Done</button></div>`;
  const m = modal(drawA(), { label: 'Attendance', onClose: () => { rerender(); } });
  m.addEventListener('change', e => { const t = e.target; if (t.matches('input.inp[data-sid]')) eng.rename(t.dataset.sid, t.value); });
  ACT.attTog = el => { if (!eng.setActive(el.dataset.sid, el.checked)) { el.checked = !el.checked; toast('Maximum 12 present students', 'warn'); } toast('Only unfinished tasks were redistributed'); };
  ACT.attAdd = () => { const v = $('#newName').value.trim(); if (!v) return; if (!eng.addStudent(v)) return toast('Maximum 12 present students', 'warn'); m.innerHTML = `<button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>` + drawA(); };
}

/* ───────── дії ───────── */
const ACT = {
  goto: el => { document.body.classList.remove('sideopen'); go(el.dataset.s); }, next, prev, skipStage,
  focus: () => { S.focus = !S.focus; save(); draw(false); },
  sidebar: () => { if (innerWidth <= 960) { document.body.classList.toggle('sideopen'); return; } S.sideOff = !S.sideOff; save(); draw(false); },
  panel: () => { if (!closePanel()) openPanel(); },
  full: () => fullscreen(),
  dtab: el => { tab = el.dataset.t; drawPanel(); if (tab === 'session') Promise.all([checkAV(), probeAll()]).then(() => { const m = $('#mediaList'); if (m) m.innerHTML = mediaList(); }); },
  peek: el => { peek[el.dataset.k] = !peek[el.dataset.k]; drawPanel(); },
  bankTab: el => { S.bankTab = el.dataset.st; drawPanel(); },
  mclose: () => closeModal(),
  sound: () => { S.settings.sound = !S.settings.sound; save(); drawTop(); },
  attendance: () => attendance(),
  timer: () => timerModal(),
  tToggle: () => { if (T.running) timerStop(); else { if (!T.total) timerSet(60, 'Timer'); timerStart(); } },
  tReset: () => timerReset(), tAdd: el => timerAdd(+el.dataset.s), tEnd: () => timerEnd(),
  tPreset: el => { timerSet(+el.dataset.s, 'Timer'); timerStart(); },
  tCustom: () => { const v = parseFloat(($('#tMin') || {}).value); if (!(v > 0 && v <= 60)) return toast('Enter 0.5–60 minutes', 'warn'); timerSet(Math.round(v * 60), T.label || 'Timer'); },
  rv: el => { const k = el.dataset.k; S.reveal[k] = !S.reveal[k]; save(); const on = S.reveal[k]; $$(`[data-rvbox="${CSS.escape(k)}"]`).forEach(b => { b.hidden = !on; });
    $$(`[data-a="rv"][data-k="${CSS.escape(k)}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); if (b.dataset.off) $('span', b).textContent = on ? b.dataset.off : b.dataset.lab; });
    const v = VIEWS[S.scr]; if (v && v.onReveal) v.onReveal(k, on); },
  nextReader: el => { nextReader(el.dataset.k); rerender(); },
  vPlay: el => vAct('vPlay', el), vReplay: el => vAct('vReplay', el), vMute: el => vAct('vMute', el), vFull: el => vAct('vFull', el), vSkip: () => next(),
  addExtra: el => { const id = eng.addExtra(el.dataset.st, el.dataset.sid); toast(id ? 'Optional task added for ' + eng.nameOf(el.dataset.sid) : 'No unused tasks left in this bank', id ? 'ok' : 'warn'); rerender(); },
  useTask: el => { const c = eng.current(el.dataset.st), sid = c ? c.sid : (eng.active()[0] || {}).id; if (!sid) return; eng.addExtra(el.dataset.st, sid, el.dataset.tid); toast('Added as the next optional task'); rerender(); },
  giveTo: el => { eng.reassign(el.dataset.st, el.dataset.sid); rerender(); },
  pMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + +el.dataset.d); rerender(); },
  markStage: () => { const k = curScreen().p; if (S.marks[k] === 'done') delete S.marks[k]; else if (partInfo(k).done) return; else S.marks[k] = 'done'; save(); draw(false); },
  quickFinish: () => confirmBox('Quick Finish?', 'Go straight to “Back to Saturday”. Finished work stays; every section you leave out is marked as skipped.', 'Go to the final', () => go('s9-rewind')),
  restartStage: () => {
    const p = curScreen().p;
    confirmBox('Restart this section?', 'Answers and tasks of “' + partOf(p).t + '” will be cleared. Other sections stay.', 'Restart section', () => {
      const ids = SCREENS.filter(s => s.p === p);
      ids.forEach(s => { delete S.visited[s.id]; if (s.eng) { ['done', 'retired'].forEach(k => { S.eng[k][s.eng] = {}; }); S.eng.hist[s.eng] = []; S.eng.extra[s.eng] = []; delete S.eng.shown[s.eng]; eng.rebuild(s.eng); Object.keys(S.reveal).forEach(k => { if (k.startsWith(s.eng + ':')) delete S.reveal[k]; }); eng.stages.find(x => x.id === s.eng).bank.forEach(t => { Object.keys(S.pick).concat(Object.keys(S.typed)).forEach(id => { if (eng.base(id) === t.id) { delete S.pick[id]; delete S.typed[id]; } }); }); } });
      delete S.marks[p]; Object.keys(S.line).forEach(k => { if (ids.some(s => s.id === k)) delete S.line[k]; });
      if (p === 's1') { S.chatN = 1; S.votes.pred = {}; delete S.voteDone.pred; } if (p === 's3') { S.explored = { a: false, b: false }; S.order = []; S.tl = null; } if (p === 's4') { S.heard = { a: false, b: false }; S.unlocked = false; }
      if (p === 's6') { S.sides = {}; S.cardOpen = null; } if (p === 's7') { S.teams = null; S.plans = {}; S.ready = {}; } if (p === 's8') { S.presented = {}; S.presentIdx = 0; S.solVotes = {}; } if (p === 's9') { S.ended = false; S.firstPick = null; S.votes.first = {}; }
      save(); go(ids[0].id);
    });
  },
  restartLesson: () => confirmBox('Reset the whole lesson?', 'All progress of Lesson 19 for ' + (S.group ? 'Group ' + S.group : 'this session') + ' will be deleted: tasks, story decisions and team plans. Student names stay. Other groups and lessons are not affected.', 'Reset Lesson', () => reset(true)),
  newSession: () => confirmBox('Start a new session?', 'A clean start without a group and names. ' + (S.group ? 'Group ' + S.group + ' keeps its saved progress — choose the group again to continue.' : 'The current session has no group, so its progress will be deleted.'), 'Start New Session', () => { saveNow(); reset(false); }),
  markComplete: () => { S.completed = !S.completed; S.completedAt = S.completed ? Date.now() : null; save(); rerender(); toast(S.completed ? 'Lesson 19 is completed for ' + (S.group ? 'Group ' + S.group : 'this session') : 'Marked as not completed'); },
  bridgeFinish: () => { if (window.AKBridge) window.AKBridge.finish(); }
};
Object.assign(ACT, {
  clock: () => timeModal(),
  clockTog: () => { S.clock.manual = clockRun(); clockToggle(); timeModal(); },
  clockAdd: el => { S.planMin = (S.planMin || estimate().min) + +el.dataset.s / 60; save(); drawClock(); timeModal(); },
  tmOpt: () => { S.settings.optional = false; save(); closeModal(); toast('Optional activities are off'); draw(false); },
  tmRounds: () => { const gone = k => partIdx(k) < partIdx(curScreen().p); STAGES.forEach(st => { if (!gone(st.part) && eng.target(st.id) > 1) eng.setMult(st.id, 1); }); closeModal(); toast('Unfinished practice is now ×1. Finished work stays.'); rerender(); },
  tmPrep: () => { S.settings.prepSec = 180; save(); closeModal(); toast('Mission preparation: 3 minutes'); draw(false); },
  tmPres: () => { S.settings.presentSec = 25; save(); closeModal(); toast('Presentations: 25 seconds per team'); draw(false); },
  tmFinal: () => { closeModal(); go('s9-rewind'); },
  tmGame: () => { closeModal(); go('gz'); }
});
function reset(keep) {
  const students = eng.all().map(s => ({ name: s.name, active: s.active, akId: s.akId, auto: s.auto })), pend = { students, preset: S.eng.preset, mult: Object.assign({}, S.eng.mult) };
  const f = FRESH(); if (keep) Object.assign(f, { group: S.group, settings: S.settings, platform: S.platform, presetMapped: S.presetMapped });
  if (keep) try { localStorage.setItem('ak_l19_pending', JSON.stringify(pend)); } catch (e) { /* */ }
  saveBlocked = true; localStorage.setItem(KEY, JSON.stringify(f)); if (keep && S.group && !bridgeOn()) localStorage.setItem(groupKey(S.group), JSON.stringify(f));
  location.reload();
}

/* ───────── події ───────── */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.tagName === 'INPUT' && el.type !== 'checkbox' && el.type !== 'radio') return;
  const a = el.dataset.a; const fn = ACT[a];
  if (fn) { if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault(); fn(el, e); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) { if (e.key === 'Escape') t.blur(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'Escape') { if (closeModal()) return; if (closePanel()) return; if (S.focus) { S.focus = false; save(); draw(false); } return; }
  if ($('#modal').classList.contains('on')) return;
  if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); if (S.scr !== 'setup') next(); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); }
  else if (k === 'f' || k === 'F') ACT.focus();
  else if (k === 'h' || k === 'H') clickHot('h');
  else if (k === 'a' || k === 'A') clickHot('a');
  else if (k === 't' || k === 'T') clickHot('t');
});
function clickHot(h) { const b = $(`#view [data-hot="${h}"]`) || $(`#modal [data-hot="${h}"]`); if (b) b.click(); }

/* ───────── платформа: пресети з Teacher Dashboard ───────── */
function platformWatch(tries) {
  tries = tries || 0;
  const Core = window.AKCore, P = Core && Core.ctx;
  if (!window.AK_BRIDGE_ACTIVE) return;
  if (!P) { if (tries < 150) setTimeout(() => platformWatch(tries + 1), 200); return; }
  if (P.needsRoster) { if (tries < 150) setTimeout(() => platformWatch(tries + 1), 200); return; }
  S.platform = { group: P.groupNumber || null, groupId: P.groupId || null, session: P.sessionId, quick: !!P.quick };
  if (P.groupNumber) S.group = String(P.groupNumber);
  const preset = P.settings && P.settings.preset;
  if (S.presetMapped !== P.sessionId) {
    S.presetMapped = P.sessionId;
    if (preset && PRESETS[preset]) { eng.applyPreset(preset); toast('Platform preset “' + preset + '” applied'); }
  }
  save(); draw(true);
}

/* ───────── відкладений склад після Reset Lesson / першого відкриття групи ───────── */
(function applyPending() {
  let p = null; try { p = JSON.parse(localStorage.getItem('ak_l19_pending') || 'null'); } catch (e) { /* */ }
  if (!p) return; localStorage.removeItem('ak_l19_pending');
  const act = p.students.filter(s => s.active);
  eng.setCount(Math.max(1, act.length));
  eng.active().forEach((s, i) => { if (act[i]) { if (!act[i].auto) eng.rename(s.id, act[i].name); if (act[i].akId) s.akId = act[i].akId; } });
  if (p.preset && PRESETS[p.preset]) eng.applyPreset(p.preset); else if (p.mult) Object.entries(p.mult).forEach(([k, v]) => eng.setMult(k, v));
  saveNow();
})();

/* ───────── публічний API ───────── */
window.APP = {
  eng, STAGES, S, PRESETS, screens: SCREENS,
  cur: () => { const c = curScreen(); return { id: c.id, title: c.title, stage: c.stage || c.id }; },
  step: () => 0,
  SCR: new Proxy({}, { get: (o, id) => VIEWS[id] ? { steps: () => 0 } : undefined }),
  saveNow, draw: () => draw(true), boot
};
window.L19K = { L, B, CFG, S: () => S, eng, STAGES, PRESETS, PARTS, CH, SCREENS, VIEWS, ACT, T, $, $$, esc, fmt, plain, icon, img, imgSrc, imgFail, probe, MEDIA, MEDIA_OK, AV_OK, probeUrl, videoBlock, bindVideos, stopMedia, sfx, toast, modal, closeModal, confirmBox, copyText, save, saveNow, go, next, prev, step, draw, rerender, drawSide, wordOf,
  revealBtn, revealBox, isOn, timerSet, timerStart, timerStop, timerPanel, drawTimer, mmss, estimate, stageOf, curScreen, partOf, partInfo, partIdx, reader, readerChip, nextReader, chaptersDone, motionOff, bridgeOn, achievement, timeInfo, clockToggle, clockRun, LAST, AV_OK, checkAV, partSec, teamsCount, noSave: () => { saveBlocked = true; }, attendance, groupKey, customGroups, rnd, answerText, hintFor, openPanel, onRoute, opened, KEY, FRESH };

/* плашка платформи (core/ak-bridge.js) не повинна закривати кнопки уроку */
function bridgeSpace() {
  const h = $('#ak-bridge'), bar = h && h.shadowRoot && h.shadowRoot.querySelector('.bar'), st = document.body.style;
  const r = bar ? bar.getBoundingClientRect() : null, low = r && r.width && r.bottom > innerHeight - 40, big = low && r.width > 260;
  st.setProperty('--strip', big ? Math.round(r.height + 14) + 'px' : '0px');
  const side = $('#side').offsetWidth && innerWidth > 960 ? $('#side').offsetWidth : 0;
  st.setProperty('--cl', low && !big && r.left < 60 && r.right > side ? Math.round(r.right - side + 8) + 'px' : '16px');
  st.setProperty('--cr', low && !big && r.right > innerWidth - 60 ? Math.round(innerWidth - r.left + 8) + 'px' : '16px');
}

function boot() {
  if (!S.started) S.scr = 'setup';
  if (idxOf(S.scr) < 0) S.scr = 'setup';
  draw(true);
  checkAV().then(() => draw(false));   /* відео, яких немає, не показуються в маршруті */
  platformWatch(); bridgeSpace(); setInterval(bridgeSpace, 600);
  document.documentElement.classList.add('ready');
}
})();
