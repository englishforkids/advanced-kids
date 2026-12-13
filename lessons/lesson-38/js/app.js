/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · THE PHOTO CHALLENGE — ЯДРО УРОКУ
   стан і збереження · Smart Task Distribution · навігація · Focus Mode ·
   клавіші · панель вчителя · медіа (Photo Explorer, Video Player) ·
   таймер · звуки · відвідуваність
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.L38_CONFIG, L = window.L38, B = window.L38_BANKS, M = window.L38M, NOTES = window.L38_NOTES;
const KEY = CFG.STORAGE_KEY;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

/* ───────── стан ───────── */
function FRESH() {
  return { v: 1, scr: 'setup', sub: {}, eng: {}, started: false, startedAt: null,
    settings: { sound: true, videos: true, optVideos: true, ua: true, breakoutMode: 'teams', photoMode: 'same', prepMin: 3 },
    seed: String(Date.now()), chat: {}, readers: null, choice: null, bonus: false, theories: [], reveal: {}, read: {}, discuss: 0,
    breakout: null, votes: {}, votesClosed: false, completed: false, presetMapped: null, platform: null };
}
let S;
try { const st = JSON.parse(localStorage.getItem(KEY) || 'null'); S = st && st.v === 1 ? Object.assign(FRESH(), st) : FRESH(); } catch (e) { S = FRESH(); }
S.settings = Object.assign(FRESH().settings, S.settings || {});
let saveT = null;
function saveNow() { clearTimeout(saveT); saveT = null; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save', e); } }
function save() { if (!saveT) saveT = setTimeout(saveNow, 120); }
window.addEventListener('pagehide', saveNow);

/* ───────── Smart Task Distribution 2.0 ───────── */
const PRESETS = {
  compact:   { warmup: 1, vocab: 1, reading: 1, grammar: 2, speaking: 1 },
  balanced:  { warmup: 1, vocab: 2, reading: 1, grammar: 3, speaking: 1 },
  intensive: { warmup: 2, vocab: 3, reading: 2, grammar: 4, speaking: 2 }
};
const SENT = L.reading.s;
const wordsIn = i => SENT[i].t.replace(/\[\[[ap]:|\]\]|\{\{|\}\}/g, '').split(/\s+/).length;
function splitText(from, k) {
  const idx = []; for (let i = from; i < SENT.length; i++) idx.push(i);
  if (!k) return [];
  if (from === 0 && k === L.reading.paras.length) return L.reading.paras.map(p => [p[0], p[p.length - 1]]);
  const out = []; let p = 0;
  for (let j = 0; j < k; j++) {
    const left = idx.length - p, portionsLeft = k - j;
    if (left <= 0) { out.push(null); continue; }
    if (portionsLeft === 1) { out.push([idx[p], idx[idx.length - 1]]); p = idx.length; continue; }
    const rem = idx.slice(p).reduce((a, i) => a + wordsIn(i), 0), tgt = rem / portionsLeft;
    let q = p, acc = 0;
    do { acc += wordsIn(idx[q]); q++; } while (q < idx.length && acc + wordsIn(idx[q]) / 2 < tgt && (idx.length - q) > (portionsLeft - 1));
    out.push([idx[p], idx[q - 1]]); p = q;
  }
  return out;
}
function readingPlan(turns, ctx) {
  const done = Object.values(ctx.S.done.reading || {}).filter(v => v.r === 1 && v.portion);
  let from = done.reduce((m, v) => Math.max(m, v.portion[1] + 1), 0);
  const r1 = turns.filter(t => t.r === 1);
  const keep = ctx.keep && ctx.keep.r === 1 && ctx.keep.portion ? ctx.keep : null;
  if (keep) from = Math.max(from, keep.portion[1] + 1);
  const rest = r1.filter(t => t !== keep);
  const parts = splitText(from, rest.length);
  rest.forEach((t, i) => { t.portion = parts[i] || null; });
}
function readingPick(ctx) {
  const t = ctx.turn, bank = B.reading, free = x => !ctx.used.has(x.id) && (!ctx.replacing || x.id !== t.tid);
  if (t.r === 1 && t.portion) {
    const inP = bank.filter(x => free(x) && x.src >= t.portion[0] && x.src <= t.portion[1]);
    const best = inP.find(x => x.primary) || inP.find(x => x.f === 'q') || inP[0];
    if (best) return best.id;
  }
  const any = bank.find(x => free(x) && !x.primary) || bank.find(free);
  return any ? any.id : null;
}
function grammarPick(ctx) {
  const t = ctx.turn, E = ctx.eng, bank = B.grammar;
  const free = x => !ctx.used.has(x.id) && (!ctx.replacing || x.id !== t.tid);
  let kind;
  if (ctx.replacing) kind = (E.task('grammar', t.tid) || {}).kind;
  else {
    const hist = Object.entries(ctx.S.done.grammar || {}).filter(([, v]) => v.sid === t.sid).sort((a, b) => a[1].r - b[1].r).map(([tid]) => (E.task('grammar', tid) || {}).kind);
    (ctx.q || []).filter(x => x.sid === t.sid).forEach(x => hist.push((E.task('grammar', x.tid) || {}).kind));
    kind = hist.length ? (hist[hist.length - 1] === 'active' ? 'passive' : 'active') : ((t.i + t.r - 1) % 2 === 0 ? 'active' : 'passive');
  }
  const fmt = ctx.replacing ? (E.task('grammar', t.tid) || {}).f : (t.r % 2 === 1 ? 'cut' : 'fix');
  const pickFrom = f => bank.find(x => free(x) && (!f || f(x)));
  const x = pickFrom(b => b.f === fmt && b.kind === kind) || pickFrom(b => b.kind === kind) || pickFrom(b => b.f === fmt) || pickFrom();
  return x ? x.id : null;
}
const STAGES = [
  { id: 'warmup', name: 'Warm-up', bank: B.warmup, sec: 25, scr: 's2', color: '#FFD54A' },
  { id: 'vocab', name: 'Vocabulary', bank: B.vocab, sec: 32, scr: 's3', color: '#45D6A0' },
  { id: 'reading', name: 'Reading', bank: B.reading, sec: 38, scr: 's4', color: '#B5BFCE', sequential: true, plan: readingPlan, pick: readingPick },
  { id: 'grammar', name: 'Grammar', bank: B.grammar, sec: 21, scr: 's6', color: '#4DA3FF', pick: grammarPick },
  { id: 'speaking', name: 'Speaking', bank: B.speaking, sec: 28, scr: 's7', color: '#AD8BFF' }
];
const eng = window.AK2TaskEngine.create({ stages: STAGES, presets: PRESETS, state: S.eng, save, maxStudents: 10, maxMult: 4, startStudents: 5 });
const stageOf = id => STAGES.find(s => s.id === id);
/* Smart Time Estimator: спільні (не індивідуальні) частини уроку + ходи учнів */
const FIXED_SEC = { s1: 60, s2: 50, s3: 20, s4: 50, s5: 180, s6: 30, s7: 40, s8: 360, s9: 60 };
function estimate() {
  const n = eng.active().length;
  let sec = Object.values(FIXED_SEC).reduce((a, b) => a + b, 0);
  STAGES.forEach(st => { sec += n * eng.target(st.id) * st.sec; });
  if (!S.settings.optVideos) sec -= 20;
  return { min: Math.round(sec / 60), tasks: STAGES.reduce((a, st) => a + n * eng.target(st.id), 0), per: STAGES.reduce((a, st) => a + eng.target(st.id), 0) };
}

/* ───────── іконки (вектор) ───────── */
const IC = {
  prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  back: '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>', focus: '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3"/>',
  full: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 20a4 4 0 0 1-4-4"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>', vol: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h4v16H7zM14 4h4v16h-4z"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', skip: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>', snow: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M8 5l1-2h6l1 2"/>',
  zin: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>', zout: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M8 11h6"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9"/><path d="M3 3v6h6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>', bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="16" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>', award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>', layers: '<path d="M12 2l10 6-10 6L2 8z"/><path d="M2 16l10 6 10-6M2 12l10 6 10-6"/>',
  film: '<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>', gamepad: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><rect x="2" y="6" width="20" height="12" rx="6"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>', ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'
};
const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;

/* ───────── текст із розміткою ───────── */
const fmt = s => esc(s).replace(/\[\[a:(.+?)\]\]/g, '<span class="ga">$1</span>').replace(/\[\[p:(.+?)\]\]/g, '<span class="gp">$1</span>').replace(/\{\{(.+?)\}\}/g, '<span class="vx">$1</span>');
const plain = s => String(s).replace(/\[\[[ap]:|\]\]|\{\{|\}\}/g, '');
const uaOn = () => S.settings.ua !== false;
const uaBtn = id => uaOn() ? `<button class="uab" data-a="ua" data-id="${id}" title="Український переклад (T)" aria-label="Translation">${icon('globe')}<span>UA</span></button>` : '';
const uaBlock = (id, text) => uaOn() && text ? `<div class="ua" data-ua="${id}" lang="uk">${esc(text)}</div>` : '';

/* ───────── медіа: картинки з резервною карткою ───────── */
const MEDIA = CFG.MEDIA;
const MEDIA_OK = {};
function imgSrc(id) { const m = MEDIA.images[id]; return m ? m.src : ''; }
function fallbackHTML(id, small) {
  const m = MEDIA.images[id] || { scene: id, src: id };
  return `<div class="fb ${small ? 'sm' : ''}" role="img" aria-label="${esc(m.alt || m.scene)}">${icon('camera')}<p>${esc(m.scene)}</p><code class="tch">${esc(m.src.replace(/^.*\//, ''))} — not uploaded yet</code></div>`;
}
function img(id, opts) {
  opts = opts || {};
  const m = MEDIA.images[id];
  if (!m) return fallbackHTML(id, opts.small);
  if (MEDIA_OK[id] === false) return fallbackHTML(id, opts.small);
  const style = (opts.pos ? `object-position:${opts.pos};` : '') + (opts.zoom ? `transform:scale(${opts.zoom[0]});transform-origin:${opts.zoom[1]} ${opts.zoom[2]};` : '');
  return `<img class="${opts.cls || 'ph'}" src="${esc(m.src)}" alt="${esc(m.alt)}" data-mid="${id}" ${opts.eager ? '' : 'loading="lazy"'} decoding="async" style="${style}${opts.fit ? 'object-fit:' + opts.fit : ''}" onerror="L38.imgFail(this)">`;
}
L.imgFail = el => { const id = el.dataset.mid; MEDIA_OK[id] = false; const small = el.classList.contains('thumb'); const d = document.createElement('div'); d.innerHTML = fallbackHTML(id, small); const fb = d.firstElementChild; el.replaceWith(fb); };
function probe(id) {
  if (MEDIA_OK[id] != null) return Promise.resolve(MEDIA_OK[id]);
  const m = MEDIA.images[id]; if (!m) return Promise.resolve(false);
  return new Promise(res => { const im = new Image(); im.onload = () => { MEDIA_OK[id] = true; res(true); }; im.onerror = () => { MEDIA_OK[id] = false; res(false); }; im.src = m.src; });
}
function preload(id) { const m = MEDIA.images[id]; if (m && MEDIA_OK[id] !== false) { const im = new Image(); im.src = m.src; } }

/* ───────── звуки (WebAudio, тихі) ───────── */
let AC = null;
function sfx(kind) {
  if (!S.settings.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime, g = AC.createGain(); g.connect(AC.destination);
    const tone = (f, s, d, type, v) => { const o = AC.createOscillator(); const gg = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; gg.gain.setValueAtTime(0, t0 + s); gg.gain.linearRampToValueAtTime(v || .12, t0 + s + .01); gg.gain.exponentialRampToValueAtTime(.0001, t0 + s + d); o.connect(gg); gg.connect(g); o.start(t0 + s); o.stop(t0 + s + d + .02); };
    if (kind === 'ok') { tone(660, 0, .18); tone(880, .1, .25); }
    else if (kind === 'no') { tone(300, 0, .2, 'triangle', .08); }
    else if (kind === 'ping') { tone(1046, 0, .15, 'sine', .1); tone(1318, .12, .2, 'sine', .08); }
    else if (kind === 'tick') { tone(1200, 0, .03, 'square', .03); }
    else if (kind === 'chime') { tone(784, 0, .4, 'sine', .1); tone(988, .2, .5, 'sine', .08); }
    else if (kind === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .1, .35, 'triangle', .09)); }
    else if (kind === 'shutter') {
      const len = .12, buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      [0, .09].forEach(s => { const src = AC.createBufferSource(); src.buffer = buf; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; const gg = AC.createGain(); gg.gain.value = .25; src.connect(f); f.connect(gg); gg.connect(g); src.start(t0 + s); });
    }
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
  const w = $('#modal'); w.innerHTML = `<div class="mwrap ${opts.wide ? 'wide' : ''} ${opts.full ? 'full' : ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.label || 'Dialog')}"><button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>${html}</div>`;
  w.classList.add('on'); modalClose = opts.onClose || null;
  const f = $('.mwrap [data-focus], .mwrap button:not(.mx), .mwrap input', w); if (f) setTimeout(() => f.focus(), 30);
  return $('.mwrap', w);
}
function closeModal() { const w = $('#modal'); if (!w.classList.contains('on')) return false; w.classList.remove('on'); w.innerHTML = ''; const c = modalClose; modalClose = null; if (c) c(); return true; }
function confirmBox(title, text, okLabel, fn) {
  const m = modal(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn danger" id="cOk">${esc(okLabel)}</button></div>`, { label: title });
  $('#cOk', m).onclick = () => { closeModal(); fn(); };
}

/* ───────── таймер ───────── */
const T = { left: 0, total: 0, running: false, label: '', id: null, warned: false, onEnd: null, scope: null };
function timerSet(sec, label, scope, onEnd) { timerStop(); T.left = T.total = sec; T.label = label || 'Timer'; T.warned = false; T.onEnd = onEnd || null; T.scope = scope || S.scr; drawTimer(); }
function timerStart() { if (T.running || T.left <= 0) return; T.running = true; T.id = setInterval(() => {
  T.left--; if (T.left === 30 && T.total > 45 && !T.warned) { T.warned = true; sfx('tick'); }
  if (T.left <= 0) { T.left = 0; timerStop(); sfx('chime'); toast('Time’s up!', 'warn'); if (T.onEnd) T.onEnd(); }
  drawTimer(); }, 1000); drawTimer(); }
function timerStop() { T.running = false; clearInterval(T.id); T.id = null; drawTimer(); }
function timerAdd(s) { T.left = Math.max(0, T.left + s); T.total = Math.max(T.total, T.left); drawTimer(); }
function timerClear() { timerStop(); T.left = T.total = 0; T.label = ''; T.scope = null; drawTimer(); }
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function drawTimer() {
  const host = $('#timerChip'); if (host) {
    host.hidden = !T.total; host.classList.toggle('warn', T.left <= 30 && T.total > 45 && T.left > 0); host.classList.toggle('run', T.running);
    host.innerHTML = `${icon('timer')}<b>${mmss(T.left)}</b><span>${esc(T.label)}</span>`;
  }
  $$('[data-timer-view]').forEach(el => { el.textContent = mmss(T.left); el.closest('.tbig') && el.closest('.tbig').classList.toggle('warn', T.left <= 30 && T.total > 45); });
  $$('[data-timer-bar]').forEach(el => { el.style.width = (T.total ? 100 * T.left / T.total : 0) + '%'; });
  $$('[data-a="tToggle"]').forEach(b => { b.innerHTML = T.running ? icon('pause') + 'Pause' : icon('play') + (T.left < T.total && T.left > 0 ? 'Resume' : 'Start'); });
}
function timerPanel(label) {
  return `<div class="tbig"><div class="tface"><span class="tl">${esc(label || T.label)}</span><b data-timer-view>${mmss(T.left)}</b><i><em data-timer-bar style="width:${T.total ? 100 * T.left / T.total : 0}%"></em></i></div>
    <div class="tbtns"><button class="btn pri" data-a="tToggle">${T.running ? icon('pause') + 'Pause' : icon('play') + 'Start'}</button><button class="btn ghost" data-a="tReset">${icon('reset')}Reset</button>
    <button class="btn ghost" data-a="tAdd" data-s="30">+30 s</button><button class="btn ghost" data-a="tAdd" data-s="60">+1 min</button><button class="btn ghost" data-a="tEnd">End early</button></div></div>`;
}

/* ───────── відео ───────── */
function videoBlock(vid, opts) {
  opts = opts || {};
  const v = MEDIA.videos[vid]; if (!v) return fallbackHTML(opts.poster || 'mia-room');
  const off = (!S.settings.videos) || (!v.primary && !S.settings.optVideos);
  const poster = imgSrc(v.poster);
  if (off) return `<div class="vp off">${img(v.poster, { eager: true })}<div class="vnote">${icon('film')} Video switched off in Teacher Setup — showing the photo.</div></div>`;
  return `<div class="vp" data-vp="${vid}"><video playsinline preload="none" poster="${esc(poster)}" ${opts.loop ? 'loop' : ''}><source src="${esc(v.src)}" type="video/mp4"></video>
    <button class="vbig" data-a="vPlay" aria-label="Play video">${icon('play')}</button>
    <div class="vfreeze" hidden>${icon('snow')} FREEZE FRAME</div>
    <div class="vctl"><button class="ib" data-a="vPlay" aria-label="Play or pause">${icon('play')}</button><button class="ib" data-a="vReplay" aria-label="Replay">${icon('replay')}</button>
      <button class="ib" data-a="vMute" aria-label="Mute or unmute">${icon('vol')}</button><button class="ib" data-a="vFreeze" aria-label="Freeze frame">${icon('snow')}</button>
      <i class="vbar"><em></em></i><button class="ib" data-a="vFull" aria-label="Fullscreen">${icon('full')}</button>${opts.skip !== false ? `<button class="btn ghost sm" data-a="vSkip">${icon('skip')}Skip</button>` : ''}</div></div>`;
}
function bindVideos(root, opts) {
  $$('.vp[data-vp]', root).forEach(box => {
    const vid = box.dataset.vp, v = $('video', box), meta = MEDIA.videos[vid];
    const fail = () => { if (!box.isConnected) return; const d = document.createElement('div'); d.className = 'vp off'; d.innerHTML = img(meta.poster, { eager: true }) + `<div class="vnote">${icon('film')} ${esc(meta.desc)}</div>`; box.replaceWith(d); (opts && opts.onEnd) && opts.onEnd(vid, true); };
    $('source', box).addEventListener('error', fail); v.addEventListener('error', fail);
    const sync = () => { box.classList.toggle('playing', !v.paused); $$('[data-a="vPlay"]', box).forEach((b, i) => { if (i) b.innerHTML = icon(v.paused ? 'play' : 'pause'); }); $('[data-a="vMute"]', box).innerHTML = icon(v.muted ? 'mute' : 'vol'); };
    v.addEventListener('play', () => { $('.vfreeze', box).hidden = true; sync(); }); v.addEventListener('pause', sync);
    v.addEventListener('timeupdate', () => { const e = $('.vbar em', box); if (e && v.duration) e.style.width = (100 * v.currentTime / v.duration) + '%'; });
    v.addEventListener('ended', () => { sync(); box.classList.add('ended'); if (opts && opts.onEnd) opts.onEnd(vid, false); });
    box._v = v;
  });
}
function vAct(a, btn) {
  const box = btn.closest('.vp'); const v = box && box._v; if (!v) return;
  if (a === 'vPlay') { if (v.paused) { box.classList.remove('ended'); v.play().catch(() => {}); } else v.pause(); }
  if (a === 'vReplay') { v.currentTime = 0; box.classList.remove('ended'); v.play().catch(() => {}); }
  if (a === 'vMute') { v.muted = !v.muted; $('[data-a="vMute"]', box).innerHTML = icon(v.muted ? 'mute' : 'vol'); }
  if (a === 'vFreeze') { v.pause(); $('.vfreeze', box).hidden = false; sfx('shutter'); }
  if (a === 'vFull') fullscreen(box);
}
function stopMedia() { $$('#view video').forEach(v => { try { v.pause(); } catch (e) { /* */ } }); }

/* ───────── Photo Explorer ───────── */
const PXS = new Map();
function explorer(key, id, opts) {
  opts = opts || {};
  const m = MEDIA.images[id];
  if (!m || MEDIA_OK[id] === false) return `<div class="px nofile">${fallbackHTML(id)}</div>`;
  const stages = opts.stages || null;
  return `<div class="px ${opts.cls || ''} ${stages ? 'staged' : ''}" data-px="${key}" data-img="${id}" tabindex="0" aria-label="${esc(m.alt)} — photo viewer">
    <div class="pxv"><img src="${esc(m.src)}" alt="${esc(m.alt)}" draggable="false" data-mid="${id}" onerror="L38.pxFail(this)"></div>
    <div class="pxl"></div>
    <div class="pxbrackets" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    ${stages ? `<div class="pxstage" aria-live="polite"></div>` : ''}
    <div class="pxtools">
      ${stages ? `<button class="ib" data-a="pxStage" data-d="-1" aria-label="Previous reveal stage">${icon('prev')}</button><span class="pxcount"></span><button class="ib" data-a="pxStage" data-d="1" aria-label="Next reveal stage">${icon('next')}</button><i class="sep"></i>` : ''}
      <button class="ib" data-a="pxZoom" data-d="1" aria-label="Zoom in">${icon('zin')}</button><button class="ib" data-a="pxZoom" data-d="-1" aria-label="Zoom out">${icon('zout')}</button>
      <button class="ib" data-a="pxReset" aria-label="Reset view">${icon('reset')}</button>
      ${opts.details ? `<button class="ib" data-a="pxDetails" aria-label="Reveal all details" title="Reveal all details">${icon('layers')}</button>` : ''}
      ${opts.markers ? `<button class="ib" data-a="pxMarkers" aria-label="Show or hide numbers" title="Numbers">#</button>` : ''}
      <button class="ib" data-a="pxHide" aria-label="Hide interface" title="Hide interface">${icon('eyeoff')}</button>
      <button class="ib" data-a="pxFull" aria-label="Fullscreen photo">${icon('full')}</button></div>
    <button class="pxshow" data-a="pxHide" aria-label="Show photo controls">${icon('eye')}</button></div>`;
}
L.pxFail = el => { const box = el.closest('.px'); MEDIA_OK[box.dataset.img] = false; box.classList.add('nofile'); box.innerHTML = fallbackHTML(box.dataset.img); PXS.delete(box.dataset.px); };
function bindExplorers(root, cfgs) {
  $$('.px[data-px]', root).forEach(box => {
    const key = box.dataset.px, c = (cfgs || {})[key] || {};
    const im = $('img', box), vv = $('.pxv', box);
    const st = { box, im, stages: c.stages || null, stage: c.stage != null ? c.stage : 0, z: 1, x: .5, y: .5, details: !!c.details && c.showDetails, markers: c.markers || null, showMarkers: !!c.showMarkers, onStage: c.onStage, dets: c.details || null, ready: false };
    PXS.set(key, st);
    const setView = () => { const s = st.stages ? st.stages[st.stage] : { z: 1, x: .5, y: .5 }; st.z = s.z; st.x = s.x; st.y = s.y; };
    setView();
    const go = () => { st.ready = true; pxApply(st, false); void im.offsetWidth; im.classList.add('on'); };
    if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
    if (box.classList.contains('locked')) return;
    /* жести */
    let drag = null; const pts = new Map(); let pinch = null;
    vv.addEventListener('pointerdown', e => { vv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, cx: st.x, cy: st.y }; else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: st.z }; drag = null; } });
    vv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; st.z = Math.max(1, Math.min(6, pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); pxApply(st); return; }
      if (drag && st.z > 1.001) { const g = st.geo; if (!g) return; st.x = drag.cx - (e.clientX - drag.x) / (g.bw * st.z); st.y = drag.cy - (e.clientY - drag.y) / (g.bh * st.z); pxApply(st); } });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null; };
    vv.addEventListener('pointerup', up); vv.addEventListener('pointercancel', up);
    vv.addEventListener('wheel', e => { e.preventDefault(); const g = st.geo; if (!g) return; const r = vv.getBoundingClientRect();
      const fx = (e.clientX - r.left - g.tx) / (g.bw * st.z), fy = (e.clientY - r.top - g.ty) / (g.bh * st.z);
      const nz = Math.max(1, Math.min(6, st.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      st.x = fx + (st.x - fx) * st.z / nz; st.y = fy + (st.y - fy) * st.z / nz; st.z = nz; pxApply(st); }, { passive: false });
    box.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') { pxZoom(st, 1); e.preventDefault(); } if (e.key === '-') { pxZoom(st, -1); e.preventDefault(); } });
  });
}
function pxApply(st, anim) {
  const box = st.box, vv = $('.pxv', box), im = st.im; if (!im || !im.naturalWidth) return;
  const vw = vv.clientWidth, vh = vv.clientHeight; if (!vw || !vh) return;
  const base = Math.min(vw / im.naturalWidth, vh / im.naturalHeight), bw = im.naturalWidth * base, bh = im.naturalHeight * base;
  const dw = bw * st.z, dh = bh * st.z;
  let tx = vw / 2 - st.x * dw, ty = vh / 2 - st.y * dh;
  tx = dw > vw ? Math.min(0, Math.max(vw - dw, tx)) : (vw - dw) / 2;
  ty = dh > vh ? Math.min(0, Math.max(vh - dh, ty)) : (vh - dh) / 2;
  st.x = (vw / 2 - tx) / dw; st.y = (vh / 2 - ty) / dh;
  st.geo = { bw, bh, tx, ty, vw, vh };
  im.style.width = bw + 'px'; im.style.height = bh + 'px';
  im.classList.toggle('anim', !!anim);
  im.style.transform = `translate(${tx}px,${ty}px) scale(${st.z})`;
  box.classList.toggle('zoomed', st.z > 1.01);
  const lab = $('.pxstage', box);
  if (st.stages && lab) { const s = st.stages[st.stage]; lab.innerHTML = s.q ? `<b>${esc(s.label || ('STAGE ' + (st.stage + 1)))}</b><span>${esc(s.q)}</span>${s.ua && uaOn() ? `<em class="ua" data-ua="px${st.stage}">${esc(s.ua)}</em>` : ''}` : ''; const c = $('.pxcount', box); if (c) c.textContent = (st.stage + 1) + ' / ' + st.stages.length; }
  /* підписи й номери */
  const layer = $('.pxl', box); let h = '';
  if (st.details && st.dets) h += st.dets.map(d => `<span class="pin ${d.k === 'p' ? 'p' : 'a'}" style="left:${tx + d.x * dw}px;top:${ty + d.y * dh}px">${esc(d.t)}</span>`).join('');
  if (st.showMarkers && st.markers) h += st.markers.map((p, i) => `<span class="mk" style="left:${tx + p[0] * dw}px;top:${ty + p[1] * dh}px">${i + 1}</span>`).join('');
  layer.innerHTML = h;
}
function flash(el) { if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 700); }
function pxZoom(st, d) { st.z = Math.max(1, Math.min(6, st.z * (d > 0 ? 1.35 : 1 / 1.35))); pxApply(st, true); }
function pxAct(a, btn) {
  const box = btn.closest('.px'); const st = box && PXS.get(box.dataset.px); if (!st) { if (a === 'pxFull' && box) fullscreen(box); return; }
  if (a === 'pxZoom') pxZoom(st, +btn.dataset.d);
  if (a === 'pxReset') { const s = st.stages ? st.stages[st.stage] : { z: 1, x: .5, y: .5 }; Object.assign(st, { z: s.z, x: s.x, y: s.y }); pxApply(st, true); }
  if (a === 'pxStage') pxSetStage(st, st.stage + (+btn.dataset.d));
  if (a === 'pxDetails') { st.details = !st.details; pxApply(st); }
  if (a === 'pxMarkers') { st.showMarkers = !st.showMarkers; pxApply(st); }
  if (a === 'pxHide') box.classList.toggle('bare');
  if (a === 'pxFull') fullscreen(box);
}
function pxSetStage(st, n) {
  if (!st.stages) return false;
  n = Math.max(0, Math.min(st.stages.length - 1, n)); if (n === st.stage) return false;
  st.stage = n; const s = st.stages[n]; Object.assign(st, { z: s.z, x: s.x, y: s.y }); pxApply(st, true); sfx('shutter'); flash(st.box);
  if (st.onStage) st.onStage(n); return true;
}
window.addEventListener('resize', () => { PXS.forEach(st => { if (st.box.isConnected) pxApply(st); }); });
document.addEventListener('fullscreenchange', () => setTimeout(() => PXS.forEach(st => { if (st.box.isConnected) pxApply(st); }), 60));

function fullscreen(el) {
  try { if (document.fullscreenElement) document.exitFullscreen(); else (el || document.documentElement).requestFullscreen(); } catch (e) { toast('Fullscreen is not available here'); }
}

/* ───────── чати й діалоги ───────── */
function who(k) { return L.cast[k] || { name: k }; }
function bubble(m, i, opts) {
  opts = opts || {};
  const c = who(m.who), side = m.who === (opts.me || 'mia') ? 'me' : 'them';
  const reader = opts.readers && opts.readers[m.who] ? `<em class="rd">read by ${esc(eng.nameOf(opts.readers[m.who]))}</em>` : '';
  const av = c.img ? `<span class="av">${img(c.img, { cls: 'avi', eager: true })}</span>` : `<span class="av host">${icon(m.who === 'host' ? 'award' : 'camera')}</span>`;
  return `<div class="bub ${side} w-${m.who}" style="--c:${c.color || '#B5BFCE'}">${av}<div class="bb"><b>${esc(c.short || c.name)}${reader}</b><p>${fmt(m.t)}</p>${uaBlock('m' + (opts.k || '') + i, m.ua)}</div></div>`;
}
function dialogue(list, k) { return `<div class="dlg">${list.map((m, i) => bubble(m, i, { k, me: 'mia', readers: S.readers })).join('')}</div>`; }

/* ───────── відвідуваність ───────── */
const bridgeOn = () => !!(window.AK_BRIDGE_ACTIVE && window.AKBridge && window.AKBridge.P);
function attendance() {
  if (bridgeOn()) {
    const P = window.AKBridge.P, draft = P.roster.map(s => Object.assign({}, s));
    const draw = () => `<h2>EDIT ATTENDANCE</h2><p class="muted">Group ${esc(P.groupNumber || '')} · synced with the Advanced Kids platform. Completed tasks stay; only future turns are redistributed.</p>
      <div class="att">${draft.map((s, i) => `<label class="arow"><input type="checkbox" data-i="${i}" ${s.present ? 'checked' : ''}><span>${esc(s.name)}${s.guest ? ' <em>(guest)</em>' : ''}</span></label>`).join('')}</div>
      <div class="row"><input class="in" id="gName" maxlength="24" placeholder="Temporary student name"><button class="btn ghost" id="gAdd">${icon('plus')}Add</button></div>
      <div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" id="attOk">Apply</button></div>`;
    const m = modal(draw(), { label: 'Edit attendance' });
    const bind = () => {
      $$('[data-i]', m).forEach(c => c.onchange = () => { const s = draft[+c.dataset.i]; s.present = c.checked; s.status = c.checked ? 'present' : 'absent'; });
      $('#gAdd', m).onclick = () => { const n = $('#gName', m).value.trim().slice(0, 24); if (!n) return; draft.push({ id: 'guest-' + Date.now().toString(36), name: n, avatar: '🙂', present: true, status: 'present', guest: true }); m.innerHTML = `<button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>` + draw(); bind(); };
      $('#attOk', m).onclick = () => { closeModal(); window.AKBridge.applyRoster(draft); setTimeout(() => draw(), 300); };
    };
    bind(); return;
  }
  const draw = () => `<h2>EDIT ATTENDANCE</h2><p class="muted">Completed tasks and answers stay. Only future turns are recalculated. ${S.platform ? '' : 'Local session (this browser).'}</p>
    <div class="att">${eng.all().map(s => `<div class="arow"><input type="checkbox" data-on="${s.id}" ${s.active ? 'checked' : ''} aria-label="${esc(s.name)} present"><input class="in" data-nm="${s.id}" value="${esc(s.name)}" maxlength="24" aria-label="Name">
      <span class="muted sm">${STAGES.reduce((a, st) => a + eng.doneOf(st.id, s.id).length, 0)} done</span><button class="ib" data-rm="${s.id}" aria-label="Remove ${esc(s.name)}" title="Remove (only if no completed tasks)">${icon('trash')}</button></div>`).join('')}</div>
    <div class="row"><input class="in" id="tName" maxlength="24" placeholder="Temporary student name"><button class="btn ghost" id="tAdd">${icon('plus')}Add student</button></div>
    <div class="row end"><button class="btn pri" data-a="mclose">Done</button></div>`;
  const m = modal(draw(), { label: 'Edit attendance', onClose: () => draw() });
  const bind = () => {
    $$('[data-on]', m).forEach(c => c.onchange = () => { if (!eng.setActive(c.dataset.on, c.checked)) { c.checked = !c.checked; toast('Maximum 10 active students'); } });
    $$('[data-nm]', m).forEach(c => c.onchange = () => eng.rename(c.dataset.nm, c.value));
    $$('[data-rm]', m).forEach(b => b.onclick = () => { if (eng.all().length <= 1) return; if (!eng.remove(b.dataset.rm)) toast('This student has completed tasks — marked absent instead'); m.innerHTML = `<button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>` + draw(); bind(); });
    $('#tAdd', m).onclick = () => { const n = $('#tName', m).value.trim(); if (!eng.addStudent(n || '')) toast('Maximum 10 active students'); m.innerHTML = `<button class="ib mx" data-a="mclose" aria-label="Close">${icon('x')}</button>` + draw(); bind(); };
  };
  bind();
}

/* ───────── екрани ───────── */
const SCREENS = [
  { id: 'setup', n: 0, title: 'Teacher Setup', short: 'Setup' },
  { id: 's1', n: 1, title: 'You’ve Got a Message', short: 'Message', min: 1 },
  { id: 's2', n: 2, title: 'What Am I Looking At?', short: 'Warm-up', min: 3, stage: 'warmup' },
  { id: 's3', n: 3, title: 'Back in the Zone', short: 'Words', min: 3, stage: 'vocab' },
  { id: 's4', n: 4, title: 'The Real Story', short: 'Reading', min: 4, stage: 'reading' },
  { id: 's5', n: 5, title: 'Less Is More', short: 'Grammar', min: 3 },
  { id: 's6', n: 6, title: 'The Caption Challenge', short: 'Captions', min: 4, stage: 'grammar' },
  { id: 's7', n: 7, title: 'Explain This Photo!', short: 'Speaking', min: 3, stage: 'speaking' },
  { id: 's8', n: 8, title: 'What’s Going On?', short: 'Breakout', min: 6 },
  { id: 's9', n: 9, title: 'And the Winner Is…', short: 'Finale', min: 1 },
  { id: 'zone', n: 10, title: 'Game Zone', short: 'Game Zone' }
];
const VIEWS = {};             /* id → { steps():[keys], render(step), after(step, root), next(step), prev(step), hint(), answer() } */
const UI = { drawer: false, tab: 'notes', ans: {}, hint: {}, extra: {} };
const curScreen = () => SCREENS.find(s => s.id === S.scr) || SCREENS[0];
function stepsOf(id) { const v = VIEWS[id]; return v ? v.steps() : ['main']; }
function stepKey() { const st = stepsOf(S.scr); const k = (S.sub || {})[S.scr]; return st.includes(k) ? k : st[0]; }
const stepIndex = () => stepsOf(S.scr).indexOf(stepKey());
function go(scr, step) {
  if (scr !== S.scr) { stopMedia(); if (T.scope && T.scope !== scr && !(T.scope === 's8' && scr === 's8')) timerClear(); UI.ans = {}; UI.hint = {}; UI.uaAll = false; }
  S.scr = scr; S.sub = S.sub || {}; if (scr !== 'setup') S.lastScr = scr;
  const st = stepsOf(scr); S.sub[scr] = step && st.includes(step) ? step : (step === 'last' ? st[st.length - 1] : st[0]);
  save(); draw(true);
}
function setStep(k) { stopMedia(); UI.ans = {}; UI.hint = {}; S.sub[S.scr] = k; save(); draw(true); }
function next() {
  const v = VIEWS[S.scr], k = stepKey();
  if (v && v.next && v.next(k)) return;
  const st = stepsOf(S.scr), i = st.indexOf(k);
  if (i < st.length - 1) return setStep(st[i + 1]);
  const si = SCREENS.findIndex(s => s.id === S.scr);
  if (S.scr === 's9' || S.scr === 'zone' || S.scr === 'setup') return;
  go(SCREENS[si + 1].id);
}
function prev() {
  const v = VIEWS[S.scr], k = stepKey();
  if (v && v.prev && v.prev(k)) return;
  const st = stepsOf(S.scr), i = st.indexOf(k);
  if (i > 0) return setStep(st[i - 1]);
  const si = SCREENS.findIndex(s => s.id === S.scr);
  if (si > 1 && S.scr !== 'zone') go(SCREENS[si - 1].id, 'last');
}

/* ───────── шапка, панель, нижня панель ───────── */
function drawTop() {
  const c = curScreen();
  $('#film').innerHTML = SCREENS.filter(s => s.n >= 1 && s.n <= 9).map(s => `<button class="fr ${s.id === S.scr ? 'on' : ''} ${SCREENS.findIndex(x => x.id === s.id) < SCREENS.findIndex(x => x.id === S.scr) ? 'past' : ''}" data-a="goto" data-s="${s.id}" title="${s.n}. ${esc(s.title)}"><b>${s.n}</b><span>${esc(s.short)}</span></button>`).join('')
    + `<button class="fr zone ${S.scr === 'zone' ? 'on' : ''}" data-a="goto" data-s="zone" title="Game Zone">${icon('gamepad')}<span>Game Zone</span></button>`;
  const n = eng.active().length;
  $('#attBtn').innerHTML = `${icon('users')}<b>${n}</b>`;
  $('#sndBtn').innerHTML = icon(S.settings.sound ? 'vol' : 'mute');
  $('#sndBtn').setAttribute('aria-pressed', String(!!S.settings.sound));
  document.body.classList.toggle('focus', !!UI.focus);
  document.body.classList.toggle('setup', S.scr === 'setup');
  document.body.classList.toggle('noua', !uaOn());
  document.body.classList.toggle('bridged', bridgeOn());
  const sync = $('#syncTag'); if (sync) sync.innerHTML = bridgeOn() ? `<span class="tag ok" title="Progress synced with the Advanced Kids platform">${icon('link')} Group ${esc(window.AKBridge.P.groupNumber || '')}</span>` : `<span class="tag" title="Progress is saved only in this browser">Local</span>`;
}
function drawCtrl() {
  const st = stepsOf(S.scr), i = stepIndex(), c = curScreen();
  $('#dots').innerHTML = S.scr === 'setup' ? '' : `<span class="sct">${c.n <= 9 ? 'Screen ' + c.n + ' · ' : ''}${esc(c.title)}</span>` + (st.length > 1 ? `<span class="dts">${st.map((k, j) => `<i class="${j === i ? 'on' : j < i ? 'past' : ''}"></i>`).join('')}</span>` : '');
  const v = VIEWS[S.scr];
  const lbl = v && v.nextLabel ? v.nextLabel(stepKey()) : null;
  $('#nextBtn').innerHTML = (lbl || 'Next') + icon('next');
  $('#nextBtn').hidden = S.scr === 'setup' || (S.scr === 's9' && i === st.length - 1) || S.scr === 'zone';
  $('#prevBtn').hidden = S.scr === 'setup' || (S.scr === 's1' && i === 0);
}
function drawDrawer() {
  const d = $('#drawer'); d.classList.toggle('on', !!UI.drawer); d.setAttribute('aria-hidden', String(!UI.drawer));
  if (!UI.drawer) return;
  const tabs = [['notes', 'Notes'], ['tasks', 'Tasks'], ['session', 'Session']];
  $('.dtabs', d).innerHTML = tabs.map(([k, t]) => `<button class="${UI.tab === k ? 'on' : ''}" data-a="dtab" data-t="${k}">${t}</button>`).join('') + `<button class="ib" data-a="drawer" aria-label="Close teacher panel">${icon('x')}</button>`;
  const body = $('.dbody', d);
  if (UI.tab === 'notes') {
    const n = NOTES[S.scr] || NOTES.setup;
    body.innerHTML = `<h3>${esc(curScreen().title)}</h3>${n.obj ? `<p><b>Objective:</b> ${esc(n.obj)}</p>` : ''}${n.time ? `<p><b>Timing:</b> ${esc(n.time)}</p>` : ''}
      ${n.exp ? `<h4>Expected answers</h4><ul>${n.exp.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${n.mist ? `<h4>Common mistakes</h4><ul>${n.mist.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${n.tips ? `<h4>Suggestions</h4><ul>${n.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${n.teacher ? `<div class="tnote"><b>Hidden teacher note</b><p>${esc(n.teacher)}</p></div>` : ''}
      ${n.trans ? `<p><b>Transition:</b> ${esc(n.trans)}</p>` : ''}${n.ua ? `<p class="muted" lang="uk">${esc(n.ua)}</p>` : ''}
      ${S.scr === 's8' ? `<details class="tnote"><summary>Hidden example story — “${esc(L.official['pool-party'].example.title)}”</summary>${L.official['pool-party'].example.s.map(x => `<p>${fmt(x)}</p>`).join('')}</details>` : ''}`;
  } else if (UI.tab === 'tasks') {
    const act = eng.active();
    body.innerHTML = `<h3>Smart Task Distribution 2.0</h3><p class="muted">${esc(S.eng.preset || 'custom')} · ${act.length} students · ${estimate().tasks} individual tasks · ≈ ${estimate().min} min</p>
      <table class="tt"><thead><tr><th>Student</th>${STAGES.map(st => `<th title="${st.name}">${st.name.slice(0, 5)}</th>`).join('')}</tr></thead><tbody>
      ${act.map(s => `<tr><td>${esc(s.name)}</td>${STAGES.map(st => { const dn = eng.doneOf(st.id, s.id).length, tg = eng.target(st.id); return `<td class="${dn >= tg && tg ? 'ok' : ''}">${dn}/${tg}</td>`; }).join('')}</tr>`).join('')}</tbody></table>
      <div class="col">${STAGES.map(st => { const x = eng.stageSummary(st.id); return `<div class="row sm"><span class="dotc" style="background:${st.color}"></span><b>${st.name}</b><span class="muted">×${x.mult} · ${x.done}/${x.done + x.left} done${x.short ? ' · ' + x.short + ' short' : ''}</span>
        <button class="btn ghost sm" data-a="undoTurn" data-st="${st.id}" ${(S.eng.hist[st.id] || []).length ? '' : 'disabled'}>${icon('undo')}Undo last</button></div>`; }).join('')}</div>
      <button class="btn ghost" data-a="attendance">${icon('users')}Edit attendance</button>`;
  } else {
    body.innerHTML = `<h3>Session</h3>
      <div class="col"><button class="btn ghost" data-a="hideAns">${icon('eyeoff')}Hide all revealed answers</button>
      <button class="btn ghost" data-a="restartStage">${icon('replay')}Restart current stage</button>
      <button class="btn ghost" data-a="goto" data-s="setup">${icon('users')}Teacher Setup</button>
      <button class="btn ghost" data-a="newSession">${icon('plus')}Start new session</button>
      <button class="btn danger" data-a="resetAll">${icon('trash')}Reset lesson progress</button></div>
      <h4>Select stage</h4><div class="col">${SCREENS.map(s => `<button class="btn ghost sm ${s.id === S.scr ? 'on' : ''}" data-a="goto" data-s="${s.id}">${s.n <= 9 ? s.n + '. ' : ''}${esc(s.title)}</button>`).join('')}</div>
      <p class="muted sm">${bridgeOn() ? 'Progress is synced with the Advanced Kids platform for this group.' : 'Local-only progress: saved in this browser. To keep group-specific progress, launch the lesson from Teacher Dashboard.'}</p>`;
  }
}

/* ───────── головний рендер ───────── */
function draw(scrollTop) {
  drawTop(); drawCtrl(); drawDrawer();
  const view = $('#view'), v = VIEWS[S.scr], k = stepKey();
  PXS.clear();
  view.className = 'v-' + S.scr + ' st-' + k + (UI.uaAll ? ' ua-all' : '');
  view.innerHTML = v ? v.render(k) : '';
  bindVideos(view, v && v.videoOpts ? v.videoOpts(k) : null);
  if (v && v.after) v.after(k, view);
  if (scrollTop) { view.scrollTop = 0; }
  const nx = v && v.preload ? v.preload(k) : null; if (nx) [].concat(nx).forEach(preload);
}
L.redraw = () => draw(false);

/* ───────── дії (делегування) ───────── */
const ACT = {
  next, prev,
  goto: b => go(b.dataset.s),
  home: () => go('s1', 's1-title'),
  focus: () => { UI.focus = !UI.focus; draw(); toast(UI.focus ? 'Focus Mode — press F to exit' : 'Workspace Mode'); },
  full: () => fullscreen(),
  sound: () => { S.settings.sound = !S.settings.sound; save(); drawTop(); },
  drawer: () => { UI.drawer = !UI.drawer; drawDrawer(); },
  dtab: b => { UI.tab = b.dataset.t; drawDrawer(); },
  attendance: () => attendance(),
  grammarHelp: () => window.L38UI.grammarHelp(),
  words: () => window.L38UI.wordsRef(),
  mclose: () => closeModal(),
  ua: b => { const id = b.dataset.id; const el = $(`[data-ua="${id}"]`, b.closest('.uascope') || document); if (el) el.classList.toggle('show'); else { UI.uaAll = !UI.uaAll; $('#view').classList.toggle('ua-all', UI.uaAll); } },
  uaAll: () => { UI.uaAll = !UI.uaAll; $('#view').classList.toggle('ua-all', UI.uaAll); },
  hideAns: () => { UI.ans = {}; UI.hint = {}; UI.uaAll = false; draw(); toast('All revealed answers hidden'); },
  restartStage: () => confirmBox('Restart this stage?', 'The current screen goes back to its first step. Completed student tasks stay saved.', 'Restart', () => { const v = VIEWS[S.scr]; if (v && v.restart) v.restart(); go(S.scr); }),
  newSession: () => confirmBox('Start a new session?', 'The lesson starts again from Teacher Setup with the same students. Saved progress for this session is cleared on this device' + (bridgeOn() ? ' (the platform keeps the group history).' : '.'), 'Start new', () => newSession(false)),
  resetAll: () => confirmBox('Reset lesson progress?', 'This permanently deletes the saved Lesson 38 progress on this device: tasks, answers, votes and students. Other lessons are not affected.', 'Reset', () => newSession(true)),
  undoTurn: b => { const t = eng.undo(b.dataset.st); if (t) { toast('Last turn restored: ' + eng.nameOf(t.sid)); draw(); } },
  tToggle: () => { T.running ? timerStop() : timerStart(); },
  tReset: () => { timerStop(); T.left = T.total; T.warned = false; drawTimer(); },
  tAdd: b => timerAdd(+b.dataset.s),
  tEnd: () => { T.left = 0; timerStop(); drawTimer(); toast('Timer ended'); if (T.onEnd) T.onEnd(); },
  timerChip: () => window.L38UI.timerModal(),
  vPlay: b => vAct('vPlay', b), vReplay: b => vAct('vReplay', b), vMute: b => vAct('vMute', b), vFreeze: b => vAct('vFreeze', b), vFull: b => vAct('vFull', b),
  vSkip: () => { stopMedia(); next(); },
  pxZoom: b => pxAct('pxZoom', b), pxReset: b => pxAct('pxReset', b), pxStage: b => pxAct('pxStage', b), pxDetails: b => pxAct('pxDetails', b),
  pxMarkers: b => pxAct('pxMarkers', b), pxHide: b => pxAct('pxHide', b), pxFull: b => pxAct('pxFull', b)
};
function newSession(hard) {
  const keepNames = eng.all().map(s => ({ name: s.name, active: s.active, auto: s.auto, akId: s.akId }));
  const settings = S.settings;
  Object.keys(S).forEach(k => delete S[k]); Object.assign(S, FRESH());
  if (!hard) S.settings = settings;
  eng.reset();
  if (!hard) { eng.setCount(Math.max(1, keepNames.filter(s => s.active).length || 5)); const act = eng.active(); keepNames.filter(s => s.active).forEach((s, i) => { if (act[i]) { if (!s.auto) eng.rename(act[i].id, s.name); if (s.akId) act[i].akId = s.akId; } }); }
  S.eng = eng.state; timerClear(); UI.ans = {}; saveNow(); go('setup'); toast(hard ? 'Lesson progress reset' : 'New session ready');
}
function dispatch(b, e) {
  const a = b.dataset.a;
  if (ACT[a]) { e.preventDefault(); ACT[a](b, e); return; }
  const v = VIEWS[S.scr]; if (v && v.act && v.act[a]) { e.preventDefault(); v.act[a](b, e); return; }
  if (window.L38UI && window.L38UI.act && window.L38UI.act[a]) { e.preventDefault(); window.L38UI.act[a](b, e); }
}
/* кнопки — click; поля (checkbox, select) — change (щоб не скасовувати їхній стан) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
  dispatch(b, e);
});
document.addEventListener('change', e => {
  const b = e.target.closest('[data-a]'); if (!b || (b.tagName !== 'INPUT' && b.tagName !== 'SELECT')) return;
  dispatch(b, { preventDefault() {} });
});
document.addEventListener('keydown', e => {
  const t = e.target, tag = t && t.tagName;
  if (e.key === 'Escape') { if (closeModal()) return; if (UI.drawer) { UI.drawer = false; drawDrawer(); return; } if (window.L38UI && window.L38UI.escape && window.L38UI.escape()) return; return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  if ($('#modal').classList.contains('on')) return;
  if (t && t.closest && t.closest('.px') && (e.key === '+' || e.key === '-' || e.key === '=')) return;
  const v = VIEWS[S.scr], k = stepKey();
  if (e.key === 'ArrowRight') { if (S.scr === 'setup') return; e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft') { if (S.scr === 'setup') return; e.preventDefault(); prev(); }
  else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); ACT.focus(); }
  else if (e.key === 'h' || e.key === 'H') { if (v && v.hint) { e.preventDefault(); v.hint(k); } }
  else if (e.key === 'a' || e.key === 'A') { if (v && v.answer) { e.preventDefault(); v.answer(k); } }
  else if (e.key === 't' || e.key === 'T') { if (uaOn()) { e.preventDefault(); ACT.uaAll(); } }
});

/* ───────── платформа: пресети з Teacher Dashboard ───────── */
function platformWatch(tries) {
  tries = tries || 0;
  const Core = window.AKCore, P = Core && Core.ctx;
  if (!window.AK_BRIDGE_ACTIVE) return;
  if (!P) { if (tries < 150) setTimeout(() => platformWatch(tries + 1), 200); return; }
  if (P.needsRoster) { if (tries < 150) setTimeout(() => platformWatch(tries + 1), 200); return; }
  S.platform = { group: P.groupNumber || null, groupId: P.groupId || null, session: P.sessionId, quick: !!P.quick };
  const preset = P.settings && P.settings.preset;
  if (S.presetMapped !== P.sessionId) {
    S.presetMapped = P.sessionId;
    if (preset && PRESETS[preset]) { eng.applyPreset(preset); toast('Platform preset “' + preset + '” → Lesson 38 ' + preset + ' multipliers'); }
  }
  save(); draw();
}

/* ───────── публічний API (міст платформи + інші скрипти) ───────── */
window.APP = {
  eng, STAGES, S, PRESETS, screens: SCREENS,
  cur: () => { const c = curScreen(); return { id: c.id, title: c.title, stage: c.stage || c.id }; },
  step: () => Math.max(0, stepIndex()),
  SCR: new Proxy({}, { get: (o, id) => VIEWS[id] ? { steps: () => Math.max(0, stepsOf(id).length - 1) } : undefined }),
  saveNow, draw: () => draw(), boot, drawCtrl: () => drawCtrl()
};
window.L38K = { L, B, M, CFG, S: () => S, eng, STAGES, PRESETS, VIEWS, UI, T, $, $$, esc, fmt, plain, icon, img, imgSrc, fallbackHTML, explorer, bindExplorers, PXS, pxSetStage, pxApply,
  videoBlock, stopMedia, sfx, flash, toast, modal, closeModal, confirmBox, save, saveNow, go, setStep, next, prev, stepKey, stepsOf, draw, uaBtn, uaBlock, uaOn, bubble, dialogue,
  drawCtrl: () => drawCtrl(), timerSet, timerStart, timerStop, timerClear, timerPanel, drawTimer, estimate, stageOf, MEDIA, MEDIA_OK, probe, preload, hash, attendance, bridgeOn, fullscreen, SCREENS, curScreen, mmss, splitText };

function boot() {
  if (!S.startedAt && S.started) S.startedAt = Date.now();
  draw(true);
  platformWatch();
  document.documentElement.classList.add('ready');
}
})();
