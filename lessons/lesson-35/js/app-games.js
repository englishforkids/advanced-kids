/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · ЕТАП 9 — GAME ZONE (необов’язково, окремо від уроку)
   1) Timeline Challenge — 12 питань: перегляд, вбудована вікторина, копіювання, CSV для Kahoot
   2) Alias: Gamer Edition — довідник + гра (слово не показується на спільному екрані)
   3) The What If Wheel — колесо, що зупиняється точно на вибраному сегменті
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, R = A.R;
const S = () => A.S;
const G = () => (S().games = S().games || {});
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ════════ QUIZ ════════ */
const quiz = () => (G().quiz = G().quiz || { mode: 'preview', i: 0, pick: null, shown: false, score: 0, ans: false });
function quizHTML() {
  const q = quiz(), kahoot = G().kahoot || (A.CFG.KAHOOT_URL || '');
  const tools = `<div class="row"><button class="btn sm ${q.mode === 'preview' ? 'on' : ''}" data-a="qzMode" data-v="preview">☰ Preview Questions</button><button class="btn sm ${q.mode === 'play' ? 'on' : ''}" data-a="qzMode" data-v="play">▶ Quiz Mode</button>
    <span class="grow"></span><span class="tch row"><button class="btn sm" data-a="qzCopy" data-v="q">📋 Copy Questions</button><button class="btn sm" data-a="qzCopy" data-v="all">📋 Copy All</button><button class="btn sm" data-a="qzCsv">⬇ Download CSV</button></span></div>`;
  let body = '';
  if (q.mode === 'preview') {
    body = `<div class="row mt tch"><label class="row small"><input type="checkbox" data-in="qzAns" ${q.ans ? 'checked' : ''}> Show correct answers</label></div>
      <table class="tbl mt"><thead><tr><th>#</th><th>Question</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>${L.quiz.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.q)}</b></td>${x.o.map((o, j) => `<td style="${q.ans && j === x.a ? 'color:#6EE7B7;font-weight:800' : ''}">${q.ans && j === x.a ? '✓ ' : ''}${esc(o)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  } else {
    const x = L.quiz[q.i];
    body = `<div class="panel mt kq"><div class="row"><span class="kick grow">Question ${q.i + 1} / ${L.quiz.length}</span><span class="chip">Team score: ${q.score}</span></div>
      <div class="quizq mt">${esc(x.q)}</div>
      <div class="opts two">${x.o.map((o, j) => `<button class="opt ${q.pick === j ? (q.shown ? (j === x.a ? 'ok' : 'no') : 'sel') : (q.shown && j === x.a ? 'ok' : '')}" data-a="qzPick" data-v="${j}"><span class="lt" style="color:#fff">${'ABCD'[j]}</span>${esc(o)}</button>`).join('')}</div>
      <div class="row mt">${q.shown ? (q.i < L.quiz.length - 1 ? '<button class="btn pri" data-a="qzNext">Next question ▶</button>' : `<span class="h-s">Quiz complete! Team score ${q.score}/${L.quiz.length}</span><button class="btn" data-a="qzRestart">↺ Restart</button>`) : `<button class="btn pri" data-a="qzShow" ${q.pick == null ? 'disabled' : ''}>✓ Check</button>`}
        ${q.i > 0 ? '<button class="btn ghost" data-a="qzPrev">◀ Previous</button>' : ''}</div></div>`;
  }
  return `${tools}${body}
    <div class="panel tight mt tch"><div class="kick">Kahoot (optional)</div><div class="row mt"><input type="text" data-in="kahoot" value="${esc(kahoot)}" placeholder="Paste your Kahoot link here" style="flex:1;min-width:220px">${kahoot ? `<a class="btn sm" href="${esc(kahoot)}" target="_blank" rel="noopener">Open Kahoot ↗</a>` : ''}</div>
      <p class="tiny mt">There is no direct Kahoot integration. Use “Download CSV” to build the quiz in Kahoot (Question · Answer 1–4 · Time limit · Correct answer), then save the link here.</p></div>`;
}
const csvCell = s => '"' + String(s).replace(/"/g, '""') + '"';
Object.assign(A.act, {
  qzMode: el => { quiz().mode = el.dataset.v; A.save(); A.draw(); },
  qzPick: el => { const q = quiz(); if (q.shown) return; q.pick = +el.dataset.v; A.save(); A.draw(); },
  qzShow: () => { const q = quiz(); if (q.pick == null) return; q.shown = true; if (q.pick === L.quiz[q.i].a) { q.score++; A.sfx('ok'); } A.save(); A.draw(); },
  qzNext: () => { const q = quiz(); q.i = Math.min(L.quiz.length - 1, q.i + 1); q.pick = null; q.shown = false; A.save(); A.draw(); },
  qzPrev: () => { const q = quiz(); q.i = Math.max(0, q.i - 1); q.pick = null; q.shown = false; A.save(); A.draw(); },
  qzRestart: () => { G().quiz = { mode: 'play', i: 0, pick: null, shown: false, score: 0 }; A.save(); A.draw(); },
  qzCopy: el => { const all = el.dataset.v === 'all'; A.copy(L.quiz.map((x, i) => `${i + 1}. ${x.q}\n${x.o.map((o, j) => `   ${'ABCD'[j]}) ${o}${all && j === x.a ? '  ✓' : ''}`).join('\n')}`).join('\n\n'), all ? 'Questions and answers copied' : 'Questions copied'); },
  qzCsv: () => {
    const rows = [['Question - max 120 characters', 'Answer 1 - max 75 characters', 'Answer 2 - max 75 characters', 'Answer 3 - max 75 characters', 'Answer 4 - max 75 characters', 'Time limit (sec) - 5, 10, 20, 30, 60, 90, 120, or 240 secs', 'Correct answer(s) - choose at least one']]
      .concat(L.quiz.map(x => [x.q, x.o[0], x.o[1], x.o[2], x.o[3], 20, x.a + 1]));
    const csv = '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'lesson35-timeline-challenge.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    A.toast('CSV downloaded');
  }
});
Object.assign(A.inp, { qzAns: el => { quiz().ans = el.checked; A.save(); A.draw(); }, kahoot: el => { G().kahoot = el.value.trim(); A.save(); } });

/* ════════ ALIAS ════════ */
const alias = () => (G().alias = G().alias || { mode: 'ref', cols: { w: true, d: true, ex: true, ua: false }, order: null, pos: 0, score: 0, hist: [], show: false, explainer: null });
A.aliasWord = () => { const a = alias(); if (!a.order) return null; const v = L.vocab[a.order[a.pos]]; return v ? v.w : null; };
function aliasHTML() {
  const a = alias();
  const tools = `<div class="row"><button class="btn sm ${a.mode === 'ref' ? 'on' : ''}" data-a="alMode" data-v="ref">📖 Reference Table</button><button class="btn sm ${a.mode === 'game' ? 'on' : ''}" data-a="alMode" data-v="game">🎙 Game Mode</button></div>`;
  if (a.mode === 'ref') {
    const C = a.cols, cols = [['w', 'Word'], ['d', 'Simple English definition'], ['ex', 'Example sentence'], ['ua', 'Українською']];
    return `${tools}<div class="row mt">${cols.map(([k, n]) => `<button class="btn xs ${C[k] ? 'on' : ''} ${k === 'ua' ? 'tch' : ''}" data-a="alCol" data-v="${k}">${C[k] ? '👁' : '🚫'} ${n}</button>`).join('')}</div>
      <table class="tbl mt"><thead><tr>${cols.map(([k, n]) => `<th class="${k === 'ua' ? 'tch' : ''}">${n}</th>`).join('')}</tr></thead><tbody>${L.vocab.map(v => `<tr>${cols.map(([k]) => `<td class="${k === 'ua' ? 'tch' : ''}">${C[k] ? (k === 'w' ? `<b>${esc(v.w)}</b>` : esc(v[k])) : '<span class="tiny">— hidden —</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  if (!a.order) return `${tools}<div class="alias-card mt"><div class="h-l">Alias: Gamer Edition</div><p class="lead">Explain the word without saying it. Your teammates must guess it.</p><div><button class="btn big pri" data-a="alStart">▶ Start Game</button></div></div>`;
  const done = a.pos >= a.order.length, v = done ? null : L.vocab[a.order[a.pos]];
  const live = A.live && A.live.on;
  return `${tools}
    <div class="warn mt tch">⚠ Don’t reveal the word on the shared screen. Use <b>Private view</b> (a separate window you don’t share) or <b>Copy word</b> and send it in a private Zoom message${live ? ', or send it to the explaining student’s device' : ''}.</div>
    <div class="g2 mt"><div class="alias-card">
      ${done ? `<div class="h-l">Deck complete!</div><p class="lead">Score: ${a.score}</p><div><button class="btn pri" data-a="alStart">↺ Restart Game</button></div>` :
        `<div class="tiny">Card ${a.pos + 1} / ${a.order.length}</div><div class="w ${a.show ? '' : 'hid'}" aria-hidden="${!a.show}">${a.show ? esc(v.w) : '••••••••'}</div>
         <div class="row" style="justify-content:center"><button class="btn sm tch" data-a="alShow">${a.show ? '🙈 Hide Word' : '👁 Reveal Word'}</button><button class="btn sm tch" data-a="alPriv">🪟 Private view</button><button class="btn sm tch" data-a="alCopy">📋 Copy word</button>
           ${live ? `<select class="tch" data-in="alExpl" style="width:auto;min-height:36px">${['<option value="">Send to…</option>'].concat(A.eng.active().map(s => `<option value="${s.id}" ${a.explainer === s.id ? 'selected' : ''}>${esc(s.name)}</option>`)).join('')}</select>` : ''}</div>`}
    </div>
    <div class="col"><div class="panel tight"><div class="row"><span class="kick grow">Timer</span><span class="chip ok">Score: ${a.score}</span></div><div class="mt">${A.timerHTML('alias', { presets: [30, 45, 60] })}</div></div>
      ${done ? '' : `<div class="row"><button class="btn big ok" data-a="alRes" data-v="ok">✓ Correct</button><button class="btn big" data-a="alRes" data-v="skip">↷ Skip</button>${a.pos > 0 ? '<button class="btn ghost" data-a="alBack">◀ Previous Card</button>' : ''}</div>`}
      <button class="btn sm ghost" data-a="alStart">↺ Restart Game</button>
      ${a.hist.length ? `<div class="small">Guessed: ${a.hist.filter(h => h.r === 'ok').map(h => esc(h.w)).join(', ') || '—'}</div>` : ''}</div></div>`;
}
Object.assign(A.act, {
  alMode: el => { alias().mode = el.dataset.v; A.save(); A.draw(); },
  alCol: el => { const c = alias().cols; c[el.dataset.v] = !c[el.dataset.v]; A.save(); A.draw(); },
  alStart: () => { const a = alias(); a.order = shuffle(L.vocab.map((_, i) => i)); a.pos = 0; a.score = 0; a.hist = []; a.show = false; A.tReset('alias', A.timer('alias').dur || 30); A.timer('alias').dur = A.timer('alias').dur || 30; A.save(); A.draw(); A.live && A.live.aliasPush && A.live.aliasPush(); },
  alShow: () => { const a = alias(); a.show = !a.show; A.save(); A.draw(); },
  alCopy: () => { const w = A.aliasWord(); if (w) A.copy(w, 'Word copied — paste it into a PRIVATE Zoom message'); },
  alPriv: () => { const u = location.href.split('#')[0].split('?')[0] + '?view=alias'; const w = window.open(u, 'l35alias', 'width=520,height=360'); if (!w) A.toast('Pop-up blocked — allow pop-ups or use Copy word'); },
  alRes: el => { const a = alias(); const v = L.vocab[a.order[a.pos]]; if (!v) return; a.hist.push({ w: v.w, r: el.dataset.v }); if (el.dataset.v === 'ok') { a.score++; A.sfx('ok'); } a.pos++; a.show = false; A.save(); A.draw(); A.live && A.live.aliasPush && A.live.aliasPush(); },
  alBack: () => { const a = alias(); if (a.pos <= 0) return; a.pos--; const h = a.hist.pop(); if (h && h.r === 'ok') a.score = Math.max(0, a.score - 1); a.show = false; A.save(); A.draw(); A.live && A.live.aliasPush && A.live.aliasPush(); }
});
A.inp.alExpl = el => { alias().explainer = el.value || null; A.save(); A.live && A.live.aliasPush && A.live.aliasPush(); A.toast(el.value ? 'The word goes privately to ' + A.eng.nameOf(el.value) : 'Not sending'); };

/* ════════ WHEEL ════════ */
const wheel = () => { const g = G(); if (!g.wheel) g.wheel = { qs: L.wheel.map(x => Object.assign({}, x)), used: [], sel: null, rot: 0, starter: false, spinning: false }; return g.wheel; };
const WCOL = { F: '#398DDD', S: '#7C5CE0', T: '#C9822B', M: '#21876A' };
function wheelSVG(w) {
  const n = w.qs.length; if (!n) return '<p class="small c">No questions on the wheel. Restore or edit the questions.</p>';
  const seg = 360 / n, r = 200, c = 210;
  const pt = a => { const rad = (a - 90) * Math.PI / 180; return [c + r * Math.cos(rad), c + r * Math.sin(rad)]; };
  const paths = w.qs.map((q, i) => { const a0 = i * seg, a1 = (i + 1) * seg; const [x0, y0] = pt(a0), [x1, y1] = pt(a1); const large = seg > 180 ? 1 : 0;
    const [tx, ty] = (() => { const rad = (a0 + seg / 2 - 90) * Math.PI / 180; return [c + r * .68 * Math.cos(rad), c + r * .68 * Math.sin(rad)]; })();
    const used = w.used.includes(i);
    return `<path d="M${c},${c} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${WCOL[q.k] || '#334'}" opacity="${used ? .45 : 1}" stroke="#0B1224" stroke-width="3"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#fff" font-size="30" font-weight="800" text-anchor="middle" dominant-baseline="middle" font-family="Chakra Petch, sans-serif" transform="rotate(${a0 + seg / 2} ${tx.toFixed(1)} ${ty.toFixed(1)})">${i + 1}.</text>`; }).join('');
  return `<svg viewBox="0 0 420 420" role="img" aria-label="What If wheel with ${n} questions" style="transform:rotate(${w.rot}deg)">${paths}<circle cx="${c}" cy="${c}" r="34" fill="#0B1224" stroke="#F5B942" stroke-width="4"/><text x="${c}" y="${c}" fill="#FDE68A" font-size="15" font-weight="800" text-anchor="middle" dominant-baseline="middle">WHAT IF</text></svg>`;
}
function wheelHTML() {
  const w = wheel(), q = w.sel != null ? w.qs[w.sel] : null;
  return `<div class="g2"><div><div class="wheelwrap"><div class="ptr"></div><div id="wheelSvg">${wheelSVG(w)}</div></div>
      <div class="row mt" style="justify-content:center"><button class="btn big pri" data-a="whSpin" ${w.spinning || !w.qs.length ? 'disabled' : ''}>🎡 Spin</button><button class="btn" data-a="whReset">↺ Reset</button></div></div>
    <div class="col">
      ${q ? `<div class="panel holo"><div class="kick">Question ${w.sel + 1}</div><div class="h-m mt">${esc(q.q)}</div><div class="mt">${A.tl(q.k)}</div>
        ${w.starter ? `<div class="starter">💬 ${esc(q.starter || '')}</div>` : `<button class="btn sm mt" data-a="whStarter">💬 Reveal Sentence Starter</button>`}
        <div class="row mt tch"><button class="btn sm" data-a="whRemove">✕ Remove Selected Question</button></div></div>
        <div class="panel tight"><div class="kick">Optional timer</div><div class="mt">${A.timerHTML('wheel', { presets: [30, 60] })}</div></div>` : `<div class="panel"><p class="lead">Spin the wheel. Answer the question with the right conditional.</p></div>`}
      <div class="panel tight"><div class="kick">On the wheel</div><ol class="small" style="padding-left:1.2rem">${w.qs.map((x, i) => `<li style="${w.used.includes(i) ? 'opacity:.5' : ''}">${esc(x.q)} <span class="tl ${x.k}" style="font-size:.66rem">${L.timelines[x.k].short}</span></li>`).join('')}</ol>
        <div class="row mt tch"><button class="btn xs" data-a="whEdit">✎ Edit Questions</button><button class="btn xs" data-a="whRestore">↺ Restore Questions</button></div>
        <p class="tiny">Questions are not repeated until every question has been used.</p></div></div></div>`;
}
Object.assign(A.act, {
  whSpin: () => {
    const w = wheel(); if (w.spinning || !w.qs.length) return;
    let avail = w.qs.map((_, i) => i).filter(i => !w.used.includes(i));
    if (!avail.length) { w.used = []; avail = w.qs.map((_, i) => i); A.toast('All questions used — starting a new round'); }
    const pick = avail[Math.floor(Math.random() * avail.length)];
    const n = w.qs.length, seg = 360 / n;
    const target = (360 - (pick * seg + seg / 2)) % 360;            /* кут повороту, при якому центр сегмента під стрілкою */
    const curMod = ((w.rot % 360) + 360) % 360;
    let delta = target - curMod; if (delta < 0) delta += 360;
    const turns = S().settings.anim ? 5 : 0;
    w.rot = w.rot + turns * 360 + delta; w.spinning = true; w.sel = null; w.starter = false;
    A.save(); A.sfx('dice');
    const svg = A.$('#wheelSvg svg'); if (svg) { svg.style.transform = `rotate(${w.rot}deg)`; }
    A.$$('[data-a="whSpin"]').forEach(b => { b.disabled = true; });
    setTimeout(() => { w.spinning = false; w.sel = pick; w.used.push(pick); A.save(); A.sfx('ok'); A.draw(); }, S().settings.anim ? 4300 : 200);
  },
  whReset: () => { const w = wheel(); w.used = []; w.sel = null; w.starter = false; A.save(); A.draw(); },
  whStarter: () => { wheel().starter = true; A.save(); A.draw(); },
  whRemove: () => { const w = wheel(); if (w.sel == null) return; w.qs.splice(w.sel, 1); w.used = w.used.filter(i => i !== w.sel).map(i => i > w.sel ? i - 1 : i); w.sel = null; A.save(); A.draw(); },
  whRestore: () => { const w = wheel(); w.qs = L.wheel.map(x => Object.assign({}, x)); w.used = []; w.sel = null; A.save(); A.draw(); },
  whEdit: () => {
    const w = wheel();
    A.modal(`<div class="row"><h2 class="h-m grow">✎ Edit wheel questions</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
      <p class="small">One question per line: <code>question | F/S/T/M | sentence starter</code> (type and starter are optional). 2–12 questions.</p>
      <textarea id="whTxt" rows="12" style="font-family:var(--mono);font-size:.85rem">${esc(w.qs.map(q => [q.q, q.k, q.starter || ''].join(' | ')).join('\n'))}</textarea>
      <div class="row mt" style="justify-content:flex-end"><button class="btn" data-a="closeModal">Cancel</button><button class="btn pri" id="whSave">Save</button></div>`, { label: 'Edit wheel' });
    A.$('#whSave').onclick = () => {
      const qs = A.$('#whTxt').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 12).map(l => { const p = l.split('|').map(x => x.trim()); const k = /^[FSTM]$/i.test(p[1] || '') ? p[1].toUpperCase() : 'S'; return { q: p[0], k, starter: p[2] || '' }; });
      if (qs.length < 2) { A.toast('Add at least 2 questions'); return; }
      w.qs = qs; w.used = []; w.sel = null; A.save(); A.closeModal(); A.draw();
    };
  }
});

/* ════════ GAME ZONE ════════ */
R['s9-zone'] = {
  render() {
    const tab = G().tab || 'quiz';
    const tabs = [['quiz', '🏆 Timeline Challenge'], ['alias', '🎙 Alias: Gamer Edition'], ['wheel', '🎡 The What If Wheel']];
    return `<div class="scene">${A.bg('game-zone', 'soft')}
      <div class="shead"><div class="grow"><span class="kick">Stage 9 · Optional · 10–15 min</span><h2 class="h-l">Game Zone</h2></div><a class="btn sm" href="${esc(L.meta.grammarLink)}">Grammar on the platform ↗</a></div>
      <div class="gz-tabs" role="tablist">${tabs.map(([k, n]) => `<button class="btn ${tab === k ? 'on' : ''}" role="tab" aria-selected="${tab === k}" data-a="gzTab" data-v="${k}">${n}</button>`).join('')}</div>
      ${tab === 'quiz' ? quizHTML() : tab === 'alias' ? aliasHTML() : wheelHTML()}</div>`;
  }
};
A.act.gzTab = el => { G().tab = el.dataset.v; A.save(); A.draw(); };

/* ── приватне вікно вчителя для Alias (?view=alias) ── */
A.aliasPrivate = function () {
  document.body.innerHTML = `<div style="position:fixed;inset:0;display:grid;place-items:center;padding:1rem;background:#070B18;color:#EEF4FF;font-family:'Space Grotesk',system-ui,sans-serif;text-align:center">
    <div><div style="font:700 .75rem/1 'JetBrains Mono',monospace;letter-spacing:.24em;color:#5EEAD4">ALIAS · PRIVATE TEACHER VIEW · DO NOT SHARE</div>
    <div id="pw" style="font:700 clamp(2.4rem,9vw,4.4rem)/1.1 'Chakra Petch',sans-serif;margin:1rem 0"></div><div id="pd" style="color:#9FB0CF;max-width:420px"></div></div></div>`;
  const paint = () => { let st = null; try { st = JSON.parse(localStorage.getItem(L.meta.storageKey) || 'null'); } catch (e) { /* */ }
    const a = st && st.games && st.games.alias; const v = a && a.order ? L.vocab[a.order[a.pos]] : null;
    document.getElementById('pw').textContent = v ? v.w : (a && a.order ? 'Deck complete' : 'Start the Alias game');
    document.getElementById('pd').textContent = v ? v.d : ''; };
  paint(); window.addEventListener('storage', paint); setInterval(paint, 1000);
};
})();
