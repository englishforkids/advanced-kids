/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · ІНДИВІДУАЛЬНІ ЗАВДАННЯ — Warm-up (2.3), Vocabulary (5),
   Listening (6.3), Speaking (7.2). Одна картка на екрані, розподіл —
   Smart Task Distribution 2.0 (раунди, баланс, без повторів).
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc;
const S = () => A.S, E = () => A.eng;
const C = who => L.cast[who];
const norm = s => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();

/* стан картки (що вибрано, що відкрито) */
const tui = st => { S().tui = S().tui || {}; return (S().tui[st] = S().tui[st] || {}); };
A.resetTaskUI = st => { S().tui = S().tui || {}; S().tui[st] = {}; S().tview = S().tview || {}; S().tview[st] = null; A.save(); };
A.taskLive = {};
const stageOf = id => A.STAGES.find(s => s.id === id);
const hist = st => (S().hist[st] = S().hist[st] || []);

function curTask(st) {
  if (S().ui['end-' + st]) return null;
  const sg = stageOf(st); const c = E().current(sg.key, st);
  if (c && tui(st).tid !== c.tid) { S().tui[st] = { tid: c.tid }; A.save(); }
  return c;
}
function stats(st, c) {
  const e = E(), total = e.active().reduce((n, s) => n + Math.max(e.target(st), e.doneOf(st, s.id).length), 0);
  const done = Object.keys(e.state.done[st] || {}).filter(tid => e.active().some(s => e.listOf(st, s.id).includes(tid))).length;
  const round = c ? e.doneOf(st, c.sid).length + 1 : e.target(st);
  return { total, done, n: Math.min(total, done + 1), left: Math.max(0, total - done), round, R: e.target(st) };
}
function head(st, c, label) {
  const s = stats(st, c), name = E().nameOf(c.sid);
  return `<div class="task-h"><span class="stu"><span class="ini">${esc(A.initials(name))}</span>${esc(name)}</span>
    <span class="chip">${esc(label)}</span><span class="chip">Round ${s.round} / ${s.R}</span><span class="chip">Question ${s.n} of ${s.total}</span>
    <span class="chip tch">${s.left} remaining</span><span class="grow"></span>
    <button class="btn xs tch" data-a="tPrev" data-st="${st}" ${hist(st).length ? '' : 'disabled'}>◀ Previous task</button></div>`;
}
/* перехід до наступного учня (з урахуванням Automatic Student Rotation) */
function finish(st, res) {
  const sg = stageOf(st), c = E().current(sg.key, st); if (!c) return;
  const u = tui(st);
  E().complete(sg.key, st, c.tid, res || (u.revealed && !u.right ? 'help' : 'ok'));
  hist(st).push(c.tid); delete A.taskLive[st];
  S().tui[st] = {}; S().tview = S().tview || {}; S().tview[st] = null;
  if (!S().set.autoRotate) S().ui['pick-' + st] = true;
  A.save(); A.sfx('tick'); A.fwd = true; A.draw(); A.fwd = false;
}
A.act.tNext = el => finish(el.dataset.st);
A.act.tSkip = el => finish(el.dataset.st, 'skip');
A.act.tReplace = el => { const st = el.dataset.st, sg = stageOf(st), c = E().current(sg.key, st); if (!c) return; const t = E().replace(sg.key, st, c.tid); if (!t) A.toast('No other unused task left in the bank for this stage.'); A.resetTaskUI(st); A.draw(); };
A.act.tPrev = el => { const st = el.dataset.st; S().tview = S().tview || {}; const h = hist(st); if (!h.length) return; const cur = S().tview[st]; S().tview[st] = cur == null ? h.length - 1 : Math.max(0, cur - 1); A.save(); A.draw(); };
A.act.tBack = el => { S().tview[el.dataset.st] = null; A.save(); A.draw(); };
A.act.tReveal = el => { const u = tui(el.dataset.st); u.revealed = !u.revealed; A.save(); A.draw(); };
A.act.tHint = el => { const u = tui(el.dataset.st); u.hint = !u.hint; A.save(); A.draw(); };
A.act.tTog = el => { const u = tui(el.dataset.st); u[el.dataset.k] = !u[el.dataset.k]; A.save(); A.draw(); };
A.act.tTry = el => { const u = tui(el.dataset.st); u.wrong = []; u.pick = null; u.right = false; u.typed = ''; u.fill = null; u.revealed = false; A.save(); A.draw(); };
A.act.tAccept = el => { const u = tui(el.dataset.st); u.right = true; u.accepted = true; A.save(); A.sfx('ok'); A.draw(); };
A.act.tPick = el => {
  const st = el.dataset.st, sg = stageOf(st), c = E().current(sg.key, st); if (!c) return; const t = c.t, u = tui(st);
  if (u.right) return; const v = el.dataset.v;
  const ok = t.f === 'who' ? v === t.a : +v === t.a;
  if (ok) { u.right = true; u.pick = v; A.sfx('ok'); } else { u.wrong = (u.wrong || []).concat(v); A.sfx('bad'); }
  A.save(); A.draw();
};
A.act.tWord = el => {
  const st = el.dataset.st, sg = stageOf(st), c = E().current(sg.key, st); if (!c) return; const u = tui(st);
  u.fill = el.dataset.w; const ok = matchGap(c.t, u.fill); if (ok) { u.right = true; A.sfx('ok'); } else { u.wrong = (u.wrong || []).concat(u.fill); A.sfx('bad'); }
  A.save(); A.draw();
};
A.act.tCheckTyped = el => {
  const st = el.dataset.st, sg = stageOf(st), c = E().current(sg.key, st); if (!c) return; const u = tui(st);
  const v = (document.getElementById('tType') || {}).value || ''; if (!v.trim()) return; u.typed = v; u.fill = v;
  if (matchGap(c.t, v)) { u.right = true; A.sfx('ok'); } else { u.wrong = (u.wrong || []).concat(v); A.sfx('bad'); }
  A.save(); A.draw();
};
function matchGap(t, v) { const a = norm(t.a), b = norm(v); return !!b && (a === b || a.replace(/^the /, '') === b.replace(/^the /, '')); }
/* банк слів для доповнення: форми, що підходять у пропуск */
function bankFor(t) {
  const ans = t.a, full = L.vocab.some(x => norm(x.w) === norm(ans));
  if (full) return shuffleStable(L.vocab.map(x => capFirst(x.w, ans)), t.id);
  const parts = { recharged: ['recharged', 'present', 'limit'], 'track of time': ['track of time', 'in the zone', 'recharged'], 'locked in': ['locked in', 'present', 'poured'], 'hands-on': ['hands-on', 'recharged', 'locked in'], limit: ['limit', 'zone', 'bag'], poured: ['poured', 'locked', 'recharged'], bag: ['bag', 'zone', 'limit'] };
  return shuffleStable(parts[norm(ans)] || [ans, 'zone', 'limit'], t.id);
}
const capFirst = (w, ans) => /^[A-Z]/.test(ans) ? w[0].toUpperCase() + w.slice(1) : w;
function shuffleStable(arr, seed) { const a = arr.slice(); let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0; for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ── вміст картки за форматом ── */
function body(st, c, ro) {
  const t = c.t, u = ro ? { revealed: true, right: true } : tui(st), show = u.revealed || u.right || S().set.answers;
  const K = (k, label) => `<button class="btn sm ${u[k] ? 'y' : ''}" data-a="tTog" data-st="${st}" data-k="${k}">${esc(label)}</button>`;
  const live = A.taskLive[st] && A.taskLive[st].tid === t.id ? `<div class="livebox">📱 ${esc(E().nameOf(A.taskLive[st].sid))} answered: <b>${esc(A.taskLive[st].val)}</b></div>` : '';
  if (t.f === 'q') {
    return `<div class="task-q">${esc(t.q)}</div>${live}
      <div class="ctrls">${K('hint', '💡 Hint')}${K('fu', '💬 Optional follow-up')}${ro ? '' : `<button class="btn sm" data-a="tReplace" data-st="${st}">⟳ Replace question</button>`}</div>
      ${u.hint ? `<div class="reveal-box"><div class="kick">Speaking support</div><div class="row mt0">${L.c2.warmup.support.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>` : ''}
      ${u.fu ? `<div class="reveal-box"><div class="kick">Peer questions — ask your friend</div><div class="row mt0">${L.c2.warmup.peer.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>` : ''}`;
  }
  if (t.f === 'mcq') {
    const wr = u.wrong || [];
    return `<div class="kick">Round 1 · ${esc(L.c5.r1.join(' '))}</div><div class="task-q">${esc(t.q)}</div>${live}
      <div class="opts c3">${t.o.map((o, i) => { const cls = (u.right && +u.pick === i) || (show && i === t.a && (u.revealed || ro)) ? 'right' : wr.includes(String(i)) ? 'wrong' : ''; return `<button class="opt ${cls}" data-a="tPick" data-st="${st}" data-v="${i}" ${ro ? 'disabled' : ''}><span class="lt">${'ABC'[i]}</span>${esc(o)}</button>`; }).join('')}</div>
      <div class="ctrls">${ro ? '' : `<button class="btn sm ${u.hint ? 'y' : ''}" data-a="tHint" data-st="${st}">💡 Hint</button>`}${(u.right || u.revealed) ? K('expl', '📘 Show explanation') : ''}${wr.length && !u.right ? `<button class="btn sm" data-a="tTry" data-st="${st}">↺ Try again</button>` : ''}
        ${ro ? '' : `<button class="btn sm ${u.revealed ? 'y' : ''}" data-a="tReveal" data-st="${st}">${u.revealed ? '🙈 Hide answer' : '👁 Reveal answer'}</button>`}</div>
      ${u.hint && !ro ? `<div class="reveal-box">💡 The answer means: <b>${esc(A.vocab(t.tag).simple)}</b></div>` : ''}
      ${u.expl ? `<div class="reveal-box"><b>${esc(t.o[t.a])}</b> — ${esc(t.ex)}</div>` : ''}
      ${u.right ? '<div class="okbox">✓ Correct! Great job.</div>' : wr.length ? '<div class="warnbox">Not quite — try again!</div>' : ''}`;
  }
  if (t.f === 'gap') {
    const parts = t.q.split(/_{3,}/), fill = u.right ? (u.fill || t.a) : (show ? t.a : '');
    const c2 = C(t.who) || {};
    return `<div class="kick">Round 2 · ${esc(L.c5.r2[0])}</div>
      <div class="msg" style="max-width:100%">${A.avatar(t.who, 'l')}<div class="bub" style="color:var(--navy)"><div class="nm" style="color:${c2.color === '#FFD166' ? '#B07D00' : c2.color}">${esc(c2.name || '')}</div><span class="task-q" style="font-size:var(--t-q)">${esc(parts[0])}<span class="gap ${fill ? 'fill' : ''}">${fill ? esc(fill) : '&nbsp;'}</span>${esc(parts[1] || '')}</span></div></div>${live}
      <p class="sup">🎙 Say the missing expression aloud.</p>
      <div class="ctrls">${ro ? '' : `<button class="btn sm ${u.hint ? 'y' : ''}" data-a="tHint" data-st="${st}">💡 Hint</button>${K('wb', '🧺 Word Bank')}${K('ty', '⌨ Type it')}<button class="btn sm ok" data-a="tAccept" data-st="${st}" ${u.right ? 'disabled' : ''}>✓ Accept oral answer</button>`}
        ${(u.wrong || []).length && !u.right ? `<button class="btn sm" data-a="tTry" data-st="${st}">↺ Try again</button>` : ''}${ro ? '' : `<button class="btn sm ${u.revealed ? 'y' : ''}" data-a="tReveal" data-st="${st}">${u.revealed ? '🙈 Hide answer' : '👁 Reveal answer'}</button>`}</div>
      ${u.hint && !ro ? `<div class="reveal-box">💡 It starts with <b>“${esc(t.a.slice(0, 2))}…”</b> · ${t.a.split(' ').length} word${t.a.split(' ').length > 1 ? 's' : ''} · meaning: ${esc(A.vocab(t.tag).simple)}</div>` : ''}
      ${u.wb && !u.right ? `<div class="wordbank">${bankFor(t).map(w => `<button data-a="tWord" data-st="${st}" data-w="${esc(w)}" class="${(u.wrong || []).includes(w) ? 'sel' : ''}">${esc(w)}</button>`).join('')}</div>` : ''}
      ${u.ty && !u.right ? `<div class="typein"><input type="text" id="tType" placeholder="Type the missing words (optional)" value="${esc(u.typed || '')}" aria-label="Your answer"><button class="btn sm pri" data-a="tCheckTyped" data-st="${st}">Check</button></div>` : ''}
      ${u.right ? `<div class="okbox">✓ ${u.accepted ? 'Accepted' : 'Correct'}: <b>${esc(t.a)}</b></div>` : (u.wrong || []).length ? '<div class="warnbox">Not quite — try again!</div>' : ''}`;
  }
  if (t.f === 'fix') {
    return `<div class="kick">Find the mistake · ${esc(L.c5.r3[0])}</div><div class="task-q">❌ <span style="text-decoration:wavy underline rgba(255,122,122,.8)">${esc(t.q)}</span></div>${live}
      <div class="ctrls">${ro ? '' : `<button class="btn sm ${u.hint ? 'y' : ''}" data-a="tHint" data-st="${st}">💡 Hint</button><button class="btn sm ok" data-a="tAccept" data-st="${st}" ${u.right ? 'disabled' : ''}>✓ Accept</button><button class="btn sm ${u.revealed ? 'y' : ''}" data-a="tReveal" data-st="${st}">${u.revealed ? '🙈 Hide answer' : '👁 Reveal answer'}</button>`}</div>
      ${u.hint && !ro ? `<div class="reveal-box">💡 Look at the expression <b>“${esc(A.vocab(t.tag).w)}”</b>.</div>` : ''}
      ${show ? `<div class="okbox">✓ ${A.hl(t.a)}</div>` : ''}`;
  }
  if (t.f === 'who') {
    const wr = u.wrong || [];
    return `<div class="task-q">${esc(t.q)}</div>${live}
      <div class="whoopts">${L.chars.map(w => `<button class="whoopt ${(u.right && u.pick === w) || ((u.revealed || ro) && w === t.a) ? 'right' : wr.includes(w) ? 'wrong' : ''}" data-a="tPick" data-st="${st}" data-v="${w}" ${ro ? 'disabled' : ''} style="--ac:${C(w).color}"><img src="${esc(A.cast(w))}" alt=""><b>${esc(C(w).name)}</b></button>`).join('')}</div>
      <div class="ctrls">${wr.length && !u.right ? `<button class="btn sm" data-a="tTry" data-st="${st}">↺ Try again</button>` : ''}${ro ? '' : `<button class="btn sm ${u.revealed ? 'y' : ''}" data-a="tReveal" data-st="${st}">${u.revealed ? '🙈 Hide answer' : '👁 Reveal answer'}</button>`}${K('trn', '📄 Transcript')}</div>
      ${u.right ? '<div class="okbox">✓ Correct!</div>' : wr.length ? '<div class="warnbox">Not quite — try again!</div>' : ''}${u.trn ? transcriptOf(t.a) : ''}`;
  }
  if (t.f === 'open') {
    const w = t.k[0];
    return `<div class="row nw">${A.avatar(w, 'l')}<div class="task-q grow">${esc(t.q)}</div></div>${live}<p class="sup">🎙 Answer aloud.</p>
      <div class="ctrls">${ro ? '' : `<button class="btn sm ok" data-a="tAccept" data-st="${st}" ${u.right ? 'disabled' : ''}>✓ Accept</button><button class="btn sm ${u.revealed ? 'y' : 'pri'}" data-a="tReveal" data-st="${st}">${u.revealed ? '🙈 Hide answer' : '👁 Reveal answer'}</button>`}${K('trn', '📄 Transcript')}</div>
      ${show ? `<div class="okbox">✓ ${esc(t.a)}</div>` : ''}${u.trn ? transcriptOf(w) : ''}`;
  }
  return '';
}
function transcriptOf(w) { const b = A.branch(w); return `<div class="reveal-box"><div class="kick">${esc(C(w).name)} · ${esc(b.short)}</div>${A.hl(b.transcript)}</div>`; }

/* ── вибір наступного учня (CHOOSE NEXT STUDENT / вимкнена ротація) ── */
function picker(st) {
  const e = E(), pend = e.pendingFor(st); const min = Math.min(...pend.map(p => e.doneOf(st, p.sid).length));
  const list = [...new Set(pend.filter(p => e.doneOf(st, p.sid).length === min).map(p => p.sid))];
  return `<div class="card tight rv"><div class="kick">Who’s next? (hasn’t answered in this round)</div><div class="row mt0">${list.map(sid => `<button class="btn sm" data-a="tGive" data-st="${st}" data-sid="${sid}">${esc(e.nameOf(sid))}</button>`).join('')}
    <button class="btn sm y" data-a="wheel" data-mode="student">🎡 Spin the wheel</button></div></div>`;
}
A.act.tGive = el => {
  const st = el.dataset.st, sg = stageOf(st), e = E(), c = e.current(sg.key, st);
  if (c && !S().ui['pick-' + st]) { /* учень щойно відповів і передає хід */ const u = tui(st); e.complete(sg.key, st, c.tid, u.revealed && !u.right ? 'help' : 'ok'); hist(st).push(c.tid); }
  const p = e.pendingFor(st).find(x => x.sid === el.dataset.sid);
  if (p) e.setCurrent(sg.key, st, p.sid, p.tid);
  S().ui['pick-' + st] = false; S().tui[st] = {}; A.save(); A.sfx('tick'); A.draw();
};

/* ── кінець етапу: історія + перехід ── */
const TRANS = {
  warmup: { lines: () => L.c2.warmup.end, btn: L.c2.warmup.button, mark: 'warmup', go: 'c3-idea' },
  vocab: { lines: () => [], btn: 'LISTEN TO THE MESSAGES 🎧', mark: 'vocab', go: 'c6-pre', big: L.c5.end },
  listening: { lines: () => L.c6.end, btn: 'WHAT ABOUT YOU? ▶', mark: 'listening', go: 'c7-profile', post: L.c6.post },
  speaking: { lines: () => L.c7.end, btn: 'PLAN NEXT SATURDAY ▶', mark: 'speaking', go: 'c8-mission' }
};
function donePanel(st) {
  const tr = TRANS[st], r = E().results(st), early = S().ui['end-' + st] && E().pendingFor(st).length;
  return `<div class="task done-panel"><div class="kick">${esc(stageOf(st).name)} ${early ? '· ended early' : '· complete'}</div>
    <div class="h-1">${early ? `${r.completed} tasks done · ${E().pendingFor(st).length} not finished` : `All ${r.done} tasks done ✓`}</div>
    ${tr.post ? `<div class="row" style="justify-content:center">${A.revBtn('post-' + st, 'Optional post-listening questions')}${A.isRev('post-' + st) ? tr.post.map(q => `<span class="chip">${esc(q)}</span>`).join('') : ''}</div>` : ''}
    ${st === 'vocab' ? `<div class="row" style="justify-content:center"><button class="btn sm" data-a="mistakes">Optional round · Find the mistake</button></div>` : ''}
    <div class="col w-m" style="margin:0 auto;gap:.4rem">${tr.lines().map((l, i) => A.msg(l, 50 + i)).join('')}</div>
    ${tr.big ? `<div class="h-q" style="margin:.6rem 0">🔔 ${esc(tr.big)}</div>` : ''}
    <div><button class="btn pri big cta" data-a="tTrans" data-st="${st}">${esc(tr.btn)}</button></div>
    ${early ? `<p class="tiny tch">Unfinished tasks are not marked as done. <button class="btn xs" data-a="tResume" data-st="${st}">Resume the stage</button></p>` : ''}</div>`;
}
A.act.tTrans = el => { const st = el.dataset.st, tr = TRANS[st]; A.markDone(tr.mark); A.go(tr.go); };
A.act.tResume = el => { S().ui['end-' + el.dataset.st] = false; A.save(); A.draw(); };
A.act.mistakes = () => {
  A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.8rem">Optional round · Find the mistake</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="col mt">${L.banks.mistakes.map((t, i) => `<div class="row nw" style="padding:.4rem 0;border-bottom:1px dashed rgba(16,24,40,.15)"><b>${i + 1}.</b><span class="grow">❌ ${esc(t.q)}</span><span hidden style="color:#1D8A5A;font-weight:800">✓ ${esc(t.a)}</span><button class="btn xs" onclick="this.previousElementSibling.hidden=false;this.remove()">Reveal</button></div>`).join('')}</div>`, { label: 'Find the mistake' });
};

/* ── фабрика екранів-завдань ── */
function taskScreen(st, label, intro) {
  return {
    render() {
      const tv = (S().tview || {})[st];
      if (tv != null && hist(st)[tv]) {
        const tid = hist(st)[tv], t = E().task(st, tid), d = (E().state.done[st] || {})[tid] || {};
        const c = { sid: d.sid, tid, t };
        return `<div class="scr"><div class="task card">${head(st, c, label + ' · review')}${st === 'speaking' ? speakBody(c, true) : body(st, c, true)}
          <div class="ctrls"><span class="chip">${d.res === 'skip' ? 'Skipped' : d.res === 'help' ? 'Done with help' : 'Done'}</span><span class="sep"></span>
          <button class="btn sm" data-a="tPrev" data-st="${st}" ${tv > 0 ? '' : 'disabled'}>◀ Earlier</button><button class="btn pri" data-a="tBack" data-st="${st}">Back to the current task ▶</button></div></div></div>`;
      }
      const c = curTask(st);
      if (!c) return `<div class="scr">${donePanel(st)}</div>`;
      if (S().ui['pick-' + st]) return `<div class="scr"><div class="task">${intro ? intro() : ''}${picker(st)}</div></div>`;
      const inner = st === 'speaking' ? speakBody(c) : `<div class="task card">${head(st, c, label)}${body(st, c)}
        <div class="ctrls"><button class="btn sm ghost tch" data-a="tSkip" data-st="${st}">↷ Skip task</button>${st !== 'warmup' ? `<button class="btn sm ghost tch" data-a="tReplace" data-st="${st}">⟳ Replace task</button>` : ''}<span class="sep"></span>
          <button class="btn pri" data-a="tNext" data-st="${st}">Next student ▶</button></div></div>`;
      return `<div class="scr">${intro ? intro() : ''}${inner}</div>`;
    },
    after() { const i = document.getElementById('tType'); if (i) i.onkeydown = e => { if (e.key === 'Enter') A.act.tCheckTyped({ dataset: { st } }); }; if (st === 'listening') S().listenStarted = true; },
    onNext() {
      if ((S().tview || {})[st] != null) { A.act.tBack({ dataset: { st } }); return true; }
      if (S().ui['pick-' + st]) { A.toast('Choose the next student'); return true; }
      const c = curTask(st);
      if (c) { finish(st); return true; }
      A.act.tTrans({ dataset: { st } }); return true;
    },
    onSpace() { const c = curTask(st); if (!c) return false; const u = tui(st); if (['mcq', 'gap', 'fix', 'who', 'open'].includes(c.t.f) && !u.revealed && !u.right) { u.revealed = true; A.save(); A.draw(); return true; } if (st === 'speaking') { u.sup = !u.sup; A.save(); A.draw(); return true; } return false; },
    nextLabel() { const c = curTask(st); return (S().tview || {})[st] != null ? 'Back to task ▶' : c ? 'Next student ▶' : TRANS[st].btn; },
    answerKey() {
      const c = curTask(st); if (!c) return ''; const t = c.t;
      if (t.f === 'mcq') return `<b>${'ABC'[t.a]}. ${esc(t.o[t.a])}</b> — ${esc(t.ex)}`;
      if (t.f === 'gap') return `<b>${esc(t.a)}</b>`;
      if (t.f === 'fix') return `<b>${esc(t.a)}</b>`;
      if (t.f === 'who') return `<b>${esc(C(t.a).name)}</b>${t.br ? '' : ''}`;
      if (t.f === 'open') return `<b>${esc(t.a)}</b>`;
      if (t.f === 'speak') return `Example: <i>${esc(t.ex)}</i>`;
      return 'Open question — any reasonable answer.';
    },
    teacherExtra() { const c = curTask(st); return c ? `<p class="tiny">Now: ${esc(E().nameOf(c.sid))}${c.t.br ? ' · branch ' + esc(c.t.br) : ''}${c.t.tag && A.vocab(c.t.tag) ? ' · target: ' + esc(A.vocab(c.t.tag).w) : ''}</p>
      <div class="row"><button class="btn xs" data-a="tSkip" data-st="${st}">↷ Skip task</button>${st !== 'warmup' ? `<button class="btn xs" data-a="tReplace" data-st="${st}">⟳ Replace task</button>` : `<button class="btn xs" data-a="tReplace" data-st="${st}">⟳ Replace question</button>`}<button class="btn xs" data-a="tPrev" data-st="${st}">◀ Previous task</button><button class="btn xs" data-a="wheel" data-mode="student">🎡 Random student</button><button class="btn xs bad" data-a="endStage" data-st="${st}">End stage</button></div>` : ''; }
  };
}

/* ── Speaking Card ── */
function speakBody(c, ro) {
  const t = c.t, u = ro ? {} : tui('speaking'), name = E().nameOf(c.sid), s = stats('speaking', c);
  const K = (k, label) => `<button class="btn sm ${u[k] ? 'y' : ''}" data-a="tTog" data-st="speaking" data-k="${k}">${esc(label)}</button>`;
  const live = A.taskLive.speaking && A.taskLive.speaking.tid === t.id ? `<div class="livebox">📱 ${esc(name)} is ready to answer</div>` : '';
  return `<div class="speak-card"><div class="art" aria-hidden="true">${t.img}</div>
    <div class="card col" style="gap:.6rem">${head('speaking', c, 'Speaking')}
      <div class="task-q">${esc(t.q)}</div>${live}
      <div><div class="kick">Try to use</div><div class="use mt0">${t.use.map(id => `<span>${esc(A.vocab(id).w)}</span>`).join('')}</div></div>
      <div class="ctrls">${K('sup', '🧩 Speaking support')}${K('ex', '💡 Example answer')}${K('fu', '💬 Follow-up question')}${ro ? '' : '<button class="btn sm" data-a="tTimer">⏱ 45 s</button>'}</div>
      ${u.sup ? `<div class="reveal-box"><div class="kick">Start your answer</div><div class="row mt0">${L.c7.start.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div><div class="kick mt0">Give more details</div><div class="row mt0">${L.c7.more.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></div>` : ''}
      ${u.ex || ro ? `<div class="reveal-box">💡 ${A.hl(t.ex)}</div>` : ''}
      ${u.fu ? `<div class="reveal-box"><div class="kick">Ask a friend</div><div class="row mt0">${L.c7.peer.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></div>` : ''}
      ${ro ? '' : `<div class="ctrls"><button class="btn sm ghost tch" data-a="tSkip" data-st="speaking">↷ Skip</button><button class="btn sm ghost tch" data-a="tReplace" data-st="speaking">⟳ Replace</button><span class="sep"></span>
        ${s.left > 1 ? `<button class="btn sm" data-a="tTog" data-st="speaking" data-k="pass">👉 CHOOSE NEXT STUDENT</button><button class="btn sm y" data-a="wheelPass">🎡 SPIN THE WHEEL</button>` : ''}<button class="btn pri" data-a="tNext" data-st="speaking">Next student ▶</button></div>
      ${u.pass ? passList(c) : ''}`}</div></div>`;
}
function passList(c) {
  const e = E(), st = 'speaking', pend = e.pendingFor(st).filter(p => p.sid !== c.sid);
  const myDone = e.doneOf(st, c.sid).length + 1;
  let list = [...new Set(pend.filter(p => e.doneOf(st, p.sid).length < myDone).map(p => p.sid))];
  if (!list.length) list = [...new Set(pend.map(p => p.sid))];
  return `<div class="reveal-box"><div class="kick">${esc(e.nameOf(c.sid))}, pass the turn to someone who hasn’t answered yet:</div><div class="row mt0">${list.map(sid => `<button class="btn sm" data-a="tGive" data-st="speaking" data-sid="${sid}">${esc(e.nameOf(sid))}</button>`).join('')}</div></div>`;
}
A.act.tTimer = () => A.timerStart(45, 'Speaking');
A.act.wheelPass = () => { /* поточний учень відповів — колесо вибирає серед тих, хто ще не відповідав */
  const st = 'speaking', sg = stageOf(st), e = E(), c = e.current(sg.key, st); if (c) { const u = tui(st); e.complete(sg.key, st, c.tid, u.revealed && !u.right ? 'help' : 'ok'); hist(st).push(c.tid); S().tui[st] = {}; S().ui['pick-' + st] = true; A.save(); A.draw(); }
  S().wheel.mode = 'student'; S().wheel.removed.student = {}; A.save(); A.act.wheel();
};

/* ── вступи етапів (одна компактна смуга над карткою) ── */
const warmIntro = () => `<div class="row w-m" style="justify-content:center">${A.msg(L.c2.warmup.intro, 5, { noReader: false })}<span class="chip">${L.c2.warmup.instructions.map(esc).join(' · ')}</span></div>`;
const listenIntro = () => `<div class="row w-m" style="justify-content:center"><span class="kick">Who said what?</span><span class="chip">🎧 ${L.chars.map(w => A.branch(w).icon + ' ' + esc(C(w).name)).join(' · ')}</span><button class="btn xs tch" data-a="goto" data-id="c6-voice">↺ Listen again</button></div>`;
const speakIntro = () => `<div class="row w-m" style="justify-content:center"><span class="chip">${L.c7.instructions.map(esc).join(' · ')}</span></div>`;

A.SCR['c2-warmup'] = taskScreen('warmup', 'Warm-up · Saturday Check', warmIntro);
A.SCR['c5-vocab'] = taskScreen('vocab', 'Vocabulary Challenge', null);
A.SCR['c6-who'] = taskScreen('listening', 'Listening', listenIntro);
A.SCR['c7-cards'] = taskScreen('speaking', 'Speaking', speakIntro);
})();

/* ═════════════ LIVE: відповідь з пристрою учня (лише власник поточного завдання) ═════════════ */
(function () {
const A = window.APP, L = A.L, E = () => A.eng;
const norm = s => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();
A.liveAnswer = (st, sid, tid, v) => {
  const sg = A.STAGES.find(s => s.id === st); if (!sg || A.S.ui['end-' + st]) return false;
  const c = E().current(sg.key, st); if (!c || c.sid !== sid || c.tid !== tid) return false;
  const t = c.t; A.S.tui = A.S.tui || {}; const u = (A.S.tui[st] = A.S.tui[st] || { tid }); if (u.right) return false;
  let label = String(v == null ? '' : v).slice(0, 200);
  if (t.f === 'mcq') { const i = +v; if (!Number.isInteger(i) || t.o[i] == null) return false; label = 'ABC'[i] + '. ' + t.o[i]; if (i === t.a) { u.right = true; u.pick = String(i); } else u.wrong = (u.wrong || []).concat(String(i)); }
  else if (t.f === 'who') { if (!L.chars.includes(v)) return false; label = L.cast[v].name; if (v === t.a) { u.right = true; u.pick = v; } else u.wrong = (u.wrong || []).concat(v); }
  else if (t.f === 'gap') { if (!label.trim()) return false; u.fill = label; const a = norm(t.a), b = norm(label); if (a === b || a.replace(/^the /, '') === b.replace(/^the /, '')) u.right = true; else u.wrong = (u.wrong || []).concat(label); }
  else if (t.f === 'speak') label = 'ready';
  else if (!label.trim()) return false;
  A.taskLive[st] = { tid, sid, val: label }; A.save(); return true;
};
A.liveTaskView = () => {
  const sc = A.cur(), sg = A.STAGES.find(s => s.screen === sc.id); if (!sg || A.S.ui['end-' + sg.id] || A.S.ui['pick-' + sg.id] || (A.S.tview || {})[sg.id] != null) return null;
  const c = E().current(sg.key, sg.id); if (!c) return null;
  const t = c.t, u = ((A.S.tui || {})[sg.id]) || {};
  const v = { st: sg.id, id: t.id, sid: c.sid, f: t.f, q: t.q, res: u.right ? 'right' : (u.wrong || []).length ? 'wrong' : null, locked: !!A.S.liveLock };
  if (t.f === 'mcq') v.o = t.o.map((x, i) => ({ i, t: x }));
  if (t.f === 'who') v.o = L.chars.map(w => ({ i: w, t: L.cast[w].name }));
  if (t.f === 'gap') { v.who = (L.cast[t.who] || {}).name || ''; v.bank = L.vocab.some(x => norm(x.w) === norm(t.a)) ? L.vocab.map(x => /^[A-Z]/.test(t.a) ? x.w[0].toUpperCase() + x.w.slice(1) : x.w) : null; }
  if (t.f === 'speak') { v.use = t.use.map(id => A.vocab(id).w); v.sup = L.c7.start; }
  if (t.f === 'q') v.sup = L.c2.warmup.support;
  return v;
};
})();
