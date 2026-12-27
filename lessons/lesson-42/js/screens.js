/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · ЕКРАНИ: Teacher Setup · Chapter 1–6
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L42K;
const { L, B, CFG, eng, STAGES, VIEWS, ACT, $, $$, esc, fmt, plain, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, next, rerender, sfx, readerChip, stageOf, wordOf, mmss } = K;
const S = () => K.S();

/* ═════════ спільні компоненти ═════════ */
function ccq(key, list) {
  return `<div class="ccq">${list.map((c, i) => `<div class="ccq-row"><span>${esc(c.q)}</span>${revealBtn(key + ':q' + i, 'Answer', 'eye', { cls: 'xs' })}${revealBox(key + ':q' + i, `<b>${esc(c.a)}</b>`, 'inl')}</div>`).join('')}</div>`;
}
const face = (who, cls) => `<span class="av ${cls || ''}" style="--cc:${L.cast[who].color}">${img(L.cast[who].face, { cls: 'avi', eager: true })}</span>`;
const line = id => S().line[id] || 0;
const setLine = (id, n) => { S().line[id] = n; save(); };
const formTag = (g, big) => `<span class="ft ft-${g} ${big ? 'big' : ''}">${K.GF[g]}</span>`;
/* екран із кроками: Next відкриває наступний крок, Back повертає */
function steps(id, n, view, opt) {
  opt = opt || {}; const N = () => typeof n === 'function' ? n() : n, at = () => Math.min(line(id), N() - 1);
  VIEWS[id] = Object.assign({
    render: () => view(at()),
    next: () => { const i = at(); if (opt.leave && opt.leave(i) === false) return false; if (i < N() - 1) { setLine(id, i + 1); rerender(); return false; } },
    prev: () => { const i = at(); if (i > 0) { setLine(id, i - 1); rerender(); return false; } },
    nextLabel: () => opt.label ? opt.label(at()) : at() < N() - 1 ? 'Next' : 'Continue'
  }, opt.extra || {});
}

/* ── кіносцена: кадр на весь екран, репліка як субтитр ── */
function film(id, lines, opt) {
  opt = opt || {}; const n = lines.length, i = Math.min(line(id), n - 1), x = lines[i], c = x.who && L.cast[x.who], last = i === n - 1;
  return `<section class="film ${c ? '' : 'nar'}"><div class="film-bg">${img(x.still, { cls: 'bgimg', eager: true })}</div><div class="film-in">
    <div class="cap">${c ? `<div class="cap-h">${face(x.who)}<b>${esc(c.name)}</b>${readerChip(id + ':' + i, 'Read aloud')}</div>` : ''}<p aria-live="polite">${fmt(x.t)}</p></div>
    <div class="row wrap"><button class="btn sun xl" data-a="next"><span>${esc(last ? opt.btn || 'Continue' : 'Next line')}</span>${icon('next')}</button></div></div></section>`;
}
Object.keys(L.bridges).forEach(id => steps(id, 1, () => film(id, [L.bridges[id]])));

function optionalAdd(stId) {
  return `<details class="optd tch"><summary>${icon('plus')} Add an optional task</summary><div class="row wrap">${eng.active().map(s => `<button class="btn ghost sm" data-a="addExtra" data-st="${stId}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div></details>`;
}
/* бракує унікальних завдань → три варіанти для вчителя */
const shortBox = (stId, inTable) => { const sh = eng.shortage(stId), f = eng.fits(stId); if (!sh) return '';
  return `<div class="short"><span class="warnt">${sh} more unique task${sh > 1 ? 's' : ''} needed: ${eng.need(stId)} planned, ${eng.capacity(stId)} in the bank. Nothing is repeated without your permission.</span><div class="row wrap">${f && f < eng.target(stId) ? `<button class="btn ghost xs" data-a="fitMult" data-st="${stId}">Reduce to ×${f}</button>` : ''}<button class="btn ghost xs" data-a="repeatOn" data-st="${stId}">Allow repeats</button><button class="btn ghost xs" data-a="addCustom" data-st="${stId}">Add your own task</button></div></div>`; };

/* ── оболонка індивідуального завдання ── */
function taskShell(stId, inner, opts) {
  opts = opts || {};
  const st = stageOf(stId), c = eng.current(stId), sm = eng.stageSummary(stId), hist = (S().eng.hist[stId] || []).length;
  if (!c) {
    const none = !sm.done;
    return `<div class="tk empty">${none ? '' : icon('check', 'bigok')}<h2>${none ? 'No tasks are waiting here' : esc(opts.doneTitle || 'Everybody has answered!')}</h2><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button>
      <div class="aft"><div class="tch">${shortBox(stId)}</div><div class="row wrap center">${hist ? `<button class="btn ghost sm" data-a="tUndo" data-st="${stId}">${icon('undo')}<span>Back to the last task</span></button>` : ''}${optionalAdd(stId)}</div></div></div>`;
  }
  eng.markShown(stId);
  const pos = sm.done + 1, tot = sm.done + sm.left, r = opts.round && opts.round(c.t);
  return `<div class="tk ${opts.cls || ''}" data-tid="${c.tid}">
    <div class="tk-top"><b class="tk-name">${esc(c.name)}</b>${r ? `<span class="kind">${esc(r)}</span>` : ''}<span class="tk-n">${c.x ? 'Optional · ' : ''}${pos} / ${tot}</span><i class="tk-bar"><em style="width:${100 * sm.done / tot}%"></em></i></div>
    ${inner(c.t, c)}
    ${opts.bare ? '' : `<div class="tk-ctl" role="group" aria-label="Task controls">
      <button class="btn ghost sm" data-a="tUndo" data-st="${stId}" ${hist ? '' : 'disabled'}>${icon('prev')}<span>Previous</span></button>
      <button class="btn ok" data-a="tDone" data-st="${stId}">${icon('check')}<span>${esc(opts.doneLabel || 'Done')}</span></button>
      <button class="btn ghost sm" data-a="tSkip" data-st="${stId}">${icon('skip')}<span>Skip</span></button>
      <span class="tk-more tch"><button class="btn ghost sm" data-a="tLater" data-st="${stId}" title="Another student goes first">${icon('clock')}<span>Later</span></button><button class="btn ghost sm" data-a="tReplace" data-st="${stId}" title="Another task for this student">${icon('shuffle')}<span>Other task</span></button><button class="btn ghost sm" data-a="tReassign" data-st="${stId}" title="Choose who answers">${icon('users')}<span>Reassign</span></button></span>
    </div>`}</div>`;
}
/* останнє завдання етапу → одразу наступний екран */
function afterTask(st) { const sc = K.curScreen(); if (sc.eng === st && !eng.queue(st).length && !eng.shortage(st)) next(); else rerender(); }
Object.assign(ACT, {
  tDone: el => { eng.complete(el.dataset.st, 'ok'); sfx('ok'); afterTask(el.dataset.st); },
  tSkip: el => { eng.complete(el.dataset.st, 'skip'); afterTask(el.dataset.st); },
  tLater: el => { if (!eng.later(el.dataset.st)) toast('Nobody else is waiting here', 'warn'); rerender(); },
  tReplace: el => { const id = eng.replace(el.dataset.st); if (!id) toast('No other unused task in this bank', 'warn'); save(); rerender(); },
  tUndo: el => { const t = eng.undo(el.dataset.st); if (!t) toast('This is the first task', 'warn'); save(); rerender(); },
  tReassign: el => { const st = el.dataset.st, c = eng.current(st);
    const m = modal(`<h2>Who answers?</h2><p class="muted">Turns are swapped, so everybody still has the same number of tasks.</p><div class="row wrap">${eng.active().map(s => `<button class="btn ${c && c.sid === s.id ? 'pri' : 'ghost'}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div>`, { label: 'Reassign' });
    $$('[data-sid]', m).forEach(b => { b.onclick = () => { eng.reassign(st, b.dataset.sid); closeModal(); rerender(); }; }); },
  fitMult: el => { const st = el.dataset.st; eng.setMult(st, eng.fits(st)); rerender(); },
  repeatOn: el => { const st = el.dataset.st, on = !S().eng.repeat[st]; eng.allowRepeat(st, on); toast(on ? 'Repeats are allowed when the bank is finished' : 'Repeats are off'); rerender(); },
  addCustom: el => { const st = el.dataset.st, own = S().eng.custom[st] || [];
    const m = modal(`<h2>Add your own task</h2><p class="muted">${esc(stageOf(st).name)} · saved for this group</p><label class="lab">Question or sentence <textarea id="cuQ" rows="2" maxlength="300" data-focus></textarea></label><label class="lab">Answer (optional) <input class="inp" id="cuA" maxlength="300"></label>
      ${own.length ? `<ul class="own">${own.map(t => `<li><span>${esc(t.q)}</span>${eng.isDone(st, t.id) ? '<em class="muted sm">used</em>' : `<button class="ib xs" data-del="${t.id}" aria-label="Delete this task">${icon('trash')}</button>`}</li>`).join('')}</ul>` : ''}
      <div class="row end"><button class="btn ghost" data-a="mclose">Close</button><button class="btn pri" id="cuOk">Add task</button></div>`, { label: 'Add your own task', onClose: () => rerender() });
    $('#cuOk', m).onclick = () => { if (!eng.addCustom(st, { q: $('#cuQ', m).value, a: $('#cuA', m).value })) return toast('Write a question first', 'warn'); toast('Your task is in the bank', 'ok'); ACT.addCustom(el); };
    $$('[data-del]', m).forEach(b => { b.onclick = () => { eng.removeCustom(st, b.dataset.del); ACT.addCustom(el); }; }); }
});

/* ── тіло завдання: mc — вибір · open — усно ── */
const ansOf = t => t.pa || t.a || '';
function body(st, t, c, opt) {
  opt = opt || {}; const s = S(), id = c.tid, k = st + ':' + id, on = isOn(k + ':a'), fb = s.settings.autofb, p = s.pick[id], hit = t.o && p != null && t.o[p] === t.a, solved = fb && hit, fin = on || solved, own = !!t.pa || t.custom;
  const gap = fin ? `<b class="fill">${esc(t.a)}</b>` : '<span class="blank">&nbsp;</span>';
  let q;
  if (t.rd > 1) { const two = t.fix ? [t.q] : t.q.match(/[^.]+\./g).map(x => x.trim());
    q = `<div class="merge ${on ? 'on' : ''} ${t.fix ? 'fix' : ''}">${two.map((x, i) => `<p class="situ" style="--n:${i}">${esc(x)}</p>`).join(t.fix ? '' : '<i aria-hidden="true">+</i>')}</div>`; }
  else q = `<p class="situ">${esc(t.q).replace('___', gap)}</p>`;
  return `<div class="tb">${t.task || t.custom ? `<span class="kind">${esc(t.task || 'Your teacher’s question')}</span>` : ''}${t.ctx ? `<p class="ctx">${fmt(t.ctx)}</p>` : ''}${opt.q ? opt.q(t) : q}
    ${t.o ? `<div class="opts n${t.o.length} ${Math.max(...t.o.map(o => o.length)) < 26 ? 'shortr' : ''}">${t.o.map((o, i) => `<button class="opt ${fin ? (o === t.a ? 'ok' : 'dim') : p === i ? (fb ? 'no' : 'sel') : ''}" data-a="oPick" data-st="${st}" data-id="${id}" data-i="${i}">${fin && o === t.a ? icon('check') : `<i>${'ABC'[i]}</i>`}<span>${esc(o)}</span></button>`).join('')}</div>` : ''}
    <div class="row wrap">${K.hintFor(t) && !t.o ? revealBtn(k + ':h', 'Hint', 'bulb', { hot: 'h' }) : ''}${ansOf(t) ? revealBtn(k + ':a', own ? 'Show Example' : 'Reveal Answer', 'eye', { hot: 'a', off: own ? 'Hide Example' : 'Hide Answer' }) : ''}${t.why && fin ? revealBtn(k + ':w', 'Explanation', 'help', { hot: 'h' }) : ''}${opt.extra ? opt.extra(t) : ''}</div>
    ${revealBox(k + ':h', t.use ? `<div class="chips"><span class="muted">Useful vocabulary</span>${t.use.map(chip).join('')}</div>` : `<p>${t.g ? formTag(t.g) + ' ' : ''}${esc(K.hintFor(t))}</p>`, 'hint')}
    ${t.why && fin ? revealBox(k + ':w', `<p>${esc(t.why)}</p>`, 'hint') : ''}
    ${on && !t.o ? `<div class="rvbox ans"><p class="big">${fmt(ansOf(t))}</p>${own ? '<p class="muted sm">One possible answer. Your idea can be different.</p>' : ''}</div>` : ''}</div>`;
}
const chip = w => `<button class="chip" data-a="wordPeek" data-w="${w}">${esc(wordOf(w).w)}</button>`;
Object.assign(ACT, {
  oPick: el => { const s = S(), t = eng.task(el.dataset.st, el.dataset.id), i = +el.dataset.i, ok = t.o[i] === t.a; if (isOn(el.dataset.st + ':' + el.dataset.id + ':a')) return; s.pick[el.dataset.id] = i; if (s.settings.autofb) { sfx(ok ? 'ok' : 'no'); if (!ok) toast('Not yet. Try again!', 'warn'); } save(); rerender(); },
  wordPeek: el => { const w = wordOf(el.dataset.w); modal(`<h2>${esc(w.w)}</h2><p class="lead">${esc(w.def)}</p><p class="big">${esc(w.ex)}</p><p class="muted" lang="uk">${esc(w.ua)}</p>`, { label: w.w }); }
});
const redraw = k => { if (/:a$/.test(k)) rerender(); };

/* ── завдання всередині сцени (Discovery, Reading): іменне, але без окремого екрана ── */
const boundInfo = (st, tid) => { const q = eng.queue(st).find(x => x.tid === tid), d = (S().eng.done[st] || {})[tid]; return { q, d, sid: q ? q.sid : d && d.sid, t: eng.task(st, tid) }; };
function boundBox(st, tid, opt) {
  opt = opt || {}; const { q, d, sid, t } = boundInfo(st, tid), k = st + ':' + tid, on = isOn(k + ':a');
  return `<div class="bq ${d ? 'done' : ''}"><div class="bq-h"><b class="tk-name">${sid ? esc(eng.nameOf(sid)) : 'Everyone'}</b>${q ? `<button class="ib xs tch" data-a="bSwap" data-st="${st}" data-t="${tid}" title="Another student" aria-label="Choose another student">${icon('shuffle')}</button>` : ''}<span class="kind">${esc(t.task || '')}</span></div>
    ${opt.noq ? '' : `<p class="situ">${esc(t.q)}</p>`}
    <div class="row wrap">${t.hint ? revealBtn(k + ':h', 'Hint', 'bulb', { hot: 'h' }) : ''}${revealBtn(k + ':a', 'Reveal Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}${q ? `<button class="btn ok" data-a="bDone" data-st="${st}" data-t="${tid}">${icon('check')}<span>Done</span></button><button class="btn ghost" data-a="bSkip" data-st="${st}" data-t="${tid}">${icon('skip')}<span>Skip</span></button>` : d ? `<span class="tag ok">${icon(d.res === 'skip' ? 'skip' : 'check')} ${d.res === 'skip' ? 'Skipped' : 'Answered'}</span>` : ''}</div>
    ${t.hint ? revealBox(k + ':h', `<p>${t.g ? formTag(t.g) + ' ' : ''}${esc(t.hint)}</p>`, 'hint') : ''}${on ? `<div class="rvbox ans"><p class="big">${fmt(t.a)}</p></div>` : ''}</div>`;
}
/* Next на такому кроці = учень відповів; щоб пропустити, є Skip */
const boundDone = (st, tid) => { if (boundInfo(st, tid).q) { eng.completeTid(st, tid, 'ok'); sfx('ok'); } };
const boundOpen = (st, tid) => !!boundInfo(st, tid).q;
Object.assign(ACT, {
  bDone: () => next(),
  bSkip: el => { eng.completeTid(el.dataset.st, el.dataset.t, 'skip'); next(); },
  bSwap: el => { if (!eng.swapTid(el.dataset.st, el.dataset.t)) toast('Nobody else is here', 'warn'); rerender(); }
});

/* ── голосування: торкнутися варіанта = один голос; Confirm — рішення групи ── */
function choiceView(key, D, opt) {
  opt = opt || {}; const s = S(), v = s.votes[key] || {}, sel = D.o.find(o => o[0] === s.choice[key]), tot = Object.values(v).reduce((a, b) => a + b, 0), max = Math.max(1, ...D.o.map(o => v[o[0]] || 0));
  return `<section class="scr pick"><figure class="pk-ph">${img(D.still, { eager: true })}${opt.tabs || ''}</figure><div class="pk-b"><h1>${esc(D.q)}</h1>
    ${D.st ? `<p class="starter">${fmt(D.st)}</p>` : ''}
    <div class="pk-o">${D.o.map(o => { const n = v[o[0]] || 0, me = sel === o; return `<div class="po ${sel ? me ? 'me' : 'off' : n && n === max ? 'top' : ''}"><button data-a="${sel ? 'chSet' : 'vote'}" data-k="${key}" data-o="${o[0]}"><i>${o[0]}</i><b>${esc(o[1])}</b>${n ? `<u>${n}</u>` : ''}</button>${sel ? '' : `<button class="btn ghost sm" data-a="chSet" data-k="${key}" data-o="${o[0]}">Confirm</button>`}${me ? `<p>${esc(o[2])}</p>` : ''}</div>`; }).join('')}</div>
    <div class="row wrap">${sel ? `<button class="btn pri" data-a="next"><span>${esc(opt.btn || 'Continue')}</span>${icon('next')}</button><button class="btn ghost" data-a="chReset" data-k="${key}">${icon('undo')}<span>Vote again</span></button>` : `<span class="muted">One tap = one vote: ${tot} of ${eng.active().length}</span>${tot ? `<button class="lnk" data-a="voteReset" data-k="${key}">Clear votes</button>` : ''}`}</div></div></section>`;
}
Object.assign(ACT, {
  vote: el => { const s = S(), v = s.votes[el.dataset.k] = s.votes[el.dataset.k] || {}, t = Object.values(v).reduce((a, b) => a + b, 0); if (t >= eng.active().length) return toast('Everybody has voted. Press Confirm next to the group’s choice.', 'warn'); v[el.dataset.o] = (v[el.dataset.o] || 0) + 1; sfx('ping'); save(); rerender(); },
  voteReset: el => { delete S().votes[el.dataset.k]; save(); rerender(); },
  chSet: el => { S().choice[el.dataset.k] = el.dataset.o; sfx('ok'); save(); rerender(); },
  chReset: el => { delete S().choice[el.dataset.k]; delete S().votes[el.dataset.k]; save(); rerender(); }
});

/* ── груповий чат ── */
function chatView(id, list, day) {
  const n = Math.min(line(id) + 1, list.length);
  return `<section class="scr chat"><div class="phone"><header><span class="faces">${Object.keys(L.cast).map(w => face(w, 's')).join('')}</span><div><b>Future Crew</b><em>${esc(day)}</em></div></header><div class="chat-b" aria-live="polite">
    ${list.slice(0, n).map((m, i) => `<div class="cm ${i === n - 1 ? 'new' : ''}" style="--cc:${L.cast[m.who].color}">${face(m.who)}<div><div class="cm-h"><b>${L.cast[m.who].name}</b><time>${m.at}</time>${readerChip(id + ':' + i, 'Read')}</div><p>${fmt(m.t)}</p></div></div>`).join('')}</div>
    ${n < list.length ? `<footer><button class="btn pri" data-a="next">${icon('msg')}<span>Next Message</span></button></footer>` : ''}</div></section>`;
}
const chat = (id, list, day) => steps(id, list.length, () => chatView(id, list, day), { label: i => i < list.length - 1 ? 'Next Message' : 'Next', leave: i => { if (i < list.length - 1) sfx('ping'); } });

/* ═════════ TEACHER SETUP ═════════ */
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const tog = (k, t, d) => `<label class="tog"><input type="checkbox" data-a="suSet" data-k="${k}" ${S().settings[k] ? 'checked' : ''}><i></i><span><b>${t}</b><em>${d}</em></span></label>`;
const numField = (k, t, min, max, step, div) => `<label class="lab tm">${t}<input class="inp" type="number" data-num="${k}" data-div="${div}" min="${min}" max="${max}" step="${step}" value="${S().settings[k] / div}"></label>`;
VIEWS.setup = {
  render: () => {
    const s = S(), bridge = K.bridgeOn(), P = bridge ? window.AKBridge.P : null, preset = s.eng.preset || 'balanced', est = K.estimate(), n = eng.active().length;
    const groups = CFG.GROUPS.concat(K.customGroups());
    const grp = bridge ? `<p class="gline">${icon('link')} <b>Group ${esc(P.groupNumber || '')}</b> <span class="muted">Students and autosave come from Teacher Dashboard.</span></p>`
      : `<div class="gsel">${groups.map(g => `<button class="gpill ${s.group === g.id ? 'on' : ''}" data-a="suGroup" data-g="${esc(g.id)}"><b>${esc(g.label)}</b><em>${esc(g.when || '')}</em></button>`).join('')}<button class="gpill add" data-a="suAddGroup">${icon('plus')}<b>Other</b></button></div>
        <p class="muted sm">Each group keeps its own progress in this browser. For cloud sync, start from <a href="${esc(CFG.DASHBOARD_LAUNCH)}">Teacher Dashboard</a>.</p>`;
    const rows = eng.all().filter(st => st.active || !st.auto).map(st => `<div class="srow ${st.active ? '' : 'off'}"><input type="checkbox" data-a="suPresent" data-sid="${st.id}" ${st.active ? 'checked' : ''} aria-label="${esc(st.name)} is present"><input class="inp" data-sid="${st.id}" value="${st.auto ? '' : esc(st.name)}" placeholder="${esc(st.name)}" maxlength="24" aria-label="Student name"></div>`).join('');
    const mult = STAGES.map(st => { const R = eng.target(st.id);
      return `<tr class="${eng.shortage(st.id) ? 'bad' : ''}"><th>${esc(st.name)}</th><td><span class="step"><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="-1" ${R <= 0 ? 'disabled' : ''} aria-label="Fewer ${esc(st.short)} tasks">${icon('minus')}</button><b>×${R}</b><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="1" ${R >= 3 ? 'disabled' : ''} aria-label="More ${esc(st.short)} tasks">${icon('plus')}</button></span></td><td class="num"><b>${eng.need(st.id)}</b></td><td class="num muted">${eng.avail(st.id).length}</td></tr>
        ${eng.shortage(st.id) ? `<tr class="badr"><td colspan="4">${shortBox(st.id)}</td></tr>` : s.eng.repeat[st.id] ? `<tr class="badr"><td colspan="4" class="muted sm">Repeats are allowed. <button class="lnk" data-a="repeatOn" data-st="${st.id}">Turn off</button></td></tr>` : ''}`; }).join('');
    const res = K.SCREENS.find(x => x.id === (s.resumeAt || 'x'));
    return `<section class="scr setup"><header class="su-head"><div><h1>Teacher Setup</h1><p class="muted">Lesson 42 · ${esc(L.official)} · ${esc(L.title)}</p></div>
        <div class="row wrap">${s.started ? `<span class="muted sm">${res ? esc(res.title) : ''}</span><button class="btn pri xl" data-a="suResume">${icon('play')}<span>Resume Lesson</span></button>` : `<button class="btn pri xl" data-a="suStart">${icon('play')}<span>Start Lesson</span></button>`}</div></header>
      <div class="su-grid"><div class="col">
        <div class="card"><h3>Group</h3>${grp}</div>
        <div class="card"><h3>Students <span class="step big"><button class="ib xs" data-a="suCount" data-d="-1" aria-label="Fewer students">${icon('minus')}</button><b>${n}</b><button class="ib xs" data-a="suCount" data-d="1" aria-label="More students">${icon('plus')}</button></span></h3>
          <div class="slist">${rows}</div><div class="row"><input class="inp" id="suNew" placeholder="Add a student" maxlength="24" aria-label="New student name"><button class="btn ghost sm" data-a="suAdd">${icon('plus')}<span>Add</span></button></div></div>
        </div>
        <div class="card tasks"><h3>Individual tasks</h3><div class="seg">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button class="${preset === p ? 'on' : ''}" data-a="suPreset" data-p="${p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
          <table class="mt"><thead><tr><th>Practice</th><th>Per student</th><th class="num">Total</th><th class="num">In the bank</th></tr></thead><tbody>${mult}</tbody></table>
          <p class="est ${est.min > 30 ? 'warn' : ''}">${icon('clock')}<span><b>≈ ${est.min} min</b> core lesson · ${est.tasks} tasks, ${est.per} per student${est.min > 30 ? '<br>This is longer than 30 minutes. Choose Compact or lower a number to save time.' : ''}</span></p></div>
        <div class="col"><div class="card"><h3>Breakout Mission</h3><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${s.settings.format === k ? 'on' : ''}" data-a="suFormat" data-f="${k}">${t}</button>`).join('')}</div></div>
        <div class="card"><h3>Timers</h3><div class="tms">${numField('coreMin', 'Core lesson, min', 10, 90, 1, 1)}${numField('prepSec', 'Preparation, min', 1, 20, .5, 60)}${numField('presentSec', 'Presentation, s', 20, 300, 5, 1)}${numField('speakSec', 'Speaking, s', 15, 180, 5, 1)}</div></div>
        <div class="card"><h3>Lesson options</h3>${tog('autofb', 'Automatic feedback', 'Off: nobody sees if an answer is right until you press Reveal Answer')}${tog('optional', 'Optional screens in the route', 'Cheat Sheet, Grammar Hunt, Who Did It?, Timeline Challenge')}${tog('videos', 'Videos', 'Two videos, 10 seconds each')}${tog('sound', 'Sound effects', 'Quiet signals')}${tog('motion', 'Animations', 'The day clock, diagrams and transitions')}
          <label class="lab">Kahoot link <input class="inp" id="suKahoot" type="url" placeholder="Not configured" value="${esc(s.settings.kahoot)}"></label></div>
        ${s.started ? `<div class="card"><h3>Saved lesson</h3><div class="row wrap"><button class="btn danger sm" data-a="restartLesson">${icon('trash')}<span>Restart Lesson</span></button>${bridge ? '' : `<button class="btn ghost sm" data-a="newSession">${icon('plus')}<span>Start New Session</span></button>`}</div></div>` : ''}</div></div></section>`;
  },
  bind: root => {
    if (root.dataset.su) return; root.dataset.su = 1;
    root.addEventListener('change', e => { const t = e.target;
      if (t.matches('.slist input.inp')) { eng.rename(t.dataset.sid, t.value); K.draw(false); }
      if (t.dataset.num) { const v = parseFloat(t.value); if (v >= +t.min && v <= +t.max) { S().settings[t.dataset.num] = Math.round(v * +t.dataset.div); save(); } rerender(); }
      if (t.id === 'suKahoot') { const v = t.value.trim(); if (v && !KAHOOT_RE.test(v)) { toast('This is not a Kahoot link (https://…kahoot.it/…)', 'warn'); return; } S().settings.kahoot = v; save(); } });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'suNew') ACT.suAdd(); });
  }
};
const rosterKey = g => 'ak_l42_roster:' + g;
/* імена групи: з цього уроку або з попередніх (39–41) у цьому браузері */
const roster = g => { for (const k of [rosterKey(g), 'ak_l41_roster:' + g, 'ak_l40_roster:' + g, 'ak_l39_roster:' + g]) try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (Array.isArray(v) && v.length) return v.map(x => String(x && x.name || x)); } catch (e) { /* */ } return null; };
Object.assign(ACT, {
  suGroup: el => {
    const g = el.dataset.g, s = S(); if (s.group === g) return;
    const names = roster(g), saved = localStorage.getItem(K.groupKey(g));
    if (!s.group && !s.started && !saved) { s.group = g; if (names && names.length) { eng.setCount(names.length); eng.active().forEach((st, i) => eng.rename(st.id, names[i])); } saveNow(); rerender(); return; }
    saveNow();
    let other = saved;
    if (!other) { const f = K.FRESH(); f.group = g; f.settings = Object.assign({}, s.settings); other = JSON.stringify(f); if (names && names.length) localStorage.setItem('ak_l42_pending', JSON.stringify({ students: names.map(n => ({ name: n, active: true })), preset: s.eng.preset })); }
    K.noSave(); localStorage.setItem(K.KEY, other); location.reload();
  },
  suAddGroup: () => {
    const m = modal(`<h2>Add a group</h2><p class="muted">For a local session. Permanent groups live in Teacher Dashboard.</p><div class="col"><input class="inp" id="ngId" placeholder="Group number, e.g. 650" maxlength="12"><input class="inp" id="ngWhen" placeholder="Schedule (optional)" maxlength="40"></div><div class="row end"><button class="btn pri" id="ngOk">Add group</button></div>`, { label: 'Add group' });
    $('#ngOk', m).onclick = () => { const id = $('#ngId', m).value.trim().replace(/[^\w-]/g, ''); if (!id) return toast('Enter a group number', 'warn'); const list = K.customGroups(); if (!list.concat(CFG.GROUPS).find(x => x.id === id)) list.push({ id, label: 'Group ' + id, when: $('#ngWhen', m).value.trim() }); localStorage.setItem('ak_l42_groups', JSON.stringify(list)); closeModal(); rerender(); };
  },
  suPresent: el => { if (!eng.setActive(el.dataset.sid, el.checked)) toast('Maximum 12 students', 'warn'); rerender(); },
  suCount: el => { const n = eng.active().length + +el.dataset.d; if (n > 12) return toast('Maximum 12 students', 'warn'); eng.setCount(n); rerender(); },
  suAdd: () => { const i = $('#suNew'), v = i && i.value.trim(); if (!v) return; const free = !S().started && eng.active().find(s => s.auto); if (free) eng.rename(free.id, v); else if (!eng.addStudent(v)) return toast('Maximum 12 students', 'warn'); rerender(); setTimeout(() => { const n = $('#suNew'); if (n) n.focus(); }, 20); },
  suPreset: el => { const p = el.dataset.p; if (p === 'custom') { S().eng.preset = 'custom'; save(); } else eng.applyPreset(p); rerender(); },
  suMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + +el.dataset.d); rerender(); },
  suFormat: el => { S().settings.format = el.dataset.f; save(); rerender(); },
  suSet: el => { S().settings[el.dataset.k] = el.checked; save(); K.draw(false); },
  suStart: () => { const s = S(); if (!eng.active().length) return toast('Add at least one student', 'warn'); s.started = true; s.startedAt = Date.now(); K.clockSet(true); if (s.group) localStorage.setItem(rosterKey(s.group), JSON.stringify(eng.active().filter(x => !x.auto).map(x => x.name))); save(); go('c1-invite'); },
  suResume: () => { K.clockSet(true); go(S().resumeAt && S().resumeAt !== 'setup' ? S().resumeAt : 'c1-invite'); },
  /* Lesson Review: розділи, продовження, словник, перезапуск */
  overview: () => { const s = S();
    modal(`<h2>Lesson Review</h2><ol class="ovl">${K.CH.map(p => { const i = K.partInfo(p.k), sc = K.SCREENS.find(x => x.p === p.k); return `<li class="${i.status}"><button data-a="ovGo" data-s="${sc.id}" title="${esc(p.t)}"><i>${p.n}</i><b>${esc(p.t)}</b><em>${p.at ? p.at + ' · ' : ''}${i.label}${i.detail ? ' · ' + i.detail : ''}</em></button></li>`; }).join('')}</ol>
      <div class="row wrap">${s.started ? `<button class="btn pri" data-a="mclose">${icon('play')}<span>Resume Lesson</span></button>` : ''}<button class="btn ghost" data-a="gram">${icon('layers')}<span>Grammar Reference</span></button><button class="btn ghost" data-a="words">${icon('book')}<span>Vocabulary Reference</span></button><button class="btn ghost" data-a="ovGo" data-s="gz">${icon('gamepad')}<span>Game Zone</span></button><a class="btn ghost" href="${esc(CFG.PLATFORM_HOME)}">${icon('home')}<span>All lessons</span></a>${s.started ? `<button class="btn danger" data-a="restartLesson">${icon('trash')}<span>Restart Lesson</span></button>` : ''}</div>`, { wide: true, label: 'Lesson Review' }); },
  ovGo: el => { closeModal(); go(el.dataset.s); }
});

/* ═════════ CHAPTER 1 · THE INVITATION ═════════ */
VIEWS['c1-invite'] = {
  render: () => { const on = isOn('c1-inv'), I = L.invite;
    return `<section class="film inv ${on ? 'open' : ''}"><div class="film-bg">${img('invitation', { cls: 'bgimg', eager: true })}</div>
      <div class="inv-t"><h1>${esc(L.title)}</h1><p>${esc(L.tagline)}</p></div>
      <div class="ph1"><div class="ph1-s">${on ? `<article class="mail"><span class="kick">${esc(I.from)}</span><h2>${esc(I.t)}</h2>${I.p.map(p => `<p>${esc(p)}</p>`).join('')}<div>${readerChip('invite', 'Read aloud')}</div></article>`
      : `<time>08:00</time><button class="notif" data-a="invOpen"><span>${icon('mag')}</span><b>${esc(I.from)}</b><em>You have one new invitation</em></button><button class="btn sun" data-a="invOpen">Open Invitation</button>`}</div></div>
      ${on ? `<div class="inv-q"><div class="row wrap">${revealBtn('c1-inv:q', 'Questions', 'help', { hot: 'h' })}<button class="btn sun" data-a="next"><span>We’re ready!</span>${icon('next')}</button></div>${revealBox('c1-inv:q', ccq('c1-inv', I.q))}</div>` : ''}</section>`; },
  next: () => { if (!isOn('c1-inv')) { ACT.invOpen(); return false; } },
  nextLabel: () => isOn('c1-inv') ? 'Next' : 'Open Invitation'
};
ACT.invOpen = () => { S().reveal['c1-inv'] = true; save(); sfx('ping'); rerender(); };
chat('c1-chat', L.chat1, 'Leo, Mia, Sophie');
['1', '2'].forEach(n => { const v = L.video['v' + n]; VIEWS['c1-video' + n] = {
  render: () => `<section class="scr vid"><h1>${esc(v.t)}</h1>${K.videoBlock('v' + n)}<p class="look">${icon('eye')}<span>${esc(v.look)}</span></p></section>`, bind: root => K.bindVideos(root) }; });
const trio = () => `<div class="trio">${['leo', 'mia', 'sophie'].map(w => `<span style="--cc:${L.cast[w].color}">${img(w, { eager: true })}<b>${L.cast[w].name}</b></span>`).join('')}</div>`;
VIEWS['c1-warm'] = { render: () => `<section class="scr"><h1>First Impressions</h1>${taskShell('warmup', (t, c) => t.custom ? body('warmup', t, c) : `<div class="duo"><figure>${t.img === 'trio' ? trio() : img(t.img, { eager: true })}</figure>${body('warmup', t, c)}</div>`, { doneLabel: 'Next student', doneTitle: 'Great predictions!' })}</section>`, onReveal: redraw };

/* ═════════ CHAPTER 2 · GETTING READY ═════════ */
VIEWS['c2-tools'] = { render: () => `<section class="scr"><h1>The Career Toolkit</h1><p class="lead">Do you remember these expressions from our last lesson? Tap one to check it.</p><div class="tools11">${L.words.map((w, i) => { const on = S().seen[w.id]; return `<button class="tool ${on ? 'on' : ''}" data-a="tool" data-w="${w.id}" style="--n:${i}" aria-expanded="${!!on}"><b>${esc(w.w)}</b>${on ? `<span>${esc(w.def)}</span><em lang="uk">${esc(w.ua)}</em>` : ''}</button>`; }).join('')}<button class="tool more" data-a="words">${icon('book')}<b>Full table with examples</b></button></div></section>` };
ACT.tool = el => { const s = S().seen, w = el.dataset.w; if (s[w]) delete s[w]; else s[w] = 1; save(); rerender(); };
VIEWS['c2-help'] = { render: () => `<section class="scr narrow"><h1>Help Your Friends</h1>${taskShell('vocab', (t, c) => body('vocab', t, c, t.who ? { q: x => `<div class="qt" style="--cc:${L.cast[x.who].color}">${face(x.who, 'l')}<div><b>${L.cast[x.who].name}</b><p>${esc(x.q)}</p></div></div>` } : {}), { doneTitle: 'Your friends are ready!' })}</section>`, onReveal: redraw };

/* ═════════ CHAPTER 3 · MESSAGES FROM THE FUTURE ═════════ */
const stamp = (at, who) => `<span class="stamp"><time>${at}</time><b>${L.cast[who].name}</b><em>${L.cast[who].job}</em></span>`;
const bubble = (who, ps, key) => `<div class="bub" style="--cc:${L.cast[who].color}"><div class="bub-h">${face(who)}<b>${L.cast[who].name}</b>${key ? readerChip(key, 'Read aloud') : ''}</div>${ps.map(p => `<p>${p}</p>`).join('')}</div>`;
/* схеми: накладання дій · причина → наслідок · спершу одне, потім інше */
function diagram(g, u) {
  if (g === 'v3') return `<div class="flow">${[0, 1, 2, 3].map(i => i === 1 ? `<i class="arr" style="--n:1"><em>${esc(u.flow[1])}</em></i>` : i === 2 ? `<span class="who" style="--n:2">${face(u.who, 'l')}<b>${esc(u.flow[2])}</b></span>` : `${i === 3 ? '<i class="arr plain" style="--n:3"></i>' : ''}<span class="box" style="--n:${i}">${esc(u.flow[i])}</span>`).join('')}</div>`;
  if (g === 'hav') return `<div class="seq"><span class="s1"><i>1</i><b>${esc(u.two[0])}</b></span><span class="s2"><i>2</i><b>${esc(u.two[1])}</b></span></div>`;
  if (u.k === 'same') return `<div class="lap"><span class="long"><b>walking around the lab</b></span><span class="short"><b>noticed a robot</b></span><i>time</i></div>`;
  return `<div class="flow">${`<span class="box ing" style="--n:0">${u.k === 'neg' ? 'didn’t know what to do' : 'felt nervous'}</span><i class="arr plain" style="--n:1"><em>so</em></i><span class="who" style="--n:2">${face('leo', 'l')}<b>Leo</b></span><i class="arr plain" style="--n:3"></i><span class="box" style="--n:3">${u.k === 'neg' ? 'asked his mentor' : 'asked for help'}</span>`}</div>`;
}
function gramScene(id, g) {
  const G = L.gram[g], K0 = ['msg', 'cmp', 'rule', 'try'];
  steps(id, 4, i => { const st = K0[i], cut = isOn(id + ':cut') || (G.task && isOn('discovery:' + G.task + ':a'));
    if (st === 'msg') return `<section class="scr split"><figure class="big-ph">${img(G.still0 || G.still, { eager: true })}${stamp(G.at, G.who)}</figure><div class="sp-b">${bubble(G.who, G.msg.map(m => esc(plain(m))), id)}<button class="btn pri xl" data-a="next"><span>Look closer</span>${icon('next')}</button></div></section>`;
    if (st === 'cmp' && G.order) { const o = S().order, ok = o === G.order.right;
      return `<section class="scr split"><figure class="big-ph">${img(G.still, { eager: true })}${stamp(G.at, G.who)}</figure><div class="sp-b"><h1>${esc(G.order.q)}</h1>${ok ? `<div class="seq"><span class="s1"><i>1</i><b>${esc(G.order.o[1])}</b></span><span class="s2"><i>2</i><b>${esc(G.order.o[0])}</b></span></div><p class="ver b">${fmt(G.order.b)}</p>`
        : `<div class="ord">${G.order.o.map((x, k) => `<button class="opt ${o === k ? 'no' : ''}" data-a="order" data-i="${k}"><span>${esc(x)}</span></button>`).join('')}</div>`}
        <div class="row wrap">${revealBtn(id + ':g', 'Guiding questions', 'help', { hot: 'h' })}</div>${revealBox(id + ':g', ccq(id + ':g', G.guide), 'hint')}</div></section>`; }
    if (st === 'cmp') return `<section class="scr narrow cmp"><h1>What’s the difference?</h1><div class="vers ${cut ? 'cutd' : ''}"><div class="ver a"><i>Version A</i><p>${fmt(G.a)}</p></div><div class="ver b"><i>Version B</i><p>${cut ? fmt(G.b) : esc(plain(G.b))}</p></div></div>
      ${G.task ? boundBox('discovery', G.task) : `<div class="row wrap">${revealBtn(id + ':cut', 'Show the change', 'scissors', { hot: 'a', off: 'Hide the change' })}</div>`}
      <div class="row wrap">${revealBtn(id + ':g', 'Guiding questions', 'help', { hot: G.task ? '' : 'h' })}</div>${revealBox(id + ':g', ccq(id + ':g', G.guide), 'hint')}</section>`;
    if (st === 'rule') { const n = S().use[id] || 0, u = G.uses[n], k = id + ':f' + n;
      return `<section class="scr rule r-${g}"><header>${formTag(g, 1)}<h1>${esc(G.name)}</h1></header><p class="lead">${esc(G.rule)}</p>
        <div class="seg">${G.uses.map((x, j) => `<button class="${j === n ? 'on' : ''}" data-a="useTab" data-s="${id}" data-i="${j}">${esc(x.t)}</button>`).join('')}</div>
        <div class="usec"><p class="situ">${fmt(u.s, false)}</p>${diagram(g, u)}<div class="row wrap">${revealBtn(k, 'Full sentence', 'eye', { hot: 'a' })}</div>${revealBox(k, `<p class="big">${esc(u.full)}</p>`, 'ans')}</div>
        <div class="row wrap">${revealBtn(id + ':c', 'Concept check', 'help', { hot: 'h' })}<button class="rv" data-a="gram">${icon('layers')}<span>Cheat Sheet</span></button></div>${revealBox(id + ':c', ccq(id + ':c', G.ccq), 'hint')}</section>`; }
    return `<section class="scr narrow"><h1>${formTag(g, 1)} Your turn</h1>${boundBox('discovery', G.practice)}</section>`;
  }, { leave: i => { const t = i === 1 ? G.task : i === 3 ? G.practice : null; if (t) boundDone('discovery', t); },
    label: i => (i === 1 && G.task && boundOpen('discovery', G.task)) || (i === 3 && boundOpen('discovery', G.practice)) ? 'Done, next' : ['Look closer', 'See the rule', 'Practise', 'Next message'][i],
    extra: { onReveal: k => { if (/:a$|:cut$/.test(k)) rerender(); } } });
}
gramScene('c3-leo', 'ing'); gramScene('c3-mia', 'v3'); gramScene('c3-sophie', 'hav');
Object.assign(ACT, {
  useTab: el => { S().use[el.dataset.s] = +el.dataset.i; save(); rerender(); },
  order: el => { const i = +el.dataset.i, ok = i === L.gram.hav.order.right; S().order = i; sfx(ok ? 'ok' : 'no'); if (!ok) toast('Look at “Having collected…” again', 'warn'); save(); rerender(); }
});

/* ── неправильний підмет: предмет із ногами ── */
const TOON = {
  robot: '<path d="M100 60V42"/><circle cx="100" cy="37" r="5" class="f"/><rect x="58" y="60" width="84" height="88" rx="14" class="f"/><rect x="70" y="76" width="60" height="26" rx="13" class="w"/><circle cx="86" cy="89" r="4.5" class="k"/><circle cx="114" cy="89" r="4.5" class="k"/><path d="M84 122h32M92 122v8M100 122v8M108 122v8"/>',
  laptop: '<rect x="48" y="58" width="104" height="70" rx="8" class="f"/><rect x="57" y="67" width="86" height="52" rx="4" class="w"/><path d="M36 146h128l-12-18H48z" class="f"/><circle cx="84" cy="87" r="4.5" class="k"/><circle cx="116" cy="87" r="4.5" class="k"/><path d="M84 107q5-6 10 0t10 0 10 0"/><path d="M160 52q-8 12 0 16 8-4 0-16zM176 74q-6 9 0 12 6-3 0-12z" class="dp"/>',
  portfolio: '<path d="M80 66V52h40v14"/><rect x="42" y="66" width="116" height="82" rx="10" class="f"/><path d="M42 98h116"/><rect x="90" y="90" width="20" height="16" rx="4" class="w"/><circle cx="76" cy="82" r="4.5" class="k"/><circle cx="124" cy="82" r="4.5" class="k"/><path d="M84 124q16 12 32 0"/>',
  results: '<path d="M54 40h70l24 24v86H54z" class="w"/><path d="M124 40v24h24"/><path d="M70 134v-14M88 134v-24M106 134v-18M124 134v-32" class="t"/><circle cx="84" cy="80" r="13" class="f"/><circle cx="116" cy="80" r="13" class="f"/><path d="M97 80h6"/><circle cx="84" cy="80" r="4" class="k"/><circle cx="116" cy="80" r="4" class="k"/>',
  manual: '<path d="M100 60q-30-14-60-6v90q30-8 60 6 30-14 60-6V54q-30-8-60 6z" class="w"/><path d="M100 60v90"/><circle cx="74" cy="92" r="4.5" class="k"/><circle cx="126" cy="92" r="4.5" class="k"/><path d="M88 120q12-8 24 2"/><path d="M160 24q0-12 12-12t12 11q0 8-12 12v6M172 50v.5" class="q"/>',
  project: '<rect x="44" y="64" width="112" height="84" rx="6" class="f"/><rect x="54" y="74" width="92" height="64" rx="3" class="w"/><circle cx="84" cy="98" r="4.5" class="k"/><circle cx="116" cy="98" r="4.5" class="k"/><path d="M84 114q16 14 32 0"/><path d="M100 12a15 15 0 0 1 8 28v8H92v-8a15 15 0 0 1 8-28zM74 20l-8-5M126 20l8-5M70 36h-9M130 36h9" class="y"/>'
};
const toon = (k, walk) => `<svg class="toon ${walk ? 'walk' : ''}" viewBox="0 0 200 214" aria-hidden="true"><path class="lg a" d="M84 148v46h-16"/><path class="lg b" d="M116 148v46h16"/><path d="M50 108l-24 18M150 108l24 18"/>${TOON[k]}</svg>`;
steps('c3-subject', 3, i => { const J = L.subject, w = S().walker;
  if (i === 0) return `<section class="scr subj"><div class="sb-l">${bubble('leo', [esc(J.wrong)], 'c3-subject')}<h1>${esc(J.q)}</h1><div class="opts n2">${J.o.map((o, k) => `<button class="opt ${w === k ? k ? 'ok' : 'no' : w === 1 ? 'dim' : ''}" data-a="walker" data-i="${k}"><span>${esc(o)}</span></button>`).join('')}</div>
      ${w === 0 ? '<p class="lead">That’s what the sentence says! But is it true?</p>' : w === 1 ? '<p class="lead">Right. Leo was walking, but the sentence says that the robots were.</p>' : ''}<div class="row wrap">${revealBtn('c3-subject:g', 'Guiding questions', 'help', { hot: 'h' })}</div>${revealBox('c3-subject:g', ccq('c3-subject:g', J.guide), 'hint')}</div>
      <figure class="sb-r ${w === 1 ? 'calm' : ''}">${toon('robot', 1)}${toon('robot', 1)}${toon('robot', 1)}</figure></section>`;
  if (i === 1) return `<section class="scr narrow"><h1>Fix the message</h1>${boundBox('discovery', J.task)}</section>`;
  return `<section class="scr gold"><h1>The Golden Rule</h1><p class="lead big">${esc(J.rule)}</p>
    <div class="link"><span class="lk-c">${formTag('ing')}<b>${esc(J.ex.c)},</b></span><span class="lk-m"><b><u>${J.ex.who}</u> ${esc(J.ex.m.replace(J.ex.who + ' ', ''))}.</b></span><svg viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden="true"><path d="M62 6C62 96 288 96 288 8" pathLength="1"/></svg><span class="lk-w">${face('mia', 'l')}<b>The same person</b></span></div>
    <p class="lead">${esc(J.easy)}</p></section>`;
}, { leave: i => { if (i === 1) boundDone('discovery', L.subject.task); }, label: i => i === 1 && boundOpen('discovery', L.subject.task) ? 'Done, next' : ['Fix it', 'Golden Rule', 'Continue'][i], extra: { onReveal: redraw } });
ACT.walker = el => { const i = +el.dataset.i; S().walker = i; sfx(i ? 'ok' : 'no'); save(); rerender(); };
VIEWS['c3-more'] = { render: () => `<section class="scr narrow"><h1>Quick Check</h1>${taskShell('discovery', (t, c) => body('discovery', t, c), { doneTitle: 'You know the rules!' })}</section>`, onReveal: redraw };
const sheet = () => `<div class="sheet3">${L.sheet.map(x => `<article class="sh sh-${x.g}">${formTag(x.g, 1)}<b>${esc(x.m)}</b><p class="big">${fmt(x.ex, false)}</p><em>${esc(x.x)}</em></article>`).join('')}</div><p class="goldl">${icon('star')}<span><b>Golden Rule</b> ${esc(L.subject.rule)}</span></p>`;
VIEWS['c3-sheet'] = { render: () => `<section class="scr"><h1>Grammar Cheat Sheet</h1>${sheet()}</section>` };
ACT.gram = () => { modal(`<h2>Grammar Reference</h2>${sheet()}`, { wide: true, label: 'Grammar Reference' }); };

/* ═════════ CHAPTER 4 · EXPECTATIONS VS REALITY ═════════ */
function readView(n, i) {
  const id = 'c4-' + n, R = L.reading['r' + n], b = boundInfo('reading', R.task), g = isOn(id + ':gr'), who = b.sid ? `<span class="rdr"><span class="rk">Reader</span><b>${esc(eng.nameOf(b.sid))}</b></span>` : readerChip(id, 'Reader');
  return `<section class="scr read" style="--cc:${L.cast[R.who].color}"><figure class="big-ph">${img(R.still, { eager: true })}<span class="stamp"><b>${L.cast[R.who].name}</b><em>${esc(R.head)}</em></span></figure>
    <div class="rd-b"><article class="paper"><header><h1>${esc(R.part)}</h1>${who}</header>${R.t.map(p => `<p>${g ? fmt(p) : esc(plain(p))}</p>`).join('')}</article>
    <div class="row wrap">${revealBtn(id + ':vo', 'Vocabulary', 'book')}${revealBtn(id + ':gr', 'Show grammar', 'layers', { off: 'Hide grammar' })}${i ? '' : `<button class="btn pri" data-a="next"><span>Question</span>${icon('next')}</button>`}</div>
    ${revealBox(id + ':vo', `<dl class="gloss">${R.vocab.map(v => `<div><dt>${esc(v[0])}</dt><dd>${esc(v[1])} <em lang="uk">${esc(v[2])}</em></dd></div>`).join('')}</dl>`, 'hint')}
    ${i ? boundBox('reading', R.task) : ''}</div></section>`;
}
[1, 2, 3, 4, 5].forEach(n => { const id = 'c4-' + n, tk = L.reading['r' + n].task; steps(id, 2, i => readView(n, i), { leave: i => { if (i === 1) boundDone('reading', tk); }, label: i => i ? boundOpen('reading', tk) ? 'Done, next' : 'Next' : 'Question', extra: { onReveal: k => { if (/:a$|:gr$/.test(k)) rerender(); } } }); });
VIEWS['c4-p1'] = { render: () => choiceView('p1', L.predict.p1, { btn: 'See what happens' }) };
VIEWS['c4-p2'] = { render: () => choiceView('p2', L.predict.p2, { btn: 'See what happens' }) };
VIEWS['c4-group'] = { render: () => `<section class="scr groupq">${trio()}<h1>${esc(L.group4.q)}</h1><div class="row wrap">${revealBtn('c4-g:a', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>${revealBox('c4-g:a', `<p class="big">${esc(L.group4.a)}</p>`, 'ans')}</section>` };
const readModal = r => { const R = L.reading[r]; modal(`<h2>${L.cast[R.who].name}: ${esc(R.part)}</h2><article class="paper">${R.t.map(p => `<p>${esc(plain(p))}</p>`).join('')}</article>`, { wide: true, label: R.part }); };
ACT.textOpen = el => readModal(el.dataset.r);
VIEWS['c4-more'] = { render: () => `<section class="scr narrow"><h1>Reading Detective</h1>${taskShell('reading', (t, c) => body('reading', t, c, { extra: x => x.card ? `<button class="rv" data-a="textOpen" data-r="${x.card}">${icon('book')}<span>Open the text</span></button>` : '' }), { doneTitle: 'Case closed!' })}</section>`, onReveal: redraw };
/* Grammar Hunt: кожна частина речення — кнопка */
const chunks = p => { const out = []; let m, i = 0; const re = /\[\[(ing|v3|hav)(?:\.(\w+))?:(.+?)\]\]/g, push = x => { const m0 = x.match(/^\s*([,.])/); if (m0 && out.length) { out[out.length - 1].p = m0[1]; x = x.slice(m0[0].length); } (x.match(/[^,.]+[,.]?/g) || []).forEach(y => { y = y.trim(); if (y) { const e = /[,.]$/.test(y); out.push({ t: e ? y.slice(0, -1) : y, p: e ? y.slice(-1) : '' }); } }); };
  while ((m = re.exec(p))) { push(p.slice(i, m.index)); out.push({ t: m[3], g: m[1], sub: m[2] }); i = re.lastIndex; } push(p.slice(i)); return out; };
steps('c4-hunt', L.hunt.length, i => { const H = L.hunt[i], s = S(), r = (s.hunt['r' + i]) || H.r, f = s.hunt[i];
  return `<section class="scr hunt"><div class="row between"><h1>Find: ${esc(H.t)}</h1><span class="tk-n">${i + 1} / ${L.hunt.length}</span></div>
    <div class="seg">${Object.entries(L.reading).map(([k, R]) => `<button class="${k === r ? 'on' : ''}" data-a="huntText" data-i="${i}" data-r="${k}">${L.cast[R.who].name}: ${esc(R.part)}</button>`).join('')}</div>
    <article class="paper">${L.reading[r].t.map(p => `<p>${chunks(p).map(c => { const hit = f === r + c.t; return `<button class="chk1 ${hit ? 'hit g-' + c.g : ''}" data-a="huntPick" data-i="${i}" data-r="${r}" data-g="${c.g || ''}" data-sub="${c.sub || ''}" data-x="${esc(c.t)}">${esc(c.t)}</button>${c.p || ''}`; }).join(' ')}</p>`).join('')}</article>
    <div class="row wrap">${f ? `<p class="lead">${icon('check')} Found it! ${formTag(H.g)}</p><button class="btn pri" data-a="next"><span>${i < L.hunt.length - 1 ? 'Next clause' : 'Continue'}</span>${icon('next')}</button>` : `<button class="rv" data-a="huntShow" data-i="${i}" data-hot="a">${icon('eye')}<span>Reveal Answer</span></button>`}</div></section>`; });
Object.assign(ACT, {
  huntText: el => { S().hunt['r' + el.dataset.i] = el.dataset.r; save(); rerender(); },
  huntPick: el => { const d = el.dataset, H = L.hunt[+d.i], ok = d.g === H.g && (!H.sub || d.sub === H.sub); sfx(ok ? 'ok' : 'no'); if (!ok) return toast(d.g ? 'That’s ' + K.GF[d.g] + (H.g === d.g ? ', but a different use' : '') + '. Look again!' : 'This part has its own subject and verb. Look again!', 'warn'); S().hunt[d.i] = d.r + d.x; save(); rerender(); },
  huntShow: el => { const i = +el.dataset.i, H = L.hunt[i], c = L.reading[H.r].t.flatMap(chunks).find(x => x.g === H.g && (!H.sub || x.sub === H.sub)); S().hunt['r' + i] = H.r; S().hunt[i] = H.r + c.t; save(); rerender(); }
});

/* ═════════ CHAPTER 5 · FIX THE STORY ═════════ */
const rdName = t => t.custom ? 'Your teacher’s task' : t.rd === 1 ? 'Round 1: Choose the Correct Form' : 'Round 2: Rewrite the Report';
const rdTask = t => t.custom ? '' : t.rd === 1 ? 'Choose the correct answer and explain your choice.' : t.fix ? 'There is a mistake in this sentence. Correct it.' : 'Combine the sentences using a participle clause.';
VIEWS['c5-fix'] = { render: () => `<section class="scr report"><div class="rp-h"><h1>Final Programme Report</h1><p class="muted">You are the editors.</p></div>${taskShell('grammar', (t, c) => `<p class="rtask">${esc(rdTask(t))}</p>${body('grammar', t, c)}`, { cls: 'sheetp', round: rdName, doneTitle: 'The reports are ready to send!' })}</section>`, onReveal: redraw };
steps('c5-who', L.whoDid.length, i => { const x = L.whoDid[i], k = 'c5-w' + i; return `<section class="scr whod"><figure>${toon(x.pic, i === 1)}<figcaption>${esc(x.w)}</figcaption></figure><div class="sp-b"><h1>Who Did It?</h1><p class="lead">Find the subject mistake and make the sentence logical.</p><p class="situ wrong">${esc(x.x)}</p><div class="row wrap">${revealBtn(k, 'Reveal Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}<span class="muted">${i + 1} of ${L.whoDid.length}</span></div>${revealBox(k, `<p class="big">${fmt(x.a)}</p><p class="muted sm">Other logical answers are fine too.</p>`, 'ans')}</div></section>`; });
VIEWS['c5-time'] = { render: () => { const T = L.timeline, on = isOn('c5-t:a'); return `<section class="scr"><h1>Mia’s afternoon</h1><p class="lead">${esc(T.q)}</p><ol class="evl ${on ? 'on' : ''}">${T.ev.map(e => `<li><time>${e[0]}</time><b>${esc(e[1])}</b></li>`).join('')}</ol><div class="row wrap">${revealBtn('c5-t:a', 'Reveal Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}</div>${on ? `<div class="rvbox ans"><p class="big">${fmt(T.a)}</p></div>` : ''}</section>`; }, onReveal: redraw };

/* ═════════ CHAPTER 6 · THE BIG DECISION ═════════ */
steps('c6-cafe', 3, () => film('c6-cafe', L.cafe), { label: i => i < 2 ? 'Next line' : 'Next' });
steps('c6-decide', 3, i => { const D = L.decide[i]; return choiceView(D.who, D, { btn: i < 2 ? 'Next friend' : 'Continue', tabs: `<div class="who3">${L.decide.map((x, j) => `<button class="${j === i ? 'on' : ''}" data-a="decGo" data-i="${j}">${face(x.who)}<b>${L.cast[x.who].name}</b></button>`).join('')}</div>` }); }, { label: i => i < 2 ? 'Next friend' : 'Next' });
ACT.decGo = el => { setLine('c6-decide', +el.dataset.i); rerender(); };
function speakCard(t, c) {
  if (t.custom) return body('speaking', t, c);
  const k = 'speaking:' + c.tid, s = S(), others = eng.active().filter(x => x.id !== c.sid), pi = s.peerI || 0;
  return `<div class="spk"><p class="kick">${esc(t.t)}</p><p class="situ">${esc(t.q)}</p><p class="starter">${fmt(t.st)}</p>
    <div class="row wrap"><button class="rv" data-a="speakT">${icon('timer')}<span>${s.settings.speakSec} seconds</span></button>${revealBtn(k + ':v', 'Vocabulary', 'book', { hot: 'h' })}${revealBtn(k + ':f', 'Follow-up', 'msg')}${revealBtn(k + ':p', 'Peer question', 'users')}${revealBtn(k + ':x', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>
    ${revealBox(k + ':v', `<div class="chips">${t.tl.map(chip).join('')}</div>`, 'hint')}
    ${revealBox(k + ':f', t.fu.map(x => `<p class="big">${esc(x)}</p>`).join(''), 'q')}
    ${revealBox(k + ':p', `<p class="big">${esc(L.peer[pi % L.peer.length])}</p><div class="row wrap">${others.length ? `<span class="muted">Asked by <b>${esc(others[pi % others.length].name)}</b></span>` : ''}<button class="btn ghost xs" data-a="peerI">${icon('shuffle')}<span>Other question</span></button></div>`, 'q')}
    ${revealBox(k + ':x', `<p class="big">${esc(t.pa)}</p><p class="muted sm">One possible answer. There is no right or wrong opinion.</p>`, 'ans')}</div>`;
}
Object.assign(ACT, { speakT: () => { K.timerSet(S().settings.speakSec, 'Speaking'); K.timerStart(); }, peerI: () => { S().peerI = (S().peerI || 0) + 1; save(); rerender(); } });
VIEWS['c6-cards'] = { render: () => `<section class="scr narrow"><h1>Your Future, Your Choice</h1>${taskShell('speaking', speakCard, { doneTitle: 'Thank you for sharing!' })}</section>`, onReveal: redraw };
K.shared = { film, steps, line, setLine, face, ccq, chat, chip, formTag, body, taskShell, redraw };
})();
