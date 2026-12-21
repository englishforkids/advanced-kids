/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · GAME ZONE (окремо від Core Lesson, 10–15 хв)
   Kahoot (посилання вчителя) + вбудований квіз на 12 питань ·
   Alias — Flow Edition + Vocabulary Help · Random Wheel
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L39K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, icon, img, sfx, toast, save, rerender, revealBtn } = K;
const S = () => K.S();
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const kahootUrl = () => { const u = (S().settings.kahoot || CFG.KAHOOT_URL || '').trim(); return KAHOOT_RE.test(u) ? u : ''; };
const GAMES = [
  { id: 'kahoot', t: 'KAHOOT — THE FLOW MAGAZINE', d: '12 questions · your Kahoot or the built-in quiz', c: '#a3e635', i: 'star' },
  { id: 'alias', t: 'ALIAS — FLOW EDITION', d: 'Explain the expression · Vocabulary Help', c: '#f59e0b', i: 'msg' },
  { id: 'wheel', t: 'RANDOM WHEEL', d: 'A random student or expression', c: '#7dd3fc', i: 'dice' }
];
const back = () => `<button class="btn ghost sm" data-a="gz" data-g="menu">${icon('prev')}<span>Game Zone</span></button>`;
const zhead = (g, extra) => `<header class="zhead" style="--gc:${g.c}">${back()}<h1>${esc(g.t)}</h1><span class="grow"></span>${extra || ''}</header>`;

VIEWS['s9-games'] = {
  render: () => {
    const z = S().gz || 'menu';
    if (z === 'kahoot') return `<section class="scr zone">${kahoot()}</section>`;
    if (z === 'alias') return `<section class="scr zone">${alias()}</section>`;
    if (z === 'wheel') return `<section class="scr zone">${wheel()}</section>`;
    return `<section class="scr zone"><header class="sh"><span class="kick">${icon('gamepad')} After the core lesson · 10–15 min</span><h1>Game Zone</h1></header>
      <div class="ggrid">${GAMES.map((g, i) => `<button class="gcard" style="--gc:${g.c};--i:${i}" data-a="gz" data-g="${g.id}"><span class="gi">${icon(g.i)}</span><b>${esc(g.t)}</b><span>${esc(g.d)}</span><em>Open ${icon('next')}</em></button>`).join('')}</div></section>`;
  },
  bind: root => { if ((S().gz || 'menu') === 'wheel') bindWheel(root); },
  nextLabel: () => 'End'
};
ACT.gz = el => { S().gz = el.dataset.g; save(); rerender(); };

/* ───────── KAHOOT + вбудований квіз ───────── */
function kahoot() {
  const s = S(), q = s.quiz = s.quiz || { i: 0, show: false };
  q.pick = q.pick == null ? null : q.pick; q.scores = q.scores || {};
  const url = kahootUrl();
  const tools = `${url ? `<a class="btn lime" href="${esc(url)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Kahoot</span></a>` : ''}
    <button class="btn ghost sm tch" data-a="kSet">${icon('link')}<span>${url ? 'Change link' : 'Add Kahoot link'}</span></button>
    <button class="btn ghost sm tch" data-a="kCopy">${icon('copy')}<span>Copy questions</span></button>`;
  if (q.over) {
    const rows = eng.active().map(x => ({ n: x.name, v: q.scores[x.id] || 0 })).sort((a, b) => b.v - a.v);
    return `${zhead(GAMES[0], tools)}<div class="qres"><h2>FINAL SCORES</h2>${rows.map((r, i) => `<div class="qrow ${i === 0 && r.v ? 'top' : ''}"><b>${i + 1}</b><span>${esc(r.n)}</span><em>${r.v}</em></div>`).join('')}
      <div class="row center"><button class="btn pri" data-a="qRestart">${icon('replay')}<span>Play again</span></button>${back()}</div></div>`;
  }
  const it = L.kahoot[q.i];
  return `${zhead(GAMES[0], tools)}${url ? '' : `<p class="muted sm tch">No Kahoot link yet — the built-in quiz below works without it. The questions are not uploaded to Kahoot automatically: use “Copy questions”.</p>`}
    <div class="qbox"><div class="qtop"><span class="pill">QUESTION ${q.i + 1} / ${L.kahoot.length}</span></div><h2 class="qq">${esc(it.q)}</h2>
      <div class="qopts">${it.o.map((o, i) => `<button class="qo c${i} ${q.show && i === it.a ? 'ok' : ''} ${q.show && q.pick === i && i !== it.a ? 'bad' : ''} ${q.pick === i ? 'picked' : ''}" data-a="qPick" data-i="${i}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>
      ${q.show ? `<div class="qscore tch"><span class="muted sm">Who got it right? +1</span>${eng.active().map(x => `<button class="chip" data-a="qScore" data-sid="${x.id}">${esc(x.name)} <b>${q.scores[x.id] || 0}</b></button>`).join('')}</div>` : ''}
      <div class="row center">${q.i > 0 ? `<button class="btn ghost" data-a="qMove" data-d="-1">${icon('prev')}</button>` : ''}${q.show ? `<button class="btn pri" data-a="qMove" data-d="1"><span>${q.i < L.kahoot.length - 1 ? 'Next question' : 'Final scores'}</span>${icon('next')}</button>` : `<button class="btn pri" data-a="qShow" data-hot="a">${icon('eye')}<span>Reveal answer</span></button>`}</div></div>`;
}
Object.assign(ACT, {
  qPick: el => { const q = S().quiz; if (q.show) return; q.pick = +el.dataset.i; save(); rerender(); },
  qShow: () => { const q = S().quiz; q.show = true; save(); sfx(q.pick === L.kahoot[q.i].a ? 'ok' : 'ping'); rerender(); },
  qMove: el => { const q = S().quiz, d = +el.dataset.d; if (d > 0 && q.i >= L.kahoot.length - 1) { q.over = true; sfx('win'); } else { q.i = Math.max(0, Math.min(L.kahoot.length - 1, q.i + d)); q.show = false; q.pick = null; } save(); rerender(); },
  qScore: el => { const q = S().quiz; q.scores[el.dataset.sid] = (q.scores[el.dataset.sid] || 0) + 1; save(); rerender(); },
  qRestart: () => { S().quiz = { i: 0, show: false, pick: null, scores: {} }; save(); rerender(); },
  kSet: () => {
    const m = K.modal(`<h2>KAHOOT LINK</h2><p class="muted">Paste the link to your own Kahoot (kahoot.it or create.kahoot.it). Nothing is invented or generated.</p>
      <input class="inp" id="kUrl" type="url" value="${esc(S().settings.kahoot)}" placeholder="https://kahoot.it/challenge/…"><div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" id="kOk">Save</button></div>`, { label: 'Kahoot link' });
    $('#kOk', m).onclick = () => { const v = $('#kUrl', m).value.trim(); if (v && !KAHOOT_RE.test(v)) return toast('Not a Kahoot link (https://…kahoot.it/…)', 'warn'); S().settings.kahoot = v; save(); K.closeModal(); rerender(); toast(v ? 'Kahoot link saved' : 'Kahoot link removed'); };
  },
  kCopy: () => K.copyText(L.kahoot.map((q, i) => `${i + 1}. ${q.q}\n${q.o.map((o, k) => `   ${'ABCD'[k]}. ${o}${k === q.a ? '   ✓' : ''}`).join('\n')}`).join('\n\n'), '12 questions copied')
});

/* ───────── ALIAS ───────── */
function alias() {
  return `${zhead(GAMES[1], `<a class="btn lime" href="${esc(CFG.ALIAS_URL)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Alias</span></a>`)}
    <p class="muted">Explain an expression without saying it — your team guesses. Keep this table open while you play.</p>
    <div class="vhelp">${K.vocabTable('alias', { open: true })}</div>`;
}

/* ───────── RANDOM WHEEL ───────── */
const W_COLORS = ['#a3e635', '#f59e0b', '#7dd3fc', '#f0abfc', '#f5f2e9', '#86efac', '#fcd34d', '#c4b5fd', '#fda4af', '#67e8f9'];
function wheelItems() {
  const w = S().wheel, mode = w.mode;
  const all = mode === 'students' ? eng.active().map(s => ({ id: s.id, t: s.name })) : L.vocab.map((v, i) => ({ id: 'v' + i, t: v.w }));
  return { all, left: all.filter(x => !(w.out[mode] || []).includes(x.id)) };
}
function wheelSVG(items) {
  const n = items.length, R = 200;
  if (!n) return `<svg viewBox="-210 -210 420 420" class="wsvg"><circle r="200" fill="#1c2420" stroke="#a3e635" stroke-width="3"/><text text-anchor="middle" dy="6" fill="#f5f2e9" font-size="20">All picked — Restore</text></svg>`;
  const seg = 360 / n, rad = d => (d - 90) * Math.PI / 180;
  const fs = n > 8 ? 14 : n > 5 ? 17 : 20;
  return `<svg viewBox="-210 -210 420 420" class="wsvg" aria-hidden="true"><g id="wRot">${items.map((it, i) => {
    const a0 = i * seg, a1 = (i + 1) * seg, large = seg > 180 ? 1 : 0;
    const p0 = [R * Math.cos(rad(a0)), R * Math.sin(rad(a0))], p1 = [R * Math.cos(rad(a1)), R * Math.sin(rad(a1))];
    const path = n === 1 ? `<circle r="${R}" fill="${W_COLORS[0]}"/>` : `<path d="M0 0L${p0[0].toFixed(1)} ${p0[1].toFixed(1)}A${R} ${R} 0 ${large} 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}Z" fill="${W_COLORS[i % W_COLORS.length]}" stroke="#152923" stroke-width="2"/>`;
    const mid = a0 + seg / 2, label = it.t.length > 18 ? it.t.slice(0, 17) + '…' : it.t;
    return `${path}<text transform="rotate(${mid - 90}) translate(${R - 16} 0)" text-anchor="end" dy="6" font-size="${fs}" font-weight="800" fill="#152923">${esc(label)}</text>`;
  }).join('')}</g><circle r="26" fill="#152923" stroke="#f5f2e9" stroke-width="3"/></svg>`;
}
let wAngle = 0, spinning = false;
function wheel() {
  const w = S().wheel, it = wheelItems();
  return `${zhead(GAMES[2])}
    <div class="whl"><div class="wbox"><div class="wptr" aria-hidden="true"></div><div class="wwrap">${wheelSVG(it.left)}</div></div>
      <aside class="whs"><div class="seg">${[['students', 'Students'], ['vocab', 'Expressions']].map(([k, t]) => `<button class="${w.mode === k ? 'on' : ''}" data-a="wMode" data-m="${k}">${t}</button>`).join('')}</div>
        <div class="wres" aria-live="polite">${w.last && w.last.mode === w.mode ? `<span class="kick">Selected</span><b>${esc(w.last.t)}</b>` : '<span class="muted">Press SPIN</span>'}</div>
        <button class="btn lime xl" data-a="wSpin" ${it.left.length ? '' : 'disabled'}>${icon('dice')}<span>SPIN</span></button>
        <label class="chk"><input type="checkbox" data-a="wExcl" ${w.excl !== false ? 'checked' : ''}> Exclude previously selected</label>
        <div class="row wrap"><button class="btn ghost sm" data-a="wReset">${icon('reset')}<span>Reset</span></button><button class="btn ghost sm" data-a="wRestore">${icon('undo')}<span>Restore all (${it.all.length})</span></button></div>
        <p class="muted sm">${it.left.length} of ${it.all.length} left${w.mode === 'students' ? ' · only present students' : ''}</p>
        ${w.mode === 'vocab' && w.last && w.last.mode === 'vocab' ? `<div class="wdef">${revealBtn('wdef:' + w.last.id, 'Meaning', 'eye')}${K.revealBox('wdef:' + w.last.id, `<p>${esc((L.vocab[+w.last.id.slice(1)] || {}).def || '')}</p>`, 'ans')}</div>` : ''}</aside></div>`;
}
function bindWheel(root) { const g = $('#wRot', root); if (g) g.style.transform = `rotate(${wAngle}deg)`; }
Object.assign(ACT, {
  wMode: el => { S().wheel.mode = el.dataset.m; wAngle = 0; save(); rerender(); },
  wExcl: el => { S().wheel.excl = el.checked; save(); },
  wReset: () => { const w = S().wheel; w.last = null; wAngle = 0; save(); rerender(); },
  wRestore: () => { const w = S().wheel; w.out[w.mode] = []; w.last = null; wAngle = 0; save(); rerender(); toast('All items restored'); },
  wSpin: () => {
    if (spinning) return;
    const w = S().wheel, it = wheelItems(), items = it.left, n = items.length; if (!n) return;
    const k = K.rnd(n), seg = 360 / n;                                /* справжній випадковий вибір (crypto) */
    const target = 360 - (k * seg + seg / 2);
    const base = wAngle - (wAngle % 360);
    wAngle = base + 360 * 5 + target + (K.rnd(Math.max(1, Math.floor(seg * 0.6))) - seg * 0.3);
    const g = $('#wRot'); spinning = true;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (g) { g.style.transition = reduce ? 'none' : 'transform 3.2s cubic-bezier(.17,.67,.2,1)'; g.style.transform = `rotate(${wAngle}deg)`; }
    let ticks = 0; const tk = reduce ? null : setInterval(() => { if (++ticks > 14) clearInterval(tk); sfx('tick'); }, 180);
    setTimeout(() => {
      spinning = false; clearInterval(tk);
      const pick = items[k]; w.last = { id: pick.id, t: pick.t, mode: w.mode };
      if (w.excl !== false) { w.out[w.mode] = (w.out[w.mode] || []).concat(pick.id); wAngle = 0; }
      save(); sfx('win'); rerender();
    }, reduce ? 50 : 3300);
  }
});
})();
