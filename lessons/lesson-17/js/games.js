/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · GAME ZONE (окремо від основного уроку)
   Kahoot (8 швидких питань) · Alias (10 виразів, таймер, бали команд)
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng, S = () => A.S, SCR = A.SCR;
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const G = () => { const g = S().games; g.tab = g.tab || 'menu';
  g.alias = g.alias || { deck: shuffled(L.alias), cur: null, guessed: [], skipped: 0, hint: false, show: false, team: 0, scores: [0, 0], nTeams: 2, explainer: null };
  g.quiz = g.quiz || { i: 0, rev: false, marks: {}, view: 'quiz' };
  return g; };

SCR.zone = {
  steps: () => 0,
  render() {
    A.unlock(L.vocab.map(v => v.id));
    const g = G();
    const tabs = [['menu', '🎮 Menu'], ['quiz', '🟪 Kahoot'], ['alias', '🗣 Alias']];
    return `<div class="zone">
      <div class="row"><div class="grow"><div class="kick">Game Zone · after the core lesson</div><h1 class="h-l">Game Zone</h1></div>
        <button class="btn sm ghost tch" data-a="goto" data-id="exit">◀ Back to the lesson</button></div>
      <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" aria-selected="${g.tab === k}" class="tab ${g.tab === k ? 'on' : ''}" data-a="zTab" data-k="${k}">${n}</button>`).join('')}</div>
      ${({ menu, quiz, alias }[g.tab] || menu)()}</div>`;
  },
  bgClass: () => 'deep'
};
A.act.zTab = el => { G().tab = el.dataset.k; A.save(); A.draw(); };
function menu() {
  const card = (k, icon, t, d) => `<button class="zcard" data-a="zTab" data-k="${k}"><span class="zi">${icon}</span><b class="h-m">${t}</b><span class="small">${d}</span></button>`;
  return `<div class="zgrid">${card('quiz', '🟪', 'Kahoot', `${L.quiz.length} fast questions: meaning, context, choose the phrase, complete the sentence.`)}
    ${card('alias', '🗣', 'Alias', 'Explain the phrase without saying it — and without Ukrainian! Next word · timer · team score.')}</div>`;
}

/* ═════════════ KAHOOT ═════════════ */
const SH = [['▲', '#E21B3C'], ['◆', '#1368CE'], ['●', '#D89E00'], ['■', '#26890C']];
function quiz() {
  const b = G().quiz, score = Object.values(b.marks).filter(x => x === 1).length;
  const top = `<div class="row"><button class="btn sm ${b.view === 'quiz' ? 'on' : ''}" data-a="qView" data-v="quiz">🟪 Play</button><button class="btn sm ${b.view === 'table' ? 'on' : ''} tch" data-a="qView" data-v="table">📋 Teacher table / CSV</button>
    ${A.CFG.KAHOOT_URL ? `<a class="btn sm pri tch" href="${esc(A.CFG.KAHOOT_URL)}" target="_blank" rel="noopener">Open my Kahoot ↗</a>` : ''}<span class="grow"></span><span class="chip gold">Class score: ${score} / ${L.quiz.length}</span></div>`;
  if (b.view === 'table') return top + `<div class="panel mt"><p class="small">Play the built-in quiz, or import these questions into your own Kahoot (CSV in Kahoot’s spreadsheet format).</p>
      <div class="row"><button class="btn sm" data-a="qCsv">⬇ Download CSV</button><button class="btn sm" data-a="qCopy">📋 Copy questions</button></div>
      <table class="wt mt"><thead><tr><th>#</th><th>Question</th><th>Options</th><th>Correct</th></tr></thead><tbody>${L.quiz.map((q, i) => `<tr><td>${i + 1}</td><td>${esc(q.q)}</td><td class="small">${q.o.map((o, j) => 'ABCD'[j] + ') ' + esc(o)).join('<br>')}</td><td><b>${'ABCD'[q.c]}</b> ${esc(q.o[q.c])}</td></tr>`).join('')}</tbody></table></div>`;
  if (b.i >= L.quiz.length) return top + `<div class="titlecard"><div class="kick">Kahoot</div><h1 class="h-xl">${score >= 6 ? 'Scroll masters! 🏆' : 'Nice try! 💪'}</h1><p class="lead">${score} / ${L.quiz.length} answered correctly by the class.</p><button class="btn pri" data-a="qRestart">↺ Play again</button></div>`;
  const q = L.quiz[b.i], tally = A.live && A.live.tally ? A.live.tally('quiz' + b.i) : '';
  return top + `<div class="bq"><div class="row"><span class="chip">Question ${b.i + 1}/${L.quiz.length}</span><span class="grow"></span>${A.timerBox('quiz', 20)}</div>
    <h2 class="h-l mt">${esc(q.q)}</h2>
    <div class="kopts">${q.o.map((o, j) => `<div class="kopt ${b.rev ? (j === q.c ? 'right' : 'dim') : ''}" style="--k:${SH[j][1]}"><span class="ks" aria-hidden="true">${SH[j][0]}</span>${esc(o)}</div>`).join('')}</div>
    ${tally}
    <div class="row mt">${b.rev ? '' : '<button class="btn pri" data-a="qRev">👁 Reveal Answer</button>'}
      ${b.rev ? `<span class="small">Did most of the class get it?</span><button class="btn sm ${b.marks[b.i] === 1 ? 'ok' : ''}" data-a="qMark" data-v="1">✓ Yes</button><button class="btn sm ${b.marks[b.i] === 0 ? 'bad' : ''}" data-a="qMark" data-v="0">✗ No</button><span class="grow"></span><button class="btn pri" data-a="qNext">Next question ▶</button>` : ''}
      ${b.i > 0 ? '<button class="btn sm ghost" data-a="qPrev">◀ Previous</button>' : ''}</div></div>`;
}
const resetT = k => { const t = S().timers[k]; if (t) { t.running = false; t.left = t.dur; } };
A.act.qView = el => { G().quiz.view = el.dataset.v; A.save(); A.draw(); };
A.act.qRev = () => { G().quiz.rev = true; A.sfx('ok'); A.save(); A.draw(); };
A.act.qMark = el => { const b = G().quiz; b.marks[b.i] = +el.dataset.v; A.save(); A.draw(); };
A.act.qNext = () => { const b = G().quiz; b.i++; b.rev = false; resetT('quiz'); A.save(); A.draw(); };
A.act.qPrev = () => { const b = G().quiz; b.i = Math.max(0, b.i - 1); b.rev = false; A.save(); A.draw(); };
A.act.qRestart = () => { S().games.quiz = null; G(); A.save(); A.draw(); };
A.act.qCopy = () => A.copy(L.quiz.map((q, i) => `${i + 1}. ${q.q}\n${q.o.map((o, j) => '   ' + 'ABCD'[j] + ') ' + o).join('\n')}\n   Correct: ${'ABCD'[q.c]}`).join('\n\n'), 'Questions copied');
A.act.qCsv = () => {
  const cell = s => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = [['Question - max 120 characters', 'Answer 1 - max 75 characters', 'Answer 2 - max 75 characters', 'Answer 3 - max 75 characters', 'Answer 4 - max 75 characters', 'Time limit (sec) – 5, 10, 20, 30, 60, 90, 120, or 240 secs', 'Correct answer(s) - choose at least one']]
    .concat(L.quiz.map(q => [q.q, q.o[0], q.o[1], q.o[2], q.o[3], 20, q.c + 1]));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'lesson17-kahoot.csv'; a.click();
};
A.quizView = () => { const g = S().games || {}; if (g.tab !== 'quiz' || !g.quiz || g.quiz.view !== 'quiz' || g.quiz.i >= L.quiz.length) return null; return { i: g.quiz.i, q: L.quiz[g.quiz.i].q, o: L.quiz[g.quiz.i].o, rev: g.quiz.rev }; };

/* ═════════════ ALIAS ═════════════ */
function alias() {
  const a = G().alias, v = a.cur ? A.vocabOf(a.cur) : null, remaining = a.deck.length;
  const act = E().active(), live = A.live && A.live.on;
  const tn = i => 'Team ' + 'ABCD'[i];
  return `<div class="alias"><div class="panel tight"><p class="lead">🗣 Explain the phrase <b>without saying it</b> and <b>without translating it</b>. Your team guesses!</p></div>
    <div class="ali-grid"><div class="ali-card ${v ? '' : 'empty'}">
      ${v ? `<div class="kick">Secret phrase · ${esc(tn(a.team))} explains</div><div class="secret ${a.show ? 'shown' : ''}" aria-label="${a.show ? esc(v.w) : 'Hidden secret phrase'}">${esc(v.w)}</div>
        <div class="row c"><button class="btn sm tch" data-a="aShow">${a.show ? '🙈 Hide' : '👁 Show on this screen'}</button><button class="btn sm tch" data-a="aCopy">📋 Copy</button><button class="btn sm tch" data-a="aWin">🪟 Private window</button></div>
        ${a.hint ? `<div class="hintbox mt">💡 ${esc(v.ex.replace(new RegExp(v.re, 'ig'), '_____'))}</div>` : ''}`
        : `<p class="h-m">${remaining ? 'Press NEXT WORD to start.' : 'Deck complete! 🎉'}</p>`}</div>
      <div class="ali-side">${A.timerBox('alias', 60, { big: true })}
        <div class="scores">${Array.from({ length: a.nTeams }, (_, i) => `<button class="score ${a.team === i ? 'on' : ''}" data-a="aTeam" data-i="${i}"><span class="tiny">${esc(tn(i))}</span><b>${a.scores[i] || 0}</b></button>`).join('')}
          <span class="tch col0"><button class="btn xs" data-a="aTeams" data-d="1" ${a.nTeams >= 4 ? 'disabled' : ''}>＋ team</button><button class="btn xs" data-a="aTeams" data-d="-1" ${a.nTeams <= 1 ? 'disabled' : ''}>− team</button></span></div>
        <div class="tiny">${a.guessed.length} guessed · ${remaining} left · ${a.skipped} skipped</div>
        <div class="row">${a.cur ? `<button class="btn ok" data-a="aGot">✓ Guessed +1</button><button class="btn" data-a="aSkip">↷ Skip</button><button class="btn sm" data-a="aHint">💡 ${a.hint ? 'Hide hint' : 'Hint'}</button>` : ''}
          <button class="btn pri" data-a="aNext" ${remaining ? '' : 'disabled'}>🃏 NEXT WORD</button></div>
        <div class="row mt"><button class="btn sm ghost" data-a="aSwitch">⇄ Next team</button><button class="btn sm ghost" data-a="aReset">↺ Reset game</button></div>
        ${live ? `<div class="row mt"><span class="small">📱 Explainer gets the phrase privately:</span><select class="sel xs" data-a2="aEx" aria-label="Explaining student"><option value="">—</option>${act.map(s => `<option value="${s.id}" ${a.explainer === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>` : ''}
      </div></div>
    <details class="tch mt"><summary class="btn sm ghost">📋 Teacher table (${L.alias.length} phrases)</summary><table class="wt mt"><thead><tr><th>Phrase</th><th>Meaning</th><th>Example</th><th></th></tr></thead><tbody>
      ${L.alias.map(id => { const x = A.vocabOf(id); return `<tr class="${a.guessed.includes(id) ? 'seen' : ''}"><td><b>${esc(x.w)}</b></td><td>${esc(x.d)}</td><td class="small">${esc(x.ex)}</td><td>${a.guessed.includes(id) ? '✓' : ''}</td></tr>`; }).join('')}</tbody></table></details></div>`;
}
const aliasWord = () => { const a = G().alias; return a.cur ? A.vocabOf(a.cur) : null; };
A.aliasWord = aliasWord;
function drawNext() { const a = G().alias; if (!a.deck.length) { a.cur = null; A.save(); A.draw(); pushPrivate(); return; } a.cur = a.deck.shift(); a.hint = false; a.show = false; A.save(); A.draw(); pushPrivate(); }
function pushPrivate() { try { localStorage.setItem('lesson17-alias-word', JSON.stringify({ w: (aliasWord() || {}).w || '', d: (aliasWord() || {}).d || '', t: Date.now() })); } catch (e) { /* */ } if (A.live && A.live.aliasPush) A.live.aliasPush(); }
A.act.aNext = () => { const a = G().alias; if (a.cur && !a.guessed.includes(a.cur)) a.deck.push(a.cur); drawNext(); };
A.act.aGot = () => { const a = G().alias; if (a.cur && !a.guessed.includes(a.cur)) { a.guessed.push(a.cur); a.scores[a.team] = (a.scores[a.team] || 0) + 1; } a.cur = null; A.sfx('xp'); drawNext(); };
A.act.aSkip = () => { const a = G().alias; if (a.cur) { a.deck.push(a.cur); a.skipped++; } a.cur = null; drawNext(); };
A.act.aHint = () => { const a = G().alias; a.hint = !a.hint; A.save(); A.draw(); };
A.act.aShow = () => { const a = G().alias; a.show = !a.show; A.save(); A.draw(); };
A.act.aCopy = () => { const v = aliasWord(); if (v) A.copy(v.w, 'Phrase copied — send it in a private Zoom message'); };
A.act.aTeam = el => { G().alias.team = +el.dataset.i; A.save(); A.draw(); };
A.act.aSwitch = () => { const a = G().alias; a.team = (a.team + 1) % a.nTeams; resetT('alias'); A.save(); A.draw(); };
A.act.aTeams = el => { const a = G().alias; a.nTeams = Math.max(1, Math.min(4, a.nTeams + (+el.dataset.d))); while (a.scores.length < a.nTeams) a.scores.push(0); a.team = Math.min(a.team, a.nTeams - 1); A.save(); A.draw(); };
A.act.aReset = () => A.confirmBox('Reset Alias? Scores and deck start again.', 'Reset', () => { S().games.alias = null; G(); resetT('alias'); A.save(); A.draw(); pushPrivate(); });
A.act.aWin = () => { pushPrivate(); const w = window.open(location.pathname + '?view=alias', 'l17alias', 'width=420,height=320'); if (!w) A.toast('Allow pop-ups to open the private window'); };
document.addEventListener('change', e => { if (e.target.dataset.a2 === 'aEx') { G().alias.explainer = e.target.value || null; A.save(); A.draw(); } });
/* приватне вікно: окреме, НЕ показуйте його в Zoom */
A.aliasPrivate = () => {
  document.body.className = 'private';
  document.body.innerHTML = '<div class="privwin"><div class="kick">Alias · private view — do not share this window</div><div id="pw" class="secret shown"></div><p id="pd" class="small"></p></div>';
  const paint = () => { let o = null; try { o = JSON.parse(localStorage.getItem('lesson17-alias-word') || 'null'); } catch (e) { /* */ } document.getElementById('pw').textContent = (o && o.w) || '—'; document.getElementById('pd').textContent = (o && o.d) || ''; };
  paint(); window.addEventListener('storage', paint);
};
})();
