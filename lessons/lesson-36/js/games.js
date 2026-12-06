/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · GAME ZONE (окремо від основного уроку, власні бали)
   Reality Roulette · Alias: Game Mode · Reality: Final Boss
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng, S = () => A.S, SCR = A.SCR;
const G = () => { const g = S().games; g.tab = g.tab || 'menu';
  g.roul = g.roul || { used: [], cur: null, angle: 0, noRepeat: true, rev: false, starter: false, player: null };
  g.alias = g.alias || { deck: shuffled(L.vocab.map(v => v.id)), cur: null, guessed: [], skipped: 0, hint: false, explainer: null, round: 1 };
  g.boss = g.boss || { i: 0, rev: false, marks: {}, view: 'quiz' };
  return g; };
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

SCR.zone = {
  steps: () => 0,
  render() {
    const g = G();
    const tabs = [['menu', '🎮 Menu'], ['roul', '🎡 Reality Roulette'], ['alias', '🗣 Alias'], ['boss', '👾 Final Boss']];
    return `<div class="zone">
      <div class="row"><div class="grow"><div class="kick">Game Zone · separate from the Core Lesson XP</div><h1 class="h-l">Game Zone</h1></div>
        <button class="btn sm ghost tch" data-a="goto" data-id="c7-complete">◀ Back to the lesson</button></div>
      <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" aria-selected="${g.tab === k}" class="tab ${g.tab === k ? 'on' : ''}" data-a="zTab" data-k="${k}">${n}</button>`).join('')}</div>
      ${({ menu, roul, alias, boss }[g.tab] || menu)()}</div>`;
  }
};
A.act.zTab = el => { G().tab = el.dataset.k; A.save(); A.draw(); };
function menu() {
  const card = (k, icon, t, d) => `<button class="zcard" data-a="zTab" data-k="${k}"><span class="zi">${icon}</span><b class="h-m">${t}</b><span class="small">${d}</span></button>`;
  return `<div class="zgrid">${card('roul', '🎡', 'Reality Roulette', 'Spin the wheel. Answer the challenge with a conditional sentence.')}
    ${card('alias', '🗣', 'Alias: Game Mode', 'Explain a gaming word without saying it. 16 words, 60 seconds.')}
    ${card('boss', '👾', 'Reality: Final Boss', 'A 10-question quiz on words and conditionals.')}</div>`;
}

/* ═════════════ REALITY ROULETTE ═════════════ */
const NS = L.roulette.length, SEG = 360 / NS;
const COLORS = ['#3B82F6', '#8B5CF6', '#22C55E', '#FACC15', '#EF4444', '#06B6D4', '#A855F7', '#F97316', '#14B8A6', '#EC4899'];
function wheelSVG(g) {
  const r = 150, cx = 160, cy = 160;
  const seg = i => { const a0 = (i * SEG - 90) * Math.PI / 180, a1 = ((i + 1) * SEG - 90) * Math.PI / 180;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const am = ((i + .5) * SEG - 90) * Math.PI / 180, tx = cx + r * .68 * Math.cos(am), ty = cy + r * .68 * Math.sin(am);
    const used = g.roul.used.includes(i);
    return `<path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${COLORS[i]}" opacity="${used && g.roul.noRepeat ? .28 : .9}" stroke="#0B1020" stroke-width="2"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#0B1020" font-size="22" font-weight="800" text-anchor="middle" dominant-baseline="middle" transform="rotate(${(i + .5) * SEG} ${tx.toFixed(1)} ${ty.toFixed(1)})">${i + 1}</text>`; };
  return `<svg viewBox="0 0 320 320" class="wheel" id="wheel" style="transform:rotate(${g.roul.angle}deg)" role="img" aria-label="Roulette wheel with ${NS} challenges">${Array.from({ length: NS }, (_, i) => seg(i)).join('')}<circle cx="160" cy="160" r="26" fill="#0B1020" stroke="#FACC15" stroke-width="3"/></svg>`;
}
function roul() {
  const g = G(), R = g.roul, c = R.cur != null ? L.roulette[R.cur] : null;
  const left = NS - R.used.length;
  const act = E().active(), pl = R.player && E().byId(R.player);
  return `<div class="roul"><div class="wheelbox"><div class="pointer" aria-hidden="true">▼</div>${wheelSVG(g)}</div>
    <div class="rpanel"><div class="row"><button class="btn big pri" data-a="spin" ${R.spinning || (R.noRepeat && !left) ? 'disabled' : ''}>🎡 SPIN</button>
      <label class="small"><input type="checkbox" data-a="noRep" ${R.noRepeat ? 'checked' : ''}> No-repeat mode</label><button class="btn sm ghost" data-a="roulReset">↺ Reset wheel</button></div>
      <div class="small mt0">${R.noRepeat ? left + ' challenge' + (left === 1 ? '' : 's') + ' left' : 'Repeats allowed'}</div>
      <div class="row mt"><span class="small">Player:</span><b>${pl ? esc(pl.av + ' ' + pl.name) : '—'}</b><button class="btn xs" data-a="roulNextP">Next player ▶</button>
        <select class="sel xs" data-a2="roulP" aria-label="Assign player"><option value="">Choose…</option>${act.map(s => `<option value="${s.id}" ${R.player === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
      ${c ? `<div class="rchal" aria-live="polite"><div class="kick">Challenge ${R.cur + 1}</div><p class="h-m">${esc(c.q)}</p>
        <div class="row"><button class="btn sm" data-a="roulStarter">💬 ${R.starter ? 'Hide' : 'Sentence starter'}</button><button class="btn sm" data-a="roulRev">👁 ${R.rev ? 'Hide' : 'Possible answer'}</button></div>
        ${R.starter ? `<div class="starter">💬 ${esc(c.s)}</div>` : ''}${R.rev ? `<div class="ans">${esc(c.a)}</div>` : ''}</div>`
        : `<div class="panel tight mt"><p class="small">${R.spinning ? 'Spinning…' : 'Spin the wheel to get a challenge.'}</p></div>`}
      <div class="mt">${A.timerBox('roul', 20)}</div></div></div>`;
}
A.act.spin = () => {
  const R = G().roul; if (R.spinning) return;
  const pool = Array.from({ length: NS }, (_, i) => i).filter(i => !R.noRepeat || !R.used.includes(i));
  if (!pool.length) { A.toast('All challenges used — reset the wheel'); return; }
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const center = pick * SEG + SEG / 2;
  const base = R.angle - (((R.angle % 360) + 360) % 360);
  const target = base + 360 * 5 + ((360 - center) % 360);
  R.spinning = true; R.cur = null; R.rev = false; R.starter = false; A.draw();
  const w = document.getElementById('wheel');
  const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 3800;
  if (w) { w.style.transition = `transform ${dur}ms cubic-bezier(.17,.67,.2,1)`; requestAnimationFrame(() => { w.style.transform = `rotate(${target}deg)`; }); }
  setTimeout(() => { R.angle = target; R.cur = pick; if (!R.used.includes(pick)) R.used.push(pick); R.spinning = false; A.sfx('ok'); A.save(); A.draw(); }, dur + 80);
};
A.act.noRep = el => { G().roul.noRepeat = el.checked; A.save(); A.draw(); };
A.act.roulReset = () => { const R = G().roul; R.used = []; R.cur = null; R.rev = false; A.save(); A.draw(); };
A.act.roulRev = () => { const R = G().roul; R.rev = !R.rev; A.save(); A.draw(); };
A.act.roulStarter = () => { const R = G().roul; R.starter = !R.starter; A.save(); A.draw(); };
A.act.roulNextP = () => { const R = G().roul, act = E().active(); if (!act.length) return; const i = act.findIndex(s => s.id === R.player); R.player = act[(i + 1) % act.length].id; A.save(); A.draw(); };
document.addEventListener('change', e => { if (e.target.dataset.a2 === 'roulP') { G().roul.player = e.target.value || null; A.save(); A.draw(); } if (e.target.dataset.a2 === 'aliasEx') { G().alias.explainer = e.target.value || null; A.save(); A.draw(); } });

/* ═════════════ ALIAS: GAME MODE ═════════════ */
function alias() {
  const a = G().alias, v = a.cur ? A.vocabOf(a.cur) : null;
  const remaining = a.deck.length;
  const act = E().active(), live = A.live && A.live.on;
  return `<div class="alias"><div class="panel tight"><p class="lead">${esc(L.aliasRules)}</p></div>
    <div class="ali-grid"><div class="ali-card ${v ? '' : 'empty'}">
      ${v ? `<div class="kick">Secret word</div><div class="secret ${a.show ? 'shown' : ''}" aria-label="${a.show ? esc(v.w) : 'Hidden secret word'}">${esc(v.w)}</div>
        <div class="row c"><button class="btn sm tch" data-a="aliasShow">${a.show ? '🙈 Hide' : '👁 Show on this screen'}</button><button class="btn sm tch" data-a="aliasCopy">📋 Copy secret word</button><button class="btn sm tch" data-a="aliasWin">🪟 Private window</button></div>
        ${a.hint ? `<div class="hintbox mt">💡 ${esc(v.ex.replace(new RegExp(v.re, 'ig'), '_____'))}</div>` : ''}`
        : `<p class="h-m">${remaining ? 'Draw a card to start.' : 'Deck complete! 🎉'}</p>`}
      </div>
      <div class="ali-side">${A.timerBox('alias', 60, { big: true })}
        <div class="score"><span class="tiny">Score</span><b>${a.guessed.length}</b><span class="tiny">/ 16 · ${remaining} left in deck</span></div>
        <div class="row">${a.cur ? `<button class="btn ok" data-a="aliasGot">✓ Guessed</button><button class="btn" data-a="aliasSkip">↷ Skip</button><button class="btn sm" data-a="aliasHint">💡 ${a.hint ? 'Hide hint' : 'Reveal hint'}</button>` : ''}
          <button class="btn pri" data-a="aliasNext" ${remaining ? '' : 'disabled'}>🃏 Next word</button><button class="btn sm" data-a="aliasRnd" ${remaining ? '' : 'disabled'}>🎲 Random word</button></div>
        <div class="row mt"><button class="btn sm ghost" data-a="aliasShuffle">🔀 Shuffle deck</button><button class="btn sm ghost" data-a="aliasReset">↺ Reset game</button></div>
        ${live ? `<div class="row mt"><span class="small">📱 Explainer (gets the word privately):</span><select class="sel xs" data-a2="aliasEx" aria-label="Explaining student"><option value="">—</option>${act.map(s => `<option value="${s.id}" ${a.explainer === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>` : ''}
      </div></div>
    <details class="tch mt"><summary class="btn sm ghost">📋 Teacher Table (16 words)</summary><table class="wt mt"><thead><tr><th>Word</th><th>Definition</th><th>Example</th><th>UA</th><th></th></tr></thead><tbody>
      ${L.vocab.map(x => `<tr class="${a.guessed.includes(x.id) ? 'seen' : ''}"><td><b>${esc(x.w)}</b></td><td>${esc(x.d)}</td><td class="small">${esc(x.ex)}</td><td>${esc(x.ua)}</td><td>${a.guessed.includes(x.id) ? '✓' : ''}</td></tr>`).join('')}</tbody></table></details></div>`;
}
const aliasWord = () => { const a = G().alias; return a.cur ? A.vocabOf(a.cur) : null; };
A.aliasWord = aliasWord;
function drawNext(random) {
  const a = G().alias; if (!a.deck.length) return;
  const i = random ? Math.floor(Math.random() * a.deck.length) : 0;
  a.cur = a.deck.splice(i, 1)[0]; a.hint = false; a.show = false; A.save(); A.draw(); pushPrivate();
}
function pushPrivate() { try { localStorage.setItem('lesson36-alias-word', JSON.stringify({ w: (aliasWord() || {}).w || '', d: (aliasWord() || {}).d || '', t: Date.now() })); } catch (e) { /* */ } if (A.live && A.live.aliasPush) A.live.aliasPush(); }
A.act.aliasNext = () => { const a = G().alias; if (a.cur && !a.guessed.includes(a.cur)) a.deck.push(a.cur); drawNext(false); };
A.act.aliasRnd = () => { const a = G().alias; if (a.cur && !a.guessed.includes(a.cur)) a.deck.push(a.cur); drawNext(true); };
A.act.aliasGot = () => { const a = G().alias; if (a.cur && !a.guessed.includes(a.cur)) a.guessed.push(a.cur); a.cur = null; A.sfx('xp'); drawNext(false); if (!a.deck.length) { A.save(); A.draw(); } };
A.act.aliasSkip = () => { const a = G().alias; if (a.cur) { a.deck.push(a.cur); a.skipped++; } a.cur = null; drawNext(false); };
A.act.aliasHint = () => { const a = G().alias; a.hint = !a.hint; A.save(); A.draw(); };
A.act.aliasShow = () => { const a = G().alias; a.show = !a.show; A.save(); A.draw(); };
A.act.aliasCopy = () => { const v = aliasWord(); if (v) A.copy(v.w, 'Secret word copied — send it in a private Zoom message'); };
A.act.aliasShuffle = () => { const a = G().alias; a.deck = shuffled(a.deck); A.save(); A.toast('Deck shuffled'); A.draw(); };
A.act.aliasReset = () => A.confirmBox('Reset Alias? Score and deck start again.', 'Reset', () => { const g = S().games; g.alias = null; G(); const t = S().timers.alias; if (t) { t.running = false; t.left = t.dur; } A.save(); A.draw(); pushPrivate(); });
A.act.aliasWin = () => { pushPrivate(); const w = window.open(location.pathname + '?view=alias', 'l36alias', 'width=420,height=320'); if (!w) A.toast('Allow pop-ups to open the private window'); };
/* приватне вікно: окреме, НЕ показуйте його в Zoom */
A.aliasPrivate = () => {
  document.body.className = 'private';
  document.body.innerHTML = '<div class="privwin"><div class="kick">Alias · private view — do not share this window</div><div id="pw" class="secret shown"></div><p id="pd" class="small"></p></div>';
  const paint = () => { let o = null; try { o = JSON.parse(localStorage.getItem('lesson36-alias-word') || 'null'); } catch (e) { /* */ } document.getElementById('pw').textContent = (o && o.w) || '—'; document.getElementById('pd').textContent = (o && o.d) || ''; };
  paint(); window.addEventListener('storage', paint);
};

/* ═════════════ REALITY: FINAL BOSS ═════════════ */
const SH = [['▲', '#EF4444'], ['◆', '#3B82F6'], ['●', '#FACC15'], ['■', '#22C55E']];
function boss() {
  const b = G().boss;
  const head = `<div class="row"><button class="btn sm ${b.view === 'quiz' ? 'on' : ''}" data-a="bossView" data-v="quiz">👾 Quiz mode</button><button class="btn sm ${b.view === 'table' ? 'on' : ''} tch" data-a="bossView" data-v="table">📋 Teacher table / Kahoot</button><span class="grow"></span>
    <span class="chip gold">Boss score: ${Object.values(b.marks).filter(x => x === 1).length} / ${L.quiz.length}</span></div>`;
  if (b.view === 'table') {
    return head + `<div class="panel mt"><p class="small">Use the built-in quiz, or create your own Kahoot with these questions. No Kahoot has been created automatically.</p>
      <div class="row"><button class="btn sm" data-a="bossCsv">⬇ Download CSV (Kahoot columns)</button><button class="btn sm" data-a="bossCopy">📋 Copy questions</button>${A.CFG.KAHOOT_URL ? `<a class="btn sm pri" href="${esc(A.CFG.KAHOOT_URL)}" target="_blank" rel="noopener">Open my Kahoot ↗</a>` : ''}</div>
      <table class="wt mt"><thead><tr><th>#</th><th>Question</th><th>Options</th><th>Correct</th></tr></thead><tbody>${L.quiz.map((q, i) => `<tr><td>${i + 1}</td><td>${esc(q.q)}</td><td class="small">${q.o.map((o, j) => 'ABCD'[j] + ') ' + esc(o)).join('<br>')}</td><td><b>${'ABCD'[q.c]}</b> ${esc(q.o[q.c])}</td></tr>`).join('')}</tbody></table></div>`;
  }
  if (b.i >= L.quiz.length) {
    const sc = Object.values(b.marks).filter(x => x === 1).length;
    return head + `<div class="titlecard"><div class="kick">Final Boss</div><h1 class="h-xl">${sc >= 7 ? 'Boss defeated!' : 'Good fight!'}</h1><p class="lead">${sc} / ${L.quiz.length} questions answered correctly by the class.</p><button class="btn pri" data-a="bossRestart">↺ Play again</button></div>`;
  }
  const q = L.quiz[b.i], tally = A.live && A.live.tally ? A.live.tally('boss' + b.i) : '';
  const hp = 100 - Math.round(Object.values(b.marks).filter(x => x === 1).length / L.quiz.length * 100);
  return head + `<div class="bossbar mt" aria-label="Boss health ${hp}%"><span>👾 BOSS HP</span><div class="xpbar red"><i style="width:${hp}%"></i></div></div>
    <div class="bq"><div class="row"><span class="chip">Question ${b.i + 1}/${L.quiz.length}</span><span class="grow"></span>${A.timerBox('boss', 20)}</div>
    <h2 class="h-l mt">${esc(q.q)}</h2>
    <div class="kopts">${q.o.map((o, j) => `<div class="kopt ${b.rev ? (j === q.c ? 'right' : 'dim') : ''}" style="--k:${SH[j][1]}"><span class="ks" aria-hidden="true">${SH[j][0]}</span><b>${'ABCD'[j]}</b> ${esc(o)}</div>`).join('')}</div>
    ${tally}
    ${b.rev ? `<div class="ans mt"><div class="kick">Answer: ${'ABCD'[q.c]}</div>${esc(q.why)}</div>` : ''}
    <div class="row mt">${b.rev ? '' : '<button class="btn pri" data-a="bossRev">👁 Reveal answer</button>'}
      ${b.rev ? `<span class="small">Did most of the class get it?</span><button class="btn sm ${b.marks[b.i] === 1 ? 'ok' : ''}" data-a="bossMark" data-v="1">✓ Yes</button><button class="btn sm ${b.marks[b.i] === 0 ? 'bad' : ''}" data-a="bossMark" data-v="0">✗ No</button><span class="grow"></span><button class="btn pri" data-a="bossNext">Next question ▶</button>` : ''}
      ${b.i > 0 ? '<button class="btn sm ghost" data-a="bossPrev">◀ Previous</button>' : ''}</div></div>`;
}
A.act.bossView = el => { G().boss.view = el.dataset.v; A.save(); A.draw(); };
A.act.bossRev = () => { G().boss.rev = true; A.save(); A.draw(); };
A.act.bossMark = el => { const b = G().boss; b.marks[b.i] = +el.dataset.v; if (+el.dataset.v) A.sfx('xp'); A.save(); A.draw(); };
A.act.bossNext = () => { const b = G().boss; b.i++; b.rev = false; const t = S().timers.boss; if (t) { t.running = false; t.left = t.dur; } A.save(); A.draw(); };
A.act.bossPrev = () => { const b = G().boss; b.i = Math.max(0, b.i - 1); b.rev = false; A.save(); A.draw(); };
A.act.bossRestart = () => { S().games.boss = null; G(); A.save(); A.draw(); };
A.act.bossCopy = () => A.copy(L.quiz.map((q, i) => `${i + 1}. ${q.q}\n${q.o.map((o, j) => '   ' + 'ABCD'[j] + ') ' + o).join('\n')}\n   Correct: ${'ABCD'[q.c]}`).join('\n\n'), 'Questions copied');
A.act.bossCsv = () => {
  const cell = s => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = [['Question - max 120 characters', 'Answer 1 - max 75 characters', 'Answer 2 - max 75 characters', 'Answer 3 - max 75 characters', 'Answer 4 - max 75 characters', 'Time limit (sec) – 5, 10, 20, 30, 60, 90, 120, or 240 secs', 'Correct answer(s) - choose at least one']]
    .concat(L.quiz.map(q => [q.q, q.o[0], q.o[1], q.o[2], q.o[3], 20, q.c + 1]));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'lesson36-final-boss-kahoot.csv'; a.click();
};
A.bossView = () => { const g = S().games || {}; if (g.tab !== 'boss' || !g.boss || g.boss.view !== 'quiz' || g.boss.i >= L.quiz.length) return null; return { i: g.boss.i, q: L.quiz[g.boss.i].q, o: L.quiz[g.boss.i].o, rev: g.boss.rev }; };
})();
