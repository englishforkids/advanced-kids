/* ════════════════════════════════════════════════════════════════════
   LESSON 18 · APP CORE (Advanced Kids 2.0) — стан, збереження, навігація,
   Workspace / Focus, Teacher Tools, спільні компоненти (діалог, картка
   завдання з WHY?, Quick Hint, голосування, таймер, словник),
   шкала «Rumour → Truth» (прогрес розслідування замість XP).
   Основа — app.js уроку 17 (рушій уроку 36).
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L18, CFG = window.LESSON_CONFIG || {};
const A = window.APP = { L, CFG, SCR: {}, act: {} };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.$ = $; A.$$ = $$; A.esc = esc;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
A.hash = hash;
const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═════════════ СТАН ═════════════ */
const KEY = L.meta.storageKey;
function fresh() {
  return { v: 1, started: false, screen: 'setup', step: {}, eng: {}, votes: {}, ui: {}, disc: {}, final: null,
    teams: [], teamMode: 'teams', report: { team: 0 }, timers: {}, games: {}, lite: false, skip: {}, flash: {}, ex: {}, evid: 0, test: {},
    mode: 'broadcast', liveRoom: null, created: Date.now(), readMode: 'line', readers: {}, readLast: null, ctlAdj: 0 };
}
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.v === 1 ? o : null; } catch (e) { return null; } }
let S = load() || fresh();
A.hadSave = !!load();
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 80); }
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } }
A.save = save; A.saveNow = saveNow;
Object.defineProperty(A, 'S', { get: () => S });

/* ═════════════ РУШІЙ ЗАВДАНЬ ═════════════ */
/* етапи практики (Smart Task Distribution 2.0). Читання (Evidence Chain) і Discovery — спільні, без розподілу */
const STAGES = [
  { id: 'vocab', name: 'Vocabulary Flashback', bank: L.banks.vocab, dist: 'round', screen: 'vocab' },
  { id: 'grammar', name: 'Fix the Report (grammar)', bank: L.banks.grammar, dist: 'round', screen: 'fix' },
  { id: 'verbs', name: 'Reporting Verbs (grammar)', bank: L.banks.verbs, dist: 'round', screen: 'verbs-p' },
  { id: 'speaking', name: 'Speaking', bank: L.banks.speaking, dist: 'round', screen: 'speak' }
];
A.STAGES = STAGES;
A.GROUPS = [
  { name: 'Vocabulary Flashback', ids: ['vocab'], note: 'one situation each' },
  { name: 'Fix the Report', ids: ['grammar'], note: 'one wrong report each' },
  { name: 'Reporting Verbs', ids: ['verbs'], note: 'one message each' },
  { name: 'Speaking', ids: ['speaking'], note: 'one meaningful turn each' }
];
/* Balanced — типовий. Compact = ті самі ×1, але пропускає Flash Review, «What They Said Later» і має 4 хв breakout.
   Intensive — другий раунд Fix the Report. Ручна зміна множника → Custom. */
A.PRESETS = {
  compact:   { vocab: 1, grammar: 1, verbs: 1, speaking: 1 },
  balanced:  { vocab: 1, grammar: 1, verbs: 1, speaking: 1 },
  intensive: { vocab: 1, grammar: 2, verbs: 1, speaking: 1 }
};
function makeEngine() {
  const fresh0 = !S.eng.students;
  A.eng = window.AK2TaskEngine.create({
    stages: STAGES, presets: A.PRESETS, state: S.eng, save, maxStudents: 10, maxMult: 3, minMult: 1, startStudents: 5,
    onAddStudent: s => { s.av = s.av || L.avatars[(S.eng.students.length - 1) % L.avatars.length]; }
  });
  if (fresh0) { S.eng.preset = 'balanced'; S.eng.mult = Object.assign({}, A.PRESETS.balanced); }
  S.eng.students.forEach((s, i) => { if (!s.av) s.av = L.avatars[i % L.avatars.length]; });
  A.eng.reconcileAll();
}
makeEngine();
/* пресет: множники + «легкий» режим (Compact) */
function applyPreset(p) {
  E().applyPreset(p); S.lite = p === 'compact';
  const t = S.timers.mission; if (t && !t.running) { t.dur = S.lite ? L.mission.prepLite : L.mission.prep; t.left = t.dur; }
  save();
}
A.applyPreset = applyPreset;
/* екран пропущено? (Compact або вручну в Tools) */
A.skipped = id => { const sc = L.screens.find(s => s.id === id); return !!(sc && (S.skip[id] != null ? S.skip[id] : (sc.lite && S.lite))); };
A.flashSkipped = () => S.skip.flash != null ? S.skip.flash : S.lite;
const E = () => A.eng;
A.student = id => E().byId(id);
A.who = id => { const s = E().byId(id); return s ? s : { name: '—', av: '•' }; };

/* множники не можуть перевищувати кількість різних завдань у банку */
function clampMults() {
  let changed = [];
  STAGES.forEach(st => { const cap = E().capFor(st.id); if (E().target(st.id) > cap) { S.eng.mult[st.id] = cap; changed.push(st.name); } });
  if (changed.length) { S.eng.preset = 'custom'; E().reconcileAll(); }
  return changed;
}
A.clampMults = clampMults;

/* ═════════════ ЕКРАНИ / НАВІГАЦІЯ ═════════════ */
const SCREENS = L.screens;
A.screens = SCREENS;
const idx = id => SCREENS.findIndex(s => s.id === id);
A.cur = () => SCREENS[Math.max(0, idx(S.screen))];
A.step = id => S.step[id || S.screen] || 0;
A.setStep = (n, id) => { S.step[id || S.screen] = n; save(); draw(); };
function go(id, opt) {
  if (idx(id) < 0) return;
  S.screen = id; if (opt && opt.step != null) S.step[id] = opt.step;
  if (id !== 'setup' && id !== 'zone') { S.started = true; S.lastScreen = id; }
  if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* */ }
  save(); draw(true);
  const v = $('#view'); if (v) { v.scrollTop = 0; if (!(opt && opt.keepFocus)) v.focus({ preventScroll: true }); }
}
A.go = go;
let nextWarn = 0;
function next() {
  const sc = A.cur(), mod = A.SCR[sc.id];
  if (mod && mod.onNext && mod.onNext() === true) return;      /* екран сам обробив Next */
  const max = mod && mod.steps ? mod.steps() : 0;
  const st = A.step();
  if (st < max) {
    const gate = mod && mod.gate ? mod.gate(st) : null;          /* напр. «спершу проголосуйте» */
    if (gate) { if (gate.hard) { toast(gate.msg); return; } if (Date.now() - nextWarn > 5000) { nextWarn = Date.now(); toast(gate.msg + ' Press Next again to continue.'); return; } }
    nextWarn = 0; S.step[sc.id] = st + 1; save(); A.scrollNew = true; draw(); sfx('tick'); return;
  }
  let i = idx(sc.id) + 1;
  while (i < SCREENS.length && A.skipped(SCREENS[i].id)) i++;
  if (i < SCREENS.length && SCREENS[i].id !== 'zone') go(SCREENS[i].id);
  else if (sc.id === 'summary') go('zone');
}
function prev() {
  const sc = A.cur(), st = A.step();
  if (st > 0) { S.step[sc.id] = st - 1; save(); draw(); return; }
  let i = idx(sc.id) - 1; while (i > 0 && A.skipped(SCREENS[i].id)) i--;
  if (i >= 0 && i < idx(sc.id)) go(SCREENS[i].id, { step: (A.SCR[SCREENS[i].id] && A.SCR[SCREENS[i].id].steps) ? A.SCR[SCREENS[i].id].steps() : 0 });
}
A.next = next; A.prev = prev;

/* ═════════════ КАРТИНКИ ═════════════ */
const missing = {};
A.img = key => (CFG.IMAGES || {})[key] || '';
A.photo = who => (CFG.PHOTOS || {})[who] || '';
A.missing = missing;
function probe(key) {
  const src = A.img(key); if (!src || missing[key] != null) return;
  missing[key] = false; const im = new Image(); im.onload = () => { missing[key] = false; }; im.onerror = () => { missing[key] = true; draw(); }; im.src = src;
}
function preloadNext() {
  const i = idx(S.screen); [i, i + 1, i + 2].forEach(j => { const s = SCREENS[j]; if (s) probe(s.img); });
}
/* фон: картинка + градієнт (немає файлу → лишається намальований фон) */
A.bg = key => { probe(key); const src = A.img(key); return src && !missing[key] ? `style="--bgimg:url('${esc(new URL(src, location.href).href)}')"` : ''; };

/* ═════════════ ЗВУК, ТОСТИ, МОДАЛКИ ═════════════ */
let actx = null;
function sfx(type) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
    const f = { tick: [660, .04], ok: [880, .12], xp: [1046, .18], bad: [220, .14], end: [523, .4], vote: [740, .08] }[type] || [600, .05];
    o.type = type === 'bad' ? 'sawtooth' : 'sine'; o.frequency.value = f[0];
    g.gain.setValueAtTime(.06, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + f[1]);
    o.start(); o.stop(actx.currentTime + f[1] + .02);
  } catch (e) { /* */ }
}
A.sfx = sfx;
function toast(msg, ms) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.classList.add('out'), (ms || 2600)); setTimeout(() => t.remove(), (ms || 2600) + 400); }
A.toast = toast;
function banner(text, kind) {
  const b = document.createElement('div'); b.className = 'banner ' + (kind || ''); b.innerHTML = `<span>${esc(text)}</span>`; document.body.appendChild(b);
  setTimeout(() => b.classList.add('out'), 1400); setTimeout(() => b.remove(), 1900);
}
A.banner = banner;
let lastFocus = null;
function modal(html, opt) {
  const m = $('#modal'); lastFocus = document.activeElement;
  m.innerHTML = `<div class="mbox ${opt && opt.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc((opt && opt.label) || 'Dialog')}">${html}</div>`;
  m.classList.add('on'); const f = m.querySelector('button,input,select,textarea'); if (f) f.focus();
}
function closeModal() { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
A.modal = modal; A.closeModal = closeModal;
function confirmBox(text, yes, onYes) {
  modal(`<p class="lead">${esc(text)}</p><div class="row mt2"><button class="btn bad" id="cfYes">${esc(yes)}</button><button class="btn ghost" data-a="closeModal">Cancel</button></div>`, { label: 'Confirm' });
  $('#cfYes').onclick = () => { closeModal(); onYes(); };
}
A.confirmBox = confirmBox;
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || 'Copied'); }
  catch (e) { modal(`<p class="small">Copy this text:</p><textarea rows="10" style="width:100%">${esc(text)}</textarea><div class="row mt"><button class="btn" data-a="closeModal">Close</button></div>`); }
}
A.copy = copy;

/* ═════════════ СЛОВНИК: підсвічування й поповер ═════════════ */
const VRE = new RegExp('\\b(' + L.vocab.map(v => v.re).join('|') + ')\\b', 'gi');
const vocabOf = m => L.vocab.find(v => new RegExp('^(?:' + v.re + ')$', 'i').test(m));
A.vocabOf = id => L.vocab.find(v => v.id === id);
/* У цьому уроці всі 16 виразів — повторення (урок 17), тож вони відкриті одразу:
   клік по підсвіченому виразу показує значення. [[…]] — примусове підсвічування. */
const isOpen = () => true;
A.isOpen = isOpen;
const unlock = () => false;
A.unlock = unlock;
function hlPart(s, plain) {
  let out = '', last = 0;
  s.replace(VRE, (m, _g, off) => { const v = vocabOf(m); out += esc(s.slice(last, off));
    out += !v ? esc(m) : (plain || !isOpen(v.id)) ? `<mark class="vw ${isOpen(v.id) ? '' : 'lock'}">${esc(m)}</mark>` : `<button class="vw" data-a="word" data-w="${v.id}" aria-label="Word: ${esc(v.w)}">${esc(m)}</button>`;
    last = off + m.length; return m; });
  return out + esc(s.slice(last));
}
A.hl = (text, plain) => {
  const s = String(text == null ? '' : text);
  return s.split(/(\[\[[^\]]+\]\])/).map(part => {
    const m = /^\[\[([^\]]+)\]\]$/.exec(part);
    if (!m) return hlPart(part, plain);
    const v = vocabOf(m[1]);
    if (v && isOpen(v.id) && !plain) return `<button class="vw" data-a="word" data-w="${v.id}">${esc(m[1])}</button>`;
    return `<mark class="vw hx">${esc(m[1])}</mark>`;
  }).join('');
};
A.plain = t => String(t == null ? '' : t).replace(/\[\[|\]\]/g, '');
A.act.word = el => {
  const v = A.vocabOf(el.dataset.w); if (!v) return;
  closePop();
  const p = document.createElement('div'); p.className = 'pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Word: ' + v.w);
  p.innerHTML = `<div class="row"><b class="h-s grow">${esc(v.w)}</b><button class="btn xs ghost" data-a="say" data-t="${esc(v.w)}" aria-label="Pronounce">🔊</button><button class="btn xs ghost" data-a="closePop" aria-label="Close">✕</button></div>
    <p class="mt0">${esc(v.d)}</p><p class="small"><i>${esc(v.ex)}</i></p>
    <button class="btn xs ghost" data-a="showUa">🇺🇦 Ukrainian</button><span class="ua hidden"> ${esc(v.ua)}</span>`;
  if (!isOpen(v.id)) return;
  document.body.appendChild(p);
  const r = el.getBoundingClientRect(); const w = Math.min(340, innerWidth - 24);
  p.style.width = w + 'px'; p.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px';
  const top = r.bottom + 8; p.style.top = (top + 200 > innerHeight ? Math.max(12, r.top - 8 - p.offsetHeight) : top) + 'px';
  S.wordsOpened = S.wordsOpened || {}; S.wordsOpened[v.id] = 1; save();
};
function closePop() { $$('.pop').forEach(p => p.remove()); }
A.act.closePop = closePop;
A.act.showUa = el => { el.nextElementSibling.classList.remove('hidden'); el.remove(); };
A.act.say = el => { try { const u = new SpeechSynthesisUtterance(el.dataset.t); u.lang = 'en-GB'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { toast('Speech is not available in this browser'); } };

/* ═════════════ ДІАЛОГ ═════════════ */
A.av = (who, size) => {
  const c = L.cast[who] || L.cast.sys, ph = A.photo(who);
  if (who === 'sys') return `<span class="av sys ${size || ''}" aria-hidden="true">📱</span>`;
  if (who === 'nar') return `<span class="av nar ${size || ''}" aria-hidden="true">✦</span>`;
  if (who === 'anon') return `<span class="av anon ${size || ''}" style="--c:${c.c}" aria-hidden="true"><b>?</b></span>`;
  return `<span class="av ${size || ''}" style="--c:${c.c}" aria-hidden="true">${ph ? `<img src="${esc(ph)}" alt="" onerror="this.remove()">` : ''}<b>${esc(c.name[0])}</b></span>`;
};
/* {{слово}} — змінене слово у звіті (підсвітка «крок назад») */
A.chg = (text, on) => esc(String(text == null ? '' : text)).replace(/\{\{([^}]+)\}\}/g, (m, w) => on === false ? w : `<b class="chg">${w}</b>`);
A.chgPlain = text => String(text == null ? '' : text).replace(/\{\{|\}\}/g, '');
/* ── читці реплік: нікнейми учнів по черзі ──
   S.readMode: 'line' — кожну репліку читає наступний учень (за замовчуванням)
               'char' — на екрані один учень на персонажа · 'off' — без читців
   Читця призначаємо, коли репліка з’являється, і запам’ятовуємо (не змінюється від перемальовування). */
const lineKey = (scr, l) => scr + '|' + l.who + '|' + Math.floor(hash(l.t) * 1e9);
function nextReader() {
  const act = E().active(); if (!act.length) return null;
  const i = act.findIndex(s => s.id === S.readLast);
  return act[(i + 1) % act.length];
}
function readerFor(scr, l, assign) {
  if (S.readMode === 'off') return null;
  S.readers = S.readers || {};
  const k = S.readMode === 'char' ? scr + '|char|' + l.who : lineKey(scr, l);
  const cur = S.readers[k] && E().byId(S.readers[k]);
  if (cur) return cur;
  if (!assign) return null;
  const n = nextReader(); if (!n) return null;
  S.readers[k] = n.id; S.readLast = n.id; save();
  return n;
}
A.readerFor = readerFor;
A.readerPreview = (scr, l) => readerFor(scr, l, false) || (S.readMode === 'off' ? null : nextReader());
A.act.rdCycle = el => {
  const act = E().active(); if (!act.length) return;
  const k = el.dataset.k, i = act.findIndex(s => s.id === S.readers[k]);
  S.readers[k] = act[(i + 1) % act.length].id; save(); draw();
};
A.dlg = (lines, shown, opt) => {
  shown = shown == null ? lines.length : shown;
  const scr = S.screen;
  const rd = lines.slice(0, shown).map(l => readerFor(scr, l, true));
  const nxt = shown < lines.length ? A.readerPreview(scr, lines[shown]) : null;
  return `<div class="dlg ${opt && opt.compact ? 'compact' : ''}">${lines.slice(0, shown).map((l, i) => {
    const c = L.cast[l.who] || L.cast.sys, r = rd[i];
    const k = S.readMode === 'char' ? scr + '|char|' + l.who : lineKey(scr, l);
    return `<div class="line ${l.who} ${i === shown - 1 && !(opt && opt.still) ? 'new' : ''}" style="--c:${c.c}">${A.av(l.who)}<div class="bub"><div class="who">${esc(c.name)}${r ? `<button class="rdr" data-a="rdCycle" data-k="${esc(k)}" title="Reader — click to give this line to the next student" aria-label="Read by ${esc(r.name)}"><span class="ri">📢</span>${esc(r.av)} ${esc(r.name)}</button>` : ''}</div><div class="txt">${A.hl(l.t)}</div></div></div>`;
  }).join('')}${shown < lines.length ? `<div class="more">▸ Next line (${shown}/${lines.length})${nxt ? ` · next reader: <b>${esc(nxt.av)} ${esc(nxt.name)}</b>` : ''}</div>` : ''}</div>`;
};

/* ═════════════ КАРТКА ЗАВДАННЯ ═════════════ */
const norm = s => String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').replace(/\s*([,.!?])\s*/g, '$1 ').replace(/[.!?]+\s*$/, '').trim();
A.norm = norm;
const ukey = (st, tid) => st + ':' + tid;
A.u = (st, tid) => (S.ui[ukey(st, tid)] = S.ui[ukey(st, tid)] || {});
function shuffled(st, t) {
  const order = t.o.map((_, i) => i);
  if (t.keepOrder) return order;
  order.sort((a, b) => hash(S.eng.seed + t.id + a) - hash(S.eng.seed + t.id + b));
  return order;
}
A.shuffled = shuffled;
const STATUS = { ok: ['✓ Correct', 'ok'], help: ['✓ Teacher-confirmed', 'conf'], skip: ['↷ Skipped', 'skip'] };
A.statusChip = (st, tid) => { const r = E().resOf(st, tid); if (!r) return '<span class="chip pend">○ Pending</span>'; const s = STATUS[r] || STATUS.ok; return `<span class="chip ${s[1]}">${s[0]}</span>`; };
const autoFormats = ['mcq', 'tf', 'gap', 'fix', 'transform'];

/* opts: { key, filter, title, extra(html) } */
const HINTS = {
  will: 'Look at WILL. One step back → ?', can: 'Look at CAN. One step back → ?', present: 'Look at the verb. Present → one step back → Past.',
  past: 'Look at the verb. Past → one step back → Past Perfect (had + 3rd form).', pron: 'Look at the people words: I / my / we. Who is speaking now?',
  time: 'Look at the time or place word: today, tomorrow, yesterday, now, here.'
};
A.peerName = (st, t) => { if (!t.peerOf) return ''; const d = (S.eng.done[st] || {})[t.peerOf]; if (d) return E().nameOf(d.sid); const own = E().all().find(s => E().listOf(st, s.id).includes(t.peerOf)); return own ? own.name : 'your classmate'; };
const qText = (st, t) => String(t.q || '').replace('{peer}', A.peerName(st, t));
A.qText = qText;
A.taskCard = (st, opts) => {
  opts = opts || {};
  const key = opts.key || st;
  const c = E().current(key, st, opts.filter);
  if (!c) return '';
  const t = c.t, u = A.u(st, t.id), s = A.who(c.sid);
  const myDone = E().doneOf(st, c.sid).length, myTarget = Math.max(E().target(st), myDone + E().pendingOf(st, c.sid).length);
  let body = '';
  if (t.vocab) body += `<div class="sit"><span class="sit-ic">📱</span><div class="task-q">${esc(t.q)}</div></div><div class="task-s">${esc(L.flash.instruction.split('. ')[1] || 'Which expression fits?')}</div>`;
  else if (t.verb) body += `<div class="quote">${A.av(t.who, 'lg')}<div class="qbub" style="--c:${(L.cast[t.who] || {}).c}"><span class="who">${esc((L.cast[t.who] || {}).name)}</span>“${esc(t.q)}”</div></div><div class="task-s">What did ${esc((L.cast[t.who] || {}).name === 'Someone' ? 'they' : (L.cast[t.who] || {}).name)} do? Choose the reporting verb.</div>`;
  else if (t.f === 'fix') body += `<div class="fixbox"><div class="fx-row orig"><span class="fx-l">ORIGINAL</span>${A.av(t.who, 'sm')}<span class="fx-t">${esc((L.cast[t.who] || {}).name)}: “${esc(t.dir)}”</span></div>
      <div class="fx-row bad"><span class="fx-l">REPORT ✗</span><span class="fx-t">${esc(t.wrong)}</span></div></div>
    <div class="task-s">🔧 Fix the report. Say the correct sentence.</div>`;
  else if (t.speak) body += `<div class="task-q big">${esc(qText(st, t))}</div>${t.peerOf ? `<div class="task-s">👥 Peer question — react to your classmate.</div>` : ''}`;
  else body += `<div class="task-q">${A.hl(t.q)}</div>`;
  if (t.f === 'mcq') {
    const order = shuffled(st, t);
    body += `<div class="opts ${t.verb ? 'three' : ''}">${order.map((oi, j) => {
      const cls = u.pick === oi ? (u.checked ? (oi === t.c ? 'right' : 'wrong') : 'sel') : (u.rev && oi === t.c ? 'right soft' : '');
      return `<button class="opt ${cls}" data-a="pick" data-st="${st}" data-t="${t.id}" data-i="${oi}"><b>${'ABCD'[j]}</b> ${esc(t.o[oi])}</button>`; }).join('')}</div>`;
    if (u.checked) body += u.pick === t.c ? `<div class="fb ok">✓ Correct!</div>` : `<div class="fb no">Almost — try again.</div>`;
  }
  if (t.f === 'fix') {
    body += `<div class="row mt typed tch"><input type="text" class="grow" data-typed="${st}:${t.id}" value="${esc(u.typed || '')}" placeholder="(optional) type what the student said" aria-label="What the student said" autocomplete="off" spellcheck="false">
      <button class="btn sm" data-a="check" data-st="${st}" data-t="${t.id}">Check</button></div>`;
    if (u.checked === 'ok') body += `<div class="fb ok">✓ Nice!</div>`;
    if (u.checked === 'no') body += `<div class="fb no">Almost — check the tense, the people words and the time words. If it is correct in another way, press <b>Accept</b>.</div>`;
  }
  if (u.hint) {
    if (t.f === 'fix') body += `<div class="hintbox">💡 ${esc(HINTS[t.tag] || 'Try one step back.')}</div>`;
    else if (t.vocab) body += `<div class="hintbox">💡 It starts with “${esc(t.o[t.c].split(' ')[0])}…”.</div>`;
    else if (t.verb) body += `<div class="hintbox">💡 Is it true? Wrong? Secret? Dangerous? Or NOT true?</div>`;
    else if (t.starter) body += `<div class="starter">💬 ${esc(t.starter)}</div>`;
  }
  if (u.rev) {
    const ans = t.f === 'mcq' ? (t.verb ? t.o[t.c].toUpperCase() : t.o[t.c]) : t.a;
    body += `<div class="ans reveal-in"><div class="kick">${t.speak ? 'Possible answer' : 'Answer'}</div><div class="ans-t">${esc(t.speak ? (t.starter || '') : ans)}</div>
      ${t.verb && t.rp ? `<div class="small mt0">📣 ${esc(t.rp)}</div>` : ''}${t.vocab ? `<div class="small mt0">${esc(t.a)}</div>` : ''}
      ${(t.why && !t.speak) ? (u.why ? `<div class="why reveal-in"><span class="kick">Why?</span> ${Array.isArray(t.why) ? t.why.map(w => `<span class="whychip">${esc(w)}</span>`).join('') : esc(t.why)}${t.ua ? `<span class="small ua"> · 🇺🇦 ${esc(t.ua)}</span>` : ''}</div>` : `<button class="btn xs mt0" data-a="why" data-st="${st}" data-t="${t.id}">❓ WHY?</button>`) : ''}</div>`;
  }
  if (u.live) body += `<div class="info mt tch">📱 ${esc(u.live.name)} sent: <b>${esc(u.live.val)}</b></div>`;
  const done = E().isDone(st, t.id);
  const others = E().active().filter(x => x.id !== c.sid);
  const canCheck = t.f === 'fix';
  return `<section class="task ${opts.cls || ''}" aria-label="Task">
    <div class="task-head"><span class="who"><span class="pav">${esc(s.av)}</span><b>${esc(s.name)}</b><span class="tag">your turn</span></span>
      <span class="chip">${esc(opts.title || (STAGES.find(x => x.id === st) || {}).name)} · ${Math.min(myDone + 1, myTarget)}/${myTarget}</span>
      <span class="grow"></span><span class="tch">${A.statusChip(st, t.id)}</span></div>
    ${opts.extra || ''}${body}
    <div class="task-acts">
      ${t.speak && !t.starter ? '' : `<button class="btn sm" data-a="hint" data-st="${st}" data-t="${t.id}">💡 ${t.speak ? 'Starter' : 'Hint'}</button>`}
      ${t.speak ? '' : `<button class="btn sm" data-a="reveal" data-st="${st}" data-t="${t.id}">👁 ${u.rev ? 'Hide Answer' : 'Reveal Answer'}</button>`}
      <span class="grow"></span>
      ${done ? '' : `<button class="btn sm ok" data-a="tDone" data-st="${st}" data-t="${t.id}" data-key="${key}" data-r="ok" title="Correct / done (D)">✓ ${t.f === 'mcq' || t.f === 'fix' ? 'Correct' : 'Done'}</button>
      ${canCheck ? `<button class="btn sm tch" data-a="tDone" data-st="${st}" data-t="${t.id}" data-key="${key}" data-r="help" title="Completed with help / accepted by the teacher">✓ Accept</button>` : ''}
      <button class="btn sm tch" data-a="tDone" data-st="${st}" data-t="${t.id}" data-key="${key}" data-r="skip" title="Skip — not counted as completed">↷ Skip</button>
      <button class="btn sm tch" data-a="tOther" data-st="${st}" data-t="${t.id}" data-key="${key}" title="Give this student a different task">⟳ Other</button>
      <button class="btn sm tch" data-a="tLater" data-st="${st}" data-t="${t.id}" data-key="${key}" title="Move to the end of the queue">⏭ Later</button>
      ${others.length ? `<select class="sel tch" data-a2="give" data-st="${st}" data-t="${t.id}" data-key="${key}" aria-label="Give this task to another student"><option value="">Give to…</option>${others.map(o => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select>` : ''}`}
    </div></section>`;
};
/* розподіл: хто що робить (Student 1 → Item 1 …), без відповідей */
A.turnList = st => {
  const rows = [];
  E().active().forEach(s => E().listOf(st, s.id).slice(0, Math.max(E().target(st), E().doneOf(st, s.id).length)).forEach(tid => {
    const t = E().task(st, tid); if (t) rows.push({ s, t, done: E().isDone(st, tid) });
  }));
  const label = t => t.vocab || t.verb ? '“' + (t.verb ? t.q : t.q) + '”' : t.f === 'fix' ? (L.cast[t.who] || {}).name + ': “' + t.dir + '”' : A.qText(st, t);
  return `<details class="turns tch"><summary class="small">📋 Who does what (${rows.length})</summary><ol class="tlist">${rows.map(r => `<li class="${r.done ? 'done' : ''}"><b>${esc(r.s.av)} ${esc(r.s.name)}</b> → <span>${esc(label(r.t))}</span>${r.done ? ' ✓' : ''}</li>`).join('')}</ol></details>`;
};
A.act.why = el => { const u = A.u(el.dataset.st, el.dataset.t); u.why = !u.why; save(); draw(); };
A.act.hint = el => { const u = A.u(el.dataset.st, el.dataset.t); u.hint = !u.hint; save(); draw(); };
A.act.reveal = el => { const u = A.u(el.dataset.st, el.dataset.t); u.rev = !u.rev; save(); draw(); };
A.act.pick = el => { const u = A.u(el.dataset.st, el.dataset.t); const t = E().task(el.dataset.st, el.dataset.t); u.pick = +el.dataset.i; u.checked = true; sfx(u.pick === t.c ? 'ok' : 'bad'); save(); draw(); };
A.act.pickTf = el => { const u = A.u(el.dataset.st, el.dataset.t); const t = E().task(el.dataset.st, el.dataset.t); u.pick = el.dataset.v === 'true'; u.checked = true; sfx(u.pick === t.ans ? 'ok' : 'bad'); save(); draw(); };
A.act.check = el => {
  const st = el.dataset.st, t = E().task(st, el.dataset.t), u = A.u(st, t.id);
  const inp = document.querySelector(`[data-typed="${st}:${t.id}"]`); u.typed = inp ? inp.value : (u.typed || '');
  if (!u.typed.trim()) { toast('Type what the student said first'); return; }
  const ok = (t.accept || []).some(a => norm(a) === norm(u.typed));
  u.checked = ok ? 'ok' : 'no'; sfx(ok ? 'ok' : 'bad'); save(); draw();
};
A.act.tDone = el => complete(el.dataset.key, el.dataset.st, el.dataset.t, el.dataset.r);
A.act.tOther = el => { const t = E().replace(el.dataset.key, el.dataset.st, el.dataset.t); toast(t ? 'New task for the same student' : 'No other unused task in the bank'); draw(); };
A.act.tLater = el => { E().later(el.dataset.key, el.dataset.st, el.dataset.t); draw(); };
function complete(key, st, tid, res) {
  if (E().isDone(st, tid)) { toast('Already completed — use Undo in Teacher Tools to change it'); return; }   /* повторне надсилання */
  const before = A.control();
  E().complete(key, st, tid, res);
  const gained = A.control() - before;
  if (res !== 'skip') { sfx('xp'); if (gained > 0) floatXP('🔎 +' + gained + '% truth'); } else toast('Skipped — not counted as completed');
  const left = E().pendingFor(st).length;
  if (!left && res !== 'skip') banner('✓ ' + String((STAGES.find(s => s.id === st) || {}).name || '').replace(/\s*\(grammar\)/, '') + ' complete', 'ok');
  draw();
}
A.complete = complete;
function floatXP(t) { const s = document.createElement('div'); s.className = 'xpfloat'; s.textContent = t; document.body.appendChild(s); setTimeout(() => s.remove(), 1600); }
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.a2 === 'give' && el.value) { E().reassign(el.dataset.key, el.dataset.st, el.dataset.t, el.value); toast('Task given to ' + E().nameOf(el.value)); draw(); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.typed) { const [st, tid] = el.dataset.typed.split(':'); A.u(st, tid).typed = el.value; save(); }
});
document.addEventListener('keydown', e => {
  const el = e.target;
  if (el.dataset && el.dataset.typed && e.key === 'Enter') { const [st, tid] = el.dataset.typed.split(':'); A.act.check({ dataset: { st, t: tid } }); }
});
/* скільки завдань етапу виконано / призначено */
A.stageProgress = st => {
  let assigned = 0, completed = 0, skipped = 0;
  E().all().forEach(s => {
    const done = E().doneOf(st, s.id);
    done.forEach(tid => { const r = E().resOf(st, tid); if (r === 'skip') skipped++; else completed++; });
    assigned += s.active ? Math.max(E().state.skipStage[st] ? done.length : E().target(st), done.length) : done.length;
  });
  return { assigned, completed, skipped, pending: Math.max(0, assigned - completed - skipped) };
};
A.stageDone = st => A.stageProgress(st).pending === 0 || !E().pendingFor(st).length;

/* ═════════════ ГОЛОСУВАННЯ ═════════════ */
A.vote = key => (S.votes[key] = S.votes[key] || { open: true, closed: false, manual: {}, live: {} });
A.voteCount = (key, opt) => { const v = A.vote(key); return (v.manual[opt] || 0) + Object.values(v.live).filter(x => x === opt).length; };
A.voteTotal = (key, opts) => opts.reduce((n, o) => n + A.voteCount(key, o.id), 0);
A.voteLeaders = (key, opts) => { const c = opts.map(o => A.voteCount(key, o.id)); const m = Math.max(...c); return m > 0 ? opts.filter((o, i) => c[i] === m) : []; };
/* opts: [{id, t, l?, icon?}] · cfg: { title, onClose, bars, hideCounts } */
A.voteBox = (key, opts, cfg) => {
  cfg = cfg || {};
  const v = A.vote(key), total = A.voteTotal(key, opts); v.opts = opts.map(o => o.id);
  const showCounts = v.closed || !cfg.hideCounts;
  const live = A.live && A.live.on;
  return `<div class="vote ${v.closed ? 'closed' : ''}" data-vote="${key}">
    <div class="vote-opts ${opts.length === 2 ? 'two' : ''}">${opts.map(o => { const n = A.voteCount(key, o.id), pct = total ? Math.round(n / total * 100) : 0;
      return `<div class="vopt ${v.closed && v.result === o.id ? 'win' : ''}">
        <div class="vlab">${o.icon ? `<span class="vi">${o.icon}</span>` : ''}${o.l ? `<b class="vl">${esc(o.l)}</b>` : ''}<span>${esc(o.t)}</span></div>
        ${showCounts ? `<div class="vbar" role="img" aria-label="${n} votes"><i style="width:${pct}%"></i><span>${n} · ${pct}%</span></div>` : ''}
        ${v.closed ? '' : `<div class="vctl tch"><button class="btn xs" data-a="vMinus" data-k="${key}" data-o="${o.id}" aria-label="One vote less for ${esc(o.t)}">−</button><button class="btn xs" data-a="vPlus" data-k="${key}" data-o="${o.id}" aria-label="One vote more for ${esc(o.t)}">＋ vote</button></div>`}
      </div>`; }).join('')}</div>
    <div class="row mt vfoot"><span class="small">${total} vote${total === 1 ? '' : 's'}${live ? ` · 📱 ${Object.keys(v.live).length} from devices` : ' · teacher records votes'}</span><span class="grow"></span>
      ${v.closed ? `<button class="btn sm tch" data-a="vReopen" data-k="${key}">↺ Reopen voting</button>` : `<button class="btn sm pri tch" data-a="vClose" data-k="${key}">🔒 Close voting</button>`}</div>
  </div>`;
};
A.act.vPlus = el => { const v = A.vote(el.dataset.k); if (v.closed) return; v.manual[el.dataset.o] = (v.manual[el.dataset.o] || 0) + 1; sfx('vote'); save(); draw(); };
A.act.vMinus = el => { const v = A.vote(el.dataset.k); if (v.closed) return; v.manual[el.dataset.o] = Math.max(0, (v.manual[el.dataset.o] || 0) - 1); save(); draw(); };
A.voteHooks = {};
A.act.vClose = el => { const k = el.dataset.k, v = A.vote(k); v.closed = true; v.open = false; if (v.opts) { const lead = A.voteLeaders(k, v.opts.map(id => ({ id }))); if (lead.length === 1) v.result = lead[0].id; } save(); const h = A.voteHooks[k] || A.voteHooks[k.split(':')[0]]; if (h) h(k); draw(); };
A.act.vReopen = el => { const k = el.dataset.k, v = A.vote(k); v.closed = false; v.open = true; delete v.result; save(); const h = A.voteHooks['reopen:' + k.split(':')[0]]; if (h) h(k); draw(); };
/* голос із пристрою (Live) — один на учня, можна змінити до закриття */
A.liveVote = (key, sid, opt) => { const v = A.vote(key); if (v.closed) return false; v.live[sid] = opt; save(); return true; };

/* ═════════════ ТАЙМЕРИ ═════════════ */
A.timer = (key, def) => (S.timers[key] = S.timers[key] || { dur: def, left: def, running: false, endAt: 0 });
const tLeft = t => t.running ? Math.max(0, Math.round((t.endAt - Date.now()) / 1000)) : t.left;
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
A.mmss = mmss; A.tLeft = tLeft;
A.timerBox = (key, def, opt) => {
  const t = A.timer(key, def), left = tLeft(t);
  return `<div class="timer ${opt && opt.big ? 'big' : ''} ${left === 0 ? 'zero' : ''}" data-tbox="${key}">
    <span class="tval" data-timer="${key}" role="timer" aria-live="off">${mmss(left)}</span>
    <span class="tctl">${t.running ? `<button class="btn sm" data-a="tPause" data-k="${key}">⏸ Pause</button>` : `<button class="btn sm pri" data-a="tStart" data-k="${key}">▶ ${left < t.dur && left > 0 ? 'Resume' : 'Start'}</button>`}
    <button class="btn sm" data-a="tAdd" data-k="${key}" data-s="30">+30s</button><button class="btn sm" data-a="tAdd" data-k="${key}" data-s="60">+1 min</button>
    <button class="btn sm ghost" data-a="tReset" data-k="${key}">↺ Reset</button></span></div>`;
};
A.act.tStart = el => { const t = S.timers[el.dataset.k]; if (t.left <= 0) t.left = t.dur; t.endAt = Date.now() + t.left * 1000; t.running = true; save(); draw(); };
A.act.tPause = el => { const t = S.timers[el.dataset.k]; t.left = tLeft(t); t.running = false; save(); draw(); };
A.act.tAdd = el => { const t = S.timers[el.dataset.k], s = +el.dataset.s; if (t.running) t.endAt += s * 1000; else t.left += s; save(); draw(); };
A.act.tReset = el => { const t = S.timers[el.dataset.k]; t.running = false; t.left = t.dur; save(); draw(); };
setInterval(() => {
  let redraw = false;
  Object.entries(S.timers).forEach(([k, t]) => {
    if (!t.running) return;
    const left = tLeft(t);
    $$(`[data-timer="${k}"]`).forEach(e => { e.textContent = mmss(left); e.closest('.timer') && e.closest('.timer').classList.toggle('low', left <= 10); });
    if (left <= 0) { t.running = false; t.left = 0; sfx('end'); toast('⏰ Time’s up!'); redraw = true; save(); }
  });
  if (redraw) draw();
}, 250);

/* ═════════════ RUMOUR → TRUTH (прогрес розслідування) ═════════════
   0–100 %: виконані завдання (45), відкриття правила (10), докази 1–5 (20),
   свідчення (5), звіти команд (15), справу закрито (5). Ручна корекція — у Tools. */
function control() {
  let a = 0, c = 0;
  STAGES.forEach(st => { const p = A.stageProgress(st.id); a += p.assigned; c += p.completed; });
  let v = (a ? c / a : 0) * 45;
  if ((S.step.discover || 0) >= 4) v += 10;
  v += Math.min(5, S.evid || 0) * 4;
  v += A.skipped('testimony') ? ((S.evid || 0) >= 5 ? 5 : 0) : Object.keys(S.test || {}).length / L.testimony.qs.length * 5;
  const teams = (S.teams || []).filter(t => t.members && t.members.length);
  if (teams.length) v += 15 * teams.filter(t => t.presented).length / teams.length;
  if ((S.step.final || 0) >= L.final.lines.length) v += 5;
  return Math.max(0, Math.min(100, Math.round(v + (S.ctlAdj || 0))));
}
A.control = control;

/* ═════════════ ОЦІНКА ЧАСУ ═════════════ */
A.estimate = () => {
  const teams = Math.max(1, S.teams.filter(t => t.members.length).length || autoTeamCount(E().active().length, S.teamMode));
  const fixed = SCREENS.filter(s => s.id !== 'zone' && !A.skipped(s.id)).map(s => {
    let sec = s.perTeam ? s.sec * teams : s.sec;
    if (s.id === 'mission') sec = 30 + (S.lite ? L.mission.prepLite : L.mission.prep);
    if (s.id === 'vocab' && !A.flashSkipped()) sec += 40;
    return { id: s.id, sec };
  });
  return window.AK2TaskEngine.estimate(E(), { fixed, currentIndex: idx(S.screen), overheadSec: 1, targetMin: L.meta.targetMin });
};
function autoTeamCount(n, mode) { if (mode === 'solo') return n; if (mode === 'pairs') return Math.max(1, Math.floor(n / 2)); return n <= 3 ? 1 : n <= 7 ? 2 : Math.ceil(n / 3); }
A.autoTeamCount = autoTeamCount;

/* ═════════════ МАЛЮВАННЯ ═════════════ */
function paintTop() {
  const ctl = control();
  const sc = A.cur(), ch = L.chapters.find(c => c.id === sc.ch);
  const coreScreens = SCREENS.filter(s => s.id !== 'setup' && s.id !== 'zone' && !A.skipped(s.id));
  const pos = Math.max(0, coreScreens.findIndex(s => s.id === sc.id));
  const prog = sc.id === 'zone' ? 100 : sc.id === 'setup' ? 0 : Math.round((pos + 1) / coreScreens.length * 100);
  const stages = L.chapters.filter(c => c.n);
  $('#chip').innerHTML = sc.id === 'zone' ? '<span class="kick">After the lesson</span><b>🎮 Game Zone</b>' : ch ? `<span class="kick">${ch.n ? 'Stage ' + ch.n + ' / ' + stages.length : 'Before the lesson'}</span><b>${esc((ch.icon ? ch.icon + ' ' : '') + ch.name)}</b>` : '';
  const curN = sc.id === 'zone' ? stages.length + 1 : ch ? ch.n : 0;
  /* лише поточна стадія й сусідні — помітно; решта — крапки */
  const pips = stages.map(c => { const d = Math.abs(c.n - curN), cls = c.n < curN ? 'done' : c.n === curN ? 'on' : '';
    return `<span class="stp ${cls} ${d <= 1 ? 'near' : 'far'}" title="${esc(c.name)}">${d <= 1 ? c.icon : c.n < curN ? '✓' : '·'}${c.n === curN ? `<em>${esc(c.name)}</em>` : ''}</span>`; }).join('<i class="stp-ar">›</i>');
  const n = E().active().length;
  $('#hud').innerHTML = `<div class="stpips" title="Case progress">${pips}</div>
    <div class="ctlbox" title="Rumour → Truth: tasks, evidence and reports move the case towards the truth."><div class="ctl-l"><span>RUMOUR</span><span>TRUTH <b>${ctl}%</b></span></div><div class="ctlbar"><i style="width:${ctl}%"></i></div></div>
    <div class="nbox tch" title="Students present — change any time"><button class="btn xs" data-a="cnt" data-d="-1" ${n <= 1 ? 'disabled' : ''} aria-label="One student less">−</button><b>👥 ${n}</b><button class="btn xs" data-a="cnt" data-d="1" ${n >= 10 ? 'disabled' : ''} aria-label="One student more">＋</button></div>
    <div class="progbox" title="Lesson progress"><div class="xpl">LESSON ${prog}%</div><div class="xpbar prog"><i style="width:${prog}%"></i></div></div>`;
  $('#bFocus').classList.toggle('on', document.body.classList.contains('focus'));
  $('#bSound').textContent = S.sound ? '🔊' : '🔇';
  $('#bLive').classList.toggle('on', !!(A.live && A.live.on));
}
function paintRail() {
  const cur = S.screen;
  $('#railBody').innerHTML = L.chapters.map(ch => {
    const scr = SCREENS.filter(s => s.ch === ch.id);
    return `<div class="rch ${scr.some(s => s.id === cur) ? 'on' : ''}"><div class="rchh"><span class="n">${ch.icon || '◎'}</span><span class="grow">${esc(ch.name)}</span>${ch.min ? `<span class="tiny">${ch.min}′</span>` : ''}</div>
      ${scr.map(s => { const sk = A.skipped(s.id); return `<button class="rs ${s.id === cur ? 'on' : ''} ${visited(s.id) ? 'seen' : ''} ${sk ? 'extra skipd' : ''}" data-a="goto" data-id="${s.id}">${esc(s.t)}${sk ? ' <span class="rb">SKIPPED</span>' : s.lite ? ' <span class="rb">OPTIONAL</span>' : ''}${s.stage ? stageBadge(s.stage) : ''}</button>`; }).join('')}</div>`;
  }).join('') + `<div class="rch"><button class="rs zone ${cur === 'zone' ? 'on' : ''}" data-a="goto" data-id="zone">🎮 Game Zone · optional</button></div>`;
}
const visited = id => S.step[id] != null || idx(id) < idx(S.screen);
function stageBadge(st) { const p = A.stageProgress(st); return ` <span class="rb ${p.pending ? '' : 'ok'}">${p.completed}/${p.assigned}</span>`; }
function paintCtrl() {
  const sc = A.cur(), mod = A.SCR[sc.id] || {};
  const max = mod.steps ? mod.steps() : 0, st = A.step();
  const i = idx(sc.id);
  $('#prevBtn').disabled = i === 0 && st === 0;
  $('#nextBtn').innerHTML = sc.id === 'setup' ? '▶ Start lesson' : sc.id === 'zone' ? 'Next ▶' : st < max ? 'Next ▶' : (SCREENS[i + 1] && SCREENS[i + 1].id !== 'zone' && sc.id !== 'summary' ? 'Next screen ▶' : sc.id === 'summary' ? '🎮 Game Zone ▶' : 'Next ▶');
  $('#nextBtn').disabled = sc.id === 'zone';
  $('#ctrlMid').innerHTML = `<span class="tiny">${esc(sc.t)}${max ? ` · step ${Math.min(st, max) + 1}/${max + 1}` : ''}</span>`;
}
let drawPending = false;
function draw(newScreen) {
  if (document.body.classList.contains('student')) return;
  const sc = A.cur(), mod = A.SCR[sc.id];
  const view = $('#view');
  const keepScroll = view.scrollTop;
  const ae = document.activeElement, aeKey = ae && ae.dataset ? (ae.dataset.typed || ae.dataset.field || null) : null, sel = ae && ae.selectionStart;
  closePop();
  document.body.dataset.screen = sc.id;
  $('#stage').className = 'stage s-' + sc.id + (newScreen && !reduced() ? ' enter' : '');
  $('#stage').setAttribute('style', '');
  const bgk = (mod && mod.bg ? mod.bg() : sc.img);
  const bgAttr = A.bg(bgk);
  $('#bgimg').setAttribute('style', bgAttr ? bgAttr.slice(7, -1) : '');
  $('#bgimg').className = 'bgimg' + (bgAttr ? '' : ' fallback') + (mod && mod.bgClass ? ' ' + mod.bgClass() : '');
  A.animNow = !!newScreen || !!A.scrollNew;      /* анімації сцени — лише коли кадр щойно з’явився */
  try { view.innerHTML = mod ? mod.render() : `<div class="panel">Screen ${esc(sc.id)}</div>`; }
  catch (e) { console.error(e); view.innerHTML = `<div class="panel warn">Something went wrong on this screen: ${esc(e.message)}</div>`; }
  if (mod && mod.after) try { mod.after(); } catch (e) { console.error(e); }
  view.classList.toggle('still', !A.animNow);
  if (!newScreen) view.scrollTop = keepScroll;
  if (A.scrollNew && !newScreen) { A.scrollNew = false; const els = view.querySelectorAll('.line.new, .decide, .sysmsg, .titlecard, .ok-box, .achv, .reveal-in'); const last = els[els.length - 1];
    if (last) { const r = last.getBoundingClientRect(), vr = view.getBoundingClientRect(); if (r.bottom > vr.bottom - 10 || r.top < vr.top) last.scrollIntoView({ block: 'end', behavior: reduced() ? 'auto' : 'smooth' }); } }
  A.scrollNew = false;
  if (aeKey) { const el = document.querySelector(`[data-typed="${aeKey}"],[data-field="${aeKey}"]`); if (el) { el.focus(); try { el.setSelectionRange(sel, sel); } catch (e) { /* */ } } }
  paintTop(); paintRail(); paintCtrl(); paintDrawer(); preloadNext();
  if (A.live) A.live.publish();
}
A.draw = draw;

/* ═════════════ ПРАВА ПАНЕЛЬ (Teacher Tools) ═════════════ */
let drawerTab = 'notes';
function openDrawer(tab) { drawerTab = tab || drawerTab; document.body.classList.add('drawer-on'); paintDrawer(); }
function toggleDrawer(tab) { if (document.body.classList.contains('drawer-on') && (!tab || tab === drawerTab)) document.body.classList.remove('drawer-on'); else openDrawer(tab); }
A.openDrawer = openDrawer;
const TABS = [['notes', '📝 Notes'], ['turns', '👥 Turns'], ['tools', '🧰 Tools'], ['words', '📖 Words'], ['session', '💾 Session']];
function paintDrawer() {
  if (!document.body.classList.contains('drawer-on')) return;
  $('#drawer .dtabs').innerHTML = TABS.map(([k, n]) => `<button class="dt ${k === drawerTab ? 'on' : ''}" data-a="dtab" data-k="${k}">${n}</button>`).join('') + '<button class="dt x" data-a="drawer" aria-label="Close teacher panel">✕</button>';
  const b = $('#drawer .dbody');
  const ae = document.activeElement; if (ae && b.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
  b.innerHTML = ({ notes: notesHTML, turns: turnsHTML, tools: toolsHTML, words: wordsHTML, session: sessionHTML }[drawerTab] || notesHTML)();
}
A.paintDrawer = paintDrawer;
A.act.dtab = el => { drawerTab = el.dataset.k; paintDrawer(); };
A.act.drawer = () => toggleDrawer();
function notesHTML() {
  const sc = A.cur(), n = L.notes[sc.id] || { en: [], ua: [] };
  const cur = curTaskInfo();
  return `<div class="kick">Teacher Notes</div><h3 class="h-s">${esc(sc.t)}</h3><ul class="notes">${n.en.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <details class="mt"><summary class="small">🇺🇦 Українською</summary><ul class="notes ua">${n.ua.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
    ${cur ? `<div class="panel tight mt"><div class="kick">Current turn</div><b>${esc(E().nameOf(cur.sid))}</b><div class="small">${esc(A.qText(A.cur().stage, cur.t))}</div>
      <div class="ans mt0"><div class="kick">Answer key</div>${esc(cur.t.f === 'mcq' ? cur.t.o[cur.t.c] : cur.t.speak ? 'Open answer — ' + (cur.t.starter || '') : cur.t.a || '')}${cur.t.why ? `<div class="small">${esc(Array.isArray(cur.t.why) ? cur.t.why.join(' · ') : cur.t.why)}</div>` : ''}${cur.t.rp ? `<div class="small">${esc(cur.t.rp)}</div>` : ''}</div>
      ${nextUp(cur) ? `<div class="small mt">Next: <b>${esc(nextUp(cur))}</b></div>` : ''}</div>` : ''}
    ${sc.stage ? `<div class="panel tight mt"><div class="kick">${esc(STAGES.find(s => s.id === sc.stage).name)} · bank</div>${optionalBank(sc.stage)}</div>` : ''}`;
}
function curTaskInfo() { const sc = A.cur(); if (!sc.stage) return null; const c = S.eng.cur && S.eng.cur[A.SCR[sc.id] && A.SCR[sc.id].key ? A.SCR[sc.id].key() : sc.stage]; if (!c) return null; const t = E().task(c.st, c.tid); return t ? { sid: c.sid, t } : null; }
function nextUp(cur) { const p = E().pendingFor(A.cur().stage).filter(x => x.tid !== cur.t.id); return p.length ? E().nameOf(p[0].sid) : ''; }
function optionalBank(st) {
  const stage = STAGES.find(s => s.id === st), used = new Set();
  E().all().forEach(s => E().listOf(st, s.id).forEach(t => used.add(t)));
  const free = stage.bank.filter(t => !used.has(t.id));
  return `<div class="small">${free.length} unused optional task${free.length === 1 ? '' : 's'} (not shown to students). Use ⟳ Other on a card, or raise the multiplier in Tools.</div>
    <details><summary class="small">Show optional tasks</summary><ol class="bank">${free.map(t => `<li><b>${esc(t.id)}</b> ${esc(t.f === 'fix' ? t.q + ' ✗ ' + t.wrong : t.q)} <span class="tiny">→ ${esc(t.f === 'mcq' ? t.o[t.c] : t.speak ? '(open)' : t.a || '')}</span></li>`).join('')}</ol></details>`;
}
function turnsHTML() {
  return `<div class="kick">Task assignments</div>${E().active().length ? '' : '<p class="warn">No active students.</p>'}
    <div class="tbl">${E().all().map(s => `<div class="trow ${s.active ? '' : 'off'}"><span class="pav">${esc(s.av)}</span><div class="grow"><b>${esc(s.name)}</b>
      <div class="dots">${STAGES.map(st => { const done = E().doneOf(st.id, s.id), pend = E().pendingOf(st.id, s.id);
        return `<span class="sdot" title="${esc(st.name)}">${esc(st.name[0])}:${done.map(t => `<i class="${({ ok: 'ok', help: 'conf', skip: 'skip' })[E().resOf(st.id, t)]}" title="${esc(t)}"></i>`).join('')}${(s.active ? pend : []).map(t => `<i class="pend" title="${esc(t)} pending"></i>`).join('')}</span>`; }).join('')}</div></div>
      ${s.active ? `<button class="btn xs ghost" data-a="setAct" data-id="${s.id}" data-on="0" title="Mark absent / left">Leave</button>` : `<button class="btn xs" data-a="setAct" data-id="${s.id}" data-on="1">Return</button>`}</div>`).join('')}</div>
    <div class="row mt"><button class="btn sm" data-a="addStu">＋ Late arrival</button></div>
    <p class="tiny mt">● correct · ● teacher-confirmed · ● skipped · ○ pending. Leaving keeps all history; remaining tasks are redistributed.</p>
    <div class="kick mt2">Completed tasks</div>${STAGES.map(st => { const done = Object.entries(S.eng.done[st.id] || {}); return done.length ? `<details><summary class="small">${esc(st.name)} (${done.length})</summary>${done.map(([tid, v]) => `<div class="row small"><span class="grow">${esc(tid)} · ${esc(E().nameOf(v.sid))} · ${esc(({ ok: 'correct', help: 'confirmed', skip: 'skipped' })[v.res] || v.res)}</span><button class="btn xs ghost" data-a="undoTask" data-st="${st.id}" data-t="${tid}">Undo</button></div>`).join('')}</details>` : ''; }).join('')}`;
}
A.act.setAct = el => { const ok = E().setActive(el.dataset.id, el.dataset.on === '1'); if (ok === false) toast('Maximum 10 active students'); clampMults(); if (A.syncTeams) A.syncTeams(); draw(); };
A.act.addStu = () => { const id = E().addStudent(''); if (!id) { toast('Maximum 10 active students'); return; } clampMults(); if (A.syncTeams) A.syncTeams(); toast('Student added — tasks rebalanced'); draw(); };
A.act.undoTask = el => { E().undo(el.dataset.st, el.dataset.t); toast('Completion undone'); draw(); };
function toolsHTML() {
  const est = A.estimate();
  return `<div class="kick">Task multipliers (N × R)</div>${A.multTable(true)}
    <div class="${est.fits ? 'info' : 'warn'} mt small">⏱ Estimated core lesson: <b>${Math.round(est.totalSec / 60)} min</b> (left ≈ ${Math.round(est.leftSec / 60)} min)${est.fits ? '' : ' — may exceed the planned 30 minutes.'}</div>
    <div class="kick mt2">Rumour → Truth · ${control()}%</div>
    <div class="row mt0 small"><span class="grow">Manual correction</span><button class="btn xs" data-a="ctlAdj" data-v="-10">−10</button><b>${S.ctlAdj > 0 ? '+' : ''}${S.ctlAdj || 0}</b><button class="btn xs" data-a="ctlAdj" data-v="10">+10</button></div>
    <div class="kick mt2">Shorten the lesson</div>
    <label class="row small"><input type="checkbox" data-a="skipT" data-id="flash" ${A.flashSkipped() ? 'checked' : ''}> Skip the Flash Review (vocabulary)</label>
    <label class="row small"><input type="checkbox" data-a="skipT" data-id="testimony" ${A.skipped('testimony') ? 'checked' : ''}> Skip “What They Said Later”</label>
    <div class="row small"><span class="grow">Breakout timer</span>${[240, 300, 360].map(v => `<button class="btn xs ${A.timer('mission', L.mission.prep).dur === v ? 'on' : ''}" data-a="mDur" data-v="${v}">${v / 60} min</button>`).join('')}</div>
    <div class="kick mt2">Timer</div>${A.timerBox('free', 120)}
    <div class="kick mt2">Quick actions</div><div class="row">
      <button class="btn sm" data-a="resetActivity">↺ Reset current activity</button><button class="btn sm" data-a="goto" data-id="zone">🎮 Game Zone</button>
      <button class="btn sm" data-a="goto" data-id="setup">⚙ Setup</button><button class="btn sm" data-a="skipScr">⏭ Skip this screen</button></div>`;
}
A.act.ctlAdj = el => { S.ctlAdj = Math.max(-100, Math.min(100, (S.ctlAdj || 0) + (+el.dataset.v))); save(); draw(); };
A.act.skipT = el => { const id = el.dataset.id; const now = id === 'flash' ? A.flashSkipped() : A.skipped(id); S.skip[id] = !now; save(); draw(); };
A.act.mDur = el => { const t = A.timer('mission', L.mission.prep); if (t.running) { A.toast('Pause the timer first'); return; } t.dur = +el.dataset.v; t.left = t.dur; save(); draw(); };
A.act.skipScr = () => { const i = idx(S.screen); if (i < SCREENS.length - 1) go(SCREENS[i + 1].id); };
A.multTable = (compact) => {
  const n = E().active().length;
  const rows = A.GROUPS.map(g => { const m = Math.max(...g.ids.map(id => E().target(id))), cap = Math.min(...g.ids.map(id => E().capFor(id))), k = g.ids.length;
    return `<div class="mrow"><span class="grow">${esc(g.name)} <b class="mx">×${m}</b><span class="tiny mnote">${esc(g.note)}</span></span><button class="btn xs" data-a="mult" data-st="${g.ids.join(',')}" data-d="-1" ${m <= 1 ? 'disabled' : ''} aria-label="Fewer ${esc(g.name)} tasks">−</button>
      <b class="mval">${m}</b><button class="btn xs" data-a="mult" data-st="${g.ids.join(',')}" data-d="1" ${m >= cap ? 'disabled' : ''} aria-label="More ${esc(g.name)} tasks" title="${m >= cap ? 'Max for ' + n + ' students: ' + cap + ' (bank size)' : ''}">+</button>
      <span class="tiny mtot">${n} × ${m}${k > 1 ? ' × ' + k : ''} = <b>${n * m * k}</b></span></div>`; }).join('');
  const total = STAGES.reduce((a, st) => a + n * E().target(st.id), 0);
  const pdesc = { compact: 'All ×1 · skips Flash Review & “What They Said Later” · breakout 4 min', balanced: 'All ×1 (N × 1) · full story · breakout 5 min', intensive: 'Fix the Report ×2 · the rest ×1', custom: 'Your own multipliers' }[S.eng.preset] || '';
  return `<div class="presets row">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button class="btn sm ${S.eng.preset === p ? 'on' : ''}" data-a="preset" data-p="${p}" ${p === 'custom' ? 'disabled title="Changes automatically when you edit a multiplier"' : ''}>${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
    <div class="tiny mt0">${esc(pdesc)}</div><div class="mtable">${rows}</div><div class="small mt0">Total turns: <b>${total}</b> · Breakout: <b>${({ teams: 'Teams', pairs: 'Pairs', solo: 'Solo' })[S.teamMode] || 'Teams'}</b> · Discovery & Evidence Chain are shared (whole class).</div>`;
};
A.act.mult = el => { el.dataset.st.split(',').forEach(id => E().setMultManual(id, E().target(id) + (+el.dataset.d))); draw(); };
A.act.preset = el => { applyPreset(el.dataset.p); const c = clampMults(); if (c.length) toast('Limited by bank size: ' + c.join(', ')); draw(); };
A.act.resetActivity = () => { const sc = A.cur(); confirmBox('Reset the current activity (' + sc.t + ')? Completed tasks stay completed.', 'Reset', () => { S.step[sc.id] = 0; const m = A.SCR[sc.id]; if (m && m.reset) m.reset(); save(); draw(); }); };
function wordsHTML() {
  return `<div class="kick">Lesson 17 expressions · review</div>
    <table class="wt"><thead><tr><th>Phrase</th><th>Meaning</th><th>UA</th></tr></thead><tbody>${L.vocab.map(v => `<tr><td><b>${esc(v.w)}</b></td><td>${esc(v.d)}<div class="tiny">${esc(v.ex)}</div></td><td>${esc(v.ua)}</td></tr>`).join('')}</tbody></table>
    <div class="kick mt2">Reporting verbs</div><table class="wt"><tbody>${L.verbs.map(v => `<tr><td><b>${esc(v.v)}</b></td><td>${esc(v.m)}<div class="tiny">${esc(v.ex)}</div></td><td>${esc(v.ua)}</td></tr>`).join('')}</tbody></table>`;
}

function sessionHTML() {
  const saved = new Date(S.created || Date.now());
  return `<div class="kick">Session</div><p class="small">Progress is saved automatically in this browser (started ${saved.toLocaleString()}).</p>
    <div class="col"><button class="btn" data-a="goto" data-id="setup">⚙ Teacher Setup (students & presets)</button>
    <button class="btn" data-a="exportJson">⬇ Export session (JSON)</button>
    <button class="btn" data-a="newSession">↺ New session (keep names)</button>
    <button class="btn bad" data-a="resetAll">🗑 Restart lesson (clear everything)</button></div>
    <div class="kick mt2">Keyboard</div><div class="small keys">→ / Space Next · ← Previous · F Focus · H Hint · A Answer · W Why? · D Correct · Q Quick Hint · T Teacher panel · V Words · S Setup · G Game Zone · M Sound · Esc Close</div>`;
}
A.act.exportJson = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'lesson18-session.json'; a.click(); };
A.act.newSession = () => confirmBox('Start a new session? Student names stay; progress, votes and answers are cleared.', 'New session', () => newSession(true));
A.act.resetAll = () => confirmBox('Restart the lesson and clear everything (names, progress, votes)?', 'Restart lesson', () => newSession(false));
function newSession(keep) {
  const studs = keep ? S.eng.students.map(s => ({ id: s.id, name: s.name, av: s.av, active: s.active, auto: s.auto })) : null;
  const nextId = S.eng.nextId, mult = S.eng.mult, preset = S.eng.preset, sound = S.sound, lite = S.lite, mode = S.teamMode;
  S = fresh(); S.sound = sound;
  if (keep) { S.eng.students = studs; S.eng.nextId = nextId; S.eng.mult = mult; S.eng.preset = preset; S.lite = lite; S.teamMode = mode; }
  makeEngine(); saveNow(); closeModal(); go('setup'); toast(keep ? 'New session started' : 'Lesson restarted');
}

/* ═════════════ ДІЇ ВЕРХНЬОЇ ПАНЕЛІ ═════════════ */
A.act.goto = el => { closeModal(); go(el.dataset.id); };
A.act.next = () => next();
A.act.prev = () => prev();
A.act.rail = () => { document.body.classList.toggle('rail-off'); };
A.act.teacher = () => toggleDrawer('notes');
A.act.focus = () => toggleFocus();
function toggleFocus() { document.body.classList.toggle('focus'); if (document.body.classList.contains('focus')) document.body.classList.remove('drawer-on'); draw(); }
A.act.full = () => { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) { toast('Fullscreen is not available'); } };
A.act.sound = () => { S.sound = !S.sound; save(); paintTop(); if (S.sound) sfx('ok'); };
A.act.closeModal = () => closeModal();
A.act.vocab = () => modal(`<div class="row"><h2 class="h-m grow">📖 Words & verbs</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
  <div class="kick mt">Lesson 17 expressions</div>
  <div class="vgrid mt0">${L.vocab.map(v => `<div class="vcard"><b>${esc(v.w)}</b><div class="small">${esc(v.d)}</div><div class="tiny"><i>${esc(v.ex)}</i></div><details><summary class="tiny">🇺🇦</summary><span class="small">${esc(v.ua)}</span></details></div>`).join('')}</div>
  <div class="kick mt2">Reporting verbs</div>
  <div class="vgrid mt0">${L.verbs.map(v => `<div class="vcard"><b>${v.icon} ${esc(v.v)}</b><div class="small">${esc(v.m)}</div><div class="tiny"><i>${esc(v.ex)}</i></div></div>`).join('')}</div>`, { wide: true, label: 'Words and verbs' });
/* ── QUICK HINT: займенники, час, місце — завжди під рукою ── */
A.quickHintHTML = () => { const H = L.hint, col = (k, n, list) => `<div class="qh-col"><div class="kick">${k} ${n}</div>${list.map(([a, b]) => `<div class="qh-r"><span>${esc(a)}</span><i>→</i><b>${esc(b)}</b></div>`).join('')}</div>`;
  return `<div class="qh">${col('👤', 'People', H.people)}${col('⏰', 'Time', H.time)}${col('📍', 'Place', H.place)}</div>`; };
A.act.quickHint = () => modal(`<div class="row"><h2 class="h-m grow">💡 Quick Hint</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
  <p class="small">You don’t need to remember everything — look here while you practise.</p>${A.quickHintHTML()}
  <div class="kick mt">One step back</div><div class="qh-r big">${L.discover.compact.map(([a, b]) => `<span class="chip">${esc(a)} → ${esc(b)}</span>`).join(' ')}</div>`, { label: 'Quick Hint', wide: true });
A.act.zone = () => go('zone');
A.act.live = () => A.live && A.live.open();

/* ═════════════ КЛАВІШІ ═════════════ */
document.addEventListener('keydown', e => {
  if (document.body.classList.contains('student')) return;
  const t = e.target; if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { closePop(); if ($('#modal').classList.contains('on')) closeModal(); else document.body.classList.remove('drawer-on'); return; }
  if ($('#modal').classList.contains('on')) return;
  const k = e.key.toLowerCase();
  const btn = sel => { const b = document.querySelector('#view ' + sel); if (b) { b.click(); return true; } return false; };
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
  else if (k === 'f') toggleFocus();
  else if (k === 'h') btn('[data-a="hint"]');
  else if (k === 'a') btn('[data-a="reveal"]') || btn('[data-a="rev"]');
  else if (k === 'w') btn('[data-a="why"]');
  else if (k === 'q') A.act.quickHint();
  else if (k === 'd') btn('[data-a="tDone"][data-r="ok"]');
  else if (k === 't') toggleDrawer('notes');
  else if (k === 'v') A.act.vocab();
  else if (k === 's') go('setup');
  else if (k === 'g') go('zone');
  else if (k === 'm') A.act.sound();
});

/* ═════════════ ДЕЛЕГУВАННЯ КЛІКІВ ═════════════ */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) { if (!e.target.closest('.pop')) closePop(); return; }
  const fn = A.act[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el, e); }
});
$('#modal') && $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* ═════════════ СТАРТ ═════════════ */
A.boot = () => {
  if (A.live && A.live.boot && A.live.boot()) return;
  if (S.sound == null) S.sound = false;
  if (innerWidth < 1000) document.body.classList.add('rail-off');
  let wasSmall = innerWidth < 1000;
  addEventListener('resize', () => { const sm = innerWidth < 1000; if (sm && !wasSmall) document.body.classList.add('rail-off'); wasSmall = sm; });
  clampMults();
  draw(true);
};
})();
