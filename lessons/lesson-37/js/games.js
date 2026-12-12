/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · GAME ZONE — Kahoot (зовнішній або вбудований квіз), Alias +
   Vocabulary Cheat Sheet, Would You Rather?, Guess the Expression.
   Усі ігри незалежні; з кожної можна повернутися до Game Zone.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, G = L.games;
const S = () => A.S;
const gs = () => { const g = S().games; g.tab = g.tab || 'hub'; return g; };
const back = '<button class="btn sm" data-a="gTab" data-t="hub">← Game Zone</button>';
A.act.gTab = el => { gs().tab = el.dataset.t; A.save(); A.draw(); };

A.SCR['zone'] = {
  render() {
    const g = gs();
    if (g.tab === 'kahoot') return kahoot();
    if (g.tab === 'alias') return alias();
    if (g.tab === 'cheat') return cheat();
    if (g.tab === 'wyr') return wyr();
    if (g.tab === 'guess') return guess();
    return `<div class="scr"><div class="kick">After the core lesson · 10–15 minutes</div><h1 class="h-hero c">CHOOSE YOUR GAME</h1>
      <div class="games">${G.list.map(x => `<button class="gcard" data-a="gTab" data-t="${x.id}"><span class="ic" aria-hidden="true">${x.icon}</span><b>${esc(x.t)}</b><span>${esc(x.sub)}</span><span class="min">⏱ ${esc(x.min)}</span></button>`).join('')}</div>
      <div class="row"><button class="btn" data-a="goto" data-id="review">📖 Vocabulary review</button><button class="btn" data-a="goto" data-id="c9-complete">🏁 Mission Complete</button></div></div>`;
  },
  dark: () => gs().tab === 'cheat',
  onSpace() { const g = gs(); if (g.tab === 'kahoot') { A.act.kShow(); return true; } if (g.tab === 'guess') { A.act.gsRev({ dataset: { k: 'a' } }); return true; } return true; },
  onNext() { const g = gs(); if (g.tab === 'kahoot') { A.act.kMove({ dataset: { d: 1 } }); return true; } if (g.tab === 'wyr') { A.act.wMove({ dataset: { d: 1 } }); return true; } if (g.tab === 'guess') { A.act.gsMove({ dataset: { d: 1 } }); return true; } return true; },
  onPrev() { const g = gs(); if (g.tab === 'kahoot') { A.act.kMove({ dataset: { d: -1 } }); return true; } if (g.tab === 'wyr') { A.act.wMove({ dataset: { d: -1 } }); return true; } if (g.tab === 'guess') { A.act.gsMove({ dataset: { d: -1 } }); return true; } if (g.tab !== 'hub') { g.tab = 'hub'; A.save(); A.draw(); return true; } return false; },
  answerKey() { const g = gs(); if (g.tab === 'kahoot' && g.k && g.k.started) { const q = G.kahoot[g.k.i]; return `<b>${'ABCD'[q.a]}. ${esc(q.o[q.a])}</b>`; } if (g.tab === 'guess') { return `<b>${esc(G.guess[(g.g || {}).i || 0].a)}</b>`; } return ''; }
};

/* ═════════════ KAHOOT ═════════════ */
const SHAPES = ['▲', '◆', '●', '■'];
function kahoot() {
  const g = gs(), k = g.k = g.k || { i: 0, started: false, shown: false, score: 0, pick: null, got: {} }, url = (A.CFG.KAHOOT_URL || '').trim();
  if (!k.started) return `<div class="scr"><div class="row w-l">${back}<span class="grow"></span></div><div class="kick">Game 1</div><h1 class="h-hero c">FLOW & FUN QUIZ</h1>
    <p class="lead c">12 questions · four colourful answers · one question per screen.</p>
    <div class="row">${url ? `<a class="btn big y" href="${esc(url)}" target="_blank" rel="noopener">Open our Kahoot ↗</a>` : ''}<button class="btn pri big" data-a="kStart">▶ Start quiz${url ? ' here' : ''}</button></div>
    ${url ? '' : '<p class="tiny tch">Add your Kahoot link in js/config.js (KAHOOT_URL) to show an “Open our Kahoot” button.</p>'}</div>`;
  if (k.i >= G.kahoot.length) return `<div class="scr"><div class="row w-l">${back}<span class="grow"></span></div><h1 class="h-hero c grad">Quiz complete!</h1>
    <div class="h-1">Score: ${k.score} / ${G.kahoot.length}</div><div class="row"><button class="btn pri big" data-a="kReplay">↺ Replay quiz</button><button class="btn big" data-a="gTab" data-t="hub">Return to Game Zone</button></div></div>`;
  const q = G.kahoot[k.i], t = S().timer;
  return `<div class="scr"><div class="kq col" style="gap:1rem">
    <div class="row">${back}<span class="chip">Question ${k.i + 1} / ${G.kahoot.length}</span><span class="chip y">Score ${k.score}</span><span class="grow"></span>
      <button class="btn sm" data-a="kTimer">⏱ 20 s</button><button class="btn sm" data-a="kMove" data-d="-1" ${k.i ? '' : 'disabled'}>◀ Previous</button><button class="btn sm pri" data-a="kShow" ${k.shown ? 'disabled' : ''}>👁 Show answer</button><button class="btn sm" data-a="kMove" data-d="1">Next ▶</button></div>
    <div class="card light c"><div class="h-q" style="font-size:var(--t-h1)">${esc(q.q)}</div></div>
    <div class="kopts">${q.o.map((o, i) => `<button class="kopt ${k.shown ? (i === q.a ? 'right' : 'dim') : k.pick === i ? 'right' : ''}" data-a="kPick" data-i="${i}"><span class="sh" aria-hidden="true">${SHAPES[i]}</span>${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div>
    ${k.shown ? `<div class="c lead">${k.pick != null ? (k.pick === q.a ? '✓ Correct! +1' : '✗ Not this time') : '✓ ' + esc(q.o[q.a])}</div>` : ''}
    ${A.live && A.live.on ? A.live.tally('quiz' + k.i) : ''}</div></div>`;
}
A.act.kStart = () => { gs().k = { i: 0, started: true, shown: false, score: 0, pick: null, got: {} }; A.save(); A.draw(); };
A.act.kReplay = A.act.kStart;
A.act.kPick = el => { const k = gs().k; if (k.shown) return; k.pick = +el.dataset.i; A.save(); A.draw(); };
A.act.kShow = () => { const k = gs().k; if (!k || !k.started || k.shown || k.i >= G.kahoot.length) return; k.shown = true; const q = G.kahoot[k.i]; if (k.pick === q.a && !k.got[k.i]) { k.score++; k.got[k.i] = 1; A.sfx('ok'); } else A.sfx(k.pick == null ? 'tick' : 'bad'); A.save(); A.draw(); };
A.act.kMove = el => { const k = gs().k; if (!k || !k.started) return; k.i = Math.max(0, Math.min(G.kahoot.length, k.i + +el.dataset.d)); k.shown = !!k.got[k.i] && false; k.pick = null; A.save(); A.draw(); };
A.act.kTimer = () => A.timerStart(20, 'Quiz');

/* ═════════════ ALIAS + CHEAT SHEET ═════════════ */
function alias() {
  return `<div class="scr"><div class="row w-l">${back}<span class="grow"></span></div><div class="kick">Game 2</div><h1 class="h-hero c">ALIAS</h1>
    <p class="lead c" style="max-width:900px">Explain today’s expressions without saying them. Your team guesses!</p>
    <div class="row"><a class="btn pri big" href="${esc(A.CFG.ALIAS_URL || G.aliasUrl)}" target="_blank" rel="noopener">OPEN ALIAS GAME ↗</a><button class="btn big y" data-a="gTab" data-t="cheat">VOCABULARY CHEAT SHEET</button></div></div>`;
}
function cheat() {
  const c = S().games.cheat = S().games.cheat || { ua: true, def: true, ex: true, order: null, on: null, flash: null };
  const order = c.order || L.vocab.map((v, i) => i);
  return `<div class="scr" style="justify-content:flex-start;padding-top:.6rem;gap:.5rem"><div class="row w-xl" style="gap:.35rem">${back}<b class="grow" style="font-family:var(--f-display);font-size:1.4rem">Vocabulary cheat sheet · 10 expressions</b>
      <button class="btn xs ${c.ua ? 'y' : ''}" data-a="chT" data-k="ua">Ukrainian</button><button class="btn xs ${c.def ? 'y' : ''}" data-a="chT" data-k="def">Definitions</button><button class="btn xs ${c.ex ? 'y' : ''}" data-a="chT" data-k="ex">Examples</button>
      <button class="btn xs" data-a="chRand">🎯 Highlight random word</button><button class="btn xs" data-a="chShuf">🔀 Shuffle</button><button class="btn xs" data-a="chReset">Reset order</button><button class="btn xs" data-a="full">⛶</button><a class="btn xs pri" href="${esc(A.CFG.ALIAS_URL || G.aliasUrl)}" target="_blank" rel="noopener">Open Alias ↗</a></div>
    <table class="cheat"><colgroup><col class="c1">${c.ua ? '<col class="c2">' : ''}${c.def ? '<col class="c3">' : ''}${c.ex ? '<col>' : ''}</colgroup><thead><tr><th>Expression</th>${c.ua ? '<th>Ukrainian</th>' : ''}${c.def ? '<th>Simple English</th>' : ''}${c.ex ? '<th>Example</th>' : ''}</tr></thead><tbody>
      ${order.map(i => { const v = L.vocab[i]; return `<tr class="${c.on === v.id ? 'on' : ''} ${c.flash === v.id ? 'flash' : ''}" data-a="chRow" data-id="${v.id}" tabindex="0"><td><span class="n">${i + 1}</span>${esc(v.w[0].toUpperCase() + v.w.slice(1))}</td>${c.ua ? `<td>${esc(v.alias.ua)}</td>` : ''}${c.def ? `<td>${esc(v.alias.simple)}</td>` : ''}${c.ex ? `<td>${esc(v.alias.ex)}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;
}
A.act.chT = el => { const c = S().games.cheat; c[el.dataset.k] = !c[el.dataset.k]; A.save(); A.draw(); };
A.act.chRow = el => { const c = S().games.cheat; c.on = c.on === el.dataset.id ? null : el.dataset.id; c.flash = null; A.save(); A.draw(); };
A.act.chRand = () => { const c = S().games.cheat; const v = L.vocab[Math.floor(Math.random() * 10)]; c.on = v.id; c.flash = v.id; A.save(); A.sfx('whoosh'); A.draw(); };
A.act.chShuf = () => { const c = S().games.cheat; const o = L.vocab.map((v, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } c.order = o; A.save(); A.draw(); };
A.act.chReset = () => { S().games.cheat.order = null; S().games.cheat.on = null; A.save(); A.draw(); };

/* ═════════════ WOULD YOU RATHER? ═════════════ */
function wyr() {
  const w = S().games.w = S().games.w || { i: 0, votes: {}, show: false }, r = G.wyr[w.i], key = 'wyr' + w.i, t = A.voteTotals(key), sum = (t.a || 0) + (t.b || 0);
  const pct = x => sum ? Math.round((t[x] || 0) / sum * 100) : 0;
  return `<div class="scr"><div class="row w-l">${back}<div class="grow c"><div class="kick">Game 3 · Saturday Edition</div><b style="font-family:var(--f-display);font-size:1.6rem">WOULD YOU RATHER?</b></div><span class="chip">Round ${w.i + 1} / ${G.wyr.length}</span></div>
    <div class="wyr"><div class="side"><div class="em" aria-hidden="true">${r.ai}</div><div class="tx">${esc(r.a)}</div><button class="btn y" data-a="wVote" data-o="a">Vote A</button>${w.show ? `<span class="res">${t.a || 0} · ${pct('a')}%</span>` : ''}</div>
      <div class="or">OR</div>
      <div class="side"><div class="em" aria-hidden="true">${r.bi}</div><div class="tx">${esc(r.b)}</div><button class="btn y" data-a="wVote" data-o="b">Vote B</button>${w.show ? `<span class="res">${t.b || 0} · ${pct('b')}%</span>` : ''}</div></div>
    <div class="row"><button class="btn sm" data-a="wMove" data-d="-1" ${w.i ? '' : 'disabled'}>◀ Previous round</button><button class="btn sm ${w.show ? 'y' : ''}" data-a="wShow">📊 Show results</button><button class="btn sm" data-a="voteReset" data-k="${key}">Reset votes</button><button class="btn sm" data-a="wRand">🎲 Random round</button>${A.revBtn('wyrSup', 'Speaking support')}<button class="btn sm pri" data-a="wMove" data-d="1" ${w.i < G.wyr.length - 1 ? '' : 'disabled'}>Next round ▶</button></div>
    ${A.isRev('wyrSup') ? `<div class="row rv">${G.wyrSupport.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}<p class="tiny">${sum} vote${sum === 1 ? '' : 's'} · choose one and explain why.</p></div>`;
}
A.act.wVote = el => { const w = S().games.w; A.voteAdd('wyr' + w.i, el.dataset.o, 1); A.draw(); };
A.act.wShow = () => { const w = S().games.w; w.show = !w.show; A.save(); A.draw(); };
A.act.wMove = el => { const w = S().games.w = S().games.w || { i: 0 }; w.i = Math.max(0, Math.min(G.wyr.length - 1, w.i + +el.dataset.d)); w.show = false; A.save(); A.draw(); };
A.act.wRand = () => { const w = S().games.w; let n = w.i; while (n === w.i && G.wyr.length > 1) n = Math.floor(Math.random() * G.wyr.length); w.i = n; w.show = false; A.save(); A.sfx('whoosh'); A.draw(); };

/* ═════════════ GUESS THE EXPRESSION ═════════════ */
function guess() {
  const g = S().games.g = S().games.g || { i: 0, h: false, f: false, a: false }, r = G.guess[g.i];
  return `<div class="scr"><div class="row w-l">${back}<div class="grow c"><div class="kick">Game 4</div><b style="font-family:var(--f-display);font-size:1.6rem">GUESS THE EXPRESSION</b></div><span class="chip">Challenge ${g.i + 1} / ${G.guess.length}</span></div>
    <div class="emo" aria-label="Emoji puzzle">${r.e}</div>
    <div class="col" style="align-items:center;gap:.5rem;min-height:7rem">${g.h ? `<div class="lead rv">💡 ${esc(r.h)}</div>` : ''}${g.f && !g.a ? `<div class="h-q rv">${esc(r.a[0])}${'_ '.repeat(Math.max(0, r.a.replace(/[^a-z]/gi, '').length - 1))}</div>` : ''}${g.a ? `<div class="h-1 grad rv">${esc(r.a)}</div>` : ''}</div>
    <div class="row"><button class="btn sm" data-a="gsMove" data-d="-1" ${g.i ? '' : 'disabled'}>◀ Previous</button><button class="btn sm ${g.h ? 'y' : ''}" data-a="gsRev" data-k="h">💡 Reveal hint</button><button class="btn sm ${g.f ? 'y' : ''}" data-a="gsRev" data-k="f">🔤 First letter</button><button class="btn sm pri" data-a="gsRev" data-k="a">👁 Reveal answer</button><button class="btn sm" data-a="gsRand">🎲 Random</button><button class="btn sm" data-a="gsReset">↺ Reset game</button><button class="btn sm pri" data-a="gsMove" data-d="1" ${g.i < G.guess.length - 1 ? '' : 'disabled'}>Next ▶</button></div></div>`;
}
A.act.gsRev = el => { const g = S().games.g = S().games.g || { i: 0 }; g[el.dataset.k] = true; if (el.dataset.k === 'a') A.sfx('ok'); A.save(); A.draw(); };
A.act.gsMove = el => { const g = S().games.g = S().games.g || { i: 0 }; g.i = Math.max(0, Math.min(G.guess.length - 1, g.i + +el.dataset.d)); g.h = g.f = g.a = false; A.save(); A.draw(); };
A.act.gsRand = () => { const g = S().games.g; let n = g.i; while (n === g.i) n = Math.floor(Math.random() * G.guess.length); g.i = n; g.h = g.f = g.a = false; A.save(); A.sfx('whoosh'); A.draw(); };
A.act.gsReset = () => { S().games.g = { i: 0, h: false, f: false, a: false }; A.save(); A.draw(); };
})();
