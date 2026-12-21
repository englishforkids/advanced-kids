/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · THE FLOW MAGAZINE — ЯДРО УРОКУ
   стан і збереження (окремо для кожної групи) · Smart Task Distribution ·
   навігація · Hybrid Workspace / Focus Mode · клавіші · панель вчителя ·
   медіа · таймер · звуки · відвідуваність · міст платформи
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.L39_CONFIG, L = window.L39, B = window.L39_BANKS, NOTES = window.L39_NOTES;
const KEY = CFG.STORAGE_KEY;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } };

/* ───────── стан ───────── */
function FRESH() {
  return { v: 1, group: null, scr: 'setup', visited: {}, eng: {}, started: false, startedAt: null,
    settings: { sound: true, format: 'teams', prepMin: 3, presentSec: 60, kahoot: CFG.KAHOOT_URL || '', autoVideo: true },
    missions: {}, override: false, published: false, publishedAt: null, readers: {}, rIdx: 0,
    art: {}, gram: {}, lis: {}, reveal: {}, accept: {},
    breakout: null, votes: {}, featured: null, checks: {}, teamNotes: {}, presentIdx: 0,
    exitSel: [0, 1], reflect: [0, 0, 0, 0], completed: false, completedAt: null,
    quiz: { i: 0, show: false }, wheel: { mode: 'students', out: { students: [], vocab: [] }, last: null },
    focus: false, platform: null, presetMapped: null };
}
let S;
try { const st = JSON.parse(localStorage.getItem(KEY) || 'null'); S = st && st.v === 1 ? Object.assign(FRESH(), st) : FRESH(); } catch (e) { S = FRESH(); }
S.settings = Object.assign(FRESH().settings, S.settings || {});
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
  compact:   { warmup: 1, vocab: 1, grammar: 1, listening: 1, speaking: 1 },
  balanced:  { warmup: 1, vocab: 2, grammar: 2, listening: 1, speaking: 1 },
  intensive: { warmup: 2, vocab: 2, grammar: 2, listening: 2, speaking: 2 }
};
const STAGES = [
  { id: 'warmup', name: 'Warm-up', bank: B.warmup, sec: 20, scr: 's1-warmup', color: '#f5f2e9' },
  { id: 'vocab', name: 'Vocabulary', bank: B.vocab, sec: 35, scr: 's2-articles', color: '#a3e635' },
  { id: 'grammar', name: 'Grammar', bank: B.grammar, sec: 40, scr: 's3-captions', color: '#f59e0b' },
  { id: 'listening', name: 'Listening', bank: B.listening, sec: 22, scr: 's4-questions', color: '#7dd3fc' },
  { id: 'speaking', name: 'Speaking', bank: B.speaking, sec: 40, scr: 's5-cards', color: '#f0abfc' }
];
const eng = window.AK2TaskEngine.create({ stages: STAGES, presets: PRESETS, state: S.eng, save, maxStudents: 10, maxMult: 4, startStudents: 5 });
const stageOf = id => STAGES.find(s => s.id === id);

/* ───────── екрани ───────── */
const PARTS = [
  { k: 'setup', t: 'Teacher Setup', short: 'Setup' },
  { k: 'welcome', t: 'Welcome to FLOW', short: 'Welcome', min: 3 },
  { k: 'articles', t: 'Complete the Articles', short: 'Articles', min: 4, m: 1 },
  { k: 'captions', t: 'Fix the Photo Captions', short: 'Captions', min: 5, m: 2 },
  { k: 'interview', t: 'The Exclusive Interview', short: 'Interview', min: 4, m: 3 },
  { k: 'readers', t: 'The Readers’ Voice', short: 'Readers', min: 4, m: 4 },
  { k: 'breakout', t: 'The 60-Second Article', short: 'Breakout', min: 7, m: 5 },
  { k: 'publish', t: 'The Big Publication', short: 'Publish', min: 1 },
  { k: 'summary', t: 'Summary', short: 'Summary' },
  { k: 'games', t: 'Game Zone', short: 'Game Zone' }
];
const SCREENS = [
  { id: 'setup', p: 'setup', title: 'Teacher Setup', stage: 'setup' },
  { id: 's1-cover', p: 'welcome', title: 'Lesson Cover', stage: 'welcome' },
  { id: 's1-video', p: 'welcome', title: 'Intro Video', stage: 'welcome' },
  { id: 's1-warmup', p: 'welcome', title: 'Warm-up: What’s Going On?', stage: 'warmup', eng: 'warmup' },
  { id: 's1-mia', p: 'welcome', title: 'A Message from Mia', stage: 'welcome' },
  { id: 's1-mission', p: 'welcome', title: 'Your Editorial Mission', stage: 'welcome' },
  { id: 's2-leo', p: 'articles', title: 'Leo’s Message', stage: 'vocab' },
  { id: 's2-review', p: 'articles', title: 'Vocabulary Quick Review', stage: 'vocab' },
  { id: 's2-articles', p: 'articles', title: 'Fill the Missing Phrases', stage: 'vocab', eng: 'vocab' },
  { id: 's2-done', p: 'articles', title: 'Articles Completed', stage: 'vocab', mission: 1 },
  { id: 's3-maya', p: 'captions', title: 'Maya’s Message', stage: 'grammar' },
  { id: 's3-rule', p: 'captions', title: 'Grammar Quick Reminder', stage: 'grammar' },
  { id: 's3-captions', p: 'captions', title: 'The Caption Editor', stage: 'grammar', eng: 'grammar' },
  { id: 's3-done', p: 'captions', title: 'Captions Approved', stage: 'grammar', mission: 2 },
  { id: 's4-ethan', p: 'interview', title: 'The Story Behind the Photo', stage: 'listening' },
  { id: 's4-before', p: 'interview', title: 'Before Listening', stage: 'listening' },
  { id: 's4-audio', p: 'interview', title: 'Listening', stage: 'listening' },
  { id: 's4-questions', p: 'interview', title: 'Listening Comprehension', stage: 'listening', eng: 'listening' },
  { id: 's4-done', p: 'interview', title: 'Interview Approved', stage: 'listening', mission: 3 },
  { id: 's5-mia', p: 'readers', title: 'Mia’s Editorial Discussion', stage: 'speaking' },
  { id: 's5-cards', p: 'readers', title: 'Five Readers, Five Stories', stage: 'speaking', eng: 'speaking' },
  { id: 's5-done', p: 'readers', title: 'Readers’ Opinions Collected', stage: 'speaking', mission: 4 },
  { id: 's6-brief', p: 'breakout', title: 'The Final Assignment', stage: 'breakout' },
  { id: 's6-rules', p: 'breakout', title: 'Mission Instructions', stage: 'breakout' },
  { id: 's6-teams', p: 'breakout', title: 'Team Setup', stage: 'breakout' },
  { id: 's6-work', p: 'breakout', title: 'Breakout Workspace', stage: 'breakout' },
  { id: 's6-present', p: 'breakout', title: 'Editorial Presentations', stage: 'breakout' },
  { id: 's6-done', p: 'breakout', title: 'All Articles Ready', stage: 'breakout', mission: 5 },
  { id: 's7-publish', p: 'publish', title: 'Publish the Magazine', stage: 'publish' },
  { id: 's7-finale', p: 'publish', title: 'Finale Video', stage: 'publish' },
  { id: 's7-done', p: 'publish', title: 'Mission Accomplished', stage: 'publish' },
  { id: 's8-summary', p: 'summary', title: 'Summary', stage: 'summary' },
  { id: 's9-games', p: 'games', title: 'Game Zone', stage: 'game' }
];
const VIEWS = {};
const idxOf = id => SCREENS.findIndex(s => s.id === id);
const curScreen = () => SCREENS[Math.max(0, idxOf(S.scr))];
const partOf = k => PARTS.find(p => p.k === k);

/* Smart Time Estimator */
const FIXED_SEC = { welcome: 77, articles: 55, captions: 85, interview: 102, readers: 22, breakoutBase: 260, publish: 87 };
function teamsCount() { const n = eng.active().length; const f = S.settings.format; return f === 'solo' ? n : f === 'pairs' ? Math.ceil(n / 2) : (n <= 3 ? 1 : n <= 7 ? 2 : 3); }
function estimate() {
  const n = eng.active().length;
  let sec = Object.entries(FIXED_SEC).reduce((a, [, v]) => a + v, 0) + teamsCount() * 70 + Math.max(0, S.settings.prepMin - 3) * 60;
  STAGES.forEach(st => { sec += n * eng.target(st.id) * st.sec; });
  return { min: Math.round(sec / 60), tasks: STAGES.reduce((a, st) => a + n * eng.target(st.id), 0), per: STAGES.reduce((a, st) => a + eng.target(st.id), 0) };
}

/* ───────── іконки ───────── */
const IC = {
  prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  focus: '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3"/>',
  full: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 20a4 4 0 0 1-4-4"/>',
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
  stamp: '<path d="M5 22h14M5 18h14v-3a2 2 0 0 0-2-2h-3l1-6a3 3 0 1 0-6 0l1 6H7a2 2 0 0 0-2 2z"/>', mag: '<path d="M4 3h12l4 4v14H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>', flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>'
};
const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || IC.sparkle}</svg>`;

/* ───────── текст із розміткою ───────── */
const fmt = s => esc(s).replace(/\[\[a:(.+?)\]\]/g, '<span class="ga">$1</span>').replace(/\[\[p:(.+?)\]\]/g, '<span class="gp">$1</span>')
  .replace(/\[\[x:(.+?)\]\]/g, '<span class="gx">$1</span>').replace(/\{\{(.+?)\}\}/g, '<span class="vx">$1</span>');
const plain = s => String(s).replace(/\[\[[apx]:|\]\]|\{\{|\}\}/g, '');

/* ───────── показ / приховування (відповіді, підказки, переклади) ───────── */
const isOn = k => !!S.reveal[k];
function revealBtn(k, label, ic, opts) {
  opts = opts || {};
  return `<button class="rv ${opts.cls || ''} ${isOn(k) ? 'on' : ''}" data-a="rv" data-k="${esc(k)}" ${opts.hot ? `data-hot="${opts.hot}"` : ''} aria-expanded="${isOn(k)}">${icon(ic || 'eye')}<span>${esc(label)}</span></button>`;
}
const revealBox = (k, html, cls) => `<div class="rvbox ${cls || ''}" data-rvbox="${esc(k)}" ${isOn(k) ? '' : 'hidden'}>${html}</div>`;

/* ───────── медіа ───────── */
const MEDIA = CFG.MEDIA;
const MEDIA_OK = {};
const imgSrc = id => (MEDIA.images[id] || {}).src || '';
function fallbackHTML(id, cls) {
  const m = MEDIA.images[id] || { scene: id, src: id, alt: id };
  return `<div class="fb ${cls || ''}" role="img" aria-label="${esc(m.alt || m.scene)}"><span class="fbi">${icon(m.icon || 'camera')}</span>
    <span class="fbk">FLOW · PHOTO DESK</span><p>${esc(m.scene)}</p><code class="tch">${esc(String(m.src).replace(/^.*\//, ''))} — add this photo later</code></div>`;
}
function img(id, opts) {
  opts = opts || {};
  const m = MEDIA.images[id];
  if (!m || MEDIA_OK[id] === false) return fallbackHTML(id, opts.fbcls);
  return `<img class="${opts.cls || 'ph'}" src="${esc(m.src)}" alt="${esc(m.alt)}" data-mid="${id}" ${opts.eager ? '' : 'loading="lazy"'} decoding="async" ${opts.pos ? `style="object-position:${opts.pos}"` : ''} onerror="L39K.imgFail(this)">`;
}
function imgFail(el) { const id = el.dataset.mid; MEDIA_OK[id] = false; const d = document.createElement('div'); d.innerHTML = fallbackHTML(id); el.replaceWith(d.firstElementChild); }
function probe(id) {
  if (MEDIA_OK[id] != null) return Promise.resolve(MEDIA_OK[id]);
  const m = MEDIA.images[id]; if (!m) return Promise.resolve(false);
  return new Promise(res => { const im = new Image(); im.onload = () => { MEDIA_OK[id] = true; res(true); }; im.onerror = () => { MEDIA_OK[id] = false; res(false); }; im.src = m.src; });
}
function probeAll() { return Promise.all(Object.keys(MEDIA.images).map(probe)); }
function probeUrl(src) { return fetch(src, { method: 'HEAD' }).then(r => r.ok).catch(() => null); }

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
function timerStart() { if (T.running || T.left <= 0) return; T.running = true; T.id = setInterval(() => {
  T.left--; if (T.left === 30 && T.total > 59) sfx('tick');
  if (T.left <= 0) { T.left = 0; timerStop(); sfx('chime'); toast('Time’s up — let the speaker finish', 'warn'); if (T.onEnd) T.onEnd(); }
  drawTimer(); }, 1000); drawTimer(); }
function timerStop() { T.running = false; clearInterval(T.id); T.id = null; drawTimer(); }
function timerAdd(s) { T.left = Math.max(0, T.left + s); T.total = Math.max(T.total, T.left); drawTimer(); }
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
    <button class="btn ghost" data-a="tAdd" data-s="30">+30 s</button><button class="btn ghost" data-a="tAdd" data-s="60">+1 min</button></div></div>`;
}
function timerModal() {
  modal(`<h2>TIMER</h2><div class="row wrap">${[30, 45, 60, 120, 180, 300].map(s => `<button class="btn ghost sm" data-a="tPreset" data-s="${s}">${s < 60 ? s + ' s' : (s / 60) + ' min'}</button>`).join('')}</div>${timerPanel()}<p class="muted sm">The timer never stops an activity — at zero it only shows a quiet notice.</p>`, { label: 'Timer' });
}

/* ───────── відео ───────── */
function videoBlock(vid, opts) {
  opts = opts || {};
  const v = MEDIA.videos[vid];
  return `<div class="vp" data-vp="${vid}"><video playsinline preload="metadata" poster="${esc(imgSrc(v.poster))}"><source src="${esc(v.src)}" type="video/mp4"></video>
    <button class="vbig" data-a="vPlay" aria-label="Play video">${icon('play')}</button>
    <div class="vctl"><button class="ib" data-a="vPlay" aria-label="Play or pause">${icon('play')}</button><button class="ib" data-a="vReplay" aria-label="Replay">${icon('replay')}</button>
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
      d.innerHTML = img(opts && opts.fallbackImg || meta.poster, { eager: true }) + `<div class="vnote">${icon('film')}<span>${esc(meta.desc)}</span><em class="tch">${esc(meta.src.replace(/^.*\//, ''))} — video not available, showing a photo</em></div>`;
      box.replaceWith(d); if (opts && opts.onFail) opts.onFail(vid);
    };
    $('source', box).addEventListener('error', fail); v.addEventListener('error', fail);
    const sync = () => { if (!box.isConnected) return; box.classList.toggle('playing', !v.paused); const b = $$('[data-a="vPlay"]', box)[1]; if (b) b.innerHTML = icon(v.paused ? 'play' : 'pause'); $('[data-a="vMute"]', box).innerHTML = icon(v.muted ? 'mute' : 'vol'); };
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    v.addEventListener('timeupdate', () => { if (!box.isConnected) return; const e = $('.vbar em', box); if (e && v.duration) e.style.width = (100 * v.currentTime / v.duration) + '%'; $('.vt', box).textContent = mmss(Math.floor(v.currentTime)) + ' / ' + mmss(Math.floor(v.duration || 0)); });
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

/* ───────── місії ───────── */
const missionsDone = () => L.missions.filter(m => S.missions[m.n]).length;
const publishUnlocked = () => missionsDone() >= 5 || S.override;
function completeMission(n) { if (!S.missions[n]) { S.missions[n] = Date.now(); save(); return true; } return false; }

/* ───────── навігація ───────── */
let lastScr = null;
function go(id, opts) {
  if (idxOf(id) < 0) return;
  if (id !== 'setup' && !S.started) { toast('Finish Teacher Setup first — press START LESSON', 'warn'); return; }
  stopMedia();
  if (T.total && !T.running && /^(Preparation|Presenting)/.test(T.label) && (SCREENS.find(x => x.id === id) || {}).p !== 'breakout') { T.left = T.total = 0; T.label = ''; }
  S.scr = id; S.visited[id] = 1; if (id !== 'setup') S.resumeAt = id;
  const sc = curScreen();
  if (sc.mission && completeMission(sc.mission)) { setTimeout(() => sfx('stamp'), 350); }
  save(); draw(true);
  if (!(opts && opts.keepScroll)) { const v = $('#view'); if (v) { v.scrollTop = 0; $('#stage').scrollTop = 0; try { v.focus({ preventScroll: true }); } catch (e) { /* */ } } }
}
function next() { const v = VIEWS[S.scr]; if (v && v.next && v.next() === false) return; const i = idxOf(S.scr); if (i < SCREENS.length - 1) go(SCREENS[i + 1].id); }
function prev() { const v = VIEWS[S.scr]; if (v && v.prev && v.prev() === false) return; const i = idxOf(S.scr); if (i > 1) go(SCREENS[i - 1].id); else if (i === 1) go('setup'); }

/* ───────── малювання ───────── */
function draw(full) {
  document.body.classList.toggle('focus', !!S.focus);
  document.body.classList.toggle('pre', !S.started);
  document.body.dataset.scr = S.scr;
  document.body.dataset.part = curScreen().p;
  drawTop(); drawSide(); drawCtrl();
  const v = VIEWS[S.scr], host = $('#view');
  if (full !== false || lastScr !== S.scr) {
    host.innerHTML = v ? v.render() : `<p>Missing screen ${esc(S.scr)}</p>`;
    host.className = 'view v-' + S.scr;
    if (v && v.bind) v.bind(host);
    lastScr = S.scr;
  }
  drawTimer();
  if ($('#drawer').classList.contains('on')) drawDrawer();
}
const rerender = () => draw(true);
function drawTop() {
  const sc = curScreen(), part = partOf(sc.p);
  const n = missionsDone();
  $('#crumb').innerHTML = `<span class="ck">${esc(part.t)}</span><b>${esc(sc.title)}</b>`;
  $('#mtrack').innerHTML = L.missions.map(m => `<i class="${S.missions[m.n] ? 'on' : ''}" title="Mission ${m.n}: ${esc(m.title)}${S.missions[m.n] ? ' — approved' : ''}"></i>`).join('') + `<span>${n}/5</span>`;
  const sync = $('#syncTag');
  if (sync) sync.innerHTML = bridgeOn() ? `<span class="tag ok" title="Progress synced with the Advanced Kids platform">${icon('link')} Group ${esc(window.AKBridge.P.groupNumber || '')}</span>`
    : `<span class="tag" title="Saved in this browser for this group">${S.group ? 'Group ' + esc(S.group) + ' · ' : ''}Local</span>`;
  $('#attBtn').innerHTML = icon('users') + `<span class="lbl">${eng.active().length}</span>`;
  $('#sndBtn').innerHTML = icon(S.settings.sound ? 'vol' : 'mute');
}
function drawSide() {
  const sc = curScreen();
  const st = sc.eng ? stageOf(sc.eng) : null;
  let cur = '';
  if (st) {
    const c = eng.current(st.id), sm = eng.stageSummary(st.id);
    cur = `<div class="sbox now"><span class="sk">Now answering</span><b>${c ? esc(c.name) : '—'}</b>
      <span class="sm">${st.name}: <b>${sm.done}</b> done · <b>${sm.left}</b> left</span>
      <span class="sm">Required: ${sm.students} × ${sm.mult} = <b>${sm.total}</b></span></div>`;
  }
  const parts = PARTS.filter(p => p.k !== 'setup');
  $('#side').innerHTML = `
    <div class="sbrand"><span class="mast">FLOW</span><span class="iss">Issue #01 · Lesson 39</span></div>
    <div class="sbox miss"><span class="sk">Editorial progress</span><b class="big">${missionsDone()}/5</b>
      <ol>${L.missions.map(m => `<li class="${S.missions[m.n] ? 'on' : ''}">${icon(S.missions[m.n] ? 'check' : m.icon)}<span>${esc(m.short)}</span></li>`).join('')}</ol></div>
    ${cur}
    <nav class="snav" aria-label="Lesson stages"><button class="sn ${sc.p === 'setup' ? 'cur' : ''}" data-a="goto" data-s="setup">${icon('users')}<span>Teacher Setup</span></button>
      ${parts.map((p, i) => { const first = SCREENS.find(s => s.p === p.k); const subs = SCREENS.filter(s => s.p === p.k);
        const done = subs.every(s => S.visited[s.id]);
        return `<button class="sn ${sc.p === p.k ? 'cur' : ''} ${done ? 'done' : ''}" data-a="goto" data-s="${first.id}"><i>${i + 1}</i><span>${esc(p.t)}</span>${p.m && S.missions[p.m] ? icon('check', 'ok') : ''}</button>
          ${sc.p === p.k && subs.length > 1 ? `<div class="subs">${subs.map(s => `<button class="ss ${s.id === sc.id ? 'cur' : ''}" data-a="goto" data-s="${s.id}">${esc(s.title)}</button>`).join('')}</div>` : ''}`; }).join('')}
    </nav>
    <div class="sfoot">${S.group ? `<span>Group ${esc(S.group)}</span>` : ''}<span>${eng.active().length} present · ${esc((S.eng.preset || 'compact'))}</span></div>`;
}
function drawCtrl() {
  const i = idxOf(S.scr);
  $('#prevBtn').disabled = i <= 0;
  const nb = $('#nextBtn');
  const v = VIEWS[S.scr];
  const lab = v && v.nextLabel ? v.nextLabel() : (i >= SCREENS.length - 1 ? 'End' : 'Next');
  nb.innerHTML = `<span>${esc(lab)}</span>${icon('next')}`;
  nb.disabled = i >= SCREENS.length - 1 || S.scr === 'setup';
  const sc = curScreen(); const subs = SCREENS.filter(s => s.p === sc.p);
  $('#dots').innerHTML = sc.p === 'setup' ? '' : subs.map(s => `<button class="dot ${s.id === sc.id ? 'on' : ''} ${S.visited[s.id] ? 'seen' : ''}" data-a="goto" data-s="${s.id}" aria-label="${esc(s.title)}" title="${esc(s.title)}"></button>`).join('');
}

/* ───────── панель вчителя (Notes · Tasks · Bank · Session) ───────── */
let drawerTab = 'notes';
function openDrawer(tab) { if (tab) drawerTab = tab; const d = $('#drawer'); d.classList.add('on'); d.setAttribute('aria-hidden', 'false'); drawDrawer(); }
function closeDrawer() { const d = $('#drawer'); if (!d.classList.contains('on')) return false; d.classList.remove('on'); d.setAttribute('aria-hidden', 'true'); return true; }
function drawDrawer() {
  const tabs = [['notes', 'Notes'], ['tasks', 'Tasks'], ['bank', 'Task bank'], ['session', 'Session']];
  $('#drawer .dtabs').innerHTML = tabs.map(([k, t]) => `<button class="${drawerTab === k ? 'on' : ''}" data-a="dtab" data-t="${k}">${t}</button>`).join('') + `<button class="ib" data-a="drawer" aria-label="Close teacher panel">${icon('x')}</button>`;
  const body = $('#drawer .dbody');
  const sc = curScreen();
  if (drawerTab === 'notes') {
    const n = NOTES[sc.id] || { en: [], ua: [] };
    const extra = sc.id === 's1-warmup' ? `<h4>Optional questions</h4><ul>${L.warmupOptional.map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : '';
    body.innerHTML = `<div class="tag">${esc(sc.title)}${n.min ? ' · ' + esc(n.min) : ''}</div><ul class="notes">${n.en.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${n.ua && n.ua.length ? `<ul class="notes ua" lang="uk">${n.ua.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${extra}
      <h4>Keys</h4><p class="muted sm">→ Next · ← Previous · F Focus Mode · H Hint · A Answer · T Translation · Esc close</p>`;
  } else if (drawerTab === 'tasks') {
    const stId = sc.eng || (VIEWS[sc.id] && VIEWS[sc.id].stage) || null;
    body.innerHTML = STAGES.map(st => {
      const sm = eng.stageSummary(st.id), q = eng.queue(st.id);
      return `<details ${st.id === stId ? 'open' : ''}><summary><b>${st.name}</b> <span class="muted">${sm.done} done · ${sm.left} left · N×R = ${sm.students}×${sm.mult} = ${sm.total}</span>${sm.short ? ` <span class="warnt">${sm.short} missing</span>` : ''}</summary>
        <table class="tq"><tbody>${eng.active().map(s => { const done = eng.doneOf(st.id, s.id).map(t => ({ t, v: S.eng.done[st.id][t] })); const pend = q.filter(x => x.sid === s.id);
          return `<tr><th>${esc(s.name)}</th><td>${done.map(d => `<span class="tp ${d.v.res === 'skip' ? 'sk' : 'ok'}" title="${esc(taskLabel(st.id, d.t))}">${d.v.res === 'skip' ? '–' : '✓'} ${esc(d.t)}</span>`).join('')}${pend.map(p => `<span class="tp pe" title="${esc(taskLabel(st.id, p.tid))}">${esc(p.tid)}${p.x ? '+' : ''}</span>`).join('')}</td>
          <td><button class="btn ghost xs" data-a="addExtra" data-st="${st.id}" data-sid="${s.id}" title="Add an optional task for ${esc(s.name)}">${icon('plus')}</button></td></tr>`; }).join('')}</tbody></table>
        <div class="row"><button class="btn ghost xs" data-a="goto" data-s="${st.scr}">Open ${st.name}</button>${eng.queue(st.id).length ? '' : '<span class="muted sm">All required tasks done.</span>'}</div></details>`;
    }).join('') + `<p class="muted sm">✓ done · – skipped · grey = waiting · + optional task. Changing attendance keeps completed tasks and redistributes only unfinished ones.</p>
      <button class="btn ghost sm" data-a="attendance">${icon('users')}<span>Change present students</span></button>`;
  } else if (drawerTab === 'bank') {
    const stId = sc.eng || 'vocab';
    body.innerHTML = `<div class="seg">${STAGES.map(st => `<button class="${st.id === (S.bankTab || stId) ? 'on' : ''}" data-a="bankTab" data-st="${st.id}">${st.name}</button>`).join('')}</div>` + bankList(S.bankTab || stId);
  } else {
    const groups = groupStatus();
    body.innerHTML = `<h4>Jump to stage</h4><div class="jump">${PARTS.map((p, i) => `<button class="btn ghost xs ${curScreen().p === p.k ? 'on' : ''}" data-a="goto" data-s="${SCREENS.find(x => x.p === p.k).id}">${i ? i + '. ' : ''}${esc(p.short)}</button>`).join('')}</div>
      <h4>Group progress</h4>${groups}
      <h4>Missions</h4><div class="mlist">${L.missions.map(m => `<label class="chk"><input type="checkbox" data-a="toggleMission" data-n="${m.n}" ${S.missions[m.n] ? 'checked' : ''}> ${m.n}. ${esc(m.title)}</label>`).join('')}</div>
      <label class="chk"><input type="checkbox" data-a="override" ${S.override ? 'checked' : ''}> Teacher override: unlock publication (an activity was skipped)</label>
      <h4>Lesson</h4><div class="col">
      <button class="btn ghost sm" data-a="restartStage">${icon('reset')}<span>Restart current stage</span></button>
      <button class="btn ghost sm" data-a="markComplete">${icon('check')}<span>${S.completed ? 'Completed ✓ — mark as not completed' : 'Mark Lesson 39 as completed for this group'}</span></button>
      ${bridgeOn() ? `<button class="btn ghost sm" data-a="bridgeFinish">${icon('flag')}<span>Finish lesson on the platform…</span></button>` : ''}
      <button class="btn danger sm" data-a="restartLesson">${icon('trash')}<span>Restart lesson (this group)</span></button></div>
      <p class="muted sm">${bridgeOn() ? 'Synced with the Advanced Kids platform (cloud autosave, Resume on any device).' : 'Saved in this browser (localStorage) — separately for each group. This is not shared between devices; for cloud sync launch the lesson from Teacher Dashboard.'}</p>
      <h4>Media check</h4><div id="mediaList" class="mlist sm">${mediaList()}</div>
      <h4>Live Student Mode</h4><p class="muted sm">Not connected in this lesson: it needs a real-time backend session. Teacher Mode works fully through Zoom screen sharing.</p>`;
  }
}
const AV_OK = {};
function mediaList() {
  const rows = [];
  Object.entries(MEDIA.videos).forEach(([k, v]) => rows.push([v.src, AV_OK[v.src]]));
  Object.entries(MEDIA.audio).forEach(([k, v]) => rows.push([v.src, AV_OK[v.src]]));
  const seen = new Set();
  Object.entries(MEDIA.images).forEach(([k, v]) => { if (!seen.has(v.src)) { seen.add(v.src); rows.push([v.src, MEDIA_OK[k]]); } });
  const miss = rows.filter(r => r[1] === false);
  return `<p class="muted sm">${miss.length ? miss.length + ' file(s) not added yet — the lesson shows a clean placeholder card instead. Add a file with the same name to the same folder; no code changes needed.' : 'All media files found.'}</p>
    <ul class="mfiles">${rows.sort((a, b) => (a[1] === false ? 0 : 1) - (b[1] === false ? 0 : 1)).map(([src, okv]) => `<li class="${okv === false ? 'miss' : okv ? 'ok' : ''}"><span>${okv === false ? '✗' : okv ? '✓' : '…'}</span><code>${esc(src)}</code></li>`).join('')}</ul>`;
}
function checkAV() {
  const all = Object.values(MEDIA.videos).concat(Object.values(MEDIA.audio)).map(v => v.src);
  return Promise.all(all.map(src => probeUrl(src).then(r => { AV_OK[src] = r === null ? undefined : r; })));
}
function taskLabel(st, tid) { const t = eng.task(st, tid); if (!t) return tid; return plain(t.q || t.title || t.s || t.label || tid); }
function bankList(st) {
  const bank = stageOf(st).bank, q = eng.queue(st);
  const state = t => S.eng.done[st][t.id] ? (S.eng.done[st][t.id].res === 'skip' ? 'skipped' : 'done') : q.find(x => x.tid === t.id) ? 'assigned' : 'free';
  return `<ol class="bank">${bank.map(t => `<li class="${state(t)}"><span class="bt">${esc(t.tier)}</span> <b>${esc(t.id)}</b> ${esc(taskLabel(st, t.id))}
    <div class="ans">${esc(answerText(st, t))}</div>${state(t) === 'free' ? `<button class="btn ghost xs" data-a="useTask" data-st="${st}" data-tid="${t.id}">Use next</button>` : `<em>${state(t)}</em>`}</li>`).join('')}</ol>`;
}
function answerText(st, t) {
  if (t.ans) return 'Answer: ' + t.ans.join(' · ');
  if (t.a) return (t.type === 'create' ? '' : 'Answer: ') + plain(t.a);
  if (t.pa) return 'Possible: ' + (Array.isArray(t.pa) ? t.pa.join(' / ') : t.pa);
  return '';
}
function groupStatus() {
  const rows = CFG.GROUPS.concat(customGroups()).map(g => {
    let st = null; try { st = JSON.parse(localStorage.getItem(groupKey(g.id)) || 'null'); } catch (e) { /* */ }
    if (S.group === g.id) st = S;
    const label = !st || !st.started ? 'Not started' : st.completed ? 'Completed ✓' : 'In progress · ' + (SCREENS.find(s => s.id === st.scr) || {}).title;
    return `<tr class="${S.group === g.id ? 'cur' : ''}"><th>${esc(g.label)}</th><td>${esc(label)}</td></tr>`;
  });
  return `<table class="tq gs"><tbody>${rows.join('')}</tbody></table>`;
}
function customGroups() { try { return JSON.parse(localStorage.getItem('ak_l39_groups') || '[]'); } catch (e) { return []; } }

/* ───────── відвідуваність ───────── */
function attendance() {
  if (bridgeOn()) {
    const P = window.AKBridge.P; const draft = P.roster.map(s => Object.assign({}, s));
    const m = modal(`<h2>PRESENT STUDENTS</h2><p class="muted">Group ${esc(P.groupNumber || '')} · synced with the platform. Completed tasks stay; only unfinished tasks are redistributed.</p>
      <div class="att">${draft.map((s, i) => `<label class="chk big"><input type="checkbox" data-i="${i}" ${s.present ? 'checked' : ''}> ${esc(s.name)}</label>`).join('')}</div>
      <div class="row end"><button class="btn pri" id="attOk">Apply</button></div>`, { label: 'Attendance' });
    $('#attOk', m).onclick = () => { $$('input[data-i]', m).forEach(c => { const s = draft[+c.dataset.i]; s.present = c.checked; s.status = c.checked ? (s.status === 'absent' ? 'present' : s.status || 'present') : 'absent'; }); closeModal(); window.AKBridge.applyRoster(draft); };
    return;
  }
  const drawA = () => `<h2>PRESENT STUDENTS</h2><p class="muted">Completed tasks stay. Only unfinished tasks are redistributed — the lesson is not reset.</p>
    <div class="att">${eng.all().map(s => `<div class="arow"><label class="chk big"><input type="checkbox" data-a="attTog" data-sid="${s.id}" ${s.active ? 'checked' : ''}></label>
      <input class="inp" value="${esc(s.name)}" data-sid="${s.id}" aria-label="Student name" maxlength="24"><span class="muted sm">${STAGES.reduce((a, st) => a + eng.doneOf(st.id, s.id).length, 0)} done</span></div>`).join('')}</div>
    <div class="row"><input class="inp" id="newName" placeholder="Add a student (name)" maxlength="24"><button class="btn ghost sm" data-a="attAdd">${icon('plus')}<span>Add</span></button></div>
    <div class="row end"><button class="btn pri" data-a="mclose">Done</button></div>`;
  const m = modal(drawA(), { label: 'Attendance', onClose: () => { rerender(); } });
  m.addEventListener('change', e => { const t = e.target; if (t.matches('input.inp[data-sid]')) eng.rename(t.dataset.sid, t.value); });
  ACT.attTog = el => { if (!eng.setActive(el.dataset.sid, el.checked)) { el.checked = !el.checked; toast('Maximum 10 present students', 'warn'); } toast('Only unfinished tasks were redistributed'); };
  ACT.attAdd = () => { const v = $('#newName').value.trim(); if (!v) return; if (!eng.addStudent(v)) return toast('Maximum 10 present students', 'warn'); m.innerHTML = `<button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>` + drawA(); };
}

/* ───────── дії ───────── */
const ACT = {
  goto: el => go(el.dataset.s), next, prev,
  focus: () => { S.focus = !S.focus; save(); draw(false); toast(S.focus ? 'Focus Mode — press F to exit' : 'Hybrid Workspace'); },
  full: () => fullscreen(),
  drawer: () => { if (!closeDrawer()) openDrawer(); },
  dtab: el => { drawerTab = el.dataset.t; drawDrawer(); if (drawerTab === 'session') Promise.all([checkAV(), probeAll()]).then(() => { const m = $('#mediaList'); if (m) m.innerHTML = mediaList(); }); },
  bankTab: el => { S.bankTab = el.dataset.st; drawDrawer(); },
  notes: () => openDrawer('notes'),
  mclose: () => closeModal(),
  sound: () => { S.settings.sound = !S.settings.sound; save(); drawTop(); },
  attendance: () => attendance(),
  timer: () => timerModal(),
  tToggle: () => { if (T.running) timerStop(); else { if (!T.total) timerSet(60, 'Timer'); timerStart(); } },
  tReset: () => timerReset(), tAdd: el => timerAdd(+el.dataset.s), tPreset: el => { timerSet(+el.dataset.s, 'Timer'); timerStart(); },
  rv: el => { const k = el.dataset.k; S.reveal[k] = !S.reveal[k]; save(); $$(`[data-rvbox="${CSS.escape(k)}"]`).forEach(b => { b.hidden = !S.reveal[k]; }); $$(`[data-a="rv"][data-k="${CSS.escape(k)}"]`).forEach(b => { b.classList.toggle('on', !!S.reveal[k]); b.setAttribute('aria-expanded', String(!!S.reveal[k])); }); },
  nextReader: el => { nextReader(el.dataset.k); rerender(); },
  vPlay: el => vAct('vPlay', el), vReplay: el => vAct('vReplay', el), vMute: el => vAct('vMute', el), vFull: el => vAct('vFull', el),
  words: () => wordsModal(), grammarHelp: () => grammarModal(),
  addExtra: el => { const id = eng.addExtra(el.dataset.st, el.dataset.sid); if (!id) toast('No unused tasks left in this bank', 'warn'); else toast('Optional task added for ' + eng.nameOf(el.dataset.sid)); rerender(); },
  useTask: el => { const c = eng.current(el.dataset.st); const sid = c ? c.sid : (eng.active()[0] || {}).id; if (!sid) return; eng.addExtra(el.dataset.st, sid, el.dataset.tid); toast('Added as the next task'); rerender(); },
  toggleMission: el => { const n = +el.dataset.n; if (el.checked) S.missions[n] = Date.now(); else delete S.missions[n]; save(); draw(false); },
  override: el => { S.override = el.checked; save(); draw(false); toast(S.override ? 'Publication unlocked by the teacher' : 'Override removed'); },
  restartStage: () => {
    const sc = curScreen();
    confirmBox('Restart this stage?', 'Answers and completed tasks of “' + partOf(sc.p).t + '” will be cleared. Other stages stay.', 'Restart stage', () => {
      const ids = SCREENS.filter(s => s.p === sc.p);
      ids.forEach(s => { delete S.visited[s.id]; if (s.eng) { S.eng.done[s.eng] = {}; S.eng.hist[s.eng] = []; S.eng.retired[s.eng] = {}; S.eng.extra[s.eng] = []; delete S.eng.shown[s.eng]; eng.rebuild(s.eng); } if (s.mission) delete S.missions[s.mission]; });
      Object.keys(S.reveal).forEach(k => { if (k.startsWith(sc.p + ':') || ids.some(s => k.startsWith(s.id))) delete S.reveal[k]; });
      if (sc.p === 'breakout') { S.breakout = null; S.checks = {}; S.votes = {}; S.featured = null; S.presentIdx = 0; }
      if (sc.p === 'publish') { S.published = false; S.publishedAt = null; }
      save(); go(ids[0].id); toast('Stage restarted');
    });
  },
  restartLesson: () => confirmBox('Restart the whole lesson?', 'All progress of Lesson 39 for ' + (S.group ? 'Group ' + S.group : 'this session') + ' will be cleared. Student names stay. Other groups and lessons are not affected.', 'Restart lesson', () => {
    const keepStudents = eng.all().map(s => ({ name: s.name, active: s.active, akId: s.akId }));
    const g = S.group, settings = S.settings, plat = S.platform, pm = S.presetMapped, preset = S.eng.preset, mult = Object.assign({}, S.eng.mult);
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, FRESH(), { group: g, settings, platform: plat, presetMapped: pm });
    S.eng = {}; localStorage.setItem(KEY, JSON.stringify(S));
    try { localStorage.setItem('ak_l39_pending_roster', JSON.stringify({ students: keepStudents, preset, mult })); } catch (e) { /* */ }
    saveNow(); saveBlocked = true; location.reload();
  }),
  markComplete: () => { S.completed = !S.completed; S.completedAt = S.completed ? Date.now() : null; save(); draw(false); toast(S.completed ? 'Lesson 39 marked as completed for ' + (S.group ? 'Group ' + S.group : 'this session') : 'Marked as not completed'); },
  bridgeFinish: () => { if (window.AKBridge) window.AKBridge.finish(); }
};
function wordsModal() {
  modal(`<h2>TARGET EXPRESSIONS · LESSON 37</h2>${vocabTable('wm')}`, { wide: true, label: 'Vocabulary help' });
}
function vocabTable(k, opts) {
  opts = opts || {};
  const uaShown = isOn(k + ':ua');
  return `<div class="vtab-tools">${revealBtn(k + ':ua', 'Ukrainian translations', 'globe', { hot: 't' })}</div>
    <div class="vtab ${uaShown ? 'ua-on' : ''}" data-vtab="${k}">${L.vocab.map((v, i) => `<details class="vrow" ${opts.open ? 'open' : ''}><summary><i>${String(i + 1).padStart(2, '0')}</i><b>${esc(v.w)}</b>${revealBox(k + ':ua', `<span class="uat" lang="uk">${esc(v.ua)}</span>`, 'inl')}</summary>
      <div class="vd"><p>${esc(v.def)}</p><p class="ex">“${esc(v.ex)}”</p></div></details>`).join('')}</div>`;
}
function grammarModal() {
  const r = L.rule;
  modal(`<h2>REDUCED RELATIVE CLAUSES</h2><p class="lead">${esc(r.simple)}</p>
    <div class="gcols"><div class="gc a"><h3>ACTIVE → -ing</h3><p>${fmt(r.active.full)}</p><p class="arrow">↓</p><p>${fmt(r.active.short)}</p><p class="muted">${esc(r.active.meaning)} ${esc(r.active.use)}</p></div>
    <div class="gc p"><h3>PASSIVE → V3</h3><p>${fmt(r.passive.full)}</p><p class="arrow">↓</p><p>${fmt(r.passive.short)}</p><p class="muted">${esc(r.passive.meaning)} ${esc(r.passive.use)}</p></div></div>
    <p class="muted sm">${esc(r.note)}</p>`, { wide: true, label: 'Grammar help' });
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
  if (k === 'Escape') { if (closeModal()) return; if (closeDrawer()) return; if (S.focus) { S.focus = false; save(); draw(false); } return; }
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

/* ───────── відкладений склад після Restart lesson ───────── */
(function applyPendingRoster() {
  let p = null; try { p = JSON.parse(localStorage.getItem('ak_l39_pending_roster') || 'null'); } catch (e) { /* */ }
  if (!p) return; localStorage.removeItem('ak_l39_pending_roster');
  const act = p.students.filter(s => s.active);
  eng.setCount(Math.max(1, act.length));
  eng.active().forEach((s, i) => { if (act[i]) { eng.rename(s.id, act[i].name); if (act[i].akId) s.akId = act[i].akId; } });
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
window.L39K = { L, B, CFG, S: () => S, eng, STAGES, PRESETS, PARTS, SCREENS, VIEWS, ACT, T, $, $$, esc, fmt, plain, icon, img, imgSrc, imgFail, fallbackHTML, probe, probeAll, probeUrl,
  MEDIA, MEDIA_OK, videoBlock, bindVideos, stopMedia, sfx, toast, modal, closeModal, confirmBox, copyText, save, saveNow, go, next, prev, draw, rerender, drawSide, drawTop, drawCtrl,
  revealBtn, revealBox, isOn, timerSet, timerStart, timerStop, timerPanel, timerModal, drawTimer, mmss, estimate, stageOf, curScreen, idxOf, partOf, reader, readerChip, nextReader,
  missionsDone, publishUnlocked, completeMission, bridgeOn, noSave: () => { saveBlocked = true; }, fullscreen, vocabTable, attendance, groupKey, customGroups, rnd, answerText, openDrawer, KEY, FRESH };

function boot() {
  if (S.started && !S.startedAt) S.startedAt = Date.now();
  if (!S.started) S.scr = 'setup';
  draw(true);
  platformWatch();
  document.documentElement.classList.add('ready');
  probeAll().then(() => { if (S.scr === 'setup') rerender(); });
}
})();
