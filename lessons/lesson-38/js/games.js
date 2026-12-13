/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · GAME ZONE (окремо від основного уроку, 10–15 хв)
   Kahoot / локальний квіз · Alias + Vocabulary Cheat Sheet · Random Wheel ·
   Guess My Person · Wrong Answers Only
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L38K;
const { L, B, CFG, eng, VIEWS, UI, $, $$, esc, icon, img, explorer, bindExplorers, sfx, toast, modal, closeModal, save, setStep, stepKey, uaOn, hash } = K;
const S = K.S();
S.zone = S.zone || {};
const Z = () => (S.zone = S.zone || {});
const GAMES = [
  { id: 'quiz', n: 1, t: 'KAHOOT', d: CFG.KAHOOT_URL ? 'Your Kahoot + built-in quiz' : '12-question quiz · built-in', c: '#AD8BFF', i: 'star' },
  { id: 'alias', n: 2, t: 'ALIAS', d: 'Explain the expression · cheat sheet', c: '#45D6A0', i: 'msg' },
  { id: 'wheel', n: 3, t: 'RANDOM WHEEL', d: 'Names · words · photos · challenges', c: '#FFD54A', i: 'dice' },
  { id: 'guess', n: 4, t: 'GUESS MY PERSON', d: 'Describe with -ING / V3 clauses', c: '#4DA3FF', i: 'search' },
  { id: 'wrong', n: 5, t: 'WRONG ANSWERS ONLY', d: 'The funniest wrong explanation', c: '#FF9D48', i: 'sparkle' }
];
const back = () => `<button class="btn ghost sm" data-a="zMenu">${icon('prev')}Game Zone</button>`;
const zhead = (g, extra) => `<header class="zhead" style="--gc:${g.c}">${back()}<span class="kick"><b>${g.n}</b>GAME ZONE</span><h1>${esc(g.t)}</h1>${extra || ''}</header>`;
const presentNames = () => eng.active().map(s => s.name);
function pickStudent(key) { const act = eng.active(); if (!act.length) return null; const z = Z(); const used = z[key + 'Used'] || []; let pool = act.filter(s => !used.includes(s.id)); if (!pool.length) { pool = act; z[key + 'Used'] = []; } const s = pool[Math.floor(Math.random() * pool.length)]; z[key + 'Used'] = (z[key + 'Used'] || []).concat(s.id); save(); return s; }

/* ───────── QUIZ ───────── */
function quiz() {
  const z = Z(); const q = z.quiz = z.quiz || { i: 0, pick: null, rev: false, scores: {}, timer: false, over: false };
  const g = GAMES[0];
  if (q.over) {
    const rows = eng.active().map(s => ({ n: s.name, v: q.scores[s.id] || 0 })).sort((a, b) => b.v - a.v);
    return `<div class="zone quiz">${zhead(g)}<div class="qres"><h2>FINAL RESULTS</h2>${rows.map((r, i) => `<div class="qrow ${i === 0 && r.v ? "top" : ""}"><b>${i + 1}</b><span>${esc(r.n)}</span><em>${r.v}</em></div>`).join('')}
      <div class="row center"><button class="btn pri" data-a="qReplay">${icon('replay')}Replay</button>${back()}</div></div></div>`;
  }
  const it = L.quiz[q.i];
  return `<div class="zone quiz">${zhead(g, CFG.KAHOOT_URL ? `<a class="btn pri sm" href="${esc(CFG.KAHOOT_URL)}" target="_blank" rel="noopener">${icon('ext')}Open Kahoot</a>` : `<span class="muted sm tch">No Kahoot link configured (js/config.js) — built-in quiz</span>`)}
    <div class="qbox"><div class="qtop"><span class="spill">QUESTION ${q.i + 1} / ${L.quiz.length}</span><label class="tg inline tch"><input type="checkbox" data-a="qTimer" ${q.timer ? 'checked' : ''}><span>20-second timer</span></label>${q.timer ? `<b class="qclock" id="qclock">${UI.qLeft != null ? UI.qLeft : 20}</b>` : ''}</div>
      <h2 class="qq">${esc(it.q)}</h2>
      <div class="qopts">${it.o.map((o, i) => `<button class="qo c${i} ${q.rev && i === it.a ? 'ok' : ''} ${q.rev && q.pick === i && i !== it.a ? 'bad' : ''} ${q.pick === i ? 'picked' : ''}" data-a="qPick" data-i="${i}"><b>${'ABCD'[i]}</b>${esc(o)}</button>`).join('')}</div>
      ${q.rev ? `<p class="expl">${icon('check')} ${esc(it.why)}</p><div class="qscore tch"><span class="muted sm">Who got it right? +1</span>${eng.active().map(s => `<button class="chip" data-a="qScore" data-sid="${s.id}">${esc(s.name)} <b>${q.scores[s.id] || 0}</b></button>`).join('')}</div>` : ''}
      <div class="row center">${q.rev ? `<button class="btn pri" data-a="qNext">${q.i < L.quiz.length - 1 ? 'Next question' : 'Final results'}${icon('next')}</button>` : `<button class="btn pri" data-a="qReveal">${icon('eye')}Reveal answer</button>`}</div></div></div>`;
}
let qInt = null;
function quizTimer() {
  clearInterval(qInt); qInt = null; const q = Z().quiz;
  if (!q || !q.timer || q.rev || q.over || stepKey() !== 'quiz' || S.scr !== 'zone') { UI.qLeft = null; return; }
  if (UI.qLeft == null) UI.qLeft = 20;
  qInt = setInterval(() => { if (S.scr !== 'zone' || stepKey() !== 'quiz') { clearInterval(qInt); return; } UI.qLeft--; const c = $('#qclock'); if (c) c.textContent = UI.qLeft; if (UI.qLeft <= 0) { clearInterval(qInt); sfx('chime'); q.rev = true; save(); K.draw(); } }, 1000);
}

/* ───────── ALIAS + CHEAT SHEET ───────── */
function alias() {
  const z = Z(), a = z.alias = z.alias || { hideUa: false, hideEx: false, hideEn: false, hidden: false, open: {}, cur: null, q: '' };
  const q = (a.q || '').toLowerCase();
  const rows = L.vocab.map((v, i) => ({ v, i })).filter(x => !q || (x.v.w + ' ' + x.v.ua + ' ' + x.v.en).toLowerCase().includes(q));
  return `<div class="zone alias">${zhead(GAMES[1], `<a class="btn pri" href="${esc(CFG.ALIAS_URL)}" target="_blank" rel="noopener">${icon('ext')}OPEN ALIAS</a>`)}
    <div class="row wrap atools"><b class="kick2">VOCABULARY CHEAT SHEET</b><span class="grow"></span>
      <button class="btn ghost sm" data-a="alShow">Show all</button><button class="btn ghost sm ${a.hidden ? 'on' : ''}" data-a="alHideAll">Hide rows</button>
      <button class="btn ghost sm ${a.hideUa ? 'on' : ''}" data-a="alTog" data-k="hideUa">Hide Ukrainian</button><button class="btn ghost sm ${a.hideEx ? 'on' : ''}" data-a="alTog" data-k="hideEx">Hide examples</button>
      <button class="btn ghost sm ${a.hideEn ? 'on' : ''}" data-a="alTog" data-k="hideEn">Hide explanations</button><button class="btn ghost sm" data-a="alRand">${icon('dice')}Random word</button>
      <input class="in sm" id="alQ" value="${esc(a.q)}" placeholder="Search…" aria-label="Search expressions"><button class="ib" data-a="alFull" aria-label="Fullscreen table">${icon('full')}</button></div>
    <div class="ctable" id="ctable"><div class="crow head"><span>Expression</span>${a.hideUa ? '' : '<span>Ukrainian</span>'}${a.hideEn ? '' : '<span>Simple English</span>'}${a.hideEx ? '' : '<span>Example</span>'}</div>
      ${rows.map(({ v, i }) => { const hid = a.hidden && !a.open[i]; return `<button class="crow ${a.cur === i ? 'cur' : ''} ${hid ? 'hid' : ''}" data-a="alRow" data-i="${i}" style="--cols:${4 - [a.hideUa, a.hideEn, a.hideEx].filter(Boolean).length}">
        <span class="w">${hid ? '<em>tap to reveal</em>' : esc(v.w)}${v.informal && !hid ? ' <i>informal</i>' : ''}</span>${a.hideUa ? '' : `<span lang="uk">${hid ? '' : esc(v.ua)}</span>`}${a.hideEn ? '' : `<span>${hid ? '' : esc(v.en)}</span>`}${a.hideEx ? '' : `<span class="ex">${hid ? '' : esc(v.ex)}</span>`}</button>`; }).join('')}</div></div>`;
}

/* ───────── RANDOM WHEEL ───────── */
const WCATS = [
  { id: 'names', t: 'Student Names', items: () => presentNames() },
  { id: 'vocab', t: 'Vocabulary Expressions', items: () => L.vocab.map(v => v.w) },
  { id: 'ap', t: 'Active or Passive', items: () => L.wheel.activepassive },
  { id: 'speak', t: 'Speaking Questions', items: () => B.warmup.slice(0, 6).map(x => x.q).concat(B.speaking.slice(0, 6).map(x => x.q)) },
  { id: 'photos', t: 'Available Photographs', items: () => ['supermarket', 'cat-model', 'cardboard-castle', 'bicycle-art', 'wedding-dinosaur', 'pool-party'].filter(id => K.MEDIA_OK[id] !== false).map(id => K.MEDIA.images[id].alt.split(' — ')[0]) },
  { id: 'chal', t: 'Creative Challenges', items: () => L.wheel.challenges }
];
const W = () => { const z = Z(); return (z.wheel = z.wheel || { cat: 'names', removed: {}, custom: {}, noRepeat: false, rot: 0, result: null }); };
const wItems = () => { const w = W(); const base = w.custom[w.cat] || WCATS.find(c => c.id === w.cat).items(); const rm = w.removed[w.cat] || []; return base.filter(x => !rm.includes(x)); };
function wheel() {
  const w = W(), items = wItems();
  return `<div class="zone wheelz">${zhead(GAMES[2])}<div class="wsplit"><div class="wbox" id="wbox"><canvas id="wcv" width="720" height="720" aria-label="Random wheel"></canvas><i class="wptr" aria-hidden="true"></i></div>
    <div class="wpanel"><div class="chips">${WCATS.map(c => `<button class="chip ${w.cat === c.id ? 'on' : ''}" data-a="wCat" data-c="${c.id}">${esc(c.t)}</button>`).join('')}</div>
      <div class="wres" aria-live="polite">${w.result != null ? `<span class="kick2">RESULT</span><b>${esc(w.result)}</b>` : `<span class="muted">${items.length} items on the wheel</span>`}</div>
      <div class="row wrap"><button class="btn pri big" data-a="wSpin" ${items.length < 1 ? 'disabled' : ''}>${icon('replay')}${w.result != null ? 'Spin again' : 'Spin'}</button><button class="btn ghost" data-a="wStop">Stop</button></div>
      <div class="row wrap"><button class="btn ghost sm" data-a="wRemove" ${w.result == null ? 'disabled' : ''}>${icon('trash')}Remove selected</button><button class="btn ghost sm" data-a="wRestore">Restore items</button>
        <button class="btn ghost sm" data-a="wReset">${icon('reset')}Reset</button><button class="btn ghost sm" data-a="wEdit">${icon('edit')}Edit items</button>
        <button class="btn ghost sm" data-a="wFull">${icon('full')}Fullscreen</button><button class="btn ghost sm" data-a="sound">${icon(S.settings.sound ? 'vol' : 'mute')}Sound</button></div>
      <label class="tg"><input type="checkbox" data-a="wNoRep" ${w.noRepeat ? 'checked' : ''}><span>No-repeat mode (remove each result)</span></label></div></div></div>`;
}
const PAL = ['#4DA3FF', '#FF9D48', '#45D6A0', '#AD8BFF', '#FFD54A', '#FF717D', '#5BC0EB', '#F7B267'];
function drawWheel(rot) {
  const cv = $('#wcv'); if (!cv) return; const g = cv.getContext('2d'), items = wItems(), n = items.length, R = 350, c = 360;
  g.clearRect(0, 0, 720, 720);
  if (!n) { g.fillStyle = '#1C2230'; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill(); g.fillStyle = '#B5BFCE'; g.font = '700 30px Manrope, sans-serif'; g.textAlign = 'center'; g.fillText('No items — Restore', c, c); return; }
  const seg = Math.PI * 2 / n;
  for (let i = 0; i < n; i++) {
    g.beginPath(); g.moveTo(c, c); g.arc(c, c, R, rot + i * seg, rot + (i + 1) * seg); g.closePath();
    g.fillStyle = PAL[(i + (n % PAL.length === 1 && i === n - 1 ? 1 : 0)) % PAL.length]; g.globalAlpha = .92; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#0D0F14'; g.lineWidth = 3; g.stroke();
    g.save(); g.translate(c, c); g.rotate(rot + (i + .5) * seg); g.textAlign = 'right'; g.fillStyle = '#0D0F14';
    const fs = Math.max(14, Math.min(30, 420 / Math.max(6, n) + 8)); g.font = `800 ${fs}px Manrope, sans-serif`;
    let t = String(items[i]); const maxW = R - 70; while (g.measureText(t).width > maxW && t.length > 4) t = t.slice(0, -2) + '…';
    g.fillText(t, R - 22, fs / 3); g.restore();
  }
  g.beginPath(); g.arc(c, c, 46, 0, 7); g.fillStyle = '#0D0F14'; g.fill(); g.strokeStyle = '#FFD54A'; g.lineWidth = 5; g.stroke();
}
const idxAt = (rot, n) => { const seg = Math.PI * 2 / n; let a = (-Math.PI / 2 - rot) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return Math.floor(a / seg) % n; };
let spin = null;
function spinTo(target, dur) {
  const w = W(), from = w.rot, t0 = performance.now(), n = wItems().length; let lastIdx = idxAt(from, n);
  cancelAnimationFrame(spin && spin.raf);
  spin = { from, target, t0, dur };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = now => {
    const p = reduce ? 1 : Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    w.rot = from + (target - from) * e; drawWheel(w.rot);
    const ix = idxAt(w.rot, n); if (ix !== lastIdx) { lastIdx = ix; sfx('tick'); }
    if (p < 1) spin.raf = requestAnimationFrame(step); else { spin = null; finishSpin(); }
  };
  spin.raf = requestAnimationFrame(step);
}
function finishSpin() {
  const w = W(), items = wItems(); if (!items.length) return;
  w.rot = w.rot % (Math.PI * 2);
  w.result = items[idxAt(w.rot, items.length)]; sfx('ok');
  if (w.noRepeat) { (w.removed[w.cat] = w.removed[w.cat] || []).push(w.result); }
  save(); K.draw();
}

/* ───────── GUESS MY PERSON ───────── */
const GPHOTOS = ['guess-who', 'supermarket', 'wedding-dinosaur', 'pool-party'];
function guess() {
  const z = Z(), g = z.guess = z.guess || { photo: null, round: 1, sid: null };
  const avail = GPHOTOS.filter(id => K.MEDIA_OK[id] !== false);
  if (!g.photo || !avail.includes(g.photo)) g.photo = avail[0] || 'supermarket';
  const marks = (CFG.MARKERS[g.photo] || []);
  return `<div class="zone guessz">${zhead(GAMES[3])}<div class="gzsplit"><div class="gzphoto">${explorer('gz', g.photo, { markers: marks.length > 0, cls: 'big' })}</div>
    <div class="gzpanel"><div class="chips tch">${GPHOTOS.map(id => `<button class="chip ${g.photo === id ? 'on' : ''}" data-a="gzPhoto" data-p="${id}" ${K.MEDIA_OK[id] === false ? 'disabled title="Not uploaded yet"' : ''}>${esc(id === 'guess-who' ? 'Festival (guess-who)' : id.replace('-', ' '))}</button>`).join('')}</div>
      <span class="kick2">ROUND ${g.round}</span>${g.sid ? `<h2 class="who sm"><span class="cam">${icon('camera')}</span>${esc(eng.nameOf(g.sid))}<small> describes</small></h2>` : ''}
      <ol class="gsteps">${L.guess.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <details class="starters"><summary>${icon('msg')}Examples</summary>${L.guess.ex.map(x => `<p>${esc(x)}</p>`).join('')}</details>
      <p class="muted sm">Sharing one screen? Choose your person in your head — don’t point!</p>
      <div class="row wrap"><button class="btn ghost" data-a="gzStudent">${icon('dice')}Random student</button><button class="btn pri" data-a="gzNext">${icon('next')}Next round</button></div>
      ${K.timerPanel('Guessing time')}</div></div></div>`;
}

/* ───────── WRONG ANSWERS ONLY ───────── */
function wrong() {
  const z = Z(), w = z.wrong = z.wrong || { p: 0, sid: null, round: 1, votes: {} };
  const pr = L.wrongPrompts[w.p];
  return `<div class="zone wrongz">${zhead(GAMES[4])}<div class="gzsplit"><div class="gzphoto">${img(pr.img, { cls: 'ph' })}</div>
    <div class="gzpanel"><span class="kick2">ROUND ${w.round} · LOOK AT THE PHOTO</span><h2 class="q">${esc(pr.q)}</h2>
      <p class="instr">Give the funniest <b>wrong</b> explanation you can. Use a reduced relative clause if possible!</p>
      ${pr.ex ? `<details class="starters"><summary>${icon('bulb')}Example answers</summary>${pr.ex.map(x => `<p>${esc(x)}</p>`).join('')}</details>` : ''}
      ${w.sid ? `<h2 class="who sm"><span class="cam">${icon('camera')}</span>${esc(eng.nameOf(w.sid))}<small>’s turn</small></h2>` : ''}
      <div class="row wrap"><button class="btn ghost" data-a="wrPhoto">${icon('shuffle')}Random photo</button><button class="btn ghost" data-a="wrQ">${icon('help')}Random question</button><button class="btn ghost" data-a="wrStudent">${icon('dice')}Random student</button><button class="btn pri" data-a="wrNext">${icon('next')}Next round</button></div>
      ${K.timerPanel('15 seconds')}
      <details class="vote15"><summary>${icon('award')}Funniest answer vote (optional)</summary><div class="chips">${eng.active().map(s => `<button class="chip" data-a="wrVote" data-sid="${s.id}">${esc(s.name)} <b>${w.votes[s.id] || 0}</b></button>`).join('')}</div></details></div></div></div>`;
}

/* ───────── VIEW ───────── */
VIEWS.zone = {
  steps: () => ['menu', 'quiz', 'alias', 'wheel', 'guess', 'wrong'],
  render(k) {
    if (k === 'menu') return `<div class="zone menu">${img('photo-challenge', { cls: 'bgimg dim blur' })}<header class="zhead"><span class="kick">${icon('gamepad')}OPTIONAL · 10–15 MIN</span><h1>GAME ZONE</h1><p class="subt">The Photo Challenge — bonus round</p></header>
      <div class="gcards">${GAMES.map(g => `<button class="gcard" data-a="zGo" data-g="${g.id}" style="--gc:${g.c}"><span class="gi">${icon(g.i)}</span><b>${g.n}</b><h3>${esc(g.t)}</h3><p>${esc(g.d)}</p></button>`).join('')}</div>
      <div class="row center"><button class="btn ghost" data-a="goto" data-s="s9">${icon('prev')}Back to the finale</button><a class="btn ghost" href="${esc(CFG.PLATFORM_HOME)}">${icon('home')}Course dashboard</a></div></div>`;
    if (k === 'quiz') return quiz();
    if (k === 'alias') return alias();
    if (k === 'wheel') return wheel();
    if (k === 'guess') return guess();
    return wrong();
  },
  after(k, root) {
    if (k === 'quiz') quizTimer(); else { clearInterval(qInt); UI.qLeft = null; }
    if (k === 'wheel') { drawWheel(W().rot); }
    if (k === 'guess') { const g = Z().guess; bindExplorers(root, { gz: { markers: CFG.MARKERS[g.photo] || null, showMarkers: !!g.marks } }); if (K.T.label !== 'Guessing time') K.timerSet(60, 'Guessing time', 'zone'); }
    if (k === 'wrong' && K.T.label !== '15 seconds') K.timerSet(15, '15 seconds', 'zone');
    if (k === 'menu' || k === 'quiz' || k === 'alias' || k === 'wheel') { if (K.T.scope === 'zone') K.timerClear(); }
    if (k === 'alias') { const i = $('#alQ', root); if (i) i.addEventListener('input', () => { Z().alias.q = i.value; const pos = i.selectionStart; save(); K.draw(); const j = $('#alQ'); if (j) { j.focus(); j.setSelectionRange(pos, pos); } }); }
    if (k === 'guess') K.probe('guess-who').then(ok => { if (!ok && Z().guess.photo === 'guess-who') { Z().guess.photo = 'supermarket'; save(); if (stepKey() === 'guess') K.draw(); } });
  },
  next() { return true; },
  prev(k) { if (k !== 'menu') { VIEWS.zone.act.zMenu(); } else K.go('s9', 'last'); return true; },
  act: {
    zMenu: () => { K.timerClear(); clearInterval(qInt); cancelAnimationFrame(spin && spin.raf); setStep('menu'); },
    zGo: b => { K.timerClear(); setStep(b.dataset.g); },
    qPick: b => { const q = Z().quiz; if (q.rev) return; q.pick = +b.dataset.i; save(); K.draw(); },
    qReveal: () => { const q = Z().quiz; q.rev = true; clearInterval(qInt); sfx(q.pick === L.quiz[q.i].a ? 'ok' : 'ping'); save(); K.draw(); },
    qNext: () => { const q = Z().quiz; if (q.i < L.quiz.length - 1) { q.i++; q.pick = null; q.rev = false; UI.qLeft = null; } else { q.over = true; sfx('win'); } save(); K.draw(); },
    qScore: b => { const q = Z().quiz; q.scores[b.dataset.sid] = (q.scores[b.dataset.sid] || 0) + 1; sfx('ok'); save(); K.draw(); },
    qTimer: b => { Z().quiz.timer = b.checked; UI.qLeft = null; save(); K.draw(); },
    qReplay: () => { Z().quiz = null; UI.qLeft = null; save(); K.draw(); },
    alShow: () => { Object.assign(Z().alias, { hideUa: false, hideEx: false, hideEn: false, hidden: false, open: {}, q: '' }); save(); K.draw(); },
    alHideAll: () => { const a = Z().alias; a.hidden = !a.hidden; a.open = {}; save(); K.draw(); },
    alTog: b => { const a = Z().alias; a[b.dataset.k] = !a[b.dataset.k]; save(); K.draw(); },
    alRow: b => { const a = Z().alias, i = +b.dataset.i; if (a.hidden && !a.open[i]) a.open[i] = true; else a.cur = a.cur === i ? null : i; save(); K.draw(); },
    alRand: () => { const a = Z().alias; let i; do { i = Math.floor(Math.random() * L.vocab.length); } while (i === a.cur && L.vocab.length > 1); a.cur = i; if (a.hidden) a.open[i] = true; sfx('ping'); save(); K.draw(); },
    alFull: () => K.fullscreen($('#ctable')),
    wCat: b => { const w = W(); w.cat = b.dataset.c; w.result = null; save(); K.draw(); },
    wSpin: () => { const w = W(), items = wItems(); if (!items.length) return; const n = items.length, seg = Math.PI * 2 / n, idx = Math.floor(Math.random() * n), jit = (Math.random() - .5) * seg * .7;
      let target = -Math.PI / 2 - (idx + .5) * seg + jit; const base = w.rot + Math.PI * 2 * 5; while (target < base) target += Math.PI * 2; w.result = null; K.draw(); spinTo(target, 4200); },
    wStop: () => { if (!spin) return; const w = W(); spinTo(w.rot + .9, 700); },
    wRemove: () => { const w = W(); if (w.result == null) return; (w.removed[w.cat] = w.removed[w.cat] || []).push(w.result); w.result = null; save(); K.draw(); },
    wRestore: () => { const w = W(); w.removed[w.cat] = []; save(); K.draw(); },
    wReset: () => { const w = W(); w.removed = {}; w.custom = {}; w.result = null; w.rot = 0; save(); K.draw(); },
    wEdit: () => { const w = W(); const m = modal(`<h2>EDIT ITEMS · ${esc(WCATS.find(c => c.id === w.cat).t)}</h2><p class="muted sm">One item per line.</p><textarea class="in" id="wTxt" rows="12" style="width:100%">${esc((w.custom[w.cat] || WCATS.find(c => c.id === w.cat).items()).join('\n'))}</textarea>
      <div class="row end"><button class="btn ghost" id="wDef">Default items</button><button class="btn pri" id="wSave">Save</button></div>`, { label: 'Edit wheel items' });
      $('#wSave', m).onclick = () => { const v = $('#wTxt', m).value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 40); if (v.length) w.custom[w.cat] = v; w.removed[w.cat] = []; w.result = null; save(); closeModal(); K.draw(); };
      $('#wDef', m).onclick = () => { delete w.custom[w.cat]; w.removed[w.cat] = []; save(); closeModal(); K.draw(); }; },
    wFull: () => K.fullscreen($('#wbox')),
    wNoRep: b => { W().noRepeat = b.checked; save(); },
    gzPhoto: b => { Z().guess.photo = b.dataset.p; save(); K.draw(); },
    gzStudent: () => { const s = pickStudent('gz'); if (s) { Z().guess.sid = s.id; sfx('ping'); save(); K.draw(); } },
    gzNext: () => { const g = Z().guess; g.round++; const s = pickStudent('gz'); g.sid = s ? s.id : null; K.timerSet(60, 'Guessing time', 'zone'); save(); K.draw(); },
    wrPhoto: () => { const w = Z().wrong; const imgs = [...new Set(L.wrongPrompts.map(p => p.img))]; const cur = L.wrongPrompts[w.p].img; const nx = imgs.filter(x => x !== cur); const pick = nx[Math.floor(Math.random() * nx.length)]; const opts = L.wrongPrompts.map((p, i) => [p, i]).filter(([p]) => p.img === pick); w.p = opts[Math.floor(Math.random() * opts.length)][1]; save(); K.draw(); },
    wrQ: () => { const w = Z().wrong; let i; do { i = Math.floor(Math.random() * L.wrongPrompts.length); } while (i === w.p); w.p = i; save(); K.draw(); },
    wrStudent: () => { const s = pickStudent('wr'); if (s) { Z().wrong.sid = s.id; sfx('ping'); save(); K.draw(); } },
    wrNext: () => { const w = Z().wrong; w.round++; w.p = (w.p + 1) % L.wrongPrompts.length; const s = pickStudent('wr'); w.sid = s ? s.id : null; K.timerSet(15, '15 seconds', 'zone'); K.timerStart(); save(); K.draw(); },
    wrVote: b => { const w = Z().wrong; w.votes[b.dataset.sid] = (w.votes[b.dataset.sid] || 0) + 1; sfx('ok'); save(); K.draw(); }
  }
};
})();
