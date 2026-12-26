/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · ЕКРАНИ: Teacher Setup · Scenes 1–6
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L19K;
const { L, B, CFG, eng, STAGES, VIEWS, ACT, $, $$, esc, fmt, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, next, rerender, sfx, readerChip, stageOf, wordOf, mmss } = K;
const S = () => K.S();

/* ═════════ спільні компоненти ═════════ */
function ccq(key, list, title) {
  return `<div class="ccq"><span class="kick">${esc(title || 'Check')}</span>${list.map((c, i) => `<div class="ccq-row"><span>${esc(c.q)}</span>${revealBtn(key + ':q' + i, 'Answer', 'eye', { cls: 'xs' })}${revealBox(key + ':q' + i, `<b>${esc(c.a)}</b>`, 'inl')}</div>`).join('')}</div>`;
}
const face = (who, cls) => { const c = L.cast[who]; return `<span class="av ${cls || ''} av-${who}" style="--cc:${c.color}">${c.face ? img(c.face, { cls: 'avi', eager: true }) : icon(who === 'app' ? 'replay' : 'book')}</span>`; };
const quote = (who, t, key) => `<div class="qt">${face(who)}<div><b style="color:${L.cast[who].color}">${L.cast[who].name}</b>${key ? readerChip(key, 'Read') : ''}<p>${esc(t)}</p></div></div>`;

/* ── кіносцена: кадр на весь екран + репліка як субтитр; Next відкриває репліки по черзі ── */
function film(id, lines, opt) {
  opt = opt || {}; const n = lines.length, i = Math.min(S().line[id] || 0, n - 1), x = lines[i], c = L.cast[x.who], last = i === n - 1;
  return `<section class="film ${x.who === 'app' ? 'appl' : ''}"><div class="film-bg">${img(x.still, { cls: 'bgimg', eager: true })}</div><div class="film-in">
    <div class="cap" style="--cc:${c.color}"><div class="cap-h">${face(x.who, 's')}<b>${esc(c.name)}</b>${x.who === 'app' ? '' : readerChip(id + ':' + i, 'Read aloud')}</div><p aria-live="polite">${esc(x.t)}</p></div>
    <div class="row wrap"><button class="btn pri xl" data-a="next"><span>${esc(last ? opt.btn || 'Continue' : 'Next line')}</span>${icon('next')}</button>${opt.extra || ''}</div></div></section>`;
}
function scene(id, get, opt) {
  opt = opt || {};
  VIEWS[id] = {
    render: () => film(id, get(), opt),
    next: () => { const l = get(); if ((S().line[id] || 0) < l.length - 1) { S().line[id] = (S().line[id] || 0) + 1; save(); rerender(); return false; } },
    prev: () => { if (S().line[id] > 0) { S().line[id]--; save(); rerender(); return false; } },
    nextLabel: () => (S().line[id] || 0) < get().length - 1 ? 'Next line' : opt.btn || 'Next'
  };
}

function optionalAdd(stId) {
  return `<details class="optd tch"><summary>${icon('plus')} Optional challenge (not counted)</summary><div class="row wrap">${eng.active().map(s => `<button class="btn ghost sm" data-a="addExtra" data-st="${stId}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div></details>`;
}
/* бракує унікальних завдань → три варіанти для вчителя (нічого не повторюється мовчки) */
const shortBox = stId => { const sh = eng.shortage(stId), f = eng.fits(stId); if (!sh) return '';
  return `<div class="short"><span class="warnt">${sh} more unique task${sh > 1 ? 's' : ''} needed: ${eng.need(stId)} planned, ${eng.capacity(stId)} in the bank. Nothing is repeated without your permission.</span><div class="row wrap">${f && f < eng.target(stId) ? `<button class="btn ghost xs" data-a="fitMult" data-st="${stId}">Reduce to ×${f}</button>` : ''}<button class="btn ghost xs" data-a="repeatOn" data-st="${stId}">Allow repeats</button><button class="btn ghost xs" data-a="addCustom" data-st="${stId}">Add your own task</button></div></div>`; };

/* ── оболонка індивідуального завдання ── */
function taskShell(stId, inner, opts) {
  opts = opts || {};
  const c = eng.current(stId), sm = eng.stageSummary(stId), hist = (S().eng.hist[stId] || []).length;
  if (!c) {
    const none = !sm.done;
    return `<div class="tk empty">${none ? '' : icon('check', 'bigok')}<h2>${none ? 'Individual practice is off here (×0)' : esc(opts.doneTitle || 'Everybody has answered!')}</h2><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button>
      <div class="aft"><div class="tch">${shortBox(stId)}</div><div class="row wrap center">${hist ? `<button class="btn ghost sm" data-a="tUndo" data-st="${stId}">${icon('undo')}<span>Back to the last task</span></button>` : ''}${optionalAdd(stId)}</div></div></div>`;
  }
  eng.markShown(stId);
  const pos = sm.done + 1, tot = sm.done + sm.left;
  return `<div class="tk ${opts.cls || ''}" data-tid="${c.tid}">
    <div class="tk-top"><b class="tk-name">${esc(c.name)}</b>${c.t.task || c.t.type === 'side' ? '' : ''}<span class="tk-n">${c.x ? 'Optional · ' : ''}${pos} / ${tot}</span><i class="tk-bar"><em style="width:${100 * sm.done / tot}%"></em></i></div>
    ${inner(c.t, c)}
    <div class="tk-ctl" role="group" aria-label="Task controls">
      <button class="btn ghost sm" data-a="tUndo" data-st="${stId}" ${hist ? '' : 'disabled'}>${icon('prev')}<span>Previous</span></button>
      <button class="btn ok" data-a="tDone" data-st="${stId}">${icon('check')}<span>${esc(opts.doneLabel || 'Done')}</span></button>
      <button class="btn ghost sm" data-a="tSkip" data-st="${stId}">${icon('skip')}<span>Skip task</span></button>
      <span class="tk-more tch"><button class="btn ghost sm" data-a="tLater" data-st="${stId}" title="Another student goes first">${icon('clock')}<span>Later</span></button><button class="btn ghost sm" data-a="tReplace" data-st="${stId}" title="Another task for this student">${icon('shuffle')}<span>Other task</span></button><button class="btn ghost sm" data-a="tReassign" data-st="${stId}" title="Choose who answers">${icon('users')}<span>Change student</span></button></span>
    </div></div>`;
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
    const m = modal(`<h2>Who answers?</h2><p class="muted">Turns are swapped, so everybody still has the same number of tasks.</p><div class="row wrap">${eng.active().map(s => `<button class="btn ${c && c.sid === s.id ? 'pri' : 'ghost'}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div>`, { label: 'Change student' });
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

/* ── перевірка відповідей: «that» необов’язкове, скорочення = повні форми ── */
function norm(str) {
  return String(str).toLowerCase().replace(/[’`‘]/g, '\'').replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/(\w+)n't\b/g, '$1 not').replace(/\bcannot\b/g, 'can not')
    .replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will')
    .replace(/[^a-z' ]/g, ' ').replace(/\bthat\b/g, ' ').replace(/\s+/g, ' ').trim();
}
const forms = s => { const n = norm(s); return /'d\b/.test(n) ? [n.replace(/'d\b/g, ' had'), n.replace(/'d\b/g, ' would')].map(x => x.replace(/\s+/g, ' ')) : [n]; };
const match = (input, answers) => { const f = forms(input); return [].concat(answers).some(a => a.split('|').some(alt => forms(alt).some(x => f.includes(x)))); };
const first = a => String(a).split('|')[0];
const ansOf = t => t.pa || (Array.isArray(t.a) ? (t.type === 'rw' ? t.a[0] : t.a.map(first).join(' … ')) : t.a) || '';
const altsOf = t => t.type === 'rw' && t.a.length > 1 ? t.a.slice(1) : t.type === 'gap' ? t.a.flatMap(x => x.split('|').slice(1)) : [];

/* ── тіло завдання: open · guess · mc · tf · gap · fix · rw ── */
function body(st, t, c, extra) {
  const s = S(), id = c.tid, k = st + ':' + id, on = isOn(k + ':a'), opts = t.type === 'tf' ? ['True', 'False'] : t.o, p = s.pick[id], solved = opts && p != null && opts[p] === t.a;
  let q = '';
  if (t.type === 'gap') { const parts = t.q.split('___'), v = s.typed[id] || []; q = `<p class="situ">${parts.map((x, i) => esc(x) + (i < parts.length - 1 ? (on ? `<span class="blank on">${esc(first(t.a[i]))}</span>` : `<input class="gap" data-gap="${id}" data-i="${i}" value="${esc(v[i] || '')}" size="${Math.max(6, first(t.a[i]).length + 1)}" maxlength="30" autocomplete="off" spellcheck="false" aria-label="Missing words">`) : '')).join('')}</p>`; }
  else if (t.type === 'fix') { const w = t.q.split(' '); q = on ? `<p class="situ"><s class="muted">${esc(t.q)}</s></p>` : `<p class="situ words">${w.map((x, i) => `<button class="wbtn ${p === i ? (i === t.bad ? 'ok' : 'no') : ''}" data-a="fixPick" data-st="${st}" data-id="${id}" data-i="${i}">${esc(x)}</button>`).join(' ')}</p>${p === t.bad ? '<p class="lead">Yes, the mistake is here. Now say the correct sentence.</p>' : '<p class="muted">Tap the wrong word, then say the correct sentence.</p>'}`; }
  else if (t.type === 'rw') { const v = (s.typed[id] || [])[0] || ''; q = `<p class="situ"><b>${esc(t.q)}</b></p>${on ? '' : `<div class="rwi"><input class="inp gap" data-gap="${id}" data-i="0" value="${esc(v)}" maxlength="160" autocomplete="off" spellcheck="false" placeholder="Say it — or type it (optional)" aria-label="Your report"></div>`}`; }
  else q = `<p class="situ">${esc(t.q).replace('___', '<span class="blank">&nbsp;</span>')}</p>`;
  const why = t.why ? `<p class="muted">${esc(t.why)}</p>` : '';
  const alts = altsOf(t), canCheck = (t.type === 'gap' || t.type === 'rw') && !on;
  const hint = K.hintFor(t), listen = st === 'listening' && t.d;
  const ansBtn = ansOf(t) ? revealBtn(k + ':a', t.type === 'open' ? 'Show Example' : 'Reveal Answer', 'eye', { hot: 'a', off: t.type === 'open' ? 'Hide Example' : 'Hide Answer' }) : '';
  return `<div class="tb">${t.task || t.custom ? `<span class="kind">${esc(t.task || 'Your teacher’s question')}</span>` : ''}${t.who ? quote(t.who, t.say) : ''}${q}
    ${opts ? `<div class="opts n${opts.length} ${opts.some(o => o.length > 40) ? 'long' : ''}">${opts.map((o, i) => `<button class="opt ${on || solved ? (o === t.a ? 'ok' : 'dim') : p === i ? 'no' : ''}" data-a="oPick" data-st="${st}" data-id="${id}" data-i="${i}">${esc(o)}</button>`).join('')}</div>` : ''}
    ${solved && !on && why ? `<div class="rvbox ans">${why.replace('class="muted"', '')}</div>` : ''}
    <div class="row wrap">${canCheck ? `<button class="btn ghost sm" data-a="gapCheck" data-st="${st}" data-id="${id}">${icon('check')}<span>Check</span></button>` : ''}${listen ? `<button class="rv" data-a="aPart" data-d="${t.d}" data-s="${t.s}" data-hot="h">${icon('headphones')}<span>Hint: listen again</span></button>` : hint ? revealBtn(k + ':h', 'Hint', 'bulb', { hot: 'h' }) : ''}${ansBtn}${t.fu ? revealBtn(k + ':f', 'Follow-up', 'msg') : ''}${extra || ''}</div>
    ${revealBox(k + ':h', `<p>${esc(hint)}</p>`, 'hint')}${t.fu ? revealBox(k + ':f', `<p class="big">${esc(t.fu)}</p>`, 'q') : ''}
    ${on ? `<div class="rvbox ans"><p class="big">${esc(ansOf(t))}</p>${alts.length ? `<p class="muted sm">Also correct: ${alts.map(esc).join(' · ')}</p>` : ''}${why}${t.type === 'open' ? '<p class="muted sm">One possible answer. Your idea can be different.</p>' : ''}</div>` : ''}</div>`;
}
Object.assign(ACT, {
  oPick: el => { const t = eng.task(el.dataset.st, el.dataset.id), o = t.type === 'tf' ? ['True', 'False'] : t.o, i = +el.dataset.i, ok = o[i] === t.a; if (isOn(el.dataset.st + ':' + el.dataset.id + ':a')) return; S().pick[el.dataset.id] = i; sfx(ok ? 'ok' : 'no'); save(); rerender(); if (!ok) toast('Try again', 'warn'); },
  fixPick: el => { const t = eng.task(el.dataset.st, el.dataset.id), i = +el.dataset.i; S().pick[el.dataset.id] = i; sfx(i === t.bad ? 'ok' : 'no'); save(); rerender(); },
  gapCheck: el => { const id = el.dataset.id, st = el.dataset.st, t = eng.task(st, id), v = S().typed[id] || []; if (!v.some(x => x && x.trim())) return toast('Say the answer — or type it first', 'warn');
    const ok = t.type === 'rw' ? match(v[0], t.a) : t.a.every((a, i) => match(v[i] || '', a));
    if (ok) { S().reveal[st + ':' + id + ':a'] = true; save(); sfx('ok'); rerender(); } else toast('Different from the model answer. Is it another correct way? Your teacher decides.', 'warn'); }
});
document.addEventListener('input', e => { const d = e.target.dataset; if (d && d.gap) { const v = S().typed[d.gap] = S().typed[d.gap] || []; v[+d.i] = e.target.value; save(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.gap) { const b = $('#view [data-a="gapCheck"]'); if (b) b.click(); } });
const redraw = k => { if (/:a$/.test(k)) rerender(); };

/* ═════════ TEACHER SETUP ═════════ */
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const tog = (k, t, d) => `<label class="tog"><input type="checkbox" data-a="suSet" data-k="${k}" ${S().settings[k] ? 'checked' : ''}><i></i><span><b>${t}</b><em>${d}</em></span></label>`;
const numField = (k, t, min, max, step, div) => `<label class="lab tm">${t}<input class="inp" type="number" data-num="${k}" data-div="${div}" min="${min}" max="${max}" step="${step}" value="${S().settings[k] / div}"></label>`;
const PNAME = { compact: 'Compact', balanced: 'Balanced', intensive: 'Intensive', custom: 'Custom' };
VIEWS.setup = {
  render: () => {
    const s = S(), bridge = K.bridgeOn(), P = bridge ? window.AKBridge.P : null, preset = s.eng.preset || 'compact', est = K.estimate(), n = eng.active().length;
    const groups = CFG.GROUPS.concat(K.customGroups());
    const grp = bridge ? `<p class="gline">${icon('link')} <b>Group ${esc(P.groupNumber || '')}</b> <span class="muted">Students and autosave come from Teacher Dashboard.</span></p>`
      : `<div class="gsel">${groups.map(g => `<button class="gpill ${s.group === g.id ? 'on' : ''}" data-a="suGroup" data-g="${esc(g.id)}"><b>${esc(g.label)}</b><em>${esc(g.when || '')}</em></button>`).join('')}<button class="gpill add" data-a="suAddGroup">${icon('plus')}<b>Other</b></button></div>
        <p class="muted sm">Each group keeps its own progress in this browser. For cloud sync, start from <a href="${esc(CFG.DASHBOARD_LAUNCH)}">Teacher Dashboard</a>.</p>`;
    const rows = eng.all().filter(st => st.active || !st.auto).map(st => `<div class="srow ${st.active ? '' : 'off'}"><input type="checkbox" data-a="suPresent" data-sid="${st.id}" ${st.active ? 'checked' : ''} aria-label="${esc(st.name)} is present"><input class="inp" data-sid="${st.id}" value="${st.auto ? '' : esc(st.name)}" placeholder="${esc(st.name)}" maxlength="24" aria-label="Student name"></div>`).join('');
    const mult = STAGES.map(st => { const R = eng.target(st.id);
      return `<tr class="${eng.shortage(st.id) ? 'bad' : ''} ${R ? '' : 'zero'}"><th>${esc(st.short)}<em>${esc(st.name)}</em></th><td><span class="step"><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="-1" ${R <= 0 ? 'disabled' : ''} aria-label="Fewer ${esc(st.short)} tasks">${icon('minus')}</button><b>×${R}</b><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="1" ${R >= 3 ? 'disabled' : ''} aria-label="More ${esc(st.short)} tasks">${icon('plus')}</button></span></td><td class="num"><b>${eng.need(st.id)}</b></td><td class="num muted">${eng.avail(st.id).length}</td></tr>
        ${eng.shortage(st.id) ? `<tr class="badr"><td colspan="4">${shortBox(st.id)}</td></tr>` : s.eng.repeat[st.id] ? `<tr class="badr"><td colspan="4" class="muted sm">Repeats are allowed. <button class="lnk" data-a="repeatOn" data-st="${st.id}">Turn off</button></td></tr>` : ''}`; }).join('');
    const res = K.SCREENS.find(x => x.id === (s.resumeAt || 'x')), tc = K.teamsCount();
    return `<section class="scr setup"><header class="su-head"><div><h1>Teacher Setup</h1><p class="muted">Lesson 19 · ${esc(L.official)} · ${esc(L.title)}</p></div>
        <div class="row wrap">${s.started ? `<span class="muted sm">${res ? esc(res.title) : ''}</span><button class="btn pri xl" data-a="suResume">${icon('play')}<span>Resume Lesson</span></button>` : `<button class="btn pri xl" data-a="suStart">${icon('play')}<span>Start Lesson</span></button>`}</div></header>
      <div class="su-grid"><div class="col">
        <div class="card"><h3>Group</h3>${grp}</div>
        <div class="card"><h3>Students present <span class="step big"><button class="ib xs" data-a="suCount" data-d="-1" aria-label="Fewer students">${icon('minus')}</button><b>${n}</b><button class="ib xs" data-a="suCount" data-d="1" aria-label="More students">${icon('plus')}</button></span></h3>
          <div class="slist">${rows}</div><div class="row"><input class="inp" id="suNew" placeholder="Add a student" maxlength="24" aria-label="New student name"><button class="btn ghost sm" data-a="suAdd">${icon('plus')}<span>Add</span></button></div></div>
        </div>
        <div class="card tasks"><h3>Individual tasks · N × R</h3><div class="seg">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button class="${preset === p ? 'on' : ''}" data-a="suPreset" data-p="${p}">${PNAME[p]}</button>`).join('')}</div>
          <table class="mt"><thead><tr><th>Practice</th><th>Per student</th><th class="num">Total</th><th class="num">In the bank</th></tr></thead><tbody>${mult}</tbody></table>
          <p class="muted sm">×0 skips the practice only — the story scene stays. Optional tasks are never counted.</p>
          <p class="est ${est.min > 30 ? 'warn' : ''}">${icon('clock')}<span><b>≈ ${est.min} min</b> core lesson · ${est.tasks} tasks, ${est.per} per student · Game Zone 20–25 min${est.min > 30 ? '<br>This is longer than 30 minutes. Choose Compact or lower a number to save time.' : ''}</span></p></div>
        <div class="col"><div class="card"><h3>Save the Saturday! · breakout</h3><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams (2–4)']].map(([k, t]) => `<button class="${s.settings.format === k ? 'on' : ''}" data-a="suFormat" data-f="${k}">${t}</button>`).join('')}</div>
          <p class="muted sm">${n} student${n > 1 ? 's' : ''} → ${tc} ${s.settings.format === 'solo' ? 'solo mission' : s.settings.format === 'pairs' ? 'pair' : 'team'}${tc > 1 ? 's' : ''}. ${tc > 3 ? 'More than 3 teams: shorter talks (25 s) or more time for Scene 8.' : ''}</p>
          <div class="tms">${numField('prepSec', 'Preparation, min', 1, 15, .5, 60)}${numField('presentSec', 'Presentation, s', 15, 120, 5, 1)}</div>${tog('roles', 'Team roles', 'Reader · Idea Maker · Reporter · Timekeeper')}</div>
        <div class="card"><h3>Lesson options</h3>${tog('optional', 'Optional activities', 'Reporting Verbs Challenge, Bonus Bank')}${tog('videos', 'Videos', 'Two 8-second clips if the files are added')}${tog('sound', 'Sound effects', 'Quiet signals')}${tog('motion', 'Animations', 'Rewind, transitions — off for reduced motion')}
          <label class="lab">Kahoot link <input class="inp" id="suKahoot" type="url" placeholder="Not configured — the question bank is in Game Zone" value="${esc(s.settings.kahoot)}"></label></div>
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
const rosterKey = g => 'ak_l19_roster:' + g;
/* імена групи: з цього уроку або з уроків 2.0 у цьому браузері */
const roster = g => { for (const k of [rosterKey(g), 'ak_l41_roster:' + g, 'ak_l40_roster:' + g, 'ak_l39_roster:' + g]) try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (Array.isArray(v) && v.length) return v.map(x => String(x && x.name || x)); } catch (e) { /* */ } return null; };
const firstScreen = () => { const i = K.SCREENS.findIndex((x, j) => j > 0 && K.onRoute(x)); return K.SCREENS[i].id; };
Object.assign(ACT, {
  suGroup: el => {
    const g = el.dataset.g, s = S(); if (s.group === g) return;
    const names = roster(g), saved = localStorage.getItem(K.groupKey(g));
    if (!s.group && !s.started && !saved) { s.group = g; if (names && names.length) { eng.setCount(names.length); eng.active().forEach((st, i) => eng.rename(st.id, names[i])); } saveNow(); rerender(); return; }
    saveNow();
    let other = saved;
    if (!other) { const f = K.FRESH(); f.group = g; f.settings = Object.assign({}, s.settings); other = JSON.stringify(f); if (names && names.length) localStorage.setItem('ak_l19_pending', JSON.stringify({ students: names.map(n => ({ name: n, active: true })), preset: s.eng.preset })); }
    K.noSave(); localStorage.setItem(K.KEY, other); location.reload();
  },
  suAddGroup: () => {
    const m = modal(`<h2>Add a group</h2><p class="muted">For a local session. Permanent groups live in Teacher Dashboard.</p><div class="col"><input class="inp" id="ngId" placeholder="Group number, e.g. 650" maxlength="12"><input class="inp" id="ngWhen" placeholder="Schedule (optional)" maxlength="40"></div><div class="row end"><button class="btn pri" id="ngOk">Add group</button></div>`, { label: 'Add group' });
    $('#ngOk', m).onclick = () => { const id = $('#ngId', m).value.trim().replace(/[^\w-]/g, ''); if (!id) return toast('Enter a group number', 'warn'); const list = K.customGroups(); if (!list.concat(CFG.GROUPS).find(x => x.id === id)) list.push({ id, label: 'Group ' + id, when: $('#ngWhen', m).value.trim() }); localStorage.setItem('ak_l19_groups', JSON.stringify(list)); closeModal(); rerender(); };
  },
  suPresent: el => { if (!eng.setActive(el.dataset.sid, el.checked)) toast('Maximum 12 students', 'warn'); rerender(); },
  suCount: el => { const n = eng.active().length + +el.dataset.d; if (n > 12) return toast('Maximum 12 students', 'warn'); eng.setCount(n); rerender(); },
  suAdd: () => { const i = $('#suNew'), v = i && i.value.trim(); if (!v) return; const free = !S().started && eng.active().find(s => s.auto); if (free) eng.rename(free.id, v); else if (!eng.addStudent(v)) return toast('Maximum 12 students', 'warn'); rerender(); setTimeout(() => { const n = $('#suNew'); if (n) n.focus(); }, 20); },
  suPreset: el => { const p = el.dataset.p; if (p === 'custom') { S().eng.preset = 'custom'; save(); } else eng.applyPreset(p); rerender(); },
  suMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + +el.dataset.d); rerender(); },
  suFormat: el => { S().settings.format = el.dataset.f; save(); rerender(); },
  suSet: el => { S().settings[el.dataset.k] = el.checked; save(); K.draw(false); },
  suStart: () => { const s = S(); if (!eng.active().length) return toast('Add at least one student', 'warn'); s.started = true; s.startedAt = Date.now(); s.planMin = K.estimate().min; if (s.group) localStorage.setItem(rosterKey(s.group), JSON.stringify(eng.active().filter(x => !x.auto).map(x => x.name))); save(); go(firstScreen()); },
  suResume: () => go(S().resumeAt && S().resumeAt !== 'setup' ? S().resumeAt : firstScreen()),
  overview: () => { const s = S();
    modal(`<h2>Lesson Overview</h2><ol class="ovl">${K.CH.map(p => { const i = K.partInfo(p.k), sc = K.SCREENS.find(x => x.p === p.k && K.onRoute(x)) || K.SCREENS.find(x => x.p === p.k); return `<li class="${i.status}"><button data-a="ovGo" data-s="${sc.id}" title="${esc(p.t)}"><i>${p.n}</i><b>${K.opened(p.k) ? esc(p.t) : 'Scene ' + p.n}</b><em>${K.opened(p.k) ? i.label + (i.detail ? ' · ' + i.detail : '') : 'Not opened yet'}</em></button></li>`; }).join('')}</ol>
      <div class="row wrap">${s.started ? `<button class="btn pri" data-a="mclose">${icon('play')}<span>Resume Lesson</span></button>` : ''}<button class="btn ghost" data-a="words">${icon('book')}<span>Vocabulary Bank</span></button><button class="btn ghost" data-a="grammar">${icon('layers')}<span>Grammar Help</span></button><button class="btn ghost" data-a="ovGo" data-s="gz">${icon('gamepad')}<span>Game Zone</span></button><a class="btn ghost" href="${esc(CFG.PLATFORM_HOME)}">${icon('home')}<span>All lessons</span></a>${s.started ? `<button class="btn danger" data-a="restartLesson">${icon('trash')}<span>Restart Lesson</span></button>` : ''}</div>`, { wide: true, label: 'Lesson Overview' }); },
  ovGo: el => { closeModal(); go(el.dataset.s); }
});

/* ═════════ SCENE 1 · JUST FIVE MINUTES ═════════ */
function videoScreen(vid, title) {
  return `<section class="scr vid"><h1>${esc(title)}</h1>${K.videoBlock(vid)}<p class="muted sm center">Optional clip · 8 seconds. Press Next to continue.</p></section>`;
}
VIEWS['s1-video'] = { render: () => videoScreen('intro', 'Just Five Minutes'), bind: root => K.bindVideos(root) };
VIEWS['s1-intro'] = {
  render: () => `<section class="film"><div class="film-bg">${img('room-morning', { cls: 'bgimg', eager: true })}</div><div class="film-in">
    <p class="hero-k">Lesson 19 · ${esc(L.official)}</p><h1 class="film-t">${esc(L.title)}</h1>
    <div class="cap narr"><div class="cap-h"><b>Narrator</b>${readerChip('intro', 'Read aloud')}</div><p>${esc(L.intro)}</p></div>
    <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Open the message</span>${icon('next')}</button></div></div></section>`,
  nextLabel: () => 'Open the message'
};
VIEWS['s1-chat'] = {
  render: () => { const n = Math.min(S().chatN, L.chat.length), all = n >= L.chat.length;
    return `<section class="scr chat"><div class="phone"><header><span class="faces">${face('mia', 's')}${face('leo', 's')}</span><div><b>Mia & Leo</b><em>Saturday · 09:00</em></div></header><div class="chat-b" aria-live="polite">
      ${L.chat.slice(0, n).map((m, i) => { if (m.notif) return `<div class="notif ${i === n - 1 ? 'new' : ''}"><span class="nb">${icon('film')}</span><div><b>${esc(m.app)} · NEW NOTIFICATION</b><p>${esc(m.t)}</p></div><time>${m.time}</time></div>`;
        const c = L.cast[m.who]; return `<div class="cm ${m.who === 'leo' ? 'r' : ''} ${i === n - 1 ? 'new' : ''}" style="--cc:${c.color}">${face(m.who)}<div><div class="cm-h"><b>${c.name}</b>${readerChip('chat:' + m.who, 'Read')}<time>${m.time}</time></div><p>${esc(m.t)}</p></div></div>`; }).join('')}</div>
      ${all ? '' : `<footer><button class="btn pri" data-a="chatMore">${icon('msg')}<span>Next message</span></button></footer>`}</div></section>`; },
  next: () => { if (S().chatN < L.chat.length) { ACT.chatMore(); return false; } },
  nextLabel: () => S().chatN < L.chat.length ? 'Next message' : 'Warm-up'
};
ACT.chatMore = () => { S().chatN = Math.min(L.chat.length, S().chatN + 1); save(); sfx('ping'); rerender(); };
VIEWS['s1-warm'] = { render: () => `<section class="scr narrow"><h1>What about you?</h1>${taskShell('warmup', (t, c) => body('warmup', t, c), { doneLabel: 'Next student', doneTitle: 'Thanks, everyone!' })}</section>`, onReveal: redraw };

/* ── голосування-прогноз (вчитель вводить руки; правильної відповіді немає) ── */
const vt = key => S().votes[key] = S().votes[key] || {};
const vtot = key => Object.values(vt(key)).reduce((a, b) => a + b, 0);
function voteBox(key, opts, o) {
  o = o || {}; const v = vt(key), tot = vtot(key), max = Math.max(0, ...opts.map(x => v[x.id] || 0));
  return `<div class="vote ${o.cls || ''}">${opts.map(x => { const n = v[x.id] || 0; return `<div class="vopt ${n && n === max ? 'top' : ''} ${o.pick === x.id ? 'picked' : ''}"><button class="vmain" data-a="vAdd" data-k="${key}" data-o="${x.id}" aria-label="One vote for ${esc(x.t)}"><i>${esc(x.k || x.e || '')}</i><span>${esc(x.t)}</span><b>${n || ''}</b></button><i class="vbar"><em style="width:${tot ? 100 * n / tot : 0}%"></em></i>${n ? `<button class="ib xs tch" data-a="vSub" data-k="${key}" data-o="${x.id}" aria-label="Remove one vote">${icon('minus')}</button>` : ''}</div>`; }).join('')}
    <p class="muted sm">${tot} of ${eng.active().length} votes · tap an answer once for each hand.${tot ? ` <button class="lnk" data-a="vClear" data-k="${key}">Clear</button>` : ''}</p></div>`;
}
Object.assign(ACT, {
  vAdd: el => { const k = el.dataset.k, cap = el.dataset.cap ? +el.dataset.cap : eng.active().length; if (vtot(k) >= cap && !/^sol/.test(k)) return toast('Everybody has voted (' + vtot(k) + ')', 'warn'); const v = vt(k); v[el.dataset.o] = (v[el.dataset.o] || 0) + 1; sfx('ping'); save(); rerender(); },
  vSub: el => { const v = vt(el.dataset.k); v[el.dataset.o] = Math.max(0, (v[el.dataset.o] || 0) - 1); save(); rerender(); },
  vClear: el => { S().votes[el.dataset.k] = {}; save(); rerender(); }
});
VIEWS['s1-vote'] = {
  render: () => `<section class="scr narrow pred"><div class="row between"><h1>${esc(L.vote1.q)}</h1>${face('leo')}</div><p class="lead">Make a prediction. There is no right answer — we will check it at the end of the lesson.</p>
    ${voteBox('pred', L.vote1.o)}<div class="row wrap"><button class="btn pri xl" data-a="next"><span>${S().voteDone.pred ? 'Continue' : 'Save our prediction'}</span>${icon('next')}</button></div></section>`,
  next: () => { if (!S().voteDone.pred) { S().voteDone.pred = Date.now(); save(); } },
  nextLabel: () => 'Save prediction'
};

/* ═════════ SCENE 2 · DIGITAL HABITS ═════════ */
VIEWS['s2-vocab'] = {
  render: () => `<section class="scr narrow"><div class="row between"><h1>Digital Habits</h1><button class="rv" data-a="words">${icon('book')}<span>Vocabulary Bank</span></button></div><p class="lead">Read the situation. Find the right expression or explain your answer.</p>${taskShell('vocab', (t, c) => body('vocab', t, c), { doneTitle: 'Great digital vocabulary!' })}</section>`,
  onReveal: redraw
};
scene('s2-bridge', () => L.s2bridge, { btn: 'EXPLORE MY SATURDAY' });

/* ═════════ SCENE 3 · THE TIMELINE SPLIT ═════════ */
function tlEvents(T, k, reveal) {
  return `<ol class="tle">${T.events.map(([time, txt], i) => { const lock = txt === null, rv = lock && reveal; return `<li class="${lock ? (rv ? 'rv' : 'lock') : ''} ${time === '19:00' ? 'dia' : ''}" style="--n:${i}"><time>${time}</time><p>${lock ? (rv ? `<b>${esc(L.reveal[k].t)}.</b> ${esc(L.reveal[k].d)}` : `${icon('lock')} Locked`) : esc(txt)}</p></li>`; }).join('')}</ol>`;
}
VIEWS['s3-split'] = {
  render: () => { const s = S(), open = s.tl;
    if (open) { const T = L.timelines[open];
      return `<section class="scr tlv t-${open}"><figure class="tl-ph">${img(T.bg, { eager: true })}<figcaption><span class="tbadge t-${open}">Timeline ${T.k}</span></figcaption></figure><div class="tl-b"><h1>${esc(T.title)}</h1><p class="lead">${esc(T.sub)}</p>${tlEvents(T, open, s.unlocked)}${quote(T.say.who, T.say.t, 'tl:' + open)}
        <div class="row wrap"><button class="btn ghost" data-a="tlClose">${icon('prev')}<span>Both timelines</span></button>${!s.explored[open === 'a' ? 'b' : 'a'] ? `<button class="btn pri" data-a="tlOpen" data-t="${open === 'a' ? 'b' : 'a'}"><span>Explore Timeline ${open === 'a' ? 'B' : 'A'}</span>${icon('next')}</button>` : ''}</div></div></section>`; }
    return `<section class="scr split"><h1>Which Saturday do you want to explore first?</h1><div class="tlcards">${['a', 'b'].map(k => { const T = L.timelines[k], ord = s.order.indexOf(k);
      return `<button class="tlc t-${k} ${s.explored[k] ? 'seen' : ''}" data-a="tlOpen" data-t="${k}"><span class="tlc-i">${img(T.bg, { eager: true })}</span><span class="tbadge t-${k}">Timeline ${T.k}</span><b>${esc(T.title)}</b><em>${esc(T.sub)}</em><span class="tlc-s">${s.explored[k] ? icon('check') + ' Explored' + (ord >= 0 ? ' · ' + (ord ? 'second' : 'first') : '') : icon('play') + ' Explore'}</span></button>`; }).join('')}</div>
      <p class="muted center">Vote together, then open a timeline. Both stay available.</p></section>`; },
  next: () => { const s = S(); if (s.tl) { const o = s.tl === 'a' ? 'b' : 'a'; if (!s.explored[o]) { ACT.tlOpen({ dataset: { t: o } }); return false; } s.tl = null; save(); } else { const o = ['a', 'b'].find(k => !s.explored[k]); if (o) { ACT.tlOpen({ dataset: { t: o } }); return false; } } },
  prev: () => { if (S().tl) { ACT.tlClose(); return false; } },
  nextLabel: () => { const s = S(), o = ['a', 'b'].find(k => !s.explored[k]); return o ? 'Explore Timeline ' + o.toUpperCase() : 'Next'; }
};
Object.assign(ACT, {
  tlOpen: el => { const s = S(), k = el.dataset.t; s.tl = k; if (!s.explored[k]) { s.explored[k] = true; s.order.push(k); } sfx('door'); save(); rerender(); },
  tlClose: () => { S().tl = null; save(); rerender(); }
});
VIEWS['s3-predict'] = {
  render: () => `<section class="scr narrow"><h1>${esc(L.predict.q)}</h1><div class="noon">${['a', 'b'].map(k => `<div class="nc t-${k}"><span class="tbadge t-${k}">Timeline ${k.toUpperCase()}</span><time>12:00</time><b>${icon('lock')} ?</b><span class="muted sm">${esc(L.timelines[k].title)}</span></div>`).join('')}</div>
    <p class="lead">Guess first. The voice diaries will tell us.</p><div class="row wrap">${revealBtn('pr:st', 'Sentence starters', 'msg', { hot: 'h' })}</div>${revealBox('pr:st', `<div class="phr">${L.predict.starters.map(x => `<span>${esc(x)}</span>`).join('')}</div>`, 'q')}</section>`,
  nextLabel: () => 'Listen to the diaries'
};

/* ═════════ SCENE 4 · TWO FUTURE DIARIES ═════════ */
/* два аудіоелементи на весь урок: екран можна перемальовувати під час відтворення */
const AUD = CFG.MEDIA.audio, PL = {};
['a', 'b'].forEach(k => { const el = document.createElement('audio'); el.preload = 'metadata'; el.src = AUD[k].src; el.hidden = true; document.body.appendChild(el);
  PL[k] = { el, bad: false, part: null };
  el.addEventListener('error', () => { PL[k].bad = true; K.AV_OK[AUD[k].src] = false; fresh(); });
  el.addEventListener('timeupdate', () => { const p = PL[k]; if (p.part != null && el.currentTime >= p.part) { el.pause(); p.part = null; } if (el.duration && el.currentTime / el.duration > .85 && !S().heard[k]) { S().heard[k] = true; save(); } audUI(); });
  el.addEventListener('ended', () => { S().heard[k] = true; save(); audUI(); });
  ['play', 'pause', 'seeked', 'loadedmetadata'].forEach(e => el.addEventListener(e, audUI)); });
const onAudioScreen = () => /^s4-/.test(S().scr);
const fresh = () => { if (onAudioScreen()) rerender(); };
const dur = k => PL[k].el.duration && isFinite(PL[k].el.duration) ? PL[k].el.duration : AUD[k].sec;
const lines = k => L.listen.diaries[k].lines.flatMap(l => l[1].map(t => ({ who: l[0], t })));
function audUI() {
  ['a', 'b'].forEach(k => { const box = $('.pl[data-d="' + k + '"]'), el = PL[k].el; $$('[data-a="aPart"][data-d="' + k + '"]').forEach(b => b.classList.toggle('on', PL[k].part != null && !el.paused));
    if (!box) return; const t = el.currentTime, D = dur(k);
    $('.pl-play', box).innerHTML = icon(el.paused ? 'play' : 'pause'); $('.pl-play', box).setAttribute('aria-label', el.paused ? 'Play' : 'Pause');
    $('.pl-t', box).textContent = mmss(Math.floor(t)) + ' / ' + mmss(Math.floor(D)); const r = $('.pl-r', box); if (document.activeElement !== r || !el.paused) r.value = Math.round(1000 * t / D);
    const bars = $$('.wv i', box), n = Math.round(bars.length * t / D); bars.forEach((b, i) => b.classList.toggle('on', i < n));
    const ci = AUD[k].cues.findIndex(c => t >= c[0] - .05 && t < c[1] + .3), who = el.paused || ci < 0 ? '' : lines(k)[ci].who;
    $$('[data-sp]', box).forEach(e => e.classList.toggle('on', e.dataset.sp === who));
    $$('.trs[data-d="' + k + '"] [data-c]').forEach(e => e.classList.toggle('on', +e.dataset.c === ci && t > 0));
    const hd = $('.dheard[data-d="' + k + '"]'); if (hd) hd.hidden = !S().heard[k]; });
}
const play = k => { ['a', 'b'].forEach(x => { if (x !== k) PL[x].el.pause(); }); PL[k].el.play().catch(() => { if (PL[k].el.error) { PL[k].bad = true; fresh(); } toast(PL[k].el.error ? 'The audio file is missing. Read the diary aloud instead.' : 'Press Play again', 'warn'); }); };
Object.assign(ACT, {
  aPlay: el => { const k = el.dataset.d, a = PL[k].el; PL[k].part = null; if (a.paused) { if (a.ended || a.currentTime >= dur(k) - .1) a.currentTime = 0; play(k); } else a.pause(); },
  aReplay: el => { const k = el.dataset.d; PL[k].part = null; PL[k].el.currentTime = 0; play(k); },
  aSeek: el => { const k = el.dataset.d; PL[k].part = null; PL[k].el.currentTime = AUD[k].cues[+el.dataset.c][0]; if (PL[k].el.paused) play(k); },
  aPart: el => { const k = el.dataset.d, c = AUD[k].cues[+el.dataset.s], a = PL[k].el; if (PL[k].bad) { const l = lines(k)[+el.dataset.s]; return modal(`<h2>Listen again</h2><p class="muted">The audio file is missing — read this line aloud:</p>${quote(l.who, l.t)}`, { label: 'Listen again' }); }
    if (!a.paused) { a.pause(); PL[k].part = null; return; } a.currentTime = Math.max(0, c[0] - .1); PL[k].part = c[1] + .2; play(k); },
  aHeard: el => { S().heard[el.dataset.d] = true; save(); rerender(); }
});
document.addEventListener('input', e => { const d = e.target.dataset && e.target.dataset.d; if (!d || !PL[d]) return; if (e.target.matches('.pl-r')) { PL[d].part = null; PL[d].el.currentTime = dur(d) * e.target.value / 1000; audUI(); } if (e.target.matches('.pl-v')) PL[d].el.volume = e.target.value / 100; });
function transcript(k, read) { let c = 0; return `<div class="trs" data-d="${k}">${L.listen.diaries[k].lines.map(l => `<p class="${l[0]}"><b style="color:${L.cast[l[0]].color}">${L.cast[l[0]].name}</b>${read ? readerChip('diary:' + k + ':' + l[0], 'Read') : ''}<span>${l[1].map(x => `<button data-a="aSeek" data-d="${k}" data-c="${c++}">${esc(x)}</button>`).join(' ')}</span></p>`).join('')}</div>`; }
function diary(k) {
  const D = L.listen.diaries[k], P = PL[k], tr = isOn('tr:' + k), A = AUD[k];
  return `<article class="diary t-${k}"><figure>${img(D.img, { eager: true })}<figcaption><span class="tbadge t-${k}">Timeline ${D.k}</span><time>${D.time}</time></figcaption></figure><div class="diary-b"><h2>${esc(D.title)}</h2>
    ${P.bad ? `<div class="short"><span class="warnt">${icon('mic')} Teacher Read-Aloud: the audio file is not available. Two students read the diary aloud.</span><button class="btn ghost xs" data-a="aHeard" data-d="${k}">${icon('check')}<span>Mark as listened</span></button></div>`
      : `<div class="pl" data-d="${k}"><div class="pl-w"><div class="wv" aria-hidden="true">${A.peaks.map(p => `<i style="height:${Math.max(6, p)}%"></i>`).join('')}</div><input class="pl-r" data-d="${k}" type="range" min="0" max="1000" value="0" aria-label="Position in diary ${D.k}"></div>
        <div class="row wrap"><button class="pl-play" data-a="aPlay" data-d="${k}" aria-label="Play">${icon('play')}</button><button class="btn ghost sm" data-a="aReplay" data-d="${k}">${icon('replay')}<span>Replay</span></button><span class="pl-t">0:00</span><span class="spk"><i data-sp="leo">Leo</i><i data-sp="mia">Mia</i></span>
          <label class="vol">${icon('vol')}<input class="pl-v" data-d="${k}" type="range" min="0" max="100" value="${Math.round(P.el.volume * 100)}" aria-label="Volume"></label></div></div>`}
    <div class="row wrap">${revealBtn('tr:' + k, 'Reveal Transcript', 'list', { off: 'Hide Transcript' })}<span class="tag ok dheard" data-d="${k}" ${S().heard[k] ? '' : 'hidden'}>${icon('check')} Listened</span>${S().heard[k] || P.bad ? '' : `<button class="btn ghost xs tch" data-a="aHeard" data-d="${k}" title="For example, if you read the diary aloud yourself">${icon('check')}<span>Mark as listened</span></button>`}</div>
    ${tr || P.bad ? transcript(k, P.bad) : ''}</div></article>`;
}
VIEWS['s4-listen'] = {
  render: () => `<section class="scr diaries"><header><h1>Two Future Diaries</h1><p class="lead">${esc(L.listen.task)}</p><div class="row wrap">${revealBtn('icq4', 'Instruction check', 'help')}</div>${revealBox('icq4', ccq('icq4', L.listen.icq, 'Quick check'), 'hint')}</header>
    <div class="dgrid">${diary('a')}${diary('b')}</div></section>`,
  bind: () => audUI(), onReveal: k => { if (/^tr:/.test(k)) rerender(); },
  nextLabel: () => 'Questions'
};
VIEWS['s4-check'] = { render: () => `<section class="scr narrow"><h1>Diary Check</h1>${taskShell('listening', (t, c) => body('listening', t, c), { doneTitle: 'You know both Saturdays!' })}</section>`, bind: () => audUI(), onReveal: redraw };
VIEWS['s4-reveal'] = {
  render: () => { const s = S(), on = s.unlocked;
    return `<section class="scr reveal ${on ? 'open' : ''}"><h1>12:00 · What really happened?</h1><div class="noon big">${['a', 'b'].map(k => `<div class="nc t-${k} ${on ? 'ani' : ''}"><span class="tbadge t-${k}">Timeline ${k.toUpperCase()}</span><figure>${img(k === 'a' ? 'room-timeline-a' : 'park', { eager: true })}</figure><time>12:00</time>${on ? `<b>${esc(L.reveal[k].t)}</b><p>${esc(L.reveal[k].d)}</p>` : `<b>${icon('lock')} Locked</b>`}</div>`).join('')}</div>
      ${on ? quote(L.reveal.say.who, L.reveal.say.t, 'rv-mia') : `<div class="row wrap center"><button class="btn pri xl" data-a="unlock">${icon('lock')}<span>Unlock 12:00</span></button></div>${s.heard.a && s.heard.b ? '' : '<p class="muted sm center tch">The diaries were not fully played — you can still unlock manually.</p>'}`}</section>`; },
  next: () => { if (!S().unlocked) { ACT.unlock(); return false; } },
  nextLabel: () => S().unlocked ? 'Next' : 'Unlock 12:00'
};
ACT.unlock = () => { S().unlocked = true; sfx('door'); save(); rerender(); };

/* ═════════ SCENE 5 · WHAT DID THEY SAY? ═════════ */
VIEWS['s5-discover'] = {
  render: () => { const G = L.grammar.discover, on = isOn('disc');
    const to = on ? esc(G.to).replace(/\bhe\b/, '<mark>he</mark>').replace(/\bwas\b/, '<mark>was</mark>') : esc(G.to);
    return `<section class="scr narrow disc"><h1>What did Leo say?</h1><div class="dcmp"><div class="dq">${face('leo')}<div><span class="kick">Leo’s words</span><p class="big">“${on ? esc(G.from).replace(/^I\b/, '<mark>I</mark>').replace(/\bam\b/, '<mark>am</mark>') : esc(G.from)}”</p></div></div><span class="darr">${icon('next')}</span><div class="dq rep"><span class="kick">Reported</span><p class="big">${to}</p></div></div>
      <div class="row wrap">${revealBtn('disc', 'Show the changes', 'eye', { hot: 'a', off: 'Hide the changes' })}<button class="rv" data-a="grammar">${icon('layers')}<span>Grammar Help</span></button></div>
      ${on ? `<div class="chg">${G.marks.map(m => `<span><b>${esc(m[0])}</b>${icon('next')}<b>${esc(m[1])}</b></span>`).join('')}</div>` : ''}
      ${ccq('ccq5', L.grammar.ccq, 'Concept check')}</section>`; },
  onReveal: k => { if (k === 'disc') rerender(); }
};
function bonusModal() {
  modal(`<h2>Bonus Bank · questions & requests</h2><p class="muted">Optional — these were not part of Lesson 18. Not counted in N × R.</p><ol class="bonus">${B.bonus.map(t => `<li>${quote(t.who, t.say)}<div class="row wrap">${revealBtn('bn:' + t.id, 'Reveal Answer', 'eye', { cls: 'xs' })}</div>${revealBox('bn:' + t.id, `<p class="big">${esc(t.a)}</p>`, 'ans')}</li>`).join('')}</ol>`, { wide: true, label: 'Bonus Bank' });
}
ACT.bonus = () => bonusModal();
VIEWS['s5-report'] = {
  render: () => `<section class="scr narrow"><div class="row between"><h1>Report It!</h1><span class="row wrap"><button class="rv" data-a="grammar">${icon('layers')}<span>Grammar Help</span></button>${S().settings.optional ? `<button class="rv tch" data-a="bonus">${icon('star')}<span>Bonus Bank</span></button>` : ''}</span></div><p class="lead">Report what Leo or Mia said. Explain your answer if you can.</p>
    ${taskShell('grammar', (t, c) => body('grammar', t, c, revealBtn('grammar:' + c.tid + ':p', 'Peer Check', 'users')) + revealBox('grammar:' + c.tid + ':p', `<ul class="peer">${L.peerCheck.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, 'q'), { doneTitle: 'Excellent reporting!' })}</section>`,
  onReveal: redraw
};
VIEWS['s5-challenge'] = {
  render: () => `<section class="scr narrow"><h1>Reporting Verbs Challenge</h1><p class="lead">Optional. Report the sentence with the verb on the card.</p><div class="vcards">${L.verbs.map((v, i) => `<article class="vcard"><span class="kind">${esc(v.v)}</span><p class="big">${esc(v.d)}</p>${readerChip('verb' + i, 'Answer')}<div class="row wrap">${revealBtn('vb:' + i, 'Reveal Answer', 'eye', { cls: 'xs' })}</div>${revealBox('vb:' + i, `<p>${esc(v.r)}</p>`, 'ans')}</article>`).join('')}</div></section>`
};

/* ═════════ SCENE 6 · YOUR SCREEN, YOUR RULES ═════════ */
function sideCard(t, c) {
  if (t.custom) return body('speaking', t, c);
  const k = 'speaking:' + c.tid, s = S(), pick = s.sides[c.tid], others = eng.active().filter(x => x.id !== c.sid);
  const ask = others.length ? others[[...c.tid].reduce((a, ch) => a + ch.charCodeAt(0), 0) % others.length].name : '';
  return `<div class="tb side"><p class="situ center">${esc(t.q)}</p><div class="sides">${[['a1', 'A'], ['a2', 'B']].map(([f, l]) => `<button class="sopt ${pick === f ? 'on' : pick ? 'dim' : ''}" data-a="sidePick" data-id="${c.tid}" data-f="${f}"><i>${l}</i><span>${esc(t[f])}</span></button>`).join('<span class="sor">or</span>')}</div>
    <div class="row wrap center"><button class="rv" data-a="sideT">${icon('timer')}<span>25 seconds</span></button>${revealBtn(k + ':st', 'Sentence starters', 'msg', { hot: 'h' })}${revealBtn(k + ':a', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}${revealBtn(k + ':f', 'Ask a classmate', 'users')}</div>
    ${revealBox(k + ':st', `<div class="phr">${L.side.starters.map(x => `<span>${esc(x)}</span>`).join('')}</div>`, 'q')}
    ${revealBox(k + ':a', `<p class="big">${esc(t.pa)}</p><p class="muted sm">One possible answer. There is no right or wrong choice.</p>`, 'ans')}
    ${revealBox(k + ':f', `<p class="big">${esc(t.fu)}</p>${ask ? `<p class="muted">Asked by <b>${esc(ask)}</b></p>` : ''}`, 'q')}</div>`;
}
VIEWS['s6-side'] = { render: () => `<section class="scr narrow"><h1>Choose Your Side</h1><p class="lead">${esc(L.side.task)}</p>${taskShell('speaking', sideCard, { doneTitle: 'Great opinions!' })}</section>` };
Object.assign(ACT, {
  sidePick: el => { S().sides[el.dataset.id] = el.dataset.f; sfx('ping'); save(); rerender(); },
  sideT: () => { K.timerSet(25, 'Speaking'); K.timerStart(); }
});
scene('s6-bridge', () => L.s6bridge, { btn: 'TIMELINE C — YOUR VERSION' });

K.shared = { film, scene, taskShell, body, ccq, quote, face, redraw, voteBox, vtot, match, norm };
})();
