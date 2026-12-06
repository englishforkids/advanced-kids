/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · КАРТКА ЗАВДАННЯ + ПАНЕЛЬ ХОДУ
   Формати: open · mcq · gap · fix · rewrite · match · explain · order
   Відповідь ніколи не показується до спроби учня.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc;
const E = () => A.eng;
const S = () => A.S;

/* ── нормалізація відповідей: регістр, лапки, пунктуація, скорочення ── */
function norm(s) {
  let t = String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”"]/g, '');
  t = t.replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/\bshan't\b/g, 'shall not')
       .replace(/n't\b/g, ' not').replace(/'ll\b/g, ' will').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'m\b/g, ' am').replace(/'d\b/g, ' would');
  t = t.replace(/[.,!?;:()\[\]…—–-]/g, ' ').replace(/\s+/g, ' ').trim();
  return t;
}
A.norm = norm;
const same = (a, list) => list.some(x => norm(x) === norm(a));
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
function perm(n, seed) { const a = [...Array(n).keys()]; let h = hash(seed); for (let i = n - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } if (n > 1 && a.every((v, i) => v === i)) a.push(a.shift()); return a; }

const uiKey = (st, id) => st + ':' + id;
const U = (st, id) => (S().ui.t[uiKey(st, id)] = S().ui.t[uiKey(st, id)] || {});
const FORMAT = { open: 'Speaking', mcq: 'Choose', gap: 'Complete', fix: 'Find the mistake', rewrite: 'Rewrite', match: 'Match', explain: 'Explain', order: 'Put in order' };
const STAGE_NAME = { qc: 'Quick Check', warmup: 'Warm-up', vocab: 'Vocabulary', reading: 'Reading', grammar: 'Grammar', speaking: 'Speaking' };

function tryMsg(st, t) {
  const k = Array.isArray(t.k) ? t.k[0] : t.k;
  if (st === 'grammar' || st === 'qc') return k === 'F' ? 'Check the verb after the conjunction.' : k === 'S' ? 'Good try! Is this situation real or imaginary?' : k === 'T' ? 'Almost! Think about the time of the result.' : 'Does the result happen in the past or now?';
  if (st === 'reading') return 'Almost! Look for the evidence in the log.';
  return 'Almost! Read the clue again.';
}
function okMsg(st) { return st === 'grammar' || st === 'speaking' ? 'Excellent! Timeline repaired.' : st === 'vocab' ? 'Excellent! Module repaired.' : st === 'reading' ? 'Excellent! Evidence found.' : 'Great answer!'; }

/* ── перевірка ── */
function check(st, t, u) {
  if (t.f === 'mcq') return u.pick != null ? u.pick === t.a : null;
  if (t.f === 'gap') { const v = u.in || {}; if (!t.gaps.every((g, i) => (v[i] || '').trim())) return null; u.gapOk = t.gaps.map((g, i) => same(v[i] || '', g)); return u.gapOk.every(Boolean); }
  if (t.f === 'fix') { const sel = new Set(u.tok || []); if (!sel.size) return null; const words = tokens(t.s); const wrong = new Set(words.map((w, i) => t.wrong.includes(clean(w)) ? i : -1).filter(i => i >= 0)); u.tokRes = [...sel].map(i => [i, wrong.has(i)]); return [...wrong].every(i => sel.has(i)) && [...sel].every(i => wrong.has(i)); }
  if (t.f === 'rewrite') { if (!(u.txt || '').trim()) return null; return same(u.txt, t.accept) ? true : 'confirm'; }
  if (t.f === 'match') { const p = u.pairs || {}; if (Object.keys(p).length < t.pairs.length) return null; return t.pairs.every((_, i) => +p[i] === i); }
  if (t.f === 'order') { const o = u.ord || []; if (o.length < t.items.length) return null; return o.every((x, i) => t.items[x] === t.a[i]); }
  return null;
}
const tokens = s => s.split(/\s+/);
const clean = w => w.toLowerCase().replace(/[.,!?;:’']+$/g, '').replace(/^[“"]/, '');
function answerText(t) {
  if (t.f === 'mcq') return t.o[t.a];
  if (t.f === 'gap') return t.full || t.gaps.map(g => g[0]).join(' / ');
  if (t.f === 'fix') return t.fixed;
  if (t.f === 'rewrite') return t.full || t.accept[0];
  if (t.f === 'match') return t.pairs.map(p => p[0] + ' → ' + p[1]).join(' · ');
  if (t.f === 'order') return t.a.join(' → ');
  if (t.f === 'explain') return t.a;
  if (t.f === 'open') return t.sample;
  return '';
}
A.answerText = answerText;

/* ── тіло завдання ── */
function body(st, t, u, k) {
  const d = `data-st="${st}" data-id="${t.id}" data-k="${k}"`;
  if (t.f === 'mcq') {
    const res = u.checked ? check(st, t, u) : null;
    return `<div class="q">${esc(t.q)}</div><div class="opts ${t.o.length <= 2 && t.o.every(o => o.length < 30) ? 'two' : ''}">${t.o.map((o, i) => {
      const cls = u.pick === i ? (u.checked ? (i === t.a ? 'ok' : 'no') : 'sel') : (u.revealed && i === t.a ? 'ok' : '');
      return `<button class="opt ${cls}" data-a="tPick" ${d} data-v="${i}" aria-pressed="${u.pick === i}"><span class="lt">${'ABCD'[i]}</span>${esc(o)}</button>`; }).join('')}</div>${fb(st, t, u, res)}`;
  }
  if (t.f === 'gap') {
    let gi = 0; const v = u.in || {};
    const q = esc(t.q).replace(/___/g, () => { const i = gi++; const ok = u.checked && u.gapOk ? (u.gapOk[i] ? 'ok' : 'no') : '';
      return `<input class="gapin ${ok}" type="text" autocomplete="off" spellcheck="false" data-in="tGap" ${d} data-g="${i}" value="${esc(v[i] || '')}" aria-label="Gap ${i + 1}" size="${Math.max(6, (v[i] || '').length + 2)}">`; });
    const res = u.checked ? check(st, t, u) : null;
    return `<div class="q">${q}</div>${t.bank ? `<div class="wb mt">${L.vocab.map(x => `<span>${esc(x.w)}</span>`).join('')}</div>` : ''}${fb(st, t, u, res)}`;
  }
  if (t.f === 'fix') {
    const sel = new Set(u.tok || []), res = u.checked ? check(st, t, u) : null;
    const wrongIdx = new Set(tokens(t.s).map((w, i) => t.wrong.includes(clean(w)) ? i : -1).filter(i => i >= 0));
    return `<div class="small">${esc(t.q)} Click the wrong word.</div><div class="q mt">${tokens(t.s).map((w, i) => {
      const c = sel.has(i) ? (u.checked ? (wrongIdx.has(i) ? 'ok' : 'no') : 'sel') : (u.revealed && wrongIdx.has(i) ? 'ok' : '');
      return `<button class="tok ${c}" data-a="tTok" ${d} data-v="${i}" style="background:none;color:inherit;font:inherit">${esc(w)}</button>`; }).join(' ')}</div>${fb(st, t, u, res)}`;
  }
  if (t.f === 'rewrite') {
    const res = u.checked ? check(st, t, u) : null;
    return `<div class="q">${esc(t.q)}</div><textarea class="mt" rows="2" data-in="tTxt" ${d} placeholder="Type the new sentence (optional — the student can also say it)" aria-label="Your sentence">${esc(u.txt || '')}</textarea>
      ${res === 'confirm' && !u.accepted ? `<div class="hintb">Not an exact match with the key. <b>Teacher:</b> if it’s grammatically correct, accept it. <button class="btn xs ok" data-a="tAccept" ${d}>✓ Accept</button></div>` : fb(st, t, u, u.accepted ? true : res)}`;
  }
  if (t.f === 'match') {
    const p = u.pairs || {}, order = perm(t.pairs.length, S().eng.seed + t.id), res = u.checked ? check(st, t, u) : null;
    const pairOfRight = r => Object.keys(p).find(l => +p[l] === r);
    return `<div class="q">${esc(t.q)}</div><div class="small">Click a word, then its clue.</div><div class="match">
      <div class="colm">${t.pairs.map((x, i) => { const has = p[i] != null; const c = u.checked && has ? (+p[i] === i ? 'ok' : 'no') : has ? 'p' + (i % 4) : (u.selL === i ? 'sel' : '');
        return `<button class="mi w ${c}" data-a="tML" ${d} data-v="${i}" aria-pressed="${u.selL === i}">${esc(x[0])}${has ? `<span class="pn">${'①②③④'[i]}</span>` : ''}</button>`; }).join('')}</div>
      <div class="colm">${order.map(r => { const l = pairOfRight(r); const c = l != null ? (u.checked ? (+l === r ? 'ok' : 'no') : 'p' + (l % 4)) : '';
        return `<button class="mi ${c}" data-a="tMR" ${d} data-v="${r}">${esc(t.pairs[r][1])}${l != null ? `<span class="pn">${'①②③④'[l]}</span>` : ''}</button>`; }).join('')}</div></div>${fb(st, t, u, res)}`;
  }
  if (t.f === 'order') {
    const o = u.ord || [], res = u.checked ? check(st, t, u) : null;
    return `<div class="q">${esc(t.q)}</div><div class="row mt">${t.items.map((x, i) => { const pos = o.indexOf(i); return `<button class="mi ${pos >= 0 ? 'p' + pos : ''}" data-a="tOrd" ${d} data-v="${i}">${pos >= 0 ? `<b>${pos + 1}.</b> ` : ''}${esc(x)}</button>`; }).join('')}</div>${fb(st, t, u, res)}`;
  }
  if (t.f === 'explain') return `<div class="q">${esc(t.q)}</div><p class="small mt">Answer aloud. The teacher confirms.</p>`;
  /* open */
  return `<div class="q">${esc(t.q)}</div>
    ${t.table ? `<table class="tbl mt"><thead><tr><th>Past event</th><th>Present situation</th></tr></thead><tbody>${t.table.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>` : ''}
    ${t.starter ? (u.starter ? `<div class="starter">💬 ${esc(t.starter)}</div>` : `<button class="btn xs ghost mt" data-a="tStarter" ${d}>💬 Sentence starter</button>`) : ''}
    ${t.fol ? `<p class="small mt">Follow-up: <i>${esc(t.fol)}</i></p>` : ''}${t.peer ? `<p class="small mt">Peer question: <i>${esc(t.peer)}</i></p>` : ''}`;
}
function fb(st, t, u, res) {
  if (!u.checked || res == null) return '';
  return res === true ? `<div class="fb ok">✓ ${esc(okMsg(st))}</div>` : `<div class="fb no">↺ ${esc(tryMsg(st, t))}</div>`;
}

/* ── картка ── */
/* opt: { st, t, sid, key, team, label, combined } */
A.taskCard = function (opt) {
  const { st, t } = opt; if (!t) return '';
  const u = U(st, t.id), k = opt.key || '';
  const d = `data-st="${st}" data-id="${t.id}" data-k="${k}"`;
  const name = opt.team ? 'Whole team' : E().nameOf(opt.sid);
  const ks = (Array.isArray(t.k) ? t.k : (t.k ? [t.k] : [])).filter(x => L.timelines[x]);
  const canCheck = ['mcq', 'gap', 'fix', 'rewrite', 'match', 'order'].includes(t.f);
  const done = !opt.team && E().isDone(st, t.id);
  const live = u.live ? `<div class="info mt">📱 <b>${esc(u.live.name)}</b> sent: ${esc(u.live.val)}</div>` : '';
  A.hot = {
    reveal: () => { if (u.att || u.checked) { u.revealed = true; A.save(); A.draw(); } else A.toast('Let the student try first'); },
    hint: () => { u.hint = !u.hint; A.save(); A.draw(); },
    done: () => { if (opt.team || done) return; E().complete(k, st, t.id, 'ok'); A.sfx('ok'); if (A.onTaskDone) A.onTaskDone(st, t.id); A.draw(); if (A.live && A.live.publish) A.live.publish(); }
  };
  return `<div class="task ${opt.team ? 'team' : ''} ${done ? 'done' : ''}" aria-live="polite">
    <div class="th"><span class="who"><span class="ini">${opt.team ? '★' : A.ini(name)}</span>${esc(name)}</span>
      ${opt.label ? `<span class="chip">${esc(opt.label)}</span>` : ''}
      <span class="chip">${esc(STAGE_NAME[st] || st)} · ${esc(FORMAT[t.f] || t.f)}</span>
      ${ks.map(x => A.tl(x, true)).join('')}${t.cmp ? '<span class="chip">Comparison</span>' : ''}
      ${opt.combined ? '<span class="chip ok">Grammar + Speaking card</span>' : ''}
      <span class="tiny tch" style="margin-left:auto">${esc(t.id)} · ${'●'.repeat(t.d || 1)}${'○'.repeat(3 - (t.d || 1))} · ~${t.sec || 20}s</span></div>
    ${body(st, t, u, k)}
    ${u.hint && t.hint ? `<div class="hintb">💡 ${esc(t.hint)}</div>` : ''}
    ${u.revealed ? `<div class="reveal"><div class="tiny">${t.f === 'open' ? 'Sample answer' : 'Answer'}</div><div class="ans">${esc(answerText(t))}</div>${t.why ? `<div class="small mt">${esc(t.why)}</div>` : ''}</div>` : ''}
    ${live}
    <div class="acts">
      ${t.hint ? `<button class="btn sm" data-a="tHint" ${d}>💡 Hint</button>` : ''}
      ${canCheck ? `<button class="btn sm pri" data-a="tCheck" ${d}>✓ Check</button><button class="btn sm ghost" data-a="tResetUI" ${d}>↺ Try again</button>` : ''}
      ${!u.att && !u.checked ? `<button class="btn sm" data-a="tAtt" ${d} title="The student has answered (aloud or on screen)">🗣 Student answered</button>` : ''}
      <button class="btn sm ${u.att || u.checked ? '' : 'dis'}" data-a="tReveal" ${d} title="${u.att || u.checked ? 'Show the answer' : 'Available after the student’s attempt'}">👁 ${t.f === 'open' ? 'Sample' : 'Reveal'}</button>
      ${opt.team ? `<button class="btn sm ok focus-done" data-a="teamDone" ${d}>✓ Done</button>` : done ? '' : `<button class="btn sm ok focus-done" data-a="tDone" ${d} data-r="ok" title="Done — next student (D)">✓ Done · next</button>`}
    </div>
    <div class="tch-acts tch">
      ${opt.team ? `<button class="btn sm ok" data-a="teamDone" ${d}>✓ Done</button>` :
        done ? `<span class="chip ok">✓ Completed</span><button class="btn xs ghost" data-a="tUndo" ${d}>Undo</button>` :
        `<button class="btn sm ok" data-a="tDone" ${d} data-r="ok">✓ Done</button><button class="btn sm" data-a="tDone" ${d} data-r="help">✓ Done with help</button>
         <button class="btn sm ghost" data-a="tReplace" ${d} title="Swap for another unused task for the same student">⟳ Other task</button>
         <button class="btn sm ghost" data-a="tLater" ${d} title="Move to the end of this student’s queue">↷ Later</button>
         <label class="row small" style="gap:.3rem">Give to <select data-in="tAssign" ${d} style="min-height:34px;padding:.1rem .4rem;width:auto">${E().active().map(s => `<option value="${s.id}" ${s.id === opt.sid ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>`}
    </div></div>`;
};

/* ── панель ходу для екрана: поточне завдання + черга ── */
/* cfg: { st, key, filter, team:[task], title, labelFn } */
A.turnPanel = function (cfg) {
  const st = cfg.st, e = E();
  const c = e.current(cfg.key, st, cfg.filter);
  const pend = e.pendingFor(st, cfg.filter);
  let html = '';
  if (c && c.t) {
    const s = e.byId(c.sid), m = e.target(st);
    const doneN = e.doneOf(st, c.sid).length;
    A.turn = { sid: c.sid, name: s ? s.name : '—', label: m ? `Round ${Math.min(m, doneN + 1)}/${m}` : '' };
    const combined = cfg.combinedWith ? cfg.combinedWith(c) : false;
    html += A.taskCard({ st, t: c.t, sid: c.sid, key: cfg.key, label: m ? `Task ${doneN + 1} of ${m}` : '', combined });
  } else if (!cfg.team || !cfg.team.length) {
    const m = e.target(st);
    html += `<div class="panel tight"><div class="h-s">${m === 0 ? 'Individual practice is off (×0) for this stage.' : S().eng.skipStage[st] ? 'Remaining practice was skipped.' : '✓ All assigned tasks here are completed.'}</div>
      <p class="small">${m === 0 ? 'The story continues. You can turn practice on in ⚡ Quick Settings.' : 'Press Next to continue the story.'}</p>
      <div class="tch"><button class="btn sm mt" data-a="optTask" data-st="${st}" data-k="${cfg.key}">＋ Optional practice task</button></div></div>`;
  }
  /* сюжетні завдання без виконавця (мало учнів або ×0) — для всієї команди */
  (cfg.team || []).forEach(t => { if (!t) return; if (!S().ui.teamDone || !S().ui.teamDone[uiKey(st, t.id)]) html += `<div class="mt">${A.taskCard({ st, t, team: true, key: cfg.key, label: 'Story task' })}</div>`; });
  /* додаткове необов’язкове */
  const ok = S().ui.opt && S().ui.opt[cfg.key];
  if (ok && !c) { const t = e.task(st, ok); if (t) html += `<div class="mt">${A.taskCard({ st, t, team: true, key: cfg.key, label: 'Optional practice' })}</div>`; }
  if (pend.length > (c ? 1 : 0)) {
    const order = []; const seen = new Set();
    pend.forEach(p => { if (c && p.tid === c.tid) return; if (!seen.has(p.sid)) { seen.add(p.sid); order.push(p); } });
    html += `<div class="row mt tch"><span class="tiny">Queue here:</span><div class="queue">${pend.filter(p => !c || p.tid !== c.tid).slice(0, 16).map(p => `<button class="chip" data-a="tSet" data-st="${st}" data-k="${cfg.key}" data-sid="${p.sid}" data-id="${p.tid}" title="Make this the current task">${esc(e.nameOf(p.sid))} · ${esc(p.tid)}</button>`).join('')}</div></div>`;
  }
  return html;
};

/* ── дії ── */
A.extra = A.extra || {};
A.findTask = (st, id) => E().task(st, id) || A.extra[st + ':' + id] || null;
const get = el => ({ st: el.dataset.st, id: el.dataset.id, k: el.dataset.k, t: A.findTask(el.dataset.st, el.dataset.id), u: U(el.dataset.st, el.dataset.id) });
const rd = () => { A.save(); A.draw(); };
Object.assign(A.act, {
  tPick: el => { const { u } = get(el); u.pick = +el.dataset.v; u.checked = false; u.att = true; rd(); A.sfx('tick'); },
  tTok: el => { const { u } = get(el); const v = +el.dataset.v; u.tok = u.tok || []; u.tok = u.tok.includes(v) ? u.tok.filter(x => x !== v) : u.tok.concat(v); u.checked = false; u.att = true; rd(); },
  tML: el => { const { u } = get(el); const v = +el.dataset.v; if (u.pairs && u.pairs[v] != null) { delete u.pairs[v]; } u.selL = u.selL === v ? null : v; u.checked = false; rd(); },
  tMR: el => { const { u } = get(el); const r = +el.dataset.v; u.pairs = u.pairs || {}; Object.keys(u.pairs).forEach(l => { if (+u.pairs[l] === r) delete u.pairs[l]; }); if (u.selL != null) { u.pairs[u.selL] = r; u.selL = null; u.att = true; } else A.toast('Click a word on the left first'); u.checked = false; rd(); },
  tOrd: el => { const { u } = get(el); const v = +el.dataset.v; u.ord = u.ord || []; u.ord = u.ord.includes(v) ? u.ord.filter(x => x !== v) : u.ord.concat(v); u.att = true; u.checked = false; rd(); },
  tCheck: el => { const { st, t, u } = get(el); const r = check(st, t, u); if (r == null) { A.toast(t.f === 'match' ? 'Match all the items first' : 'Answer first, then check'); return; } u.checked = true; u.att = true; if (r === true) A.sfx('ok'); rd(); },
  tResetUI: el => { const { st, id } = get(el); A.S.ui.t[uiKey(st, id)] = {}; rd(); },
  tHint: el => { const { u } = get(el); u.hint = !u.hint; rd(); },
  tAtt: el => { const { u } = get(el); u.att = true; rd(); },
  tReveal: el => { const { u } = get(el); if (!u.att && !u.checked) { A.toast('Let the student try first'); return; } u.revealed = true; rd(); },
  tStarter: el => { const { u } = get(el); u.starter = true; rd(); },
  tAccept: el => { const { u } = get(el); u.accepted = true; u.checked = true; A.toast('Accepted ✓'); A.sfx('ok'); rd(); },
  tDone: el => { const { st, id, k } = get(el); E().complete(k, st, id, el.dataset.r); A.sfx('ok'); if (A.onTaskDone) A.onTaskDone(st, id); A.draw(); if (A.live && A.live.publish) A.live.publish(); },
  tUndo: el => { const { st, id } = get(el); E().undo(st, id); A.draw(); },
  tReplace: el => { const { st, id, k } = get(el); const t = E().replace(k, st, id); A.toast(t ? 'Another task: ' + t.id : 'No unused tasks left in this bank'); A.draw(); },
  tLater: el => { const { st, id, k } = get(el); E().later(k, st, id); A.draw(); },
  tSet: el => { E().setCurrent(el.dataset.k, el.dataset.st, el.dataset.sid, el.dataset.id); A.draw(); },
  teamDone: el => { const { st, id } = get(el); A.S.ui.teamDone = A.S.ui.teamDone || {}; A.S.ui.teamDone[uiKey(st, id)] = 1; if (A.S.ui.opt && A.S.ui.opt[el.dataset.k] === id) { (A.S.ui.optDone = A.S.ui.optDone || {})[uiKey(st, id)] = 1; delete A.S.ui.opt[el.dataset.k]; } A.sfx('ok'); rd(); },
  optTask: el => {
    const st = el.dataset.st, k = el.dataset.k, scr = A.cur(); const f = A.filterFor(scr);
    const used = new Set(); E().all().forEach(s => E().listOf(st, s.id).forEach(x => used.add(x)));
    const od = A.S.ui.optDone || {};
    const t = A.STAGES.find(s => s.id === st).bank.find(x => !used.has(x.id) && !od[uiKey(st, x.id)] && (!f || f(x)));
    if (!t) { A.toast('No unused tasks left here'); return; }
    A.S.ui.opt = A.S.ui.opt || {}; A.S.ui.opt[k] = t.id; A.S.ui.t[uiKey(st, t.id)] = {}; rd();
  }
});
Object.assign(A.inp, {
  tGap: (el) => { const { u } = get(el); u.in = u.in || {}; u.in[el.dataset.g] = el.value; u.checked = false; u.att = true; el.size = Math.max(6, el.value.length + 2); A.save(); },
  tTxt: el => { const { u } = get(el); u.txt = el.value; u.checked = false; u.att = true; A.save(); },
  tAssign: el => { const { st, id, k } = get(el); E().reassign(k, st, id, el.value); A.draw(); }
});
/* Enter у полі пропуску = Check */
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('gapin')) { e.preventDefault(); A.act.tCheck(e.target); } });

/* фільтр завдань для екрана */
A.filterFor = scr => {
  if (!scr) return null;
  if (scr.log) return t => t.log === scr.log;
  if (scr.mission) return t => t.m === scr.mission;
  return null;
};
})();
