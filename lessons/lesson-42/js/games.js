/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · VOCABULARY REFERENCE + GAME ZONE
   Kahoot (посилання вчителя + 15 питань для імпорту) · Alias (наявна гра) · той самий квіз на сторінці
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L42K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, icon, img, toast, modal, closeModal, save, rerender, sfx, copyText } = K;
const S = () => K.S();

/* ═════════ VOCABULARY REFERENCE (на весь екран) ═════════ */
function ref() { const b = S().vb, cols = [['ua', 'Ukrainian'], ['def', 'Simple English explanation'], ['ex', 'Example']];
  modal(`<div class="row between vr-h"><h2>Vocabulary Reference</h2><div class="row wrap">${cols.map(([k, t]) => `<button class="rv xs ${b[k] ? 'on' : ''}" data-a="vbShow" data-k="${k}" aria-pressed="${b[k]}">${icon('eye')}<span>${b[k] ? 'Hide' : 'Show'} ${k === 'ua' ? 'translation' : k === 'def' ? 'definition' : 'example'}</span></button>`).join('')}</div></div>
    <div class="vr-w"><table class="vr"><thead><tr><th>Expression</th>${cols.filter(c => b[c[0]]).map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${L.words.map(w => `<tr><th>${esc(w.w)}</th>${b.ua ? `<td lang="uk">${esc(w.ua)}</td>` : ''}${b.def ? `<td>${esc(w.def)}</td>` : ''}${b.ex ? `<td class="ex">${esc(w.ex)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`, { wide: true, label: 'Vocabulary Reference' });
  $('#modal').classList.add('fullm');
}
Object.assign(ACT, { words: () => ref(), vbShow: el => { const b = S().vb; b[el.dataset.k] = !b[el.dataset.k]; save(); ref(); } });

/* ═════════ GAME ZONE ═════════ */
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const back = `<button class="btn ghost sm" data-a="gz" data-g="menu">${icon('prev')}<span>Game Zone</span></button>`;
const kUrl = () => { const u = (S().settings.kahoot || CFG.KAHOOT_URL || '').trim(); return KAHOOT_RE.test(u) ? u : ''; };
VIEWS.gz = {
  render: () => { const g = S().gz || 'menu'; if (g === 'quiz') return quiz(); const u = kUrl();
    return `<section class="scr gz"><h1>Game Zone</h1><div class="gcards">
      <article class="gcard"><h2>Kahoot</h2><p>15 questions about participle clauses and career vocabulary.</p>${u ? `<a class="btn pri" href="${esc(u)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Kahoot</span></a>` : `<button class="btn pri" data-a="kSet">${icon('plus')}<span>Add Kahoot link</span></button>`}
        <div class="row wrap tch">${u ? `<button class="btn ghost sm" data-a="kSet">${icon('edit')}<span>Change link</span></button>` : ''}<a class="btn ghost sm" href="docs/kahoot-lesson-42.xlsx" download>${icon('copy')}<span>File for import (.xlsx)</span></a><button class="btn ghost sm" data-a="kCopy">${icon('copy')}<span>Copy questions</span></button></div></article>
      <article class="gcard"><h2>Alias</h2><p>Explain an expression without saying it. Your team guesses.</p><a class="btn pri" href="${esc(CFG.ALIAS_URL)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Alias</span></a><button class="btn ghost" data-a="words">${icon('book')}<span>Vocabulary Reference</span></button></article>
      <article class="gcard"><h2>Quick Quiz</h2><p>The same 15 questions, right here. No phones needed.</p><button class="btn pri" data-a="gz" data-g="quiz">${icon('play')}<span>Start Quick Quiz</span></button></article></div></section>`; },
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
  if (q.i >= n) return `<section class="scr gz narrow">${back}<div class="tk empty">${icon('award', 'bigok')}<h2>${score} / ${n}</h2><p class="lead">${score >= 13 ? 'Brilliant! You really know participle clauses.' : score >= 9 ? 'Great work! Look at the rules again and try for 15.' : 'Good start! Open the Grammar Reference and play again.'}</p><div class="row wrap center"><button class="btn pri xl" data-a="qNew">${icon('replay')}<span>Play Again</span></button><button class="btn ghost" data-a="gram">${icon('layers')}<span>Grammar Reference</span></button></div></div></section>`;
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

})();
