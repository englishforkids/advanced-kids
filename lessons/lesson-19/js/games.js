/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · VOCABULARY BANK · GRAMMAR HELP · GAME ZONE
   Kahoot «The Saturday Challenge» (банк питань) · Alias: Digital Life Edition · Telephone Challenge
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L19K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, icon, toast, modal, save, rerender, sfx, copyText } = K;
const S = () => K.S();

/* ═════════ VOCABULARY BANK (доступний будь-коли) ═════════ */
const canSpeak = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
function say(t) { if (!canSpeak()) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\(.*?\)/g, '')); u.lang = 'en-GB'; u.rate = .9; speechSynthesis.speak(u); } catch (e) { /* */ } }
function bank() { const b = S().vb, cols = [['ua', 'Ukrainian'], ['def', 'Definition'], ['ex', 'Example']];
  modal(`<div class="row between vr-h"><h2>Vocabulary Bank · 16 expressions</h2><div class="row wrap">${cols.map(([k, t]) => `<button class="rv xs ${b[k] ? 'on' : ''}" data-a="vbShow" data-k="${k}" aria-pressed="${b[k]}">${icon('eye')}<span>${b[k] ? 'Hide' : 'Show'} ${t.toLowerCase()}</span></button>`).join('')}</div></div>
    <div class="vr-w"><table class="vr"><thead><tr><th>Expression</th>${cols.filter(c => b[c[0]]).map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${L.words.map(w => `<tr><th>${esc(w.w)}<span class="ipa">${esc(w.ipa)}</span>${canSpeak() ? `<button class="ib xs" data-a="say" data-w="${w.id}" aria-label="Listen: ${esc(w.w)}">${icon('vol')}</button>` : ''}</th>${b.ua ? `<td lang="uk">${esc(w.ua)}</td>` : ''}${b.def ? `<td>${esc(w.def)}</td>` : ''}${b.ex ? `<td class="ex">${esc(w.ex)}</td>` : ''}</tr>`).join('')}</tbody></table></div>
    ${canSpeak() ? '<p class="muted sm">Listen uses your browser’s voice.</p>' : ''}`, { wide: true, label: 'Vocabulary Bank' });
  $('#modal').classList.add('fullm');
}
/* ═════════ GRAMMAR HELP ═════════ */
function grammar() { const G = L.grammar;
  modal(`<h2>Grammar Help · Reported Speech</h2><div class="gh3"><div><table class="gt"><thead><tr><th>Direct speech</th><th>Reported speech</th><th></th></tr></thead><tbody>${G.table.map(r => `<tr><td>“${esc(r[0])}”</td><td><b>${esc(r[1])}</b></td><td class="muted sm">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
    <div><h3>Time & place words</h3><table class="gt sm"><tbody>${G.time.map(r => `<tr><td>${esc(r[0])}</td><td>${icon('next')}</td><td><b>${esc(r[1])}</b></td></tr>`).join('')}</tbody></table>
    <h3>Remember</h3><ul class="notes">${G.tips.map(x => `<li>${esc(x)}</li>`).join('')}<li>${esc(G.note)}</li></ul></div></div>`, { wide: true, label: 'Grammar Help' });
}
Object.assign(ACT, { words: () => bank(), grammar: () => grammar(), vbShow: el => { const b = S().vb; b[el.dataset.k] = !b[el.dataset.k]; save(); bank(); }, say: el => say(L.words.find(w => w.id === el.dataset.w).w) });

/* ═════════ GAME ZONE ═════════ */
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const back = `<button class="btn ghost sm" data-a="gz" data-g="menu">${icon('prev')}<span>Game Zone</span></button>`;
const kUrl = () => { const u = (S().settings.kahoot || CFG.KAHOOT_URL || '').trim(); return KAHOOT_RE.test(u) ? u : ''; };
const quizText = () => L.quiz.map((q, i) => `${i + 1}. ${q[0]}  (${q[4]} s)\n   ✓ ${q[1]}\n${q[2].map(x => '   ✗ ' + x).join('\n')}\n   Why: ${q[3]}`).join('\n\n');
VIEWS.gz = {
  render: () => { const g = S().gz || 'menu'; if (g === 'quiz') return quiz(); if (g === 'tel') return tel(); if (g === 'bank') return qbank(); const u = kUrl();
    return `<section class="scr gz"><h1>Game Zone</h1><p class="muted">About 20–25 minutes · choose any game.</p><div class="gcards">
      <article class="gcard" style="--gc:#8b5cf6">${icon('star')}<h2>The Saturday Challenge</h2><p>15 questions: 7 vocabulary, 6 reported speech, 2 story.</p>${u ? `<a class="btn pri" href="${esc(u)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Kahoot</span></a>` : ''}<button class="btn ${u ? 'ghost' : 'pri'}" data-a="gz" data-g="quiz">${icon('play')}<span>Play on this screen</span></button>
        <div class="row wrap tch"><button class="btn ghost sm" data-a="gz" data-g="bank">${icon('list')}<span>Question bank</span></button><button class="btn ghost sm" data-a="kCopy">${icon('copy')}<span>Copy for Kahoot</span></button><button class="btn ghost sm" data-a="kSet">${icon('edit')}<span>${u ? 'Change' : 'Add'} Kahoot link</span></button></div></article>
      <article class="gcard" style="--gc:#fbbf24">${icon('msg')}<h2>Alias · Digital Life Edition</h2><p>Explain the word without saying it. ${L.alias.length} words: today’s expressions + digital life.</p><a class="btn pri" href="${esc(CFG.ALIAS_URL)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Alias Game</span></a>
        <div class="chips sm">${L.alias.map(w => `<span class="chip">${esc(w)}</span>`).join('')}</div><button class="btn ghost sm tch" data-a="aCopy">${icon('copy')}<span>Copy word list</span></button></article>
      <article class="gcard" style="--gc:#34d399">${icon('users')}<h2>Telephone Challenge</h2><p>Optional. Pass a funny sentence on — then report what you heard.</p><button class="btn pri" data-a="gz" data-g="tel">${icon('play')}<span>Start</span></button></article></div></section>`; },
  nextLabel: () => 'End'
};
Object.assign(ACT, {
  gz: el => { S().gz = el.dataset.g; save(); rerender(); },
  kSet: () => { const m = modal(`<h2>Kahoot link</h2><p class="muted">Create the quiz in Kahoot from the copied questions, then paste its link here.</p><input class="inp" id="kU" type="url" data-focus value="${esc(S().settings.kahoot)}" placeholder="https://kahoot.it/challenge/…"><div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" id="kOk">Save</button></div>`, { label: 'Kahoot link' });
    $('#kOk', m).onclick = () => { const v = $('#kU', m).value.trim(); if (v && !KAHOOT_RE.test(v)) return toast('This is not a Kahoot link (https://…kahoot.it/…)', 'warn'); S().settings.kahoot = v; save(); K.closeModal(); rerender(); }; },
  kCopy: () => copyText(quizText(), '15 questions copied'),
  aCopy: () => copyText(L.alias.join('\n'), L.alias.length + ' words copied')
});
function qbank() {
  return `<section class="scr gz">${back}<div class="row between"><h1>The Saturday Challenge · question bank</h1><button class="btn ghost sm" data-a="kCopy">${icon('copy')}<span>Copy all</span></button></div>
    <ol class="qb">${L.quiz.map(q => `<li><b>${esc(q[0])}</b><span class="tag">${q[4]} s</span><ul><li class="ok">${icon('check')} ${esc(q[1])}</li>${q[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="muted sm">${esc(q[3])}</p></li>`).join('')}</ol></section>`;
}
/* ── гра на екрані: варіанти перемішані один раз на гру ── */
function qz() { const s = S(); if (!s.quiz || !s.quiz.ord) s.quiz = { i: 0, ans: {}, ord: L.quiz.map(() => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = K.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }) }; return s.quiz; }
function quiz() {
  const q = qz(), n = L.quiz.length, score = Object.values(q.ans).filter(x => x === 0).length;
  if (q.i >= n) return `<section class="scr gz narrow">${back}<div class="tk empty">${icon('award', 'bigok')}<h2>${score} / ${n}</h2><p class="lead">${score >= 13 ? 'Brilliant! Your Saturday is safe.' : score >= 9 ? 'Great work! Look at the questions you missed.' : 'Good start! Review the words and play again.'}</p><div class="row wrap center"><button class="btn pri xl" data-a="qNew">${icon('replay')}<span>Play Again</span></button><button class="btn ghost" data-a="words">${icon('book')}<span>Vocabulary Bank</span></button></div></div></section>`;
  const it = L.quiz[q.i], all = [it[1]].concat(it[2]), p = q.ans[q.i], done = p != null;
  return `<section class="scr gz">${back}<div class="qz"><div class="tk-top"><span class="tk-n l">Question ${q.i + 1} / ${n}</span><span class="tk-n">Score ${score}</span><button class="rv xs" data-a="qT" data-s="${it[4]}">${icon('timer')}<span>${it[4]} s</span></button><i class="tk-bar"><em style="width:${100 * q.i / n}%"></em></i></div><h1>${esc(it[0])}</h1>
    <div class="qo">${q.ord[q.i].map((k, i) => `<button class="c${i} ${done ? (k === 0 ? 'ok' : p === k ? 'no' : 'dim') : ''}" data-a="qPick" data-k="${k}" ${done ? 'disabled' : ''}><i>${'▲◆●■'[i]}</i><span>${esc(all[k])}</span></button>`).join('')}</div>
    <div aria-live="polite">${done ? `<p class="lead"><b>${p === 0 ? 'Correct!' : 'The answer is: ' + esc(it[1])}</b> <span class="muted">${esc(it[3])}</span></p>` : ''}</div>
    <div class="row">${q.i ? `<button class="btn ghost" data-a="qMv" data-d="-1">${icon('prev')}<span>Previous</span></button>` : ''}<button class="btn pri" data-a="qMv" data-d="1" ${done ? '' : 'disabled'}><span>${q.i === n - 1 ? 'See the score' : 'Next question'}</span>${icon('next')}</button></div></div></section>`;
}
Object.assign(ACT, {
  qPick: el => { const q = qz(); if (q.ans[q.i] != null) return; q.ans[q.i] = +el.dataset.k; K.timerStop(); sfx(+el.dataset.k === 0 ? 'ok' : 'no'); save(); rerender(); },
  qMv: el => { const q = qz(); q.i = Math.max(0, q.i + +el.dataset.d); save(); if (q.i >= L.quiz.length) sfx('win'); rerender(); }, qNew: () => { S().quiz = {}; save(); rerender(); },
  qT: el => { K.timerSet(+el.dataset.s, 'Quiz'); K.timerStart(); }
});

/* ── Telephone Challenge: без повторів до кінця списку ── */
function tel() {
  const t = S().tel, n = L.telephone.length, i = t.i, cur = t.cur, act = eng.active(), a = act[(t.turn || 0) % Math.max(1, act.length)], b = act[((t.turn || 0) + 1) % Math.max(1, act.length)];
  return `<section class="scr gz narrow">${back}<h1>Telephone Challenge</h1><ol class="qs"><li>Student 1 reads the secret sentence (only they see it — in Zoom, send it in a private chat).</li><li>Student 2 reports it: “<i>${esc(L.telephoneEx)}</i>”</li><li>Reveal and compare.</li></ol>
    ${cur == null ? `<div class="row wrap"><button class="btn pri xl" data-a="telNext" ${t.out.length >= n ? 'disabled' : ''}>${icon('dice')}<span>New sentence</span></button><span class="muted">${n - t.out.length} of ${n} left</span>${t.out.length ? '<button class="lnk" data-a="telReset">Reset</button>' : ''}</div>`
      : `<div class="tel"><p class="muted">${a ? `<b>${esc(a.name)}</b> reads · <b>${esc(b.name)}</b> reports` : ''}</p><div class="row wrap"><button class="rv" data-a="telCopy">${icon('copy')}<span>Copy the secret sentence</span></button>${K.revealBtn('tel:o' + cur, 'Reveal the sentence', 'eye', { hot: 'a' })}${K.revealBtn('tel:r' + cur, 'Reported model', 'layers')}</div>
        ${K.revealBox('tel:o' + cur, `<p class="big">“${esc(L.telephone[cur])}”</p>`, 'q')}${K.revealBox('tel:r' + cur, `<p class="big">${esc(L.telephoneR[cur])}</p>`, 'ans')}
        <div class="row wrap"><button class="btn pri" data-a="telNext" ${t.out.length >= n ? 'disabled' : ''}>${icon('next')}<span>Next sentence</span></button></div></div>`}</section>`;
}
Object.assign(ACT, {
  telNext: () => { const t = S().tel, n = L.telephone.length, free = L.telephone.map((x, i) => i).filter(i => !t.out.includes(i)); if (!free.length) return; const x = free[K.rnd(free.length)]; if (t.cur != null) t.turn = (t.turn || 0) + 1; t.cur = x; t.out.push(x); save(); sfx('ping'); rerender(); },
  telReset: () => { S().tel = { i: 0, out: [] }; save(); rerender(); },
  telCopy: () => { const t = S().tel; if (t.cur != null) copyText(L.telephone[t.cur], 'Sentence copied — paste it in a private chat'); }
});
})();
