/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · APP CORE — стан, збереження, навігація, Focus / Workspace,
   Boredom Meter, Saturday Clock, шухляда викладача, голосування, читці,
   таймер, Random Wheel, модалки, клавіатура.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L37, CFG = window.LESSON_CONFIG || {}, M = CFG.MEDIA || {};
const A = window.APP = { L, CFG, SCR: {}, act: {} };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.$ = $; A.$$ = $$; A.esc = esc;
const reducedOS = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
A.reduced = () => reducedOS() || (S && S.set && !S.set.anim);

/* ═════════════ СТАН ═════════════ */
const KEY = L.meta.storageKey;
const DEF_SET = { openingVideos: true, finalVideo: true, sfx: true, subtitles: false, captions: true, anim: true, autoRotate: true, ua: false, notes: false, answers: false, focus: true, live: false, roles: true };
function fresh() {
  return { v: 1, created: Date.now(), touched: Date.now(), started: false, screen: 'setup', step: {}, set: Object.assign({}, DEF_SET),
    order: 'fixed', eng: {}, done: {}, votes: {}, choices: {}, listenStarted: false, ui: {}, rev: {}, teams: [], teamMode: 'teams', teamsConfirmed: false,
    present: { team: 0 }, final: null, timer: null, games: {}, wheel: { mode: 'student', removed: {}, noRep: true, custom: {} },
    video: { mode: 'cinematic', idx: 0 }, audio: { speed: 1 }, hist: {}, review: {}, achv: {}, lastClock: null, mode: 'teacher', liveRoom: null };
}
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.v === 1 ? o : null; } catch (e) { return null; } }
let S = load() || fresh();
S.set = Object.assign({}, DEF_SET, S.set || {});
A.hadSave = !!load() && load().started;
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 60); }
function saveNow() { try { S.touched = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } }
A.save = save; A.saveNow = saveNow;
Object.defineProperty(A, 'S', { get: () => S });

/* ═════════════ СТУДЕНТИ + SMART TASK DISTRIBUTION 2.0 ═════════════ */
const STAGES = [
  { id: 'warmup', name: 'Warm-up', bank: L.banks.warmup, dist: 'round', screen: 'c2-warmup', key: 'warmup' },
  { id: 'vocab', name: 'Vocabulary', bank: L.banks.vocab, dist: 'round', screen: 'c5-vocab', key: 'vocab' },
  { id: 'listening', name: 'Listening', bank: L.banks.listening, dist: 'round', screen: 'c6-who', key: 'listening', types: ['mia', 'leo', 'maya', 'ethan', 'detail'] },
  { id: 'speaking', name: 'Speaking', bank: L.banks.speaking, dist: 'round', screen: 'c7-cards', key: 'speaking' }
];
A.STAGES = STAGES;
A.PRESETS = {
  compact:   { warmup: 1, vocab: 1, listening: 1, speaking: 1 },
  balanced:  { warmup: 1, vocab: 2, listening: 1, speaking: 1 },
  intensive: { warmup: 2, vocab: 3, listening: 2, speaking: 2 }
};
A.choice = who => S.choices[who] || L.branches[who].opts[0].id;
A.branch = who => L.branchOf(who, A.choice(who));
function eligible(st, t) {
  if (st !== 'listening' || !t.br) return true;
  const [who, id] = t.br.split(':'); return A.choice(who) === id;
}
function affinity(st, sid, t, eng) {
  if (st !== 'vocab') return 0;
  const mine = eng.listOf(st, sid).length, target = eng.target(st);
  let pref;
  if (target === 1) { const i = eng.active().findIndex(s => s.id === sid); pref = i % 2 ? 'complete' : 'choose'; }
  else pref = ['choose', 'complete', 'fix'][mine] || 'choose';
  return t.k === pref ? 200000 : 0;
}
function makeEngine() {
  A.eng = window.AK2TaskEngine.create({
    stages: STAGES, presets: A.PRESETS, state: S.eng, save, maxStudents: 10, maxMult: 3, minMult: 1, startStudents: 5,
    eligible, affinity
  });
  if (!S.eng.presetInit) { A.eng.applyPreset('balanced'); S.eng.presetInit = true; }
  A.eng.reconcileAll();
}
makeEngine();
const E = () => A.eng;
A.nameOf = id => E().nameOf(id);
A.initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
function clampMults() {
  const changed = [];
  STAGES.forEach(st => { const cap = E().capFor(st.id); if (E().target(st.id) > cap) { S.eng.mult[st.id] = cap; changed.push(st.name + ' → ×' + cap); } });
  if (changed.length) { S.eng.preset = E().matchPreset() || 'custom'; E().reconcileAll(); }
  return changed;
}
A.clampMults = clampMults;
A.setOrder = mode => {
  S.order = mode;
  const st = S.eng.students;
  if (mode === 'random') { for (let i = st.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [st[i], st[j]] = [st[j], st[i]]; } }
  else st.sort((a, b) => +a.id.slice(1) - +b.id.slice(1));
  save();
};

/* ═════════════ ЧАС УРОКУ (оцінка для Live Preview) ═════════════ */
const SEC = { warmup: 20, vocab: 23, listening: 15, speaking: 40 }, OVER = 6;
const FIXED_SEC = 29 * 60 - (5 * (20 + OVER) + 10 * (23 + OVER) + 5 * (15 + OVER) + 5 * (40 + OVER));   /* Balanced × 5 = 29 хв */
A.estimate = () => {
  let t = FIXED_SEC; const per = {};
  STAGES.forEach(st => { const n = E().active().length * E().target(st.id); per[st.id] = n; t += n * (SEC[st.id] + OVER); });
  return { sec: t, min: Math.round(t / 60), per, total: Object.values(per).reduce((a, b) => a + b, 0) };
};
A.teamPlan = n => {
  if (n <= 1) return [n];
  if (n <= 3) return [n];
  if (n === 4) return [2, 2];
  const k = Math.ceil(n / 3), out = []; let left = n;
  for (let i = 0; i < k; i++) { const sz = Math.floor(left / (k - i)); out.push(sz); left -= sz; }
  return out.sort((a, b) => a - b);
};

/* ═════════════ ЕКРАНИ / НАВІГАЦІЯ ═════════════ */
const SCREENS = L.screens;
A.screens = SCREENS;
const idx = id => SCREENS.findIndex(s => s.id === id);
A.idx = idx;
A.cur = () => SCREENS[Math.max(0, idx(S.screen))];
A.step = id => S.step[id || S.screen] || 0;
A.setStep = (n, id) => { S.step[id || S.screen] = Math.max(0, n); save(); draw(); };
A.chIndex = () => (L.chapters.find(c => c.id === A.cur().ch) || { n: 0 }).n;
function go(id, opt) {
  if (idx(id) < 0) return;
  const prevId = S.screen;
  const pm = A.SCR[prevId]; if (pm && pm.onLeave) try { pm.onLeave(); } catch (e) { console.warn(e); }
  A.stopMedia();
  S.screen = id; if (opt && opt.step != null) S.step[id] = opt.step;
  if (id !== 'setup') S.started = true;
  save(); draw(true);
  const v = $('#view'); if (v) { v.scrollTop = 0; v.focus({ preventScroll: true }); }
}
A.go = go;
function next() {
  const sc = A.cur(), mod = A.SCR[sc.id];
  if (mod && mod.onNext && mod.onNext() === true) return;
  const max = mod && mod.steps ? mod.steps() : 0, st = A.step();
  if (st < max) { A.fwd = true; S.step[sc.id] = st + 1; save(); draw(); A.fwd = false; sfx('tick'); return; }
  const i = idx(sc.id);
  if (sc.id === 'c9-complete') { go('zone'); return; }
  if (sc.ch === 'zone') return;
  if (i < SCREENS.length - 1) go(SCREENS[i + 1].id);
}
function prev() {
  const sc = A.cur(), mod = A.SCR[sc.id];
  if (mod && mod.onPrev && mod.onPrev() === true) return;
  const st = A.step();
  if (st > 0) { S.step[sc.id] = st - 1; save(); draw(); return; }
  if (sc.ch === 'zone') { if (sc.id !== 'zone') go('zone'); return; }
  const i = idx(sc.id); if (i > 0) { const p = SCREENS[i - 1]; const pm = A.SCR[p.id]; go(p.id, { step: pm && pm.steps ? pm.steps() : 0 }); }
}
A.next = next; A.prev = prev;
A.replay = () => { const mod = A.SCR[S.screen]; if (mod && mod.replay) { mod.replay(); return; } S.step[S.screen] = 0; save(); draw(); };

/* ═════════════ МЕДІА-ШЛЯХИ ═════════════ */
A.imgInfo = key => { const v = (M.IMAGES || {})[key]; return v ? (typeof v === 'string' ? { src: v } : v) : null; };
A.img = key => { const v = A.imgInfo(key); return v ? v.src : ''; };
A.pos = key => { const v = A.imgInfo(key); return (v && v.pos) || '50% 40%'; };
A.cast = who => (M.CAST || {})[who] || '';
A.video = key => (M.VIDEOS || {})[key] || '';
A.audio = key => (M.AUDIO || {})[key] || '';
const missing = {};
A.missing = missing;
function probe(key) {
  const src = A.img(key); if (!src || missing[key] != null) return;
  missing[key] = 'wait'; const im = new Image(); im.onload = () => { missing[key] = false; }; im.onerror = () => { missing[key] = true; setBg(); draw(); }; im.src = src;
}
A.probe = probe;
A.imgOk = key => { probe(key); return missing[key] !== true && !!A.img(key); };
/* фонова картинка або резервний градієнт; style для елементів */
A.bgStyle = key => A.imgOk(key) ? `background-image:url('${esc(A.img(key))}');--pos:${esc(A.pos(key))};background-position:${esc(A.pos(key))}` : '';
/* кінематографічні ефекти для фото активностей: тепле світло + пилинки в променях */
A.actFx = key => { const v = A.imgInfo(key) || {}; if (!A.imgOk(key)) return ''; return `<i class="sunfx" style="--sun:${esc(v.sun || '80% 20%')}" aria-hidden="true"></i><i class="motes" aria-hidden="true">${'<b></b>'.repeat(7)}</i>`; };
A.avatar = (who, cls) => { const c = L.cast[who] || {}; const src = A.cast(who); return src ? `<img class="av ${cls || ''}" src="${esc(src)}" alt="${esc(c.name || '')}" style="--ac:${c.color || '#fff'}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'av ${cls || ''}',textContent:'${esc((c.name || '?')[0])}'}))">` : `<span class="av ${cls || ''}" style="--ac:${c.color || '#fff'};display:grid;place-items:center;font-weight:800">${esc((c.name || '?')[0])}</span>`; };

let bgKey = null;
function setBg() {
  const sc = A.cur(), mod = A.SCR[sc.id];
  const key = (mod && mod.bg && mod.bg()) || sc.img;
  const box = $('#bg'); if (!box) return;
  document.body.classList.toggle('dim', !!(mod && mod.dim));
  document.body.classList.toggle('dark', !!(mod && mod.dark && mod.dark()));
  if (key === bgKey && box.querySelector('.ph.on')) return;
  bgKey = key;
  const old = box.querySelectorAll('.ph');
  const el = document.createElement('div'); el.className = 'ph';
  if (A.imgOk(key)) { el.style.backgroundImage = `url('${A.img(key)}')`; el.style.setProperty('--pos', A.pos(key)); }
  box.insertBefore(el, box.querySelector('.tint'));
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  setTimeout(() => old.forEach(o => o.remove()), 700);
  /* попереднє завантаження наступних фонів */
  const i = idx(sc.id); [i + 1, i + 2].forEach(j => SCREENS[j] && probe(SCREENS[j].img));
}

/* ═════════════ ЗВУК ═════════════ */
let actx = null;
function sfx(type) {
  if (!S.set.sfx) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const now = actx.currentTime;
    const tone = (f, t0, d, g0, wave) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = wave || 'sine'; o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(g0 || .06, now + t0); g.gain.exponentialRampToValueAtTime(.0001, now + t0 + d); o.start(now + t0); o.stop(now + t0 + d + .02); };
    if (type === 'notify') { tone(988, 0, .14, .08); tone(1319, .12, .22, .07); return; }
    if (type === 'ok') { tone(784, 0, .12); tone(1046, .1, .2); return; }
    if (type === 'bad') { tone(240, 0, .16, .05, 'triangle'); return; }
    if (type === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .1, .3, .07)); return; }
    if (type === 'whoosh') { tone(320, 0, .25, .03, 'triangle'); tone(640, .05, .2, .02, 'triangle'); return; }
    if (type === 'vote') { tone(740, 0, .08); return; }
    tone(660, 0, .04, .04);
  } catch (e) { /* */ }
}
A.sfx = sfx;

/* ═════════════ BOREDOM METER + SATURDAY CLOCK ═════════════ */
A.boredom = () => { let lv = 100; L.boredom.forEach(b => { if (S.done[b.id]) lv = Math.min(lv, b.level); }); return lv; };
A.markDone = id => {
  if (S.done[id]) return false;
  S.done[id] = Date.now(); save(); sfx(id === 'breakout' ? 'win' : 'ok');
  const lv = A.boredom(); toast(lv === 0 ? '🤩 BOREDOM DEFEATED!' : `Boredom ${lv}% · ${moodOf(lv).label}`);
  paintHud(true); return true;
};
A.unmarkDone = id => { delete S.done[id]; save(); paintHud(); };
function moodOf(lv) { return L.moods.find(m => lv >= m.min) || L.moods[L.moods.length - 1]; }
A.moodOf = moodOf;
const meterColor = lv => lv > 70 ? '#FF7A7A' : lv > 40 ? '#FF8946' : lv > 15 ? '#FFD166' : '#3FCF8E';
const clockMin = s => { const m = /(\d+):(\d+)/.exec(s || ''); if (!m) return 0; let h = +m[1] % 12; return h * 60 + +m[2]; };
A.clockOf = () => { const mod = A.SCR[S.screen]; return (mod && mod.clock && mod.clock()) || A.cur().clock; };
let lastLv = null;
function paintHud(pop) {
  const h = $('#hud'); if (!h) return;
  const lv = A.boredom(), md = moodOf(lv), clk = A.clockOf();
  const prevClk = S.lastClock;
  h.innerHTML = `<div class="meter" title="Boredom Meter" role="meter" aria-label="Boredom level" aria-valuenow="${lv}" aria-valuemin="0" aria-valuemax="100">
      <span class="face ${pop || (lastLv != null && lastLv !== lv) ? 'pop' : ''}" aria-hidden="true">${md.face}</span>
      <div><div class="lab">Boredom</div><div class="bar"><i style="--lv:${lastLv == null ? lv : lastLv}%;--mc:${meterColor(lastLv == null ? lv : lastLv)}"></i></div></div>
      <span class="pct">${lv}%</span></div>
    ${clk ? `<div class="clock ${prevClk && prevClk !== clk ? 'spin' : ''}" title="Saturday Clock — story time" aria-label="Story time ${esc(clk)}"><span class="dial" style="--hr:${(clockMin(prevClk || clk) / 720 * 360).toFixed(1)}deg;--mn:${((clockMin(prevClk || clk) % 60) * 6)}deg"></span><div><div class="d">Saturday</div><div class="t">${esc(clk)} ${A.ampm(clk)}</div></div></div>` : ''}`;
  requestAnimationFrame(() => {
    const bar = h.querySelector('.bar i'); if (bar) { bar.style.setProperty('--lv', lv + '%'); bar.style.setProperty('--mc', meterColor(lv)); }
    const dial = h.querySelector('.dial'); if (dial && clk) { dial.style.setProperty('--hr', (clockMin(clk) / 720 * 360) + 'deg'); dial.style.setProperty('--mn', ((clockMin(clk) % 60) * 6 + (prevClk !== clk ? 360 * 2 : 0)) + 'deg'); }
  });
  lastLv = lv; if (clk) S.lastClock = clk;
}
A.paintHud = paintHud;
A.ampm = t => /^(9|10|11):/.test(t || '') ? 'AM' : 'PM';

/* ═════════════ ГОЛОСУВАННЯ (Teacher Only + Live) ═════════════ */
A.vote = key => (S.votes[key] = S.votes[key] || { counts: {}, ballots: {}, closed: false });
A.voteAdd = (key, opt, d) => { const v = A.vote(key); if (v.closed) return; v.counts[opt] = Math.max(0, (v.counts[opt] || 0) + d); save(); sfx('vote'); };
A.voteTotals = key => { const v = A.vote(key), t = Object.assign({}, v.counts); Object.values(v.ballots).forEach(o => { t[o] = (t[o] || 0) + 1; }); return t; };
A.voteSum = key => Object.values(A.voteTotals(key)).reduce((a, b) => a + b, 0);
A.voteLeaders = (key, opts) => { const t = A.voteTotals(key); let mx = -1; opts.forEach(o => { mx = Math.max(mx, t[o] || 0); }); return mx <= 0 ? [] : opts.filter(o => (t[o] || 0) === mx); };
A.voteReset = key => { S.votes[key] = { counts: {}, ballots: {}, closed: false }; save(); };
A.liveVote = (key, sid, opt) => { const v = A.vote(key); if (v.closed) return false; v.ballots[sid] = opt; save(); return true; };
/* горизонтальні індикатори результатів */
A.bars = (key, opts) => {
  const t = A.voteTotals(key), sum = Object.values(t).reduce((a, b) => a + b, 0);
  return `<div class="bars">${opts.map(o => { const n = t[o.id] || 0, p = sum ? Math.round(n / sum * 100) : 0;
    return `<div class="br"><span>${esc(o.label)}</span><div class="tr" style="--ac:${o.color || 'var(--orange)'}"><i style="--p:${p}%"></i></div><span class="num">${n} · ${p}%</span></div>`; }).join('')}</div>`;
};

/* ═════════════ ЧИТЦІ РЕПЛІК (Read by Roles) ═════════════ */
const ROLES = ['mia', 'leo', 'maya', 'ethan', 'narrator'];
A.reader = (who, lineIdx) => {
  const act = E().active(); const n = act.length; if (!n) return null;
  const off = A.chIndex();
  if (n <= 5) { const r = ROLES.indexOf(who); return act[((r < 0 ? 0 : r) + off) % n]; }
  return act[(lineIdx + off * 2) % n];
};
/* репліка діалогу як повідомлення месенджера */
A.msg = (l, i, opt) => {
  const c = L.cast[l.who] || {}, nar = !!c.narrator, rd = S.set.roles && !(opt && opt.noReader) ? A.reader(l.who, i) : null;
  return `<div class="msg ${nar ? 'nar' : ''} ${opt && opt.me && l.who === opt.me ? 'me' : ''}" style="--ac:${c.color === '#FFF9F2' ? '#FFD166' : (c.color || '#333')}">
    ${nar ? '' : A.avatar(l.who)}<div class="bub"><div class="nm">${esc(c.name || '')}${rd ? `<span class="rd" title="Reads this line">📢 ${esc(rd.name)}</span>` : ''}</div>${l.img && A.imgOk(l.img) ? `<span class="att" style="${A.bgStyle(l.img)}" role="img" aria-label="Photo"></span>` : ''}${A.hl(l.t)}</div></div>`;
};
A.typing = who => `<div class="typing">${A.avatar(who, 's')}<span class="dots"><i></i><i></i><i></i></span><span>${esc((L.cast[who] || {}).name || '')} is typing…</span></div>`;

/* ═════════════ ПІДСВІЧУВАННЯ ВИРАЗІВ ═════════════ */
const FORM_LIST = Object.entries(L.forms).flatMap(([id, arr]) => arr.map(f => ({ id, f }))).sort((a, b) => b.f.length - a.f.length);
A.hl = (text, opt) => {
  let s = esc(text);
  if (opt === false) return s;
  const used = [];
  FORM_LIST.forEach(({ id, f }) => {
    const re = new RegExp('(^|[^\\w>])(' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, '(?:\'|’|&#39;)') + ')(?![\\w<])', 'g');
    s = s.replace(re, (m, pre, w) => { if (used.some(u => u.includes(w))) return m; used.push(w); return `${pre}<mark class="vx" data-a="word" data-id="${id}" tabindex="0">${w}</mark>`; });
  });
  return s;
};
A.vocab = id => L.vocab.find(v => v.id === id);
A.act.word = el => {
  const v = A.vocab(el.dataset.id); if (!v) return;
  modal(`<div class="row"><span style="font-size:2.4rem">${v.icon}</span><div class="grow"><div class="kick">New expression${v.label ? ' · ' + esc(v.label) : ''}</div><h2 class="h-1" style="color:var(--navy)">${esc(v.w)}</h2></div><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="vdetail mt"><div><div class="k">Simple meaning</div>${esc(v.simple)}</div><div><div class="k">Ukrainian</div><span class="ua">${esc(v.ua)}</span></div>
    <div class="full"><div class="k">Example</div>${A.hl(v.ex)}</div></div>`, { label: v.w });
};

/* ═════════════ МОДАЛКИ, ТОСТИ ═════════════ */
let lastFocus = null;
function modal(html, opt) {
  const m = $('#modal'); lastFocus = document.activeElement;
  m.innerHTML = `<div class="mbox ${opt && opt.dark ? 'dark' : ''} ${opt && opt.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc((opt && opt.label) || 'Dialog')}">${html}</div>`;
  m.classList.add('open'); m.onclick = e => { if (e.target === m && !(opt && opt.sticky)) closeModal(); };
  setTimeout(() => { const f = m.querySelector('button, [href], input, textarea, select'); if (f) f.focus(); }, 40);
}
function closeModal() { const m = $('#modal'); if (!m.classList.contains('open')) return false; m.classList.remove('open'); m.innerHTML = ''; if (A.onModalClose) { const f = A.onModalClose; A.onModalClose = null; f(); } if (lastFocus && lastFocus.focus) lastFocus.focus(); return true; }
A.modal = modal; A.closeModal = closeModal; A.act.closeModal = () => closeModal();
function toast(t) { const box = $('#toasts'); if (!box) return; const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; box.appendChild(d); setTimeout(() => d.remove(), 2600); }
A.toast = toast;
A.copy = (text, msg) => { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(msg || 'Copied'), () => { modal(`<div class="kick">Copy this text</div><textarea rows="8" readonly>${esc(text)}</textarea><div class="row mt"><button class="btn" data-a="closeModal">Close</button></div>`); const ta = $('#modal textarea'); ta.select(); }); };
A.confirm = (q, yes, opt) => {
  modal(`<h2 class="h-1" style="color:inherit;font-size:1.8rem">${esc(q)}</h2>${opt && opt.sub ? `<p class="sup">${esc(opt.sub)}</p>` : ''}<div class="row mt2"><button class="btn pri" id="cfYes">${esc((opt && opt.yes) || 'Yes')}</button><button class="btn" data-a="closeModal">Cancel</button></div>`, { label: q });
  $('#cfYes').onclick = () => { closeModal(); yes(); };
};
A.confetti = () => {
  if (A.reduced()) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#FF8946', '#FFD166', '#65BDF5', '#A78BFA', '#3FCF8E', '#FFF9F2'];
  for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDuration = (2.2 + Math.random() * 2) + 's'; c.style.animationDelay = Math.random() * .6 + 's'; c.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(c); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 5200);
};

/* ═════════════ МЕДІА: зупинка при переході ═════════════ */
A.mediaStops = [];
A.stopMedia = () => { A.mediaStops.forEach(f => { try { f(); } catch (e) { /* */ } }); A.mediaStops = []; try { speechSynthesis.cancel(); } catch (e) { /* */ } $$('video, audio').forEach(m => { try { m.pause(); } catch (e) { /* */ } }); };

/* ═════════════ ТАЙМЕР (правильний при перемиканні вкладок) ═════════════ */
A.tLeft = t => !t ? 0 : t.running ? Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000)) : t.left;
A.timerStart = (sec, label) => { S.timer = { dur: sec, left: sec, endAt: Date.now() + sec * 1000, running: true, label: label || '', ended: false }; save(); paintTimer(); };
A.timerPause = () => { const t = S.timer; if (!t || !t.running) return; t.left = A.tLeft(t); t.running = false; save(); paintTimer(); };
A.timerResume = () => { const t = S.timer; if (!t || t.running || !t.left) return; t.endAt = Date.now() + t.left * 1000; t.running = true; save(); paintTimer(); };
A.timerReset = () => { const t = S.timer; if (!t) return; t.left = t.dur; t.running = false; t.ended = false; save(); paintTimer(); };
A.timerAdd = s => { const t = S.timer; if (!t) return; if (t.running) t.endAt += s * 1000; else t.left += s; t.dur += s; t.ended = false; save(); paintTimer(); };
A.timerClose = () => { S.timer = null; save(); paintTimer(); };
const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
A.fmt = fmt;
function paintTimer() {
  let w = $('#timerw'); const t = S.timer;
  if (!t) { if (w) w.remove(); return; }
  if (!w) { w = document.createElement('div'); w.id = 'timerw'; w.className = 'timerw'; document.body.appendChild(w); }
  const left = A.tLeft(t);
  w.className = 'timerw' + (left <= 10 && left > 0 ? ' low' : '') + (left === 0 ? ' end' : '');
  w.innerHTML = `<span aria-hidden="true">⏱</span>${t.label ? `<span class="tiny">${esc(t.label)}</span>` : ''}<b aria-live="off">${fmt(left)}</b>
    ${t.running ? '<button class="btn xs" data-a="tPause" aria-label="Pause timer">⏸</button>' : left ? '<button class="btn xs" data-a="tResume" aria-label="Start or resume timer">▶</button>' : ''}
    <button class="btn xs tch" data-a="tAdd" data-s="30">+30s</button><button class="btn xs tch" data-a="tAdd" data-s="60">+1m</button>
    <button class="btn xs tch" data-a="tReset" aria-label="Reset timer">↺</button><button class="btn xs tch" data-a="tClose" aria-label="Close timer">✕</button>`;
}
A.paintTimer = paintTimer;
setInterval(() => {
  const t = S.timer; if (!t) return;
  const left = A.tLeft(t);
  const b = $('#timerw b'); if (b) b.textContent = fmt(left);
  const w = $('#timerw'); if (w) w.classList.toggle('low', left <= 10 && left > 0);
  if (t.running && left === 0 && !t.ended) { t.ended = true; t.running = false; t.left = 0; save(); paintTimer(); sfx('win'); toast("⏰ Time's up! (nothing was closed — finish your thought)"); }
  $$('[data-tmirror]').forEach(el => { el.textContent = fmt(left); });
}, 250);
A.act.tPause = () => A.timerPause(); A.act.tResume = () => A.timerResume(); A.act.tReset = () => A.timerReset();
A.act.tAdd = el => A.timerAdd(+el.dataset.s); A.act.tClose = () => A.timerClose();
A.act.timer = () => {
  modal(`<div class="row"><h2 class="h-1 grow" style="font-size:1.8rem;color:inherit">⏱ Timer</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="sup">The timer never closes a task or interrupts a student.</p>
    <div class="row mt">${[[15, '15 s'], [30, '30 s'], [45, '45 s'], [60, '1 min'], [120, '2 min'], [180, '3 min']].map(([s, l]) => `<button class="btn" data-a="tSet" data-s="${s}">${l}</button>`).join('')}</div>
    <div class="row mt"><label class="sup">Custom (min:sec) <input type="text" id="tCustom" placeholder="1:30" style="width:7em;display:inline-block"></label><button class="btn pri" data-a="tSetCustom">Start</button></div>`, { label: 'Timer' });
};
A.act.tSet = el => { A.timerStart(+el.dataset.s); closeModal(); };
A.act.tSetCustom = () => { const v = ($('#tCustom').value || '').trim(); const m = /^(\d+)(?::(\d{1,2}))?$/.exec(v); if (!m) { toast('Use min:sec, e.g. 1:30'); return; } const s = m[2] != null ? +m[1] * 60 + +m[2] : +m[1] * 60; if (s > 0) { A.timerStart(Math.min(s, 3600)); closeModal(); } };

/* ═════════════ RANDOM WHEEL ═════════════ */
A.wheelItems = mode => {
  const W = S.wheel, sc = A.cur();
  if (W.custom[mode]) return W.custom[mode].slice();
  if (mode === 'student') {
    const st = STAGES.find(s => s.screen === sc.id);
    let list = E().active();
    if (st) { /* обов’язкова практика: лише ті, хто ще не відповідав у поточному раунді */
      const pend = E().pendingFor(st.id).map(p => p.sid); const done = sid => E().doneOf(st.id, sid).length;
      const c = list.filter(s => pend.includes(s.id)); const mn = Math.min(...c.map(s => done(s.id)));
      list = c.filter(s => done(s.id) === mn);
    }
    return list.map(s => ({ id: s.id, t: s.name }));
  }
  if (mode === 'team') return (S.teams.length ? S.teams : []).map(t => ({ id: t.id, t: t.name }));
  if (mode === 'vocab') return L.vocab.map(v => ({ id: v.id, t: v.w }));
  if (mode === 'speaking') return L.banks.speaking.map(s => ({ id: s.id, t: s.q }));
  if (mode === 'activity') return L.c8.slots.flatMap(s => s.acts.map(a => ({ id: a.id, t: a.icon + ' ' + a.t })));
  return [];
};
function wheelList() { const W = S.wheel; const items = A.wheelItems(W.mode); const rem = W.removed[W.mode] || {}; return items.filter(i => !rem[i.id]); }
let wheelRot = 0, wheelBusy = false;
function drawWheel(items) {
  const cv = $('#wheelCv'); if (!cv) return; const ctx = cv.getContext('2d'), n = Math.max(1, items.length), R = cv.width / 2;
  const cols = ['#FF8946', '#FFD166', '#65BDF5', '#A78BFA', '#FF9E9E', '#7BDCB5'];
  ctx.clearRect(0, 0, cv.width, cv.height);
  items.forEach((it, i) => {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
    ctx.beginPath(); ctx.moveTo(R, R); ctx.arc(R, R, R - 6, a0, a1); ctx.closePath(); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); ctx.strokeStyle = '#FFF9F2'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.translate(R, R); ctx.rotate(a0 + Math.PI / n); ctx.fillStyle = '#101828'; ctx.font = `700 ${n > 14 ? 18 : n > 8 ? 24 : 30}px "Plus Jakarta Sans", sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    let t = it.t; const max = n > 14 ? 16 : 20; if (t.length > max) t = t.slice(0, max - 1) + '…'; ctx.fillText(t, R - 26, 0); ctx.restore();
  });
  if (!items.length) { ctx.fillStyle = '#26304A'; ctx.beginPath(); ctx.arc(R, R, R - 6, 0, 7); ctx.fill(); }
}
A.act.wheel = el => {
  if (el && el.dataset.mode) S.wheel.mode = el.dataset.mode;
  const W = S.wheel, items = wheelList(), all = A.wheelItems(W.mode);
  const st = STAGES.find(s => s.screen === A.cur().id);
  modal(`<div class="row"><h2 class="h-1 grow" style="font-size:1.8rem;color:inherit">🎡 Random Wheel</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="row mt0">${L.wheelModes.map(m => `<button class="btn sm ${W.mode === m.id ? 'y' : ''}" data-a="wheel" data-mode="${m.id}">${esc(m.t)}</button>`).join('')}</div>
    ${W.mode === 'student' && st ? `<p class="tiny mt0">Mandatory practice (${esc(st.name)}): only students who haven’t answered in this round are on the wheel.</p>` : ''}
    <div class="wheelwrap mt"><div class="wheel"><div class="ptr"></div><canvas id="wheelCv" width="720" height="720" style="transform:rotate(${wheelRot}deg)"></canvas><div class="hub">${items.length}</div></div>
      <div class="col"><div class="kick">Result</div><div class="wheel-res" id="wheelRes" aria-live="polite">${esc(W.last && W.last.mode === W.mode ? W.last.t : '—')}</div>
        <div class="row"><button class="btn pri big" data-a="wheelSpin" ${items.length ? '' : 'disabled'}>SPIN</button></div>
        <div class="row"><button class="btn sm" data-a="wheelRemove">Remove selected</button><button class="btn sm" data-a="wheelKeep">Keep selected</button><button class="btn sm" data-a="wheelReset">Reset wheel</button></div>
        <label class="tg" style="max-width:320px">No Repetition Mode<input type="checkbox" id="wNoRep" ${W.noRep ? 'checked' : ''}><span class="sw"></span></label>
        <div class="row"><button class="btn sm" data-a="wheelEdit">✎ Edit items</button>${W.custom[W.mode] ? '<button class="btn sm" data-a="wheelDefault">Use default items</button>' : ''}</div>
        <div id="wheelAct"></div>
        <p class="tiny">${items.length} of ${all.length} items on the wheel.</p></div></div>`, { label: 'Random wheel', wide: true });
  drawWheel(items);
  $('#wNoRep').onchange = e => { W.noRep = e.target.checked; save(); };
  if (W.last && W.last.mode === W.mode) wheelActions(W.last);
};
function wheelActions(res) {
  const box = $('#wheelAct'); if (!box) return;
  const st = STAGES.find(s => s.screen === A.cur().id);
  if (res.mode === 'student' && st) {
    const p = E().pendingFor(st.id).find(x => x.sid === res.id);
    box.innerHTML = p ? `<button class="btn y" data-a="wheelGive" data-sid="${res.id}">▶ Give the next turn to ${esc(res.t)}</button>` : '';
  } else box.innerHTML = '';
}
A.act.wheelSpin = () => {
  if (wheelBusy) return; const items = wheelList(); if (!items.length) return;
  const W = S.wheel, n = items.length, pick = Math.floor(Math.random() * n);
  const seg = 360 / n, target = 360 - (pick * seg + seg / 2);
  const cur = ((wheelRot % 360) + 360) % 360; let delta = target - cur; if (delta < 0) delta += 360;
  wheelRot += 360 * (A.reduced() ? 1 : 5) + delta;
  const cv = $('#wheelCv'); wheelBusy = true; if (A.reduced()) cv.style.transition = 'none';
  cv.style.transform = `rotate(${wheelRot}deg)`; sfx('whoosh');
  setTimeout(() => {
    wheelBusy = false; const it = items[pick]; W.last = { mode: W.mode, id: it.id, t: it.t };
    if (W.noRep) { (W.removed[W.mode] = W.removed[W.mode] || {})[it.id] = 1; }
    save(); const r = $('#wheelRes'); if (r) r.textContent = it.t; sfx('ok'); wheelActions(W.last);
    const hub = $('.wheel .hub'); if (hub) hub.textContent = wheelList().length;
  }, A.reduced() ? 80 : 4300);
};
A.act.wheelRemove = () => { const W = S.wheel; if (!W.last) return; (W.removed[W.mode] = W.removed[W.mode] || {})[W.last.id] = 1; save(); A.act.wheel(); };
A.act.wheelKeep = () => { const W = S.wheel; if (!W.last) return; if (W.removed[W.mode]) delete W.removed[W.mode][W.last.id]; save(); A.act.wheel(); };
A.act.wheelReset = () => { S.wheel.removed[S.wheel.mode] = {}; S.wheel.last = null; save(); A.act.wheel(); };
A.act.wheelDefault = () => { delete S.wheel.custom[S.wheel.mode]; save(); A.act.wheel(); };
A.act.wheelEdit = () => {
  const items = A.wheelItems(S.wheel.mode);
  modal(`<h2 class="h-1" style="font-size:1.6rem;color:inherit">Edit wheel items</h2><p class="small">One item per line.</p><textarea id="wEdit" rows="10">${esc(items.map(i => i.t).join('\n'))}</textarea>
    <div class="row mt"><button class="btn pri" id="wSave">Save</button><button class="btn" data-a="wheel">Cancel</button></div>`, { label: 'Edit wheel' });
  $('#wSave').onclick = () => { const lines = $('#wEdit').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 40); S.wheel.custom[S.wheel.mode] = lines.map((t, i) => ({ id: 'c' + i, t })); S.wheel.removed[S.wheel.mode] = {}; save(); A.act.wheel(); };
};
A.act.wheelGive = el => {
  const st = STAGES.find(s => s.screen === A.cur().id); if (!st) return;
  const p = E().pendingFor(st.id).find(x => x.sid === el.dataset.sid); if (!p) return;
  E().setCurrent(st.key, st.id, p.sid, p.tid); A.resetTaskUI(st.id); closeModal(); draw();
};

/* ═════════════ ПОВНИЙ ЕКРАН / FOCUS ═════════════ */
A.act.full = () => { if (document.fullscreenElement) document.exitFullscreen(); else (document.documentElement.requestFullscreen || (() => {})).call(document.documentElement); };
A.act.focus = () => { S.ui.focus = !S.ui.focus; save(); applyFocus(); };
function applyFocus() { document.body.classList.toggle('focus', !!S.ui.focus); const b = $('#bFocus'); if (b) b.classList.toggle('on', !!S.ui.focus); }
A.applyFocus = applyFocus;
A.act.goto = el => { closeModal(); go(el.dataset.id); };
A.act.next = () => next(); A.act.prev = () => prev(); A.act.replay = () => A.replay();
A.act.home = () => go('c1-cover');
A.act.zone = () => go('zone');
A.act.sound = () => { S.set.sfx = !S.set.sfx; save(); paintTools(); toast(S.set.sfx ? 'Sound effects on' : 'Sound effects off'); };
A.act.rev = el => { const k = el.dataset.k; S.rev[k] = !S.rev[k]; save(); draw(); };
A.isRev = k => !!S.rev[k];
/* картка «натисни, щоб відкрити» (Hint, ICQ, переклад…) */
A.revBtn = (k, label, cls) => `<button class="btn sm ${cls || ''} ${S.rev[k] ? 'y' : ''}" data-a="rev" data-k="${esc(k)}" aria-expanded="${!!S.rev[k]}">${esc(label)}</button>`;

/* ═════════════ STORY MAP ═════════════ */
A.act.map = () => {
  const done = s => { const st = STAGES.find(x => x.screen === s.id); if (st) return E().stageSummary(st.id).done >= E().stageSummary(st.id).total && E().stageSummary(st.id).total > 0; return idx(s.id) < idx(S.screen); };
  modal(`<div class="row"><h2 class="h-1 grow" style="font-size:1.8rem;color:inherit">🗺 Story Map</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="map" style="columns:2;column-gap:1.4rem">${L.chapters.map(ch => { const scs = SCREENS.filter(s => s.ch === ch.id); return `<div style="break-inside:avoid"><div class="chh"><span>${ch.n && ch.id !== 'zone' ? 'Chapter ' + ch.n + ' · ' : ''}${esc(ch.name)}</span><span class="tch">${ch.min ? ch.min + ' min' : ''}</span></div>
      ${scs.map(s => `<button class="${s.id === S.screen ? 'cur' : ''}" data-a="goto" data-id="${s.id}"><span class="ck">${s.id === S.screen ? '▶' : done(s) ? '✓' : '·'}</span>${esc(s.t)}${s.clock ? `<span class="tiny" style="margin-left:auto">${esc(s.clock)}</span>` : ''}</button>`).join('')}</div>`; }).join('')}</div>`, { label: 'Story map', dark: true, wide: true });
};

/* ═════════════ СЛОВНИК (довідка) ═════════════ */
A.act.vocab = () => {
  modal(`<div class="row"><h2 class="h-1 grow" style="font-size:1.8rem;color:inherit">📖 Today’s 10 expressions</h2>${A.revBtn('vocabUa', 'Ukrainian')}<button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="diff mt">${L.vocab.map(v => `<div><b>${v.icon} ${esc(v.w)}</b><span>${esc(v.simple)}${S.rev.vocabUa ? ` <span class="ua">— ${esc(v.uaShort)}</span>` : ''}</span></div>`).join('')}</div>
    <div class="row mt"><a class="btn sm" href="../../#words?lesson=37" target="_blank" rel="noopener">Open in the course dictionary ↗</a></div>`, { label: 'Vocabulary' });
  A.onModalClose = null;
};

/* ═════════════ ШУХЛЯДА ВИКЛАДАЧА ═════════════ */
A.act.teacher = el => { const d = $('#drawer'); const open = !d.classList.contains('open'); d.classList.toggle('open', open); S.ui.drawer = open; if (el && el.dataset.tab) S.ui.dtab = el.dataset.tab; save(); paintDrawer(); };
A.act.dtab = el => { S.ui.dtab = el.dataset.tab; save(); paintDrawer(); };
function paintDrawer() {
  const d = $('#drawer'); if (!d) return;
  d.classList.toggle('open', !!S.ui.drawer);
  if (!S.ui.drawer) return;
  const tab = S.ui.dtab || 'notes';
  const tabs = [['notes', '📝 Notes'], ['students', '👥 Students'], ['settings', '⚙ Settings'], ['tools', '🧰 Tools'], ['session', '💾 Session']];
  d.querySelector('.dtabs').innerHTML = tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-a="dtab" data-tab="${k}">${l}</button>`).join('') + '<button data-a="teacher" aria-label="Close teacher panel" style="margin-left:auto">✕</button>';
  const b = d.querySelector('.dbody');
  const sc = A.cur(), note = L.notes[sc.id] || {}, ch = L.chapters.find(c => c.id === sc.ch) || {};
  if (tab === 'notes') {
    const mod = A.SCR[sc.id]; const key = mod && mod.answerKey ? mod.answerKey() : '';
    b.innerHTML = `<h4>${esc(sc.t)}</h4><div class="row"><span class="chip">⏱ ${esc(note.time || '—')}</span>${ch.min ? `<span class="chip">Chapter ${ch.n}: ${ch.min} min</span>` : ''}${sc.clock ? `<span class="chip">Story ${esc(sc.clock)}</span>` : ''}</div>
      <div class="note">${esc(note.en || '')}<span class="ua">${esc(note.ua || '')}</span></div>
      ${key ? `<h4>Answer key</h4><div class="keyans">${key}</div>` : ''}
      ${mod && mod.teacherExtra ? mod.teacherExtra() : ''}
      <h4>Lesson timing</h4><table class="tbl">${L.chapters.filter(c => c.min).map(c => `<tr ${c.id === sc.ch ? 'style="color:var(--yellow)"' : ''}><td>${c.n}. ${esc(c.name)}</td><td>${c.min} min</td></tr>`).join('')}<tr><td><b>Core lesson</b></td><td><b>29 min</b></td></tr><tr><td>Game Zone</td><td>10–15 min</td></tr></table>`;
  } else if (tab === 'students') {
    const cur = STAGES.find(s => s.screen === sc.id);
    b.innerHTML = `<h4>Attendance (${E().active().length} active)</h4><p class="tiny">Turn a student off if they leave — completed tasks are kept; their unfinished tasks go back to the bank. New students join the current rounds.</p>
      <div class="col">${E().all().map(s => `<div class="row nw"><label class="tg grow">${esc(s.name)}<input type="checkbox" data-att="${s.id}" ${s.active ? 'checked' : ''}><span class="sw"></span></label></div>`).join('')}</div>
      <div class="row"><input type="text" id="dNew" placeholder="New student" style="flex:1;padding:.5rem;border-radius:10px;border:1px solid var(--line2);background:rgba(255,249,242,.08)"><button class="btn sm" data-a="dAdd">＋ Add</button></div>
      <h4>Progress</h4><table class="tbl"><tr><th>Student</th>${STAGES.map(st => `<th>${esc(st.name.slice(0, 5))}</th>`).join('')}</tr>
      ${E().all().map(s => `<tr style="${s.active ? '' : 'opacity:.45'}"><td>${esc(s.name)}</td>${STAGES.map(st => { const d = E().doneOf(st.id, s.id).length, t = E().target(st.id); return `<td ${cur && cur.id === st.id ? 'style="color:var(--yellow)"' : ''}>${d}/${s.active ? t : d}</td>`; }).join('')}</tr>`).join('')}</table>
      ${cur ? `<h4>${esc(cur.name)} — queue</h4><div class="tiny">${E().pendingFor(cur.id).map(p => `${esc(E().nameOf(p.sid))}: ${esc(String(p.t.q || p.t.id).slice(0, 48))}`).join('<br>') || 'All tasks completed.'}</div>
        <button class="btn sm bad" data-a="endStage" data-st="${cur.id}">End this stage now</button>` : ''}`;
    b.querySelectorAll('[data-att]').forEach(i => i.onchange = () => { if (E().setActive(i.dataset.att, i.checked) === false) { toast('Maximum 10 active students'); i.checked = false; } clampMults(); draw(); paintDrawer(); });
  } else if (tab === 'settings') {
    const T = (k, l) => `<label class="tg">${esc(l)}<input type="checkbox" data-set="${k}" ${S.set[k] ? 'checked' : ''}><span class="sw"></span></label>`;
    b.innerHTML = `<h4>Display</h4><div class="col">${T('ua', 'Ukrainian translation visible')}${T('answers', 'Correct answers visible')}${T('notes', 'Teacher Notes open on each screen')}${T('roles', 'Read by Roles (reader names)')}${T('captions', 'Video captions (name · place · time)')}${T('subtitles', 'Video subtitles')}</div>
      <h4>Media & motion</h4><div class="col">${T('openingVideos', 'Opening videos')}${T('finalVideo', 'Final video')}${T('sfx', 'Sound effects')}${T('anim', 'Story animations')}</div>
      <h4>Turns</h4><div class="col">${T('autoRotate', 'Automatic student rotation')}</div>
      <h4>Video mode</h4><div class="seg"><button class="${S.video.mode === 'cinematic' ? 'on' : ''}" data-a="vMode" data-m="cinematic">Cinematic</button><button class="${S.video.mode === 'interactive' ? 'on' : ''}" data-a="vMode" data-m="interactive">Interactive</button></div>
      <h4>Practice</h4><button class="btn sm" data-a="goto" data-id="setup">Open Teacher Setup (students, multipliers)</button>`;
    b.querySelectorAll('[data-set]').forEach(i => i.onchange = () => { S.set[i.dataset.set] = i.checked; save(); if (i.dataset.set === 'anim') document.body.classList.toggle('nomotion', !S.set.anim); if (i.dataset.set === 'notes' && i.checked) { S.ui.drawer = true; S.ui.dtab = 'notes'; } draw(); paintDrawer(); });
  } else if (tab === 'tools') {
    b.innerHTML = `<h4>Classroom tools</h4><div class="row"><button class="btn sm" data-a="timer">⏱ Timer</button><button class="btn sm" data-a="wheel">🎡 Random Wheel</button><button class="btn sm" data-a="map">🗺 Story Map</button><button class="btn sm" data-a="vocab">📖 Words</button></div>
      <h4>Boredom Meter</h4><table class="tbl">${L.boredom.map(x => `<tr><td>${esc(x.label)}</td><td>${x.level}%</td><td>${S.done[x.id] ? `✓ <button class="btn xs" data-a="undoDone" data-id="${x.id}">undo</button>` : `<button class="btn xs" data-a="markDone" data-id="${x.id}">mark</button>`}</td></tr>`).join('')}</table>
      <h4>Story choices</h4>${L.chars.map(w => `<div class="row nw"><b style="width:4.5em;color:${L.cast[w].color}">${L.cast[w].name}</b><div class="seg">${L.branches[w].opts.map(o => `<button class="${A.choice(w) === o.id ? 'on' : ''}" data-a="setChoice" data-who="${w}" data-id="${o.id}">${o.icon} ${esc(o.short)}</button>`).join('')}</div></div>`).join('')}
      <p class="tiny">${S.listenStarted ? '⚠ Listening has started: changing a choice updates the audio, transcript and the unfinished listening questions.' : 'You can change a choice any time before Listening.'}</p>`;
  } else if (tab === 'session') {
    b.innerHTML = `<h4>Session</h4><p class="tiny">Progress is saved in this browser automatically (Lesson 37 only).</p>
      <div class="col"><button class="btn sm" data-a="exportPlans">📋 Copy results summary</button><button class="btn sm" data-a="live">📡 Live Student Mode</button>
      <button class="btn sm bad" data-a="restart">↺ Restart lesson (new group)</button></div>
      <p class="tiny">Restart clears only Lesson 37 — other lessons and the course dictionary are not touched.</p>`;
  }
}
A.paintDrawer = paintDrawer;
A.act.dAdd = () => { const v = ($('#dNew').value || '').trim(); const id = E().addStudent(v); if (!id) toast('Maximum 10 active students'); clampMults(); draw(); paintDrawer(); };
A.act.endStage = el => { const st = STAGES.find(s => s.id === el.dataset.st); A.confirm('End ' + st.name + ' now?', () => { S.ui['end-' + st.id] = true; save(); draw(); }, { sub: 'Unfinished tasks stay unfinished (they are not marked as done).', yes: 'End stage' }); };
A.act.markDone = el => { A.markDone(el.dataset.id); paintDrawer(); draw(); };
A.act.undoDone = el => { A.unmarkDone(el.dataset.id); paintDrawer(); draw(); };
A.act.vMode = el => { S.video.mode = el.dataset.m; save(); paintDrawer(); draw(); };
A.act.setChoice = el => { A.setChoice(el.dataset.who, el.dataset.id); paintDrawer(); draw(); };
A.setChoice = (who, id) => {
  if (A.choice(who) === id && S.choices[who]) return;
  S.choices[who] = id; save();
  E().reconcile('listening'); save();
  if (S.listenStarted) toast(`${L.cast[who].name}: ${L.branchOf(who, id).short} — audio and questions updated`);
};
A.act.restart = () => A.confirm(window.AK_BRIDGE_ACTIVE ? 'Restart Lesson 37 from the beginning?' : 'Restart Lesson 37 for a new group?', () => newLesson(false), { sub: window.AK_BRIDGE_ACTIVE ? 'Progress, votes and team plans of this lesson are cleared; the group’s students stay.' : 'All progress, votes and team plans of Lesson 37 will be cleared. Other lessons are not affected.', yes: 'Restart' });
function newLesson(keepNames) {
  /* запуск з Teacher Dashboard (ADVANCED KIDS CORE): склад групи і зв’язок з учнями платформи зберігаємо завжди */
  const bridged = !!window.AK_BRIDGE_ACTIVE;
  const keep = bridged ? E().all().map(s => ({ name: s.name, akId: s.akId, active: s.active })) : null;
  const names = keepNames && !bridged ? E().all().map(s => s.name) : null;
  try { localStorage.removeItem(KEY); } catch (e) { /* */ }
  S = fresh(); makeEngine();
  if (names) { E().setCount(names.length); E().all().forEach((s, i) => { if (names[i]) E().rename(s.id, names[i]); }); }
  if (keep && keep.length) { E().setCount(Math.max(1, keep.filter(k => k.active).length)); const act = E().active(); keep.filter(k => k.active).forEach((k, i) => { if (act[i]) { E().rename(act[i].id, k.name); act[i].akId = k.akId; } }); E().reconcileAll(); }
  lastLv = null; bgKey = null; save(); closeModal(); applyFocus(); go('setup'); paintDrawer(); paintTimer();
}
A.newLesson = newLesson;
A.act.exportPlans = () => {
  const lines = [`Lesson 37 — The Boring Saturday Challenge · ${new Date().toLocaleString()}`, `Students: ${E().active().map(s => s.name).join(', ')}`,
    `Boredom: ${A.boredom()}%`, `Story choices: ${L.chars.map(w => L.cast[w].name + ' — ' + A.branch(w).short).join('; ')}`];
  STAGES.forEach(st => { const r = E().results(st.id); lines.push(`${st.name}: ${r.completed} done, ${r.skip} skipped`); });
  S.teams.forEach(t => lines.push(A.planText ? A.planText(t) : t.name));
  A.copy(lines.join('\n'), 'Summary copied');
};

/* ═════════════ ІНСТРУМЕНТИ В ШАПЦІ ═════════════ */
function paintTools() { const b = $('#bSound'); if (b) { b.textContent = S.set.sfx ? '🔊' : '🔇'; b.setAttribute('aria-pressed', S.set.sfx); } }

/* ═════════════ МАЛЮВАННЯ ═════════════ */
function draw(full) {
  const sc = A.cur(), mod = A.SCR[sc.id];
  const v = $('#view');
  if (!mod) { v.innerHTML = `<div class="scr"><p>Screen “${esc(sc.id)}” is not available.</p></div>`; return; }
  const keepScroll = !full ? v.scrollTop : 0;
  let html = '';
  try { html = mod.render(A.step()); } catch (e) { console.error(e); html = `<div class="scr"><div class="card"><b>Something went wrong on this screen.</b><p class="small">${esc(e.message)}</p><button class="btn" data-a="next">Continue ▶</button></div></div>`; }
  v.innerHTML = html;
  if (full && v.firstElementChild) v.firstElementChild.classList.add('enter');
  v.scrollTop = keepScroll;
  if (mod.after) try { mod.after(A.step()); } catch (e) { console.error(e); }
  setBg(); paintHud(); paintFooter(); paintTools();
  paintDrawer();
  if (A.live && A.live.publish) A.live.publish();
}
A.draw = draw;
function paintFooter() {
  const sc = A.cur(), mod = A.SCR[sc.id], i = idx(sc.id);
  const mid = $('#ctrlMid'); const nb = $('#nextBtn'), pb = $('#prevBtn');
  const core = SCREENS.filter(s => s.ch !== 'setup' && s.ch !== 'zone');
  const ci = core.findIndex(s => s.id === sc.id);
  const extra = mod && mod.ctrl ? mod.ctrl(A.step()) : '';
  mid.innerHTML = `${extra}${ci >= 0 && !extra ? `<div class="prog" aria-label="Progress: screen ${ci + 1} of ${core.length}">${core.map((s, j) => `<i class="${j < ci ? 'done' : j === ci ? 'cur' : ''}"></i>`).join('')}</div>` : ''}`;
  const nl = mod && mod.nextLabel ? mod.nextLabel(A.step()) : null;
  nb.innerHTML = nl || 'Next ▶';
  nb.hidden = sc.ch === 'zone' || (mod && mod.hideNext && mod.hideNext(A.step()));
  pb.disabled = i <= 0 && !A.step();
}
A.paintFooter = paintFooter;

/* ═════════════ ДЕЛЕГУВАННЯ ПОДІЙ + КЛАВІАТУРА ═════════════ */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A.act[el.dataset.a]; if (!f) return;
  e.preventDefault(); f(el, e);
});
document.addEventListener('keydown', e => {
  const t = e.target, tag = (t && t.tagName) || '';
  if (/INPUT|TEXTAREA|SELECT/.test(tag) || (t && t.isContentEditable)) { if (e.key === 'Escape') t.blur(); return; }
  if (e.key === 'Enter' && t && t.matches && t.matches('mark.vx')) { A.act.word(t); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { if (closeModal()) return; if (S.ui.drawer) { S.ui.drawer = false; save(); paintDrawer(); } return; }
  if ($('#modal').classList.contains('open')) return;
  const mod = A.SCR[S.screen];
  if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  else if (e.key === ' ' || e.code === 'Space') { if (t && t.tagName === 'BUTTON') return; e.preventDefault(); if (mod && mod.onSpace && mod.onSpace() === true) return; next(); }
  else if (e.key === 'f' || e.key === 'F') A.act.full();
  else if (e.key === 't' || e.key === 'T') A.act.teacher();
});

/* ═════════════ СТАРТ ═════════════ */
A.boot = () => {
  document.body.classList.toggle('nomotion', !S.set.anim);
  if (S.ui.focus == null) S.ui.focus = false;
  applyFocus(); paintTimer();
  draw(true);
  /* з Teacher Dashboard продовження/новий урок вирішує платформа (Start / Continue Lesson) — власне вікно не показуємо */
  if (A.hadSave && S.screen !== 'setup' && !window.AK_BRIDGE_ACTIVE) {
    const when = new Date(S.touched || S.created), old = Date.now() - (S.touched || 0) > 6 * 3600 * 1000;
    modal(`<div class="kick">Lesson 37 · saved progress</div><h2 class="h-1" style="color:var(--navy)">Continue where you stopped?</h2>
      <p class="sup">Saved ${esc(when.toLocaleString())} · ${esc(A.cur().t)} · ${E().active().length} students · boredom ${A.boredom()}%</p>
      ${old ? '<div class="warnbox" style="color:var(--navy)">⚠ This progress is more than 6 hours old — probably another group. Start a new lesson for a new group.</div>' : ''}
      <div class="row mt2"><button class="btn pri big" data-a="closeModal">CONTINUE LESSON</button><button class="btn big" id="bNew">START NEW LESSON</button></div>
      <p class="tiny mt">Start new lesson clears only Lesson 37.</p>`, { label: 'Continue lesson', sticky: true });
    $('#bNew').onclick = () => { closeModal(); modal(`<h2 class="h-1" style="color:var(--navy);font-size:1.8rem">Start a new lesson</h2><p class="sup">Keep the student names from the last lesson?</p><div class="row mt2"><button class="btn pri" id="bKeep">Keep names</button><button class="btn" id="bClear">Clear everything</button></div>`, { sticky: true }); $('#bKeep').onclick = () => newLesson(true); $('#bClear').onclick = () => newLesson(false); };
  }
};
})();
