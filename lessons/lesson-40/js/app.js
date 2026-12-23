/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · THE ULTIMATE TEEN HANGOUT — ЯДРО УРОКУ
   стан і збереження (окремо для кожної групи) · Smart Task Distribution ·
   віхи проєкту · навігація · Hybrid Workspace / Focus Mode · панель вчителя ·
   медіа · таймер · звуки · відвідуваність · міст платформи
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.L40_CONFIG, L = window.L40, B = window.L40_BANKS, V = window.L40V, ZD = window.L40Z, NOTES = window.L40_NOTES, LOFT = window.LOFT;
const KEY = 'lesson40-v1';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } };
const money = n => '$' + Number(n).toLocaleString('en-US');

/* ───────── стан ───────── */
function FRESH() {
  return { v: 1, group: null, scr: 'setup', visited: {}, eng: {}, started: false, startedAt: null,
    settings: { sound: true, optional: true, videos: true, motion: true, format: 'teams', prepSec: 240, presentSec: 75, kahoot: CFG.KAHOOT_URL || '' },
    marks: {}, readers: {}, rIdx: 0, reveal: {}, chatN: 1, ideas: {}, predict: {}, decision: null, decisionNote: '',
    read: { parts: 5, mode: 'full', i: 0, hl: false }, pick: {}, sel: [], plan: null, editing: false, recs: {},
    teams: null, notes: {}, zoneNames: {}, presentIdx: 0, presented: {}, votes: {}, opened: false,
    completed: false, completedAt: null, quiz: {}, wheel: { mode: 'students', out: {}, last: null, turns: {} }, gz: 'menu',
    vb: { q: '', cat: 'all', ua: true, def: true, ex: false, mode: 'list', rand: null },
    focus: false, sideOff: false, panel: false, platform: null, presetMapped: null };
}
let S;
try { const st = JSON.parse(localStorage.getItem(KEY) || 'null'); S = st && st.v === 1 ? Object.assign(FRESH(), st) : FRESH(); } catch (e) { S = FRESH(); }
['settings', 'read', 'vb', 'wheel'].forEach(k => { S[k] = Object.assign(FRESH()[k], S[k] || {}); });
S.sel = (Array.isArray(S.sel) ? S.sel : []).filter((id, i, a) => ZD.zones.some(z => z.id === id) && a.indexOf(id) === i).slice(0, 3);
if (S.plan && (!Array.isArray(S.plan) || S.plan.length !== 3 || S.plan.some(id => !ZD.zones.some(z => z.id === id)))) S.plan = null;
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
const PRESETS = {
  compact:   { warmup: 1, vocab: 1, reading: 1, nominal: 1, conditional: 1, relative: 1, speaking: 1 },
  balanced:  { warmup: 1, vocab: 2, reading: 1, nominal: 1, conditional: 1, relative: 1, speaking: 2 },
  intensive: { warmup: 2, vocab: 3, reading: 2, nominal: 2, conditional: 2, relative: 2, speaking: 2 }
};
const CAT_KEYS = Object.keys(V.CATS), COND = ['Suppose', 'What if', 'As long as', 'Provided that', 'Even if'];
/* vocab: перші раунди — ситуації (2.1), останні — особисті питання (2.2): ×1 → 1+0, ×2 → 1+1, ×3 → 2+1, ×5 → 3+2 */
const vocabKind = (r, R) => r <= R - Math.floor(R / 2) ? 'sit' : 'ask';
/* вимоги етапів до вибору завдання (баланс категорій, voice, conditionals) */
const WANT = {
  vocab: (t, c) => { const k = vocabKind(t.r || 1, Math.max(t.r || 1, eng ? eng.target('vocab') : 1)); return [x => x.kind === k, x => k !== 'sit' || x.cat === CAT_KEYS[((t.i || 0) + (t.r || 1) - 1) % 3]]; },
  conditional: (t, c) => { const n = {}; COND.forEach(k => { n[k] = 0; }); c.q.forEach(x => { const q = c.task(x.tid); if (q) n[q.k]++; }); Object.keys(c.S.done.conditional || {}).forEach(id => { const q = c.task(id); if (q) n[q.k]++; }); const free = COND.filter(k => c.pool.some(x => x.k === k)); const m = Math.min(...free.map(k => n[k])); return x => n[x.k] === m; },
  relative: t => x => x.voice === (((t.i || 0) + (t.r || 1)) % 2 ? 'active' : 'passive')
};
const STAGES = [
  { id: 'warmup', name: 'Warm-up', short: 'Warm-up', part: 'building', bank: B.warmup, sec: 12, scr: 's1-idea' },
  { id: 'vocab', name: 'Vocabulary', short: 'Vocabulary', part: 'community', bank: B.vocab, sec: 28, scr: 's2-sprint' },
  { id: 'reading', name: 'Reading', short: 'Reading', part: 'survey', bank: B.reading, sec: 24, scr: 's3-check' },
  { id: 'nominal', name: 'Grammar · Nominalisation', short: 'Nominalisation', part: 'proposal', bank: B.nominal, sec: 26, scr: 's4-doc' },
  { id: 'conditional', name: 'Grammar · Advanced Conditionals', short: 'Conditionals', part: 'rules', bank: B.conditional, sec: 27, scr: 's5-cases' },
  { id: 'relative', name: 'Grammar · Relative Clauses', short: 'Relative Clauses', part: 'visitors', bank: B.relative, sec: 26, scr: 's6-short' },
  { id: 'speaking', name: 'Speaking', short: 'Speaking', part: 'builder', bank: B.speaking, sec: 20, scr: 's7-zones' }
];
STAGES.forEach(x => { x.want = WANT[x.id]; });
let eng = null;
eng = window.AK2TaskEngine.create({ stages: STAGES, presets: PRESETS, state: S.eng, save, maxStudents: 12, maxMult: 5, startStudents: 5 });
const stageOf = id => STAGES.find(s => s.id === id);

/* ───────── екрани ───────── */
const PARTS = [
  { k: 'setup', n: 0, t: 'Teacher Setup' },
  { k: 'building', n: 1, t: 'The Empty Building', min: 2 },
  { k: 'community', n: 2, t: 'Find Your People', sub: 'Vocabulary', min: 4 },
  { k: 'survey', n: 3, t: 'What Teens Really Want', sub: 'Reading', min: 5 },
  { k: 'proposal', n: 4, t: 'The Official Proposal', sub: 'Nominalisation', min: 3 },
  { k: 'rules', n: 5, t: 'The House Rules', sub: 'Advanced Conditionals', min: 3 },
  { k: 'visitors', n: 6, t: 'Meet Our Visitors', sub: 'Relative Clauses', min: 3 },
  { k: 'builder', n: 7, t: 'Build Your Hangout', sub: 'Speaking', min: 3 },
  { k: 'teams', n: 8, t: 'Design Your Zone', sub: 'Breakout Mission', min: 7 },
  { k: 'opening', n: 9, t: 'Grand Opening', min: 1 },
  { k: 'games', n: 10, t: 'Game Zone', min: '10–15' }
];
const SCREENS = [
  { id: 'setup', p: 'setup', title: 'Teacher Setup', stage: 'setup' },
  { id: 's1-hero', p: 'building', title: 'The Ultimate Teen Hangout', stage: 'welcome' },
  { id: 's1-video', p: 'building', title: 'The Big Opportunity', stage: 'welcome', video: 1 },
  { id: 's1-chat', p: 'building', title: 'A message from Leo and Mia', stage: 'welcome' },
  { id: 's1-idea', p: 'building', title: 'Your First Idea', stage: 'warmup', eng: 'warmup' },
  { id: 's2-sprint', p: 'community', title: 'Vocabulary Sprint', stage: 'vocab', eng: 'vocab' },
  { id: 's2-who', p: 'community', title: 'Who Are You?', stage: 'vocab', eng: 'vocab', opt: 1 },
  { id: 's3-predict', p: 'survey', title: 'Predict', stage: 'reading' },
  { id: 's3-read', p: 'survey', title: 'More Than Just a Gaming Room', stage: 'reading' },
  { id: 's3-check', p: 'survey', title: 'Check the Survey', stage: 'reading', eng: 'reading' },
  { id: 's3-decide', p: 'survey', title: 'Our Decision', stage: 'reading' },
  { id: 's4-flash', p: 'proposal', title: 'Grammar Flashback', stage: 'grammar', opt: 1 },
  { id: 's4-doc', p: 'proposal', title: 'Upgrade the Proposal', stage: 'grammar', eng: 'nominal' },
  { id: 's5-flash', p: 'rules', title: 'Grammar Flashback', stage: 'grammar', opt: 1 },
  { id: 's5-cases', p: 'rules', title: 'Solve the Situations', stage: 'grammar', eng: 'conditional' },
  { id: 's6-flash', p: 'visitors', title: 'Grammar Flashback', stage: 'grammar', opt: 1 },
  { id: 's6-short', p: 'visitors', title: 'Shorten the Description', stage: 'grammar', eng: 'relative' },
  { id: 's7-zones', p: 'builder', title: 'Which Zones Should We Choose?', stage: 'speaking', eng: 'speaking', keep: 1 },
  { id: 's7-confirm', p: 'builder', title: 'Confirm Your Plan', stage: 'speaking' },
  { id: 's8-brief', p: 'teams', title: 'Make Your Zone Amazing!', stage: 'breakout' },
  { id: 's8-teams', p: 'teams', title: 'Teams and Zones', stage: 'breakout' },
  { id: 's8-work', p: 'teams', title: 'Breakout Workspace', stage: 'breakout' },
  { id: 's8-present', p: 'teams', title: 'Present Your Zone', stage: 'breakout' },
  { id: 's9-video', p: 'opening', title: 'The Grand Opening', stage: 'finale', video: 1 },
  { id: 's9-summary', p: 'opening', title: 'Your Ultimate Teen Hangout', stage: 'finale' },
  { id: 's9-exit', p: 'opening', title: 'Exit Ticket', stage: 'finale', opt: 1 },
  { id: 's10-games', p: 'games', title: 'Game Zone', stage: 'game' }
];
const VIEWS = {};
const idxOf = id => SCREENS.findIndex(s => s.id === id);
const curScreen = () => SCREENS[Math.max(0, idxOf(S.scr))];
const partOf = k => PARTS.find(p => p.k === k);
/* екран показується в маршруті Next / Previous; вимкнені й ×0 лишаються доступними вручну */
function onRoute(sc) {
  if (sc.video && !S.settings.videos) return false;
  if (sc.id === 's2-who') { const need = eng.queue('vocab').some(t => (eng.task('vocab', t.tid) || {}).kind === 'ask'); return need || (S.settings.optional && eng.target('vocab') <= 1); }
  if (sc.opt && !S.settings.optional) return false;
  if (sc.eng && !sc.keep && eng.target(sc.eng) === 0 && !eng.queue(sc.eng).length && !eng.stageSummary(sc.eng).ok) return false;
  return true;
}

/* ───────── віхи проєкту: Not Started · Current · Completed · Skipped ───────── */
function partInfo(k) {
  const st = STAGES.find(s => s.part === k), sm = st ? eng.stageSummary(st.id) : null;
  let done = false, some = false;
  if (S.marks[k] === 'done') done = true;
  else if (k === 'builder') { done = !!S.plan; some = S.sel.length > 0; }
  else if (k === 'teams') { const t = S.teams || []; done = t.length > 0 && t.every(x => S.presented[x.id]); some = t.some(x => S.presented[x.id]); }
  else if (k === 'opening') done = !!S.opened;
  else if (sm) { done = sm.leftReq === 0 && sm.okReq > 0 && sm.okReq >= sm.skipped; some = sm.ok > 0; }
  const cur = curScreen().p === k && S.scr !== 'setup';
  const status = done ? 'completed' : cur ? 'current' : S.marks[k] === 'skipped' || (sm && sm.mult === 0 && passed(k)) ? 'skipped' : 'notstarted';
  const label = { completed: 'Completed', current: 'Current', skipped: 'Skipped', notstarted: 'Not started' }[status];
  const tot = sm ? sm.done + sm.left : 0;
  return { k, status, label, cur, done, some, ok: sm ? sm.ok : 0, total: tot, detail: sm && tot ? sm.ok + '/' + tot : '' };
}
const partIdx = k => PARTS.findIndex(p => p.k === k);
const passed = k => SCREENS.some(s => S.visited[s.id] && partIdx(s.p) > partIdx(k));
const milestonesDone = () => L.milestones.filter(m => partInfo(m.k).done).length;
/* модель лофта показує лише те, що група справді зробила */
function loftState(extra) {
  const d = k => partInfo(k).done;
  return Object.assign({ lights: d('building'), survey: d('survey'), proposal: d('proposal'), rules: d('rules'), visitors: d('visitors'), team: d('community'), zones: S.plan || [], label: 'Model of our hangout' }, extra || {});
}
const loft = extra => LOFT.model(loftState(extra));

/* Smart Time Estimator */
const FIXED = { building: 60, community: 100, survey: 180, proposal: 50, rules: 45, visitors: 50, builder: 80, teams: 40, opening: 60 };
function teamsCount() { const n = eng.active().length, f = S.settings.format; return f === 'solo' ? n : f === 'pairs' ? Math.max(1, Math.floor(n / 2)) : (n <= 3 ? 1 : Math.ceil(n / 3)); }
function partSec(k) {
  let sec = FIXED[k] || 0; const st = STAGES.find(s => s.part === k);
  if (st) sec += eng.active().length * eng.target(st.id) * st.sec;
  if (k === 'teams') sec += S.settings.prepSec + teamsCount() * (S.settings.format === 'solo' ? 45 : 70);
  return sec;
}
function estimate() {
  const n = eng.active().length;
  return { min: Math.round(Object.keys(FIXED).reduce((a, k) => a + partSec(k), 0) / 60), tasks: STAGES.reduce((a, st) => a + n * eng.target(st.id), 0), per: STAGES.reduce((a, st) => a + eng.target(st.id), 0) };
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
  sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/>',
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
const fmt = s => esc(s).replace(/\[\[([ncrapx]):(.+?)\]\]/g, '<span class="g$1">$2</span>').replace(/\{\{(.+?)\}\}/g, '<span class="vx">$1</span>');
const plain = s => String(s).replace(/\[\[[ncrapx]:|\]\]|\{\{|\}\}/g, '');
/* речення без вилучених слів */
const shortForm = s => plain(String(s).replace(/\[\[x:.+?\]\]\s*/g, ''));

/* ───────── показ / приховування ───────── */
const isOn = k => !!S.reveal[k];
function revealBtn(k, label, ic, opts) {
  opts = opts || {};
  return `<button class="rv ${opts.cls || ''} ${isOn(k) ? 'on' : ''}" data-a="rv" data-k="${esc(k)}" ${opts.hot ? `data-hot="${opts.hot}"` : ''} ${opts.off ? `data-off="${esc(opts.off)}" data-lab="${esc(label)}"` : ''} aria-expanded="${isOn(k)}">${icon(ic || 'eye')}<span>${esc(isOn(k) && opts.off ? opts.off : label)}</span></button>`;
}
const revealBox = (k, html, cls) => `<div class="rvbox ${cls || ''}" data-rvbox="${esc(k)}" ${isOn(k) ? '' : 'hidden'}>${html}</div>`;

/* ───────── медіа: фото → намальована сцена, якщо файлу ще немає ───────── */
const MEDIA = CFG.MEDIA;
const MEDIA_OK = {};
const imgSrc = id => (MEDIA.images[id] || {}).src || '';
function art(id) {
  const m = MEDIA.images[id] || {}, a = String(m.art || '').split(':');
  if (a[0] === 'room') return LOFT.room(a[1], m.alt);
  if (a[0] === 'blueprint') return LOFT.blueprint();
  return LOFT.model({ lights: true, visitors: a[1] === 'visitors', label: m.alt });
}
const fallbackHTML = (id, cls) => `<div class="art ${cls || ''}" data-art="${esc(id)}">${art(id)}</div>`;
function img(id, opts) {
  opts = opts || {};
  const m = MEDIA.images[id];
  if (!m || MEDIA_OK[id] === false) return fallbackHTML(id, opts.fbcls);
  /* поки не відомо, чи є фото зони, показуємо намальовану кімнату — без «битих» картинок */
  if (m.art && MEDIA_OK[id] == null) { probe(id).then(ok => { if (ok) $$(`[data-art="${id}"]`).forEach(d => { d.outerHTML = img(id, opts); }); }); return fallbackHTML(id, opts.fbcls); }
  return `<img class="${opts.cls || 'ph'}" src="${esc(m.src)}" alt="${esc(opts.alt != null ? opts.alt : m.alt)}" data-mid="${id}" ${opts.eager ? '' : 'loading="lazy"'} decoding="async" ${opts.pos ? `style="object-position:${opts.pos}"` : ''} onerror="L40K.imgFail(this)">`;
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
    else if (kind === 'stamp') { tone(140, 0, .18, 'triangle', .16); tone(90, .02, .2, 'sine', .14); }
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
  w.classList.add('on'); modalClose = opts.onClose || null;
  const f = $('.mwrap [data-focus], .mwrap button:not(.mx), .mwrap input', w); if (f) setTimeout(() => f.focus(), 30);
  return $('.mwrap', w);
}
function closeModal() { const w = $('#modal'); if (!w.classList.contains('on')) return false; w.classList.remove('on'); w.innerHTML = ''; const c = modalClose; modalClose = null; if (c) c(); return true; }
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
  return `<div class="vp" data-vp="${vid}"><video playsinline preload="metadata" poster="${esc(imgSrc(v.poster))}"><source src="${esc(v.src)}" type="video/mp4"></video><div class="vsub" aria-live="polite"></div>
    <button class="vbig" data-a="vPlay" aria-label="Play video">${icon('play')}</button>
    <div class="vctl"><button class="ib" data-a="vPlay" aria-label="Play or pause">${icon('play')}</button><button class="ib" data-a="vReplay" aria-label="Replay">${icon('replay')}</button>
      <button class="ib" data-a="vMute" aria-label="Mute or unmute">${icon('vol')}</button><button class="ib ${S.subsOff ? '' : 'on'}" data-a="vSub" aria-label="Subtitles" aria-pressed="${!S.subsOff}">${icon('cc')}</button><i class="vbar"><em></em></i><span class="vt">0:00</span>
      <button class="ib" data-a="vFull" aria-label="Fullscreen">${icon('full')}</button>${opts.skip !== false ? `<button class="btn ghost sm" data-a="vSkip">${icon('skip')}<span>Skip Video</span></button>` : ''}</div></div>`;
}
function bindVideos(root, opts) {
  $$('.vp[data-vp]', root).forEach(box => {
    const vid = box.dataset.vp, v = $('video', box), meta = MEDIA.videos[vid];
    let failed = false;
    const fail = () => {
      if (failed || !box.isConnected) return; failed = true;
      const d = document.createElement('div'); d.className = 'vp off';
      d.innerHTML = img(opts && opts.fallbackImg || meta.poster, { eager: true }) + `<div class="vnote">${icon('film')}<span>${esc(meta.desc)}</span><em class="tch">${esc(meta.src.replace(/^.*\//, ''))} — add this video later</em></div>`;
      box.replaceWith(d); if (opts && opts.onFail) opts.onFail(vid);
    };
    $('source', box).addEventListener('error', fail); v.addEventListener('error', fail);
    const sync = () => { if (!box.isConnected) return; box.classList.toggle('playing', !v.paused); const b = $$('[data-a="vPlay"]', box)[1]; if (b) b.innerHTML = icon(v.paused ? 'play' : 'pause'); $('[data-a="vMute"]', box).innerHTML = icon(v.muted ? 'mute' : 'vol'); };
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    v.addEventListener('timeupdate', () => { if (!box.isConnected) return; const q = S.subsOff ? null : (meta.subs || []).find(x => v.currentTime >= x.a && v.currentTime < x.b), sb = $('.vsub', box); if (sb && sb.textContent !== (q ? q.t : '')) sb.textContent = q ? q.t : ''; const e = $('.vbar em', box); if (e && v.duration) e.style.width = (100 * v.currentTime / v.duration) + '%'; $('.vt', box).textContent = mmss(Math.floor(v.currentTime)) + ' / ' + mmss(Math.floor(v.duration || 0)); });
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
  if (a === 'vSub') { S.subsOff = !S.subsOff; btn.classList.toggle('on', !S.subsOff); btn.setAttribute('aria-pressed', String(!S.subsOff)); if (S.subsOff) $('.vsub', box).textContent = ''; save(); }
  if (a === 'vFull') fullscreen(box);
}
function stopMedia() { $$('#view video, #view audio').forEach(v => { try { v.pause(); } catch (e) { /* */ } }); try { speechSynthesis.cancel(); } catch (e) { /* */ } }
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
  if (T.total && !T.running && /^(Preparation|Presenting)/.test(T.label) && sc.p !== 'teams') { T.left = T.total = 0; T.label = ''; }
  S.scr = id; S.visited[id] = 1; if (id !== 'setup') S.resumeAt = id;
  if (id === 's9-summary') S.opened = true;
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
  b.dataset.scr = S.scr; b.dataset.part = curScreen().p;
  drawTop(); drawSide(); drawCtrl();
  const v = VIEWS[S.scr], host = $('#view');
  if (full !== false || lastScr !== S.scr) {
    const same = lastScr === S.scr; host.innerHTML = v ? v.render() : `<p>Missing screen ${esc(S.scr)}</p>`;
    host.className = 'view v-' + S.scr + (same ? ' same' : '');
    if (v && v.bind) v.bind(host);
    lastScr = S.scr;
  }
  drawTimer(); drawPanel();
}
const rerender = () => draw(true);
function drawTop() {
  const sc = curScreen(), part = partOf(sc.p);
  $('#crumb').innerHTML = `<span class="ck">${part.n ? 'Stage ' + part.n + ' · ' : ''}${esc(part.t)}</span><b>${esc(sc.title)}</b>`;
  $('#mtrack').innerHTML = L.milestones.map(m => { const i = partInfo(m.k); return `<i class="${i.status}" title="${esc(m.t)} — ${i.label}"></i>`; }).join('') + `<span>${milestonesDone()}/9</span>`;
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
    const m = L.milestones.find(x => x.k === p.k), i = m ? partInfo(p.k) : null, subs = SCREENS.filter(s => s.p === p.k), cur = sc.p === p.k;
    return `<li class="${cur ? 'cur' : ''} ${i ? i.status : ''}"><button class="sn" data-a="goto" data-s="${subs[0].id}" ${cur ? 'aria-current="step"' : ''}><i>${i && ST_IC[i.status] ? icon(ST_IC[i.status]) : p.n}</i>
      <span><b>${esc(p.t)}</b><em>${i ? i.label + (i.detail ? ' · ' + i.detail : '') : 'After the lesson'}</em></span><u>${p.k === 'games' ? p.min : Math.max(1, Math.round(partSec(p.k) / 60))}′</u></button>
      ${cur && subs.length > 1 ? `<div class="subs">${subs.map(s => `<button class="ss ${s.id === sc.id ? 'cur' : ''} ${onRoute(s) ? '' : 'offr'}" data-a="goto" data-s="${s.id}">${esc(s.title)}${s.opt ? ' <small>optional</small>' : ''}</button>`).join('')}</div>` : ''}</li>`;
  };
  $('#side').innerHTML = `
    <button class="miniloft" data-a="loftView" title="Open the model">${LOFT.model(loftState({ zones: S.plan && !S.editing ? S.plan : S.sel, labels: false }))}<span>${milestonesDone()} of 9 milestones · ${tot.done}/${tot.total} tasks</span></button>
    <nav aria-label="Lesson stages"><ol class="snav">${PARTS.filter(p => p.n).map(row).join('')}</ol></nav>
    <div class="sfoot"><button class="btn ghost sm" data-a="skipStage" ${sc.p === 'setup' || sc.p === 'games' ? 'disabled' : ''}>${icon('skip')}<span>Skip this stage</span></button>
      <button class="btn ghost sm" data-a="quickFinish" ${sc.p === 'setup' ? 'disabled' : ''}>${icon('flag')}<span>Quick Finish</span></button>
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
      ${sm.short ? `<p class="warnt sm">${sm.short} more unique task(s) needed.</p>` : ''}
      <div class="row wrap"><span class="step"><button class="ib xs" data-a="pMult" data-st="${st.id}" data-d="-1" aria-label="Fewer tasks">${icon('minus')}</button><b>×${sm.mult}</b><button class="ib xs" data-a="pMult" data-st="${st.id}" data-d="1" aria-label="More tasks">${icon('plus')}</button></span>
        ${c ? `<button class="btn ok xs" data-a="tDone" data-st="${st.id}">${icon('check')}<span>Done</span></button><button class="btn ghost xs" data-a="tSkip" data-st="${st.id}">${icon('skip')}<span>Skip</span></button>` : ''}</div>
      ${c ? peekRow('ans', 'Expected answer', esc(answerText(st.id, c.t)).replace(/^(Answer|Possible): /, '')) + peekRow('hint', 'Hint', esc(c.t.hint || hintFor(c.t))) + peekRow('fu', 'Follow-up question', esc(followFor(st.id, c.t))) : ''}</div>`; }
  const nt = `<ul class="notes">${n.en.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${n.ua.length ? `<ul class="notes ua" lang="uk">${n.ua.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  return `${ctl}<div class="pk">${`<button class="rv xs ${peek.notes ? 'on' : ''}" data-a="peek" data-k="notes">${icon('book')}<span>Teacher Notes${n.min ? ' · ' + esc(n.min) : ''}</span></button>${peek.notes ? nt : ''}`}</div>
    <h4>Students</h4><ul class="pstud">${study}</ul>
    <button class="btn ghost sm" data-a="attendance">${icon('users')}<span>Change attendance</span></button>
    <h4>Timer</h4><div class="row wrap">${[30, 60, 120, 240].map(s => `<button class="btn ghost xs" data-a="tPreset" data-s="${s}">${s < 60 ? s + ' s' : s / 60 + ' min'}</button>`).join('')}<button class="btn ghost xs" data-a="timer">Open</button></div>
    ${sc.p !== 'setup' && sc.p !== 'games' ? `<h4>This stage</h4><button class="btn ghost sm" data-a="markStage">${icon('check')}<span>${partInfo(sc.p).done ? (S.marks[sc.p] === 'done' ? 'Undo “completed”' : 'Completed ✓') : 'Mark stage completed'}</span></button>` : ''}
    <p class="muted sm">Keys: → Next · ← Previous · F Focus · H Hint · A Answer · T Translation</p>`;
}
function hintFor(t) { if (t.word) { const v = V.list.find(x => x.id === t.word); return v ? v.def : ''; } if (t.from) return 'Change “' + t.from + '” into a noun.'; if (t.voice) return t.voice === 'active' ? 'Active: the person does the action → V-ing.' : 'Passive: the thing receives the action → V3.'; if (t.para != null) return 'Look at paragraph ' + (t.para + 1) + '.'; return ''; }
const FOLLOW = { vocab: ['Is it true about you?', 'Do you know a person like that?', 'Can you make your own sentence?'], reading: ['Do you agree? Why?', 'Would you say the same?'], nominal: ['Can you say it in a simpler way?', 'What verb or adjective does it come from?'], conditional: ['Is this rule fair? Why?', 'What if they break the rule again?'], relative: ['Is it active or passive?', 'Who could this person be in our class?'], speaking: ['Does everybody agree?', 'What would you do there first?', 'Is it worth the money?'] };
const followFor = (st, t) => t.follow || (FOLLOW[st] || [''])[[...t.id].reduce((a, c) => a + c.charCodeAt(0), 0) % (FOLLOW[st] || ['']).length];
function drawPanel() {
  const p = $('#panel'); p.setAttribute('aria-hidden', String(!S.panel || S.focus)); if (!S.panel || S.focus) { p.innerHTML = ''; return; }
  const tabs = [['now', 'Now'], ['tasks', 'Tasks'], ['bank', 'Task bank'], ['session', 'Session']], sc = curScreen();
  let h = '';
  if (tab === 'now') h = nowTab();
  else if (tab === 'tasks') h = STAGES.map(st => { const sm = eng.stageSummary(st.id), q = eng.queue(st.id);
    return `<details ${st.id === sc.eng ? 'open' : ''}><summary><b>${st.short}</b> <span class="muted">${sm.ok}/${sm.done + sm.left}${sm.skipped ? ' · ' + sm.skipped + ' skipped' : ''}</span>${sm.short ? ` <span class="warnt">${sm.short} missing</span>` : ''}</summary><table class="tq"><tbody>${eng.active().map(s => `<tr><th>${esc(s.name)}</th><td>${eng.doneOf(st.id, s.id).map(t => { const v = S.eng.done[st.id][t]; return `<span class="tp ${v.res === 'skip' ? 'sk' : 'ok'}" title="${esc(taskLabel(st.id, t))}">${v.res === 'skip' ? '–' : '✓'} ${esc(t)}</span>`; }).join('')}${q.filter(x => x.sid === s.id).map(x => `<span class="tp" title="${esc(taskLabel(st.id, x.tid))}">${esc(x.tid)}${x.x ? '+' : ''}</span>`).join('')}</td><td><button class="btn ghost xs" data-a="addExtra" data-st="${st.id}" data-sid="${s.id}" title="Add an optional task" aria-label="Add an optional task for ${esc(s.name)}">${icon('plus')}</button></td></tr>`).join('')}</tbody></table><button class="btn ghost xs" data-a="goto" data-s="${st.scr}">Open</button></details>`; }).join('') + '<p class="muted sm">✓ done · – skipped · + optional (not counted in N × R).</p>';
  else if (tab === 'bank') { const st = S.bankTab || sc.eng || 'vocab', q = eng.queue(st), state = t => S.eng.done[st][t.id] ? (S.eng.done[st][t.id].res === 'skip' ? 'skipped' : 'done') : q.find(x => x.tid === t.id) ? 'assigned' : 'free';
    h = `<div class="seg">${STAGES.map(x => `<button class="${x.id === st ? 'on' : ''}" data-a="bankTab" data-st="${x.id}">${x.short}</button>`).join('')}</div><ol class="bank">${stageOf(st).bank.map(t => `<li class="${state(t)}"><b>${esc(taskLabel(st, t.id))}</b>${t.tier === 'extra' ? '<span class="tier">expanded</span>' : ''}<span class="ans">${esc(answerText(st, t))}</span>${state(t) === 'free' ? `<button class="btn ghost xs" data-a="useTask" data-st="${st}" data-tid="${t.id}">Use next</button>` : `<em>${state(t)}</em>`}</li>`).join('')}</ol>`; }
  else h = `<h4>Milestones</h4><ul class="mst">${L.milestones.map(m => { const i = partInfo(m.k); return `<li class="${i.status}"><button data-a="goto" data-s="${SCREENS.find(s => s.p === m.k).id}">${esc(m.t)}</button><em>${i.label}${i.detail ? ' ' + i.detail : ''}</em></li>`; }).join('')}</ul>
      <h4>Lesson</h4><div class="col"><button class="btn ghost sm" data-a="quickFinish">${icon('flag')}<span>Quick Finish → Grand Opening</span></button>
      <button class="btn ghost sm" data-a="markComplete">${icon('check')}<span>${S.completed ? 'Lesson 40 completed ✓ (undo)' : 'Mark Lesson 40 as completed'}</span></button>
      ${bridgeOn() ? `<button class="btn ghost sm" data-a="bridgeFinish">${icon('flag')}<span>Finish lesson on the platform…</span></button>` : ''}
      <button class="btn ghost sm" data-a="restartStage">${icon('reset')}<span>Restart this stage</span></button>
      <button class="btn danger sm" data-a="restartLesson">${icon('trash')}<span>Reset Lesson</span></button>${bridgeOn() ? '' : `<button class="btn ghost sm" data-a="newSession">${icon('plus')}<span>Start New Session</span></button>`}</div>
      <p class="muted sm">${bridgeOn() ? 'Synced with the Advanced Kids platform.' : 'Saved in this browser, separately for each group. For cloud sync start the lesson from Teacher Dashboard.'}</p>
      <h4>Media check</h4><div id="mediaList">${mediaList()}</div>
      <h4>Live Student Mode</h4><p class="muted sm">Not available in this lesson. Students answer orally while you share the screen in Zoom.</p>`;
  p.innerHTML = `<div class="dtabs">${tabs.map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-a="dtab" data-t="${k}">${t}</button>`).join('')}<button class="ib" data-a="panel" aria-label="Close teacher panel">${icon('x')}</button></div><div class="dbody">${h}</div>`;
}
const AV_OK = {};
function mediaList() {
  const rows = Object.values(MEDIA.videos).map(v => [v.src, AV_OK[v.src]]), seen = new Set();
  Object.entries(MEDIA.images).forEach(([k, v]) => { if (!seen.has(v.src)) { seen.add(v.src); rows.push([v.src, MEDIA_OK[k]]); } });
  const miss = rows.filter(r => r[1] === false);
  return `<p class="muted sm">${miss.length ? miss.length + ' photo(s) not added yet — a drawn scene is shown instead. Put a file with the same name into the folder; no code changes needed.' : 'All media files found.'}</p><ul class="mfiles">${miss.map(r => `<li><code>${esc(r[0])}</code></li>`).join('')}</ul>`;
}
function checkAV() { return Promise.all(Object.values(MEDIA.videos).map(v => probeUrl(v.src).then(r => { AV_OK[v.src] = r === null ? undefined : r; }))); }
function taskLabel(st, tid) { const t = eng.task(st, tid); return t ? plain(st === 'conditional' ? t.t + ': ' + t.prompt : st === 'warmup' ? t.follow : t.q || t.s || tid) : tid; }
function answerText(st, t) { if (t.voice) return 'Answer: ' + shortForm(t.s); if (t.a) return (st === 'conditional' ? 'Possible: ' : 'Answer: ') + t.a; return t.pa ? 'Possible: ' + t.pa : ''; }
function customGroups() { try { return JSON.parse(localStorage.getItem('ak_l40_groups') || '[]'); } catch (e) { return []; } }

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
  loftView: () => modal(`<h2>Our hangout so far</h2><div class="bigloft">${loft({ zones: S.plan && !S.editing ? S.plan : S.sel })}</div><p class="muted">${milestonesDone()} of 9 milestones completed. The model shows only what the class has really done.</p>`, { wide: true, label: 'Model of the hangout' }),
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
  vPlay: el => vAct('vPlay', el), vReplay: el => vAct('vReplay', el), vMute: el => vAct('vMute', el), vFull: el => vAct('vFull', el), vSub: el => vAct('vSub', el), vSkip: () => next(),
  addExtra: el => { const id = eng.addExtra(el.dataset.st, el.dataset.sid); toast(id ? 'Optional task added for ' + eng.nameOf(el.dataset.sid) : 'No unused tasks left in this bank', id ? 'ok' : 'warn'); rerender(); },
  useTask: el => { const c = eng.current(el.dataset.st), sid = c ? c.sid : (eng.active()[0] || {}).id; if (!sid) return; eng.addExtra(el.dataset.st, sid, el.dataset.tid); toast('Added as the next optional task'); rerender(); },
  giveTo: el => { eng.reassign(el.dataset.st, el.dataset.sid); rerender(); },
  pMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + +el.dataset.d); rerender(); },
  markStage: () => { const k = curScreen().p; if (S.marks[k] === 'done') delete S.marks[k]; else if (partInfo(k).done) return; else S.marks[k] = 'done'; save(); draw(false); },
  quickFinish: () => confirmBox('Quick Finish?', 'Go straight to the Grand Opening. Finished work stays; everything you leave out is marked as skipped.', 'Go to Grand Opening', () => go(S.settings.videos ? 's9-video' : 's9-summary')),
  restartStage: () => {
    const p = curScreen().p;
    confirmBox('Restart this stage?', 'Answers and tasks of “' + partOf(p).t + '” will be cleared. Other stages stay.', 'Restart stage', () => {
      const ids = SCREENS.filter(s => s.p === p);
      ids.forEach(s => { delete S.visited[s.id]; if (s.eng) { ['done', 'retired'].forEach(k => { S.eng[k][s.eng] = {}; }); S.eng.hist[s.eng] = []; S.eng.extra[s.eng] = []; delete S.eng.shown[s.eng]; eng.rebuild(s.eng); Object.keys(S.reveal).forEach(k => { if (k.startsWith(s.eng + ':')) delete S.reveal[k]; }); } });
      delete S.marks[p]; if (p === 'builder') { S.sel = []; S.plan = null; S.editing = false; S.recs = {}; } if (p === 'teams') { S.teams = null; S.notes = {}; S.zoneNames = {}; S.presented = {}; S.votes = {}; S.presentIdx = 0; } if (p === 'opening') S.opened = false; if (p === 'building') { S.chatN = 1; S.ideas = {}; }
      save(); go(ids[0].id);
    });
  },
  restartLesson: () => confirmBox('Reset the whole lesson?', 'All progress of Lesson 40 for ' + (S.group ? 'Group ' + S.group : 'this session') + ' will be deleted: tasks, zones and team notes. Student names stay. Other groups and lessons are not affected.', 'Reset Lesson', () => reset(true)),
  newSession: () => confirmBox('Start a new session?', 'A clean start without a group and names. ' + (S.group ? 'Group ' + S.group + ' keeps its saved progress — choose the group again to continue.' : 'The current session has no group, so its progress will be deleted.'), 'Start New Session', () => { saveNow(); reset(false); }),
  markComplete: () => { S.completed = !S.completed; S.completedAt = S.completed ? Date.now() : null; save(); rerender(); toast(S.completed ? 'Lesson 40 is completed for ' + (S.group ? 'Group ' + S.group : 'this session') : 'Marked as not completed'); },
  bridgeFinish: () => { if (window.AKBridge) window.AKBridge.finish(); }
};
function reset(keep) {
  const students = eng.all().map(s => ({ name: s.name, active: s.active, akId: s.akId, auto: s.auto })), pend = { students, preset: S.eng.preset, mult: Object.assign({}, S.eng.mult) };
  const f = FRESH(); if (keep) Object.assign(f, { group: S.group, settings: S.settings, platform: S.platform, presetMapped: S.presetMapped });
  if (keep) try { localStorage.setItem('ak_l40_pending', JSON.stringify(pend)); } catch (e) { /* */ }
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
  let p = null; try { p = JSON.parse(localStorage.getItem('ak_l40_pending') || 'null'); } catch (e) { /* */ }
  if (!p) return; localStorage.removeItem('ak_l40_pending');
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
window.L40K = { L, B, V, ZD, CFG, LOFT, S: () => S, eng, STAGES, PRESETS, PARTS, SCREENS, VIEWS, ACT, T, $, $$, esc, fmt, plain, shortForm, money, icon, img, imgSrc, imgFail, probe, MEDIA, MEDIA_OK, videoBlock, bindVideos, stopMedia, sfx, toast, modal, closeModal, confirmBox, copyText, save, saveNow, go, next, prev, draw, rerender, drawSide,
  revealBtn, revealBox, isOn, timerSet, timerStart, timerStop, timerPanel, drawTimer, mmss, estimate, stageOf, curScreen, partOf, partInfo, partIdx, reader, readerChip, nextReader, milestonesDone, loft, loftState, motionOff, bridgeOn, noSave: () => { saveBlocked = true; }, attendance, groupKey, customGroups, rnd, answerText, hintFor, openPanel, onRoute, KEY, FRESH };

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
  platformWatch(); bridgeSpace(); setInterval(bridgeSpace, 600);
  document.documentElement.classList.add('ready');
}
})();
