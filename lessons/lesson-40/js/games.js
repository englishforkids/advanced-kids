/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · VOCABULARY BANK (36 виразів) + Stage 10 GAME ZONE
   Kahoot (посилання вчителя) + вбудований квіз · Alias · Random Wheel
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L40K;
const { L, B, V, CFG, eng, VIEWS, ACT, T, $, $$, esc, icon, revealBtn, revealBox, toast, modal, closeModal, save, rerender, sfx, copyText } = K;
const S = () => K.S();
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;

/* ═════════ VOCABULARY BANK ═════════ */
const norm = s => String(s).toLowerCase().replace(/[’`]/g, "'");
function found() { const b = S().vb, q = norm(b.q.trim()); return V.list.filter(v => (b.cat === 'all' || v.cat === b.cat) && (!q || norm(v.w).includes(q) || norm(v.ua).includes(q))); }
const cats = () => `<div class="seg">${[['all', 'All 36']].concat(Object.entries(V.CATS).map(([k, c]) => [k, c.t])).map(([k, t]) => `<button class="${S().vb.cat === k ? 'on' : ''}" data-a="vbCat" data-k="${k}">${esc(t)}</button>`).join('')}</div>`;
const shows = () => `<div class="row wrap">${[['ua', 'Translation'], ['def', 'Definition'], ['ex', 'Example']].map(([k, t]) => `<button class="rv xs ${S().vb[k] ? 'on' : ''}" data-a="vbShow" data-k="${k}" aria-pressed="${S().vb[k]}">${icon('eye')}<span>${S().vb[k] ? 'Hide' : 'Show'} ${t}</span></button>`).join('')}</div>`;
const wcard = (v, big) => { const b = S().vb; return `<div class="wd ${big ? 'big' : ''}" style="--cat:${V.CATS[v.cat].color}"><b>${esc(v.w)}</b>${b.ua ? `<em lang="uk">${esc(v.ua)}</em>` : ''}${b.def ? `<p>${esc(v.def)}</p>` : ''}${b.ex ? `<p class="ex">${esc(v.ex)}</p>` : ''}</div>`; };
function listHTML() { const f = found(), r = V.list.find(v => v.id === S().vb.rand); return (r ? wcard(r, true) : '') + (f.length ? `<div class="wds">${f.map(v => wcard(v)).join('')}</div>` : `<p class="muted">No expression found. Try another word.</p>`); }
const bankBody = inModal => `<div class="vbt"><label class="srch">${icon('search')}<input class="inp" id="vbQ" type="search" placeholder="Search in English or Ukrainian" value="${esc(S().vb.q)}" aria-label="Search the Vocabulary Bank"></label>${cats()}${shows()}<button class="btn ghost sm" data-a="vbRand">${icon('dice')}<span>Random Word</span></button>${inModal ? `<button class="btn ghost sm" data-a="vbAlias">${icon('msg')}<span>Alias mode</span></button>` : ''}</div><div id="vbList">${listHTML()}</div>`;
let where = 'modal';
function redrawBank() { if ($('#modal').classList.contains('on') && where === 'modal') openBank(true); else rerender(); }
function openBank(keep) { where = 'modal'; const y = keep && $('.mwrap') ? $('.mwrap').scrollTop : 0; modal(`<h2>Vocabulary Bank</h2>${S().vb.mode === 'alias' ? aliasCard() : bankBody(true)}`, { wide: true, label: 'Vocabulary Bank' }); if (y) $('.mwrap').scrollTop = y; }
document.addEventListener('input', e => { if (e.target.id === 'vbQ') { S().vb.q = e.target.value; S().vb.rand = null; save(); $('#vbList').innerHTML = listHTML(); } });
const pickRand = not => { const f = found().filter(v => v.id !== not); return f.length ? f[K.rnd(f.length)].id : null; };
Object.assign(ACT, {
  words: () => { S().vb.mode = 'list'; openBank(); },
  vbCat: el => { S().vb.cat = el.dataset.k; S().vb.rand = null; al.left = null; save(); redrawBank(); },
  vbShow: el => { const b = S().vb; b[el.dataset.k] = !b[el.dataset.k]; save(); redrawBank(); },
  vbRand: () => { S().vb.rand = pickRand(S().vb.rand); if (!S().vb.rand) toast('No words here', 'warn'); save(); redrawBank(); },
  vbAlias: () => { S().vb.mode = 'alias'; save(); redrawBank(); }, vbList: () => { S().vb.mode = 'list'; save(); redrawBank(); }
});
/* ── Alias: одна велика картка, слова не повторюються до кінця колоди ── */
const al = { left: null, cur: null, ok: 0, no: 0 };
function aliasNext() { if (!al.left) { al.left = V.list.filter(v => S().vb.cat === 'all' || v.cat === S().vb.cat).map(v => v.id); al.ok = al.no = 0; } al.cur = al.left.length ? al.left.splice(K.rnd(al.left.length), 1)[0] : null; }
function aliasCard() {
  if (!al.left) aliasNext(); const v = V.list.find(x => x.id === al.cur), b = S().vb;
  return `<div class="alias">${cats()}<div class="al-c" style="--cat:${v ? V.CATS[v.cat].color : '#2dd4bf'}">${v ? `<b>${esc(v.w)}</b>${b.ua ? `<em lang="uk">${esc(v.ua)}</em>` : ''}${b.def ? `<p>${esc(v.def)}</p>` : ''}${b.ex ? `<p class="ex">${esc(v.ex)}</p>` : ''}` : `<b>No more words</b><p>${al.ok} guessed · ${al.no} skipped</p>`}</div>
    <div class="row wrap center">${v ? `<button class="btn ok xl" data-a="alOk">${icon('check')}<span>Guessed (${al.ok})</span></button><button class="btn ghost xl" data-a="alNo">${icon('skip')}<span>Skip (${al.no})</span></button>` : `<button class="btn pri xl" data-a="alNew">${icon('replay')}<span>Play again</span></button>`}<button class="btn ghost" data-a="tPreset" data-s="60">${icon('timer')}<span>1 minute</span></button></div>
    <div class="row wrap center">${shows()}<button class="btn ghost sm" data-a="vbList">${icon('list')}<span>Word list</span></button></div><p class="muted sm center">${al.left.length} words left. Explain the expression, but don’t say it.</p></div>`;
}
Object.assign(ACT, { alOk: () => { al.ok++; sfx('ok'); aliasNext(); redrawBank(); }, alNo: () => { al.no++; aliasNext(); redrawBank(); }, alNew: () => { al.left = null; redrawBank(); } });

/* ═════════ GRAMMAR HELP ═════════ */
ACT.grammarHelp = () => modal(`<h2>Grammar help</h2><div class="gh"><div><h3>Nominalisation</h3><p>${esc(L.nominal.simple)}</p><p class="gl">${L.nominal.pairs.map(p => `${esc(p[0])} → <b>${esc(p[1])}</b>`).join('<br>')}</p></div>
  <div><h3>Conditionals</h3>${L.cond.rows.map(r => `<p><b>${esc(r.k)}</b> — ${esc(r.m)}</p>`).join('')}</div>
  <div><h3>Reduced relative clauses</h3><p><span class="voice active">Active · V-ing</span><br>the girl <s>who is</s> <b>painting</b></p><p><span class="voice passive">Passive · V3</span><br>the mural <s>which was</s> <b>painted</b> by Sophie</p></div></div>`, { wide: true, label: 'Grammar help' });

/* ═════════ GAME ZONE ═════════ */
const back = `<button class="btn ghost sm" data-a="gz" data-g="menu">${icon('prev')}<span>Game Zone</span></button>`;
const kUrl = () => { const u = (S().settings.kahoot || CFG.KAHOOT_URL || '').trim(); return KAHOOT_RE.test(u) ? u : ''; };
VIEWS['s10-games'] = {
  render: () => { const g = S().gz || 'menu'; where = 'page'; if (g === 'quiz') return quiz(); if (g === 'alias') return `<section class="scr gz">${back}<h1>Alias</h1>${S().vb.mode === 'alias' ? aliasCard() : bankBody(true)}</section>`; if (g === 'wheel') return wheel();
    const u = kUrl();
    return `<section class="scr gz"><h1>Game Zone</h1><div class="gcards">
      <div class="gcard" style="--gc:#a78bfa">${icon('star')}<h2>Kahoot — Unit 4 Challenge</h2><p>Challenge yourself and revise everything from Unit 4!</p>${u ? `<a class="btn pri" href="${esc(u)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Kahoot</span></a>` : `<p class="nolink">${icon('link')} Link not configured</p>`}
        <div class="row wrap"><button class="btn ghost sm" data-a="gz" data-g="quiz">${icon('play')}<span>Built-in quiz</span></button><button class="btn ghost sm tch" data-a="kSet">${icon('edit')}<span>${u ? 'Change link' : 'Add link'}</span></button><button class="btn ghost sm tch" data-a="kCopy">${icon('copy')}<span>Copy 15 questions</span></button></div></div>
      <div class="gcard" style="--gc:#2dd4bf">${icon('msg')}<h2>Alias — The Ultimate Vocabulary Challenge</h2><p>Explain an expression without saying it. Your team guesses.</p><a class="btn pri" href="${esc(CFG.ALIAS_URL)}" target="_blank" rel="noopener">${icon('ext')}<span>Open Alias</span></a>
        <div class="row wrap"><button class="btn ghost sm" data-a="gzAlias">${icon('layers')}<span>Play here</span></button><button class="btn ghost sm" data-a="words">${icon('book')}<span>Show Vocabulary Bank</span></button></div></div>
      <div class="gcard" style="--gc:#fbbf24">${icon('dice')}<h2>Random Wheel</h2><p>A student, an expression, a question or a challenge.</p><button class="btn pri" data-a="gz" data-g="wheel">${icon('play')}<span>Open the wheel</span></button></div></div></section>`; },
  nextLabel: () => 'End'
};
Object.assign(ACT, {
  gz: el => { S().gz = el.dataset.g; save(); rerender(); }, gzAlias: () => { S().gz = 'alias'; S().vb.mode = 'alias'; save(); rerender(); },
  kSet: () => { const m = modal(`<h2>Kahoot link</h2><p class="muted">Paste the link to your own Kahoot.</p><input class="inp" id="kU" type="url" value="${esc(S().settings.kahoot)}" placeholder="https://kahoot.it/challenge/…"><div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" id="kOk">Save</button></div>`, { label: 'Kahoot link' });
    $('#kOk', m).onclick = () => { const v = $('#kU', m).value.trim(); if (v && !KAHOOT_RE.test(v)) return toast('This is not a Kahoot link (https://…kahoot.it/…)', 'warn'); S().settings.kahoot = v; save(); closeModal(); rerender(); }; },
  kCopy: () => copyText(L.quiz.map((q, i) => `${i + 1}. ${q[0]}\n   ✓ ${q[1]}\n${q[2].map(x => '   ✗ ' + x).join('\n')}`).join('\n\n'), '15 questions copied')
});
/* ── вбудований квіз: порядок варіантів перемішується один раз і зберігається ── */
function qz() { const s = S(); if (!s.quiz || !s.quiz.ord) s.quiz = { i: 0, pick: null, show: false, sc: {}, ord: L.quiz.map(() => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = K.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }) }; return s.quiz; }
function quiz() {
  const q = qz(), n = L.quiz.length;
  if (q.i >= n) { const r = eng.active().map(x => [x.name, q.sc[x.id] || 0]).sort((a, b) => b[1] - a[1]); const tot = r.reduce((a, x) => a + x[1], 0);
    return `<section class="scr gz">${back}<div class="tk empty">${icon('award', 'bigok')}<h2>Quiz finished!</h2>${tot ? `<p class="lead">The class collected ${tot} points together.</p>` : ''}<button class="btn pri xl" data-a="qNew">${icon('replay')}<span>Play again</span></button></div></section>`; }
  const it = L.quiz[q.i], all = [it[1]].concat(it[2]);
  return `<section class="scr gz">${back}<div class="qz"><div class="tk-top"><span class="tk-n">Question ${q.i + 1} / ${n}</span><i class="tk-bar"><em style="width:${100 * q.i / n}%"></em></i></div><h1>${esc(it[0])}</h1>
    <div class="qo">${q.ord[q.i].map((k, i) => `<button class="c${i} ${q.show ? (k === 0 ? 'ok' : q.pick === k ? 'no' : 'dim') : q.pick === k ? 'sel' : ''}" data-a="qPick" data-k="${k}"><i>${'ABCD'[i]}</i><span>${esc(all[k])}</span></button>`).join('')}</div>
    ${q.show ? `<div class="row wrap tch"><span class="muted sm">One point for:</span>${eng.active().map(x => `<button class="btn ghost xs" data-a="qSc" data-sid="${x.id}">${esc(x.name)} <b>${q.sc[x.id] || 0}</b></button>`).join('')}</div>` : ''}
    <div class="row">${q.i ? `<button class="btn ghost" data-a="qMv" data-d="-1">${icon('prev')}<span>Previous</span></button>` : ''}${q.show ? `<button class="btn pri" data-a="qMv" data-d="1"><span>Next question</span>${icon('next')}</button>` : `<button class="btn pri" data-a="qShow" data-hot="a">${icon('eye')}<span>Reveal Answer</span></button>`}</div></div></section>`;
}
Object.assign(ACT, {
  qPick: el => { const q = qz(); if (q.show) return; q.pick = +el.dataset.k; save(); rerender(); }, qShow: () => { const q = qz(); q.show = true; save(); sfx(q.pick === 0 ? 'ok' : 'ping'); rerender(); },
  qMv: el => { const q = qz(); q.i = Math.max(0, q.i + +el.dataset.d); q.show = false; q.pick = null; save(); rerender(); }, qSc: el => { const q = qz(); q.sc[el.dataset.sid] = (q.sc[el.dataset.sid] || 0) + 1; save(); rerender(); }, qNew: () => { S().quiz = {}; save(); rerender(); }
});
/* ── Random Wheel: спершу ті, хто ще не мав ходу, серед них — хто виконав менше завдань ── */
const SRC = { students: 'Students', vocab: 'Vocabulary', speaking: 'Questions', challenge: 'Challenges' };
function items(m) { return m === 'students' ? eng.active().map(s => ({ id: s.id, t: s.name })) : m === 'vocab' ? V.list.map(v => ({ id: v.id, t: v.w })) : m === 'speaking' ? B.speaking.map(q => ({ id: q.id, t: q.q })) : L.challenges.map((t, i) => ({ id: 'c' + i, t })); }
function pool(m) { const w = S().wheel; if (m !== 'students') { const out = w.out[m] || []; const f = items(m).filter(x => !out.includes(x.id)); return f.length ? f : items(m); }
  const all = items(m), min = Math.min(...all.map(x => w.turns[x.id] || 0)), a = all.filter(x => (w.turns[x.id] || 0) === min), ok = id => eng.studentStats(id).reduce((n, y) => n + y.done, 0), few = Math.min(...a.map(x => ok(x.id))); return a.filter(x => ok(x.id) === few); }
let ang = 0, spin = false;
function wheel() {
  const w = S().wheel, m = w.mode, all = items(m), seg = m === 'students' ? all : all.slice(0, 12), n = seg.length, R = 200, col = ['#2dd4bf', '#a78bfa', '#fbbf24', '#f1f5f9', '#fb923c', '#38bdf8'];
  const P = (a, r) => { const q = (a - 90) * Math.PI / 180; return (r * Math.cos(q)).toFixed(1) + ' ' + (r * Math.sin(q)).toFixed(1); };
  return `<section class="scr gz">${back}<div class="wh"><div class="wh-b"><svg viewBox="-210 -210 420 420" aria-hidden="true"><g id="wRot" style="transform:rotate(${ang}deg)">${n === 1 ? `<circle r="200" fill="${col[0]}"/>` : seg.map((x, i) => `<path d="M0 0L${P(i * 360 / n, R)}A200 200 0 ${360 / n > 180 ? 1 : 0} 1 ${P((i + 1) * 360 / n, R)}Z" fill="${col[i % 6]}" stroke="#101820" stroke-width="3"/>`).join('')}${m === 'students' ? seg.map((x, i) => `<text transform="rotate(${(i + .5) * 360 / n - 90}) translate(186 7)" text-anchor="end" font-size="${n > 8 ? 17 : 22}" font-weight="800" fill="#101820">${esc(x.t.slice(0, 12))}</text>`).join('') : ''}</g><circle r="30" fill="#101820"/></svg><i class="wh-p"></i></div>
    <div class="wh-s"><h1>Random Wheel</h1><div class="seg">${Object.entries(SRC).map(([k, t]) => `<button class="${m === k ? 'on' : ''}" data-a="wMode" data-m="${k}">${t}</button>`).join('')}</div><p class="wh-r ${w.last && w.last.m === m ? '' : 'muted'}" aria-live="polite">${w.last && w.last.m === m ? esc(w.last.t) : 'Press Spin'}</p>
      <button class="btn pri xl" data-a="wSpin">${icon('dice')}<span>Spin</span></button><p class="muted sm">${m === 'students' ? 'Nobody is chosen twice before everyone has had a turn. Lesson tasks are not affected.' : 'No repeats until the list is finished.'} <button class="lnk" data-a="wReset">Start over</button></p></div></div></section>`;
}
Object.assign(ACT, {
  wMode: el => { S().wheel.mode = el.dataset.m; ang = 0; save(); rerender(); }, wReset: () => { const w = S().wheel; w.out[w.mode] = []; if (w.mode === 'students') w.turns = {}; w.last = null; save(); rerender(); },
  wSpin: () => { if (spin) return; const w = S().wheel, m = w.mode, p = pool(m); if (!p.length) return; const x = p[K.rnd(p.length)], seg = m === 'students' ? items(m) : null, n = seg ? seg.length : 12, i = seg ? seg.findIndex(q => q.id === x.id) : K.rnd(12);
    ang = ang - (ang % 360) + 360 * 4 + 360 - (i + .5) * 360 / n; const g = $('#wRot'), fast = K.motionOff(); spin = true; if (g) { g.style.transition = fast ? 'none' : 'transform 2.6s cubic-bezier(.15,.7,.2,1)'; g.style.transform = `rotate(${ang}deg)`; }
    setTimeout(() => { spin = false; w.last = { m, t: x.t, id: x.id }; if (m === 'students') w.turns[x.id] = (w.turns[x.id] || 0) + 1; else { const o = w.out[m] = w.out[m] || []; if (o.length >= items(m).length) o.length = 0; o.push(x.id); } save(); sfx('win'); if (S().scr === 's10-games' && S().gz === 'wheel') rerender(); }, fast ? 60 : 2700); }
});
K.wheelPool = pool;
})();
