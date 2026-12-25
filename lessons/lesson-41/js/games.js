/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · VOCABULARY REFERENCE + GAME ZONE
   Alias (наявна гра) · Random Wheel: Future Talk · Quick Quiz / Kahoot
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L41K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, icon, img, toast, modal, closeModal, save, rerender, sfx, copyText } = K;
const S = () => K.S();

/* ═════════ VOCABULARY REFERENCE (на весь екран) ═════════ */
function ref() { const b = S().vb, cols = [['ua', 'Ukrainian'], ['def', 'Simple English explanation'], ['ex', 'Example']];
  modal(`<div class="row between vr-h"><h2>Vocabulary Reference</h2><div class="row wrap">${cols.map(([k, t]) => `<button class="rv xs ${b[k] ? 'on' : ''}" data-a="vbShow" data-k="${k}" aria-pressed="${b[k]}">${icon('eye')}<span>${b[k] ? 'Hide' : 'Show'} ${k === 'ua' ? 'translation' : k === 'def' ? 'definition' : 'example'}</span></button>`).join('')}</div></div>
    <div class="vr-w"><table class="vr"><thead><tr><th>Expression</th>${cols.filter(c => b[c[0]]).map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${L.words.map(w => `<tr><th>${esc(w.w)}</th>${b.ua ? `<td lang="uk">${esc(w.rua)}</td>` : ''}${b.def ? `<td>${esc(w.rdef)}</td>` : ''}${b.ex ? `<td class="ex">${esc(w.rex)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`, { wide: true, label: 'Vocabulary Reference' });
  $('#modal').classList.add('fullm');
}
Object.assign(ACT, { words: () => ref(), vbShow: el => { const b = S().vb; b[el.dataset.k] = !b[el.dataset.k]; save(); ref(); } });

/* ═════════ GAME ZONE ═════════ */
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const back = `<button class="btn ghost sm" data-a="gz" data-g="menu">${icon('prev')}<span>Game Zone</span></button>`;
const kUrl = () => { const u = (S().settings.kahoot || CFG.KAHOOT_URL || '').trim(); return KAHOOT_RE.test(u) ? u : ''; };
VIEWS.gz = {
  render: () => { const g = S().gz || 'menu'; if (g === 'quiz') return quiz(); if (g === 'wheel') return wheel(); const u = kUrl();
    return `<section class="scr gz"><h1>Game Zone</h1><div class="gcards">
      <article class="gcard" style="--gc:#F59E0B">${icon('msg')}<h2>Alias: The Future Edition</h2><p>Explain an expression without saying it. Your team guesses.</p><a class="btn pri" href="${esc(CFG.ALIAS_URL)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Alias Game</span></a><button class="btn ghost" data-a="words">${icon('book')}<span>Vocabulary Reference</span></button></article>
      <article class="gcard" style="--gc:#3B82F6">${icon('dice')}<h2>Random Wheel: Future Talk</h2><p>Spin the wheel and answer a question about your future.</p><button class="btn pri" data-a="gz" data-g="wheel">${icon('play')}<span>Open the wheel</span></button></article>
      <article class="gcard" style="--gc:#14b8a6">${icon('star')}<h2>Quick Quiz</h2><p>15 questions about today’s words and Alex’s story.</p><button class="btn pri" data-a="gz" data-g="quiz">${icon('play')}<span>Start Quick Quiz</span></button>${u ? `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Kahoot</span></a>` : ''}
        <div class="row wrap tch"><button class="btn ghost sm" data-a="kSet">${icon('edit')}<span>${u ? 'Change Kahoot link' : 'Add Kahoot link'}</span></button><button class="btn ghost sm" data-a="kCopy">${icon('copy')}<span>Copy questions</span></button></div></article></div></section>`; },
  nextLabel: () => 'End'
};
Object.assign(ACT, {
  gz: el => { S().gz = el.dataset.g; save(); rerender(); },
  kSet: () => { const m = modal(`<h2>Kahoot link</h2><p class="muted">Paste the link to your own Kahoot.</p><input class="inp" id="kU" type="url" data-focus value="${esc(S().settings.kahoot)}" placeholder="https://kahoot.it/challenge/…"><div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" id="kOk">Save</button></div>`, { label: 'Kahoot link' });
    $('#kOk', m).onclick = () => { const v = $('#kU', m).value.trim(); if (v && !KAHOOT_RE.test(v)) return toast('This is not a Kahoot link (https://…kahoot.it/…)', 'warn'); S().settings.kahoot = v; save(); closeModal(); rerender(); }; },
  kCopy: () => copyText(L.quiz.map((q, i) => `${i + 1}. ${q[0]}\n   ✓ ${q[1]}\n${q[2].map(x => '   ✗ ' + x).join('\n')}`).join('\n\n'), '15 questions copied')
});

/* ── Quick Quiz: одразу показує правильну відповідь; варіанти перемішані один раз на гру ── */
function qz() { const s = S(); if (!s.quiz || !s.quiz.ord) s.quiz = { i: 0, ans: {}, ord: L.quiz.map(() => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = K.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }) }; return s.quiz; }
function quiz() {
  const q = qz(), n = L.quiz.length, score = Object.values(q.ans).filter(x => x === 0).length;
  if (q.i >= n) return `<section class="scr gz narrow">${back}<div class="tk empty">${icon('award', 'bigok')}<h2>${score} / ${n}</h2><p class="lead">${score >= 13 ? 'Brilliant! You really know today’s words.' : score >= 9 ? 'Great work! Look at the words you missed.' : 'Good start! Review the words and play again.'}</p><div class="row wrap center"><button class="btn pri xl" data-a="qNew">${icon('replay')}<span>Play Again</span></button><button class="btn ghost" data-a="words">${icon('book')}<span>Review Vocabulary</span></button></div></div></section>`;
  const it = L.quiz[q.i], all = [it[1]].concat(it[2]), p = q.ans[q.i], done = p != null;
  return `<section class="scr gz">${back}<div class="qz"><div class="tk-top"><span class="tk-n l">Question ${q.i + 1} / ${n}</span><span class="tk-n">Score ${score}</span><i class="tk-bar"><em style="width:${100 * q.i / n}%"></em></i></div><h1>${esc(it[0])}</h1>
    <div class="qo">${q.ord[q.i].map((k, i) => `<button class="c${i} ${done ? (k === 0 ? 'ok' : p === k ? 'no' : 'dim') : ''}" data-a="qPick" data-k="${k}" ${done ? 'disabled' : ''}><i>${'ABCD'[i]}</i><span>${esc(all[k])}</span></button>`).join('')}</div>
    <div class="row wrap" aria-live="polite">${done ? `<p class="lead"><b>${p === 0 ? 'Correct!' : 'The answer is: ' + esc(it[1])}</b></p>` : ''}</div>
    <div class="row">${q.i ? `<button class="btn ghost" data-a="qMv" data-d="-1">${icon('prev')}<span>Previous</span></button>` : ''}<button class="btn pri" data-a="qMv" data-d="1" ${done ? '' : 'disabled'}><span>${q.i === n - 1 ? 'See the score' : 'Next question'}</span>${icon('next')}</button></div></div></section>`;
}
Object.assign(ACT, {
  qPick: el => { const q = qz(); if (q.ans[q.i] != null) return; q.ans[q.i] = +el.dataset.k; sfx(+el.dataset.k === 0 ? 'ok' : 'no'); save(); rerender(); },
  qMv: el => { const q = qz(); q.i = Math.max(0, q.i + +el.dataset.d); save(); if (q.i >= L.quiz.length) sfx('win'); rerender(); }, qNew: () => { S().quiz = {}; save(); rerender(); }
});

/* ── Random Wheel: 12 питань, без повторів до кінця списку ── */
let ang = 0, spin = false;
const COL = ['#3B82F6', '#0D9488', '#F59E0B', '#243B53'], INK = ['#fff', '#fff', '#101827', '#fff'];
function wheel() {
  const w = S().wheel, n = L.wheel.length, left = n - w.out.length, act = eng.active(), P = (a, r) => { const q = (a - 90) * Math.PI / 180; return (r * Math.cos(q)).toFixed(1) + ' ' + (r * Math.sin(q)).toFixed(1); };
  return `<section class="scr gz">${back}<div class="wh"><div class="wh-b"><svg viewBox="-210 -210 420 420" aria-hidden="true"><circle r="206" fill="#F1F5F9"/><g id="wRot" style="transform:rotate(${ang}deg)">${L.wheel.map((x, i) => `<g opacity="${w.out.includes(i) && !(w.last === i) ? .28 : 1}"><path d="M0 0L${P(i * 360 / n, 198)}A198 198 0 0 1 ${P((i + 1) * 360 / n, 198)}Z" fill="${COL[i % 4]}" stroke="#101827" stroke-width="2.5"/><text transform="rotate(${(i + .5) * 360 / n}) translate(0 -150)" text-anchor="middle" font-size="34" font-weight="800" fill="${INK[i % 4]}">${i + 1}</text></g>`).join('')}</g><circle r="34" fill="#101827"/><circle r="12" fill="#F59E0B"/></svg><i class="wh-p"></i></div>
    <div class="wh-s"><h1>Future Talk</h1><div class="wh-r ${w.last == null ? 'muted' : ''}" aria-live="polite">${w.last == null ? 'Press Spin' : `${w.sid ? `<span class="tk-name">${esc(eng.nameOf(w.sid))}</span>` : ''}<p>${esc(L.wheel[w.last])}</p>`}</div>
      <div class="row wrap"><button class="btn pri xl" data-a="wSpin" ${left ? '' : 'disabled'}>${icon('dice')}<span>Spin</span></button>${w.last != null ? `<button class="btn ghost" data-a="wSkip">${icon('skip')}<span>Skip this question</span></button>` : ''}<button class="btn ghost" data-a="wReset">${icon('reset')}<span>Reset</span></button></div>
      <div class="row wrap"><label class="lab in">Student <select id="wStu"><option value="">Nobody</option><option value="auto" ${w.auto ? 'selected' : ''}>Take turns</option>${act.map(s => `<option value="${s.id}" ${!w.auto && w.sid === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label><label class="lab in">Timer <select id="wSec">${[0, 20, 30, 45, 60].map(x => `<option value="${x}" ${w.sec === x ? 'selected' : ''}>${x ? x + ' s' : 'Off'}</option>`).join('')}</select></label></div>
      <p class="muted sm">${left ? `${left} of ${n} questions left. No repeats.` : 'All questions are used. Press Reset to play again.'}</p></div></div></section>`;
}
document.addEventListener('change', e => { const w = S().wheel; if (e.target.id === 'wStu') { w.auto = e.target.value === 'auto'; w.sid = w.auto ? '' : e.target.value; save(); } if (e.target.id === 'wSec') { w.sec = +e.target.value; save(); } });
Object.assign(ACT, {
  wReset: () => { const w = S().wheel; w.out = []; w.last = null; save(); rerender(); },
  wSkip: () => { const w = S().wheel; w.last = null; save(); if (w.out.length < L.wheel.length) ACT.wSpin(); else rerender(); },
  wSpin: () => { if (spin) return; const w = S().wheel, n = L.wheel.length, free = L.wheel.map((x, i) => i).filter(i => !w.out.includes(i)); if (!free.length) return; const x = free[K.rnd(free.length)];
    ang = ang - (ang % 360) + 360 * 5 - (x + .5) * 360 / n; const g = $('#wRot'), fast = K.motionOff(); spin = true; if (g) { g.style.transition = fast ? 'none' : 'transform 2.8s cubic-bezier(.12,.7,.15,1)'; g.style.transform = `rotate(${ang}deg)`; }
    setTimeout(() => { spin = false; w.last = x; w.out.push(x); if (w.auto) { const a = eng.active(), i = a.findIndex(s => s.id === w.sid); w.sid = a[(i + 1) % a.length].id; } save(); sfx('win'); if (w.sec) { K.timerSet(w.sec, 'Speaking'); K.timerStart(); } if (S().scr === 'gz' && S().gz === 'wheel') rerender(); }, fast ? 60 : 2900); }
});
})();
