/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · ЕКРАНИ: Teacher Setup · Chapter 1–5
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L41K;
const { L, B, CFG, eng, STAGES, VIEWS, ACT, $, $$, esc, fmt, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, next, rerender, sfx, readerChip, stageOf, wordOf, mmss } = K;
const S = () => K.S();

/* ═════════ спільні компоненти ═════════ */
function ccq(key, list, title) {
  return `<div class="ccq"><span class="kick">${esc(title || 'Check')}</span>${list.map((c, i) => `<div class="ccq-row"><span>${esc(c.q)}</span>${revealBtn(key + ':q' + i, 'Answer', 'eye', { cls: 'xs' })}${revealBox(key + ':q' + i, `<b>${esc(c.a)}</b>`, 'inl')}</div>`).join('')}</div>`;
}
const face = (who, cls) => `<span class="av ${cls || ''}" style="--cc:${L.cast[who].color}">${img(L.cast[who].face, { cls: 'avi', eager: true })}</span>`;
/* рядок-репліка над завданням */
const quote = (who, t, key) => `<div class="qt">${face(who)}<div><b style="color:${L.cast[who].color}">${L.cast[who].name}</b>${key ? readerChip(key, 'Read') : ''}<p>${esc(t)}</p></div></div>`;

/* ── кіносцена: кадр на весь екран + репліка як субтитр; Next відкриває репліки по черзі ── */
function film(id, lines, opt) {
  opt = opt || {}; const n = lines.length, i = Math.min(S().line[id] || 0, n - 1), x = lines[i], c = L.cast[x.who], last = i === n - 1;
  return `<section class="film">${`<div class="film-bg">${img(x.still, { cls: 'bgimg', eager: true })}</div>`}<div class="film-in">
    <div class="cap" style="--cc:${c.color}"><div class="cap-h"><b>${esc(c.name)}</b>${readerChip(id + ':' + i, 'Read aloud')}</div><p aria-live="polite">${esc(x.t)}</p></div>
    <div class="row wrap"><button class="btn pri xl" data-a="next"><span>${esc(last ? opt.btn || 'Continue' : 'Next line')}</span>${icon('next')}</button>${opt.extra || ''}</div></div></section>`;
}
function scene(id, get, opt) {
  opt = opt || {};
  VIEWS[id] = {
    render: () => { const l = get(); return l ? film(id, l, opt) : opt.empty(); },
    next: () => { const l = get(); if (l && (S().line[id] || 0) < l.length - 1) { S().line[id] = (S().line[id] || 0) + 1; save(); rerender(); return false; } },
    prev: () => { const l = get(); if (l && S().line[id] > 0) { S().line[id]--; save(); rerender(); return false; } },
    nextLabel: () => { const l = get(); return l && (S().line[id] || 0) < l.length - 1 ? 'Next line' : 'Next'; }
  };
}
Object.keys(L.scenes).forEach(id => scene(id, () => L.scenes[id], { btn: L.buttons[id] }));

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
    return `<div class="tk empty">${none ? '' : icon('check', 'bigok')}<h2>${none ? 'Individual practice is off here (×0)' : esc(opts.doneTitle || 'Everybody has answered!')}</h2><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button>
      <div class="aft"><div class="tch">${shortBox(stId)}</div><div class="row wrap center">${hist ? `<button class="btn ghost sm" data-a="tUndo" data-st="${stId}">${icon('undo')}<span>Back to the last task</span></button>` : ''}${optionalAdd(stId)}</div></div></div>`;
  }
  eng.markShown(stId);
  const pos = sm.done + 1, tot = sm.done + sm.left;
  return `<div class="tk ${opts.cls || ''}" data-tid="${c.tid}">
    <div class="tk-top"><b class="tk-name">${esc(c.name)}</b><span class="tk-n">${c.x ? 'Optional · ' : ''}${pos} / ${tot}</span><i class="tk-bar"><em style="width:${100 * sm.done / tot}%"></em></i></div>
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
  tDone: el => { S().cardOpen = null; eng.complete(el.dataset.st, 'ok'); sfx('ok'); afterTask(el.dataset.st); },
  tSkip: el => { S().cardOpen = null; eng.complete(el.dataset.st, 'skip'); afterTask(el.dataset.st); },
  tLater: el => { S().cardOpen = null; if (!eng.later(el.dataset.st)) toast('Nobody else is waiting here', 'warn'); rerender(); },
  tReplace: el => { const id = eng.replace(el.dataset.st); if (!id) toast('No other unused task in this bank', 'warn'); else if (S().cardOpen) S().cardOpen = id; save(); rerender(); },
  tUndo: el => { const t = eng.undo(el.dataset.st); if (!t) toast('This is the first task', 'warn'); else if (el.dataset.st === 'speaking') S().cardOpen = t.tid; save(); rerender(); },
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

/* ── тіло завдання: mc · tf · gap · fix · open ── */
const same = (a, b) => String(a).toLowerCase().replace(/[’`]/g, '\'').replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim() === String(b).toLowerCase().replace(/[’`]/g, '\'').replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
const ansOf = t => t.full || t.pa || (Array.isArray(t.a) ? t.a.join(' … ') : t.a) || '';
function body(st, t, c) {
  const s = S(), id = c.tid, k = st + ':' + id, on = isOn(k + ':a'), opts = t.type === 'tf' ? ['True', 'False'] : t.o, p = s.pick[id], solved = opts && p != null && opts[p] === t.a;
  let q = '';
  if (t.type === 'gap') { const parts = t.q.split('___'), v = s.typed[id] || []; q = `<p class="situ">${parts.map((x, i) => esc(x) + (i < parts.length - 1 ? (on ? `<span class="blank on">${esc(t.a[i])}</span>` : `<input class="gap" data-gap="${id}" data-i="${i}" value="${esc(v[i] || '')}" size="${Math.max(5, t.a[i].length)}" maxlength="24" autocomplete="off" spellcheck="false" aria-label="Missing word ${i + 1}">`) : '')).join('')}</p>`; }
  else if (t.type === 'fix') { const w = t.q.split(' '); q = on ? `<p class="situ"><s class="muted">${esc(t.q)}</s></p>` : `<p class="situ words">${w.map((x, i) => `<button class="wbtn ${p === i ? (i === 2 ? 'ok' : 'no') : ''}" data-a="fixPick" data-id="${id}" data-i="${i}">${esc(x)}</button>`).join(' ')}</p>${p === 2 ? '<p class="lead">Yes, the mistake is here. Now say the correct sentence.</p>' : '<p class="muted">Tap the word that is wrong, then say the correct sentence.</p>'}`; }
  else q = `<p class="situ">${esc(t.q).replace('___', '<span class="blank">&nbsp;</span>')}</p>`;
  const why = t.why ? `<p class="muted">${esc(t.why)}</p>` : '';
  return `<div class="tb">${t.task || t.custom ? `<span class="kind">${esc(t.task || 'Your teacher’s question')}</span>` : ''}${t.who ? quote(t.who, t.say) : ''}${q}
    ${opts ? `<div class="opts n${opts.length}">${opts.map((o, i) => `<button class="opt ${on || solved ? (o === t.a ? 'ok' : 'dim') : p === i ? 'no' : ''}" data-a="oPick" data-st="${st}" data-id="${id}" data-i="${i}">${esc(o)}</button>`).join('')}</div>` : ''}
    ${solved && !on && why ? `<div class="rvbox ans">${why.replace('class="muted"', '')}</div>` : ''}
    <div class="row wrap">${t.type === 'gap' && !on ? `<button class="btn ghost sm" data-a="gapCheck" data-st="${st}" data-id="${id}">${icon('check')}<span>Check</span></button>` : ''}${t.at ? `<button class="rv" data-a="aPart" data-from="${t.at[0]}" data-to="${t.at[1]}" data-hot="h">${icon('headphones')}<span>Hint: listen again</span></button>` : K.hintFor(t) ? revealBtn(k + ':h', 'Hint', 'bulb', { hot: 'h' }) : ''}${ansOf(t) ? revealBtn(k + ':a', t.open || t.pa ? 'Show Example' : 'Reveal Answer', 'eye', { hot: 'a', off: t.open || t.pa ? 'Hide Example' : 'Hide Answer' }) : ''}</div>
    ${revealBox(k + ':h', `<p>${esc(K.hintFor(t))}</p>`, 'hint')}
    ${on ? `<div class="rvbox ans"><p class="big">${esc(ansOf(t))}</p>${why}${t.open || t.pa ? '<p class="muted sm">One possible answer. Your idea can be different.</p>' : ''}</div>` : ''}</div>`;
}
Object.assign(ACT, {
  oPick: el => { const t = eng.task(el.dataset.st, el.dataset.id), o = t.type === 'tf' ? ['True', 'False'] : t.o, i = +el.dataset.i, ok = o[i] === t.a; if (isOn(el.dataset.st + ':' + el.dataset.id + ':a')) return; S().pick[el.dataset.id] = i; sfx(ok ? 'ok' : 'no'); save(); rerender(); if (!ok) toast('Try again', 'warn'); },
  fixPick: el => { const i = +el.dataset.i; S().pick[el.dataset.id] = i; sfx(i === 2 ? 'ok' : 'no'); save(); rerender(); },
  gapCheck: el => { const id = el.dataset.id, t = eng.task(el.dataset.st, id), v = S().typed[id] || []; if (!v.some(x => x && x.trim())) return toast('Say the answer, or type it first', 'warn');
    if (t.a.every((a, i) => same(a, v[i] || ''))) { S().reveal[el.dataset.st + ':' + id + ':a'] = true; save(); sfx('ok'); rerender(); } else toast('Different from the model answer. Is it another good idea? Ask your teacher.', 'warn'); }
});
document.addEventListener('input', e => { const d = e.target.dataset; if (d && d.gap) { const v = S().typed[d.gap] = S().typed[d.gap] || []; v[+d.i] = e.target.value; save(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.gap) { const b = $('#view [data-a="gapCheck"]'); if (b) b.click(); } });
const redraw = k => { if (/:a$/.test(k)) rerender(); };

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
    return `<section class="scr setup"><header class="su-head"><div><h1>Teacher Setup</h1><p class="muted">Lesson 41 · ${esc(L.official)} · ${esc(L.title)}</p></div>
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
        <div class="card"><h3>Timers</h3><div class="tms">${numField('prepSec', 'Preparation, min', 1, 20, .5, 60)}${numField('presentSec', 'Presentation, s', 20, 300, 5, 1)}${numField('speakSec', 'Event card, s', 15, 180, 5, 1)}</div></div>
        <div class="card"><h3>Lesson options</h3>${tog('optional', 'Optional activities', 'Discussion and The Values Compass')}${tog('videos', 'Videos', 'Two intro videos, 10 seconds each')}${tog('sound', 'Sound effects', 'Quiet signals')}${tog('motion', 'Animations', 'Doors, cards and transitions')}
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
const rosterKey = g => 'ak_l41_roster:' + g;
/* імена групи: з цього уроку або з попередніх (39, 40) у цьому браузері */
const roster = g => { for (const k of [rosterKey(g), 'ak_l40_roster:' + g, 'ak_l39_roster:' + g]) try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (Array.isArray(v) && v.length) return v.map(x => String(x && x.name || x)); } catch (e) { /* */ } return null; };
Object.assign(ACT, {
  suGroup: el => {
    const g = el.dataset.g, s = S(); if (s.group === g) return;
    const names = roster(g), saved = localStorage.getItem(K.groupKey(g));
    if (!s.group && !s.started && !saved) { s.group = g; if (names && names.length) { eng.setCount(names.length); eng.active().forEach((st, i) => eng.rename(st.id, names[i])); } saveNow(); rerender(); return; }
    saveNow();
    let other = saved;
    if (!other) { const f = K.FRESH(); f.group = g; f.settings = Object.assign({}, s.settings); other = JSON.stringify(f); if (names && names.length) localStorage.setItem('ak_l41_pending', JSON.stringify({ students: names.map(n => ({ name: n, active: true })), preset: s.eng.preset })); }
    K.noSave(); localStorage.setItem(K.KEY, other); location.reload();
  },
  suAddGroup: () => {
    const m = modal(`<h2>Add a group</h2><p class="muted">For a local session. Permanent groups live in Teacher Dashboard.</p><div class="col"><input class="inp" id="ngId" placeholder="Group number, e.g. 650" maxlength="12"><input class="inp" id="ngWhen" placeholder="Schedule (optional)" maxlength="40"></div><div class="row end"><button class="btn pri" id="ngOk">Add group</button></div>`, { label: 'Add group' });
    $('#ngOk', m).onclick = () => { const id = $('#ngId', m).value.trim().replace(/[^\w-]/g, ''); if (!id) return toast('Enter a group number', 'warn'); const list = K.customGroups(); if (!list.concat(CFG.GROUPS).find(x => x.id === id)) list.push({ id, label: 'Group ' + id, when: $('#ngWhen', m).value.trim() }); localStorage.setItem('ak_l41_groups', JSON.stringify(list)); closeModal(); rerender(); };
  },
  suPresent: el => { if (!eng.setActive(el.dataset.sid, el.checked)) toast('Maximum 12 students', 'warn'); rerender(); },
  suCount: el => { const n = eng.active().length + +el.dataset.d; if (n > 12) return toast('Maximum 12 students', 'warn'); eng.setCount(n); rerender(); },
  suAdd: () => { const i = $('#suNew'), v = i && i.value.trim(); if (!v) return; const free = !S().started && eng.active().find(s => s.auto); if (free) eng.rename(free.id, v); else if (!eng.addStudent(v)) return toast('Maximum 12 students', 'warn'); rerender(); setTimeout(() => { const n = $('#suNew'); if (n) n.focus(); }, 20); },
  suPreset: el => { const p = el.dataset.p; if (p === 'custom') { S().eng.preset = 'custom'; save(); } else eng.applyPreset(p); rerender(); },
  suMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + +el.dataset.d); rerender(); },
  suFormat: el => { S().settings.format = el.dataset.f; save(); rerender(); },
  suSet: el => { S().settings[el.dataset.k] = el.checked; if (el.dataset.k === 'videos' && !S().started) eng.rebuild('warmup'); save(); K.draw(false); },
  suStart: () => { const s = S(); if (!eng.active().length) return toast('Add at least one student', 'warn'); s.started = true; s.startedAt = Date.now(); if (s.group) localStorage.setItem(rosterKey(s.group), JSON.stringify(eng.active().filter(x => !x.auto).map(x => x.name))); save(); go('c1-hero'); },
  suResume: () => go(S().resumeAt && S().resumeAt !== 'setup' ? S().resumeAt : 'c1-hero'),
  /* Lesson Overview: розділи, продовження, словник, перезапуск */
  overview: () => { const s = S();
    modal(`<h2>Lesson Overview</h2><ol class="ovl">${K.CH.map(p => { const i = K.partInfo(p.k), sc = K.SCREENS.find(x => x.p === p.k); return `<li class="${i.status}"><button data-a="ovGo" data-s="${sc.id}" title="${esc(p.t)}"><i>${p.n}</i><b>${K.opened(p.k) ? esc(p.t) : 'Chapter ' + p.n}</b><em>${K.opened(p.k) ? i.label + (i.detail ? ' · ' + i.detail : '') : 'Not opened yet'}</em></button></li>`; }).join('')}</ol>
      <div class="row wrap">${s.started ? `<button class="btn pri" data-a="mclose">${icon('play')}<span>Resume Lesson</span></button>` : ''}<button class="btn ghost" data-a="words">${icon('book')}<span>Review Vocabulary</span></button><button class="btn ghost" data-a="ovGo" data-s="gz">${icon('gamepad')}<span>Game Zone</span></button><a class="btn ghost" href="${esc(CFG.PLATFORM_HOME)}">${icon('home')}<span>All lessons</span></a>${s.started ? `<button class="btn danger" data-a="restartLesson">${icon('trash')}<span>Restart Lesson</span></button>` : ''}</div>`, { wide: true, label: 'Lesson Overview' }); },
  ovGo: el => { closeModal(); go(el.dataset.s); }
});

/* ═════════ CHAPTER 1 · FOUR FRIENDS, FOUR FUTURES ═════════ */
VIEWS['c1-hero'] = {
  render: () => `<section class="hero"><div class="slices" aria-hidden="true">${[['leo', '64% 30%'], ['mia-proud', '17% 40%'], ['maya-window', '66% 30%'], ['sam-smile', '42% 40%']].map(([id, pos], i) => `<i style="--n:${i}">${img(id, { eager: true, cls: 'sli', pos })}</i>`).join('')}</div>
    <div class="hero-in"><p class="hero-k">Lesson 41 · ${esc(L.official)}</p><h1>${esc(L.title)}</h1><p class="hero-s">${esc(L.tagline)}</p>
      <div class="hero-t"><div>${L.intro.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>
      <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Meet the Friends</span>${icon('next')}</button>${readerChip('intro', 'Read aloud')}</div></div></section>`,
  nextLabel: () => 'Meet the Friends'
};
function videoScreen(vid) {
  const v = L.video[vid], t = eng.queue('warmup').find(x => x.tid === v.task), d = (S().eng.done.warmup || {})[v.task], sid = t ? t.sid : d && d.sid, k = 'vq:' + vid;
  return `<section class="scr vid"><h1>${esc(v.title)}</h1>${K.videoBlock(vid)}
    <div class="vq ${d ? 'ok' : ''}"><b class="tk-name">${sid ? esc(eng.nameOf(sid)) : 'Everyone'}</b><p>${esc(v.q)}</p><div class="row wrap">${revealBtn(k, 'Show Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}${t ? `<button class="btn ok" data-a="vqDone" data-t="${v.task}">${icon('check')}<span>Done</span></button>` : d ? `<span class="tag ok">${icon('check')} ${d.res === 'skip' ? 'Skipped' : 'Answered'}</span>` : ''}</div>${revealBox(k, `<p class="big">${esc(v.a)}</p>`, 'ans')}</div></section>`;
}
ACT.vqDone = el => { eng.completeTid('warmup', el.dataset.t, 'ok'); sfx('ok'); next(); };
['1', '2'].forEach(n => { VIEWS['c1-video' + n] = { render: () => videoScreen('intro' + n), bind: root => K.bindVideos(root) }; });

VIEWS['c1-news'] = {
  render: () => { const on = isOn('news'); return `<section class="scr news ${on ? 'open' : ''}">${on ? `<article class="sheet"><p class="sheet-k">School announcement</p><h1>${esc(L.news.t)}</h1>${L.news.p.map(p => `<p>${esc(p)}</p>`).join('')}<div>${readerChip('news', 'Read aloud')}</div></article>`
    : `<button class="envl" data-a="newsOpen"><span class="envl-f"></span><span class="envl-s">${icon('mag')}</span><b>One new message for all students</b><em>Tap to open</em></button>`}</section>`; },
  next: () => { if (!isOn('news')) { ACT.newsOpen(); return false; } },
  nextLabel: () => isOn('news') ? 'Next' : 'Open'
};
ACT.newsOpen = () => { S().reveal.news = true; save(); sfx('ping'); rerender(); };

VIEWS['c1-chat'] = {
  render: () => { const n = Math.min(S().chatN, L.chat.length), all = n >= L.chat.length;
    return `<section class="scr chat"><div class="phone"><header><span class="faces">${Object.keys(L.cast).map(w => face(w, 's')).join('')}</span><div><b>Future Week 😬</b><em>Leo, Mia, Maya, Sam</em></div></header><div class="chat-b" aria-live="polite">
      ${L.chat.slice(0, n).map((m, i) => { const c = L.cast[m.who]; return `<div class="cm ${i % 2 ? 'r' : ''} ${i === n - 1 ? 'new' : ''}" style="--cc:${c.color}">${face(m.who)}<div><div class="cm-h"><b>${c.name}</b>${readerChip('chat' + i, 'Read')}</div><p>${esc(m.t)}</p></div></div>`; }).join('')}</div>
      ${all ? '' : `<footer><button class="btn pri" data-a="chatMore">${icon('msg')}<span>Next message</span></button></footer>`}</div></section>`; },
  next: () => { if (S().chatN < L.chat.length) { ACT.chatMore(); return false; } },
  nextLabel: () => S().chatN < L.chat.length ? 'Next message' : 'Next'
};
ACT.chatMore = () => { S().chatN = Math.min(L.chat.length, S().chatN + 1); save(); sfx('ping'); rerender(); };
VIEWS['c1-warm'] = { render: () => `<section class="scr narrow"><h1>What about you?</h1>${taskShell('warmup', (t, c) => body('warmup', t, c), { doneLabel: 'Next student' })}</section>`, onReveal: redraw };

/* ═════════ CHAPTER 2 · THE FUTURE TOOLKIT ═════════ */
VIEWS['c2-cards'] = {
  render: () => { const s = S(), n = L.words.length, i = s.card = Math.max(0, Math.min(n - 1, s.card)), w = L.words[i], k = 'w:' + w.id; s.seen[w.id] = 1; save();
    return `<section class="scr wcard"><figure class="wc-ph">${img(w.img, { eager: true })}</figure><div class="wc-b"><div class="wc-top"><div class="wdots" role="group" aria-label="Vocabulary cards">${L.words.map((x, j) => `<button class="${j === i ? 'on' : ''} ${s.seen[x.id] ? 'seen' : ''}" data-a="cardGo" data-i="${j}" aria-label="Card ${j + 1}"></button>`).join('')}</div><b>${i + 1}/${n}</b></div>
      <h1>${esc(w.w)}</h1>
      <div class="row wrap">${revealBtn(k + ':d', 'Meaning', 'bulb', { hot: 'h' })}${revealBtn(k + ':e', 'Example', 'msg', { hot: 'a' })}${revealBtn(k + ':t', 'Translation', 'globe', { hot: 't' })}${revealBtn(k + ':c', 'CCQ', 'help')}${revealBtn(k + ':p', 'Quick Practice', 'mic')}</div>
      <div class="wc-x">${revealBox(k + ':d', `<p class="big">${esc(w.def)}</p>${w.tip ? `<div class="tip">${w.tip.map(t => `<span><b>${esc(t[0])}</b> + ${esc(t[1])}<em>${esc(t[2])}</em></span>`).join('')}</div>` : ''}`, 'ans')}
      ${revealBox(k + ':e', w.ex.map(x => `<p class="big">${fmt(x)}</p>`).join(''), 'q')}
      ${revealBox(k + ':t', `<p class="big" lang="uk">${esc(w.ua)}</p>`, 'ua')}
      ${revealBox(k + ':c', `<div class="ccq-row"><span class="big">${esc(w.ccq[0])}</span>${revealBtn(k + ':ca', 'Answer', 'eye', { cls: 'xs' })}${revealBox(k + ':ca', `<b>${esc(w.ccq[1])}</b>`, 'inl')}</div>`, 'hint')}
      ${revealBox(k + ':p', `<div class="ccq-row"><span class="big">${esc(w.qp[0])}</span>${revealBtn(k + ':pa', 'Show Example', 'eye', { cls: 'xs' })}${revealBox(k + ':pa', `<b>${esc(w.qp[1])}</b>`, 'inl')}</div>`, 'hint')}</div>
      <div class="row between"><button class="btn ghost" data-a="cardMv" data-d="-1" ${i ? '' : 'disabled'}>${icon('prev')}<span>Previous card</span></button><button class="btn pri" data-a="next"><span>${i < n - 1 ? 'Next card' : 'Finish the toolkit'}</span>${icon('next')}</button></div></div></section>`; },
  next: () => { if (S().card < L.words.length - 1) { ACT.cardMv({ dataset: { d: 1 } }); return false; } },
  prev: () => { if (S().card > 0) { ACT.cardMv({ dataset: { d: -1 } }); return false; } },
  nextLabel: () => S().card < L.words.length - 1 ? 'Next card' : 'Next'
};
ACT.cardMv = el => { K.cardDir = +el.dataset.d; S().card += K.cardDir; save(); rerender(); };
ACT.cardGo = el => { K.cardDir = 1; S().card = +el.dataset.i; save(); rerender(); };

/* ═════════ CHAPTER 3 · THE FIRST DECISIONS ═════════ */
let justOpened = null;
const votesOf = d => S().votes[d];
function decision(d) {
  const D = d === 'd1' ? L.dec1 : L.dec2, key = d === 'd1' ? 'dec1' : 'dec2', s = S(), v = votesOf(d), sel = D.o.find(o => o.id === s[key]), max = Math.max(0, ...D.o.map(o => v[o.id] || 0)), tot = D.o.reduce((a, o) => a + (v[o.id] || 0), 0);
  if (sel) { const ani = justOpened === d + sel.id; justOpened = null; const k = d + ':' + sel.id;
    return `<section class="scr decd"><div class="portal ${ani ? 'ani' : ''}"><div class="pt-i">${img(sel.img, { eager: true })}</div><i class="leaf l"></i><i class="leaf r"></i></div>
      <div class="dc-b"><p class="kick">Our decision for Leo</p><h1>${esc(sel.t)}</h1>
        ${d === 'd1' ? `<p class="lead big">${esc(sel.c)}</p><div class="fu"><p class="big">${esc(sel.q)}</p><div class="row wrap">${revealBtn(k, 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>${revealBox(k, `<p class="big">${esc(sel.a)}</p>`, 'ans')}</div>`
          : `<p class="lead big">${esc(sel.d)}</p><p class="lead">Leo is going to visit the ${esc(sel.t)}. You will see his day later in the story.</p>`}
        <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button><button class="btn ghost" data-a="decChange" data-d="${d}">${icon('undo')}<span>Change decision</span></button></div></div></section>`; }
  return `<section class="scr decs">${quote('leo', D.say, d)}<h1>${esc(D.q)}</h1><div class="doors">${D.o.map((o, i) => { const n = v[o.id] || 0; return `<article class="door ${n && n === max ? 'top' : ''}" style="--n:${i}"><button class="door-v" data-a="vote" data-d="${d}" data-o="${o.id}" aria-label="Vote for ${esc(o.t)}"><span class="door-i">${img(o.img, { eager: true })}</span><b>${esc(o.t)}</b>${o.d ? `<em>${esc(o.d)}</em>` : ''}<span class="door-n">${n ? `<u>${n}</u> vote${n > 1 ? 's' : ''}` : 'Vote'}</span></button><button class="btn ${n && n === max ? 'pri' : 'ghost'} sm" data-a="decide" data-d="${d}" data-o="${o.id}">${icon('check')}<span>Confirm</span></button></article>`; }).join('')}</div>
    <div class="row wrap center">${d === 'd2' ? revealBtn('d2:st', 'Sentence starters', 'msg', { hot: 'h' }) + revealBtn('d2:ex', 'Show Examples', 'eye', { hot: 'a' }) : ''}<span class="muted">Discuss, then tap a door for each vote: ${tot} of ${eng.active().length}.</span>${tot ? `<button class="lnk" data-a="voteReset" data-d="${d}">Clear votes</button>` : ''}</div>
    ${d === 'd2' ? revealBox('d2:st', `<div class="phr">${D.starters.map(x => `<span>${esc(x)}</span>`).join('')}</div>`, 'q') + revealBox('d2:ex', D.o.map(o => `<p>${esc(o.a)}</p>`).join(''), 'ans') : ''}</section>`;
}
[['c3-dec1', 'd1', 'dec1'], ['c3-dec2', 'd2', 'dec2']].forEach(([id, d, key]) => { VIEWS[id] = { render: () => decision(d), next: () => { if (!S()[key]) { toast('Confirm the group’s decision first', 'warn'); return false; } } }; });
Object.assign(ACT, {
  vote: el => { const v = votesOf(el.dataset.d), t = Object.values(v).reduce((a, b) => a + b, 0); if (t >= eng.active().length) return toast('Everybody has voted (' + t + '). Confirm the decision or clear the votes.', 'warn'); v[el.dataset.o] = (v[el.dataset.o] || 0) + 1; sfx('ping'); save(); rerender(); },
  voteReset: el => { S().votes[el.dataset.d] = {}; save(); rerender(); },
  decide: el => { const d = el.dataset.d; S()[d === 'd1' ? 'dec1' : 'dec2'] = el.dataset.o; delete S().line['c5-exp']; justOpened = d + el.dataset.o; sfx('door'); save(); rerender(); },
  decChange: el => { S()[el.dataset.d === 'd1' ? 'dec1' : 'dec2'] = null; save(); rerender(); }
});
VIEWS['c3-help'] = { render: () => `<section class="scr narrow"><h1>Help the friends</h1>${taskShell('vocab', (t, c) => body('vocab', t, c), { doneTitle: 'You helped the friends!' })}</section>`, onReveal: redraw };

/* ═════════ CHAPTER 4 · I CHANGED MY MIND ═════════ */
VIEWS['c4-message'] = {
  render: () => { const i = Math.min(2, S().line['c4-message'] || 0), v = votesOf('pre'), tot = Object.values(v).reduce((a, b) => a + b, 0);
    if (i < 2) return film('c4-message', L.pre.say.map(t => ({ who: 'maya', still: 'maya-window', t })).concat([{ who: 'maya', still: 'maya-window', t: '' }]));
    return `<section class="film"><div class="film-bg">${img('maya-window', { cls: 'bgimg', eager: true })}</div><div class="film-in"><h1 class="film-q">${esc(L.pre.q)}</h1><div class="pvote">${L.pre.o.map(o => `<button data-a="preVote" data-o="${o}"><b>${o}</b><em>${v[o] || 0}</em></button>`).join('')}</div>
      <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Listen to the interview</span>${icon('next')}</button>${tot ? `<button class="lnk" data-a="voteReset" data-d="pre">Clear votes</button>` : ''}</div></div></section>`; },
  next: () => { const s = S(); if ((s.line['c4-message'] || 0) < 2) { s.line['c4-message'] = (s.line['c4-message'] || 0) + 1; save(); rerender(); return false; } },
  prev: () => { const s = S(); if (s.line['c4-message'] > 0) { s.line['c4-message']--; save(); rerender(); return false; } }
};
ACT.preVote = el => { const v = votesOf('pre'), t = Object.values(v).reduce((a, b) => a + b, 0); if (t >= eng.active().length) return toast('Everybody has voted (' + t + ')', 'warn'); v[el.dataset.o] = (v[el.dataset.o] || 0) + 1; sfx('ping'); save(); rerender(); };

/* ── аудіо: один елемент на весь урок (екран можна перемальовувати під час відтворення) ── */
const AUD = CFG.MEDIA.audio.alex, aud = document.createElement('audio'); aud.preload = 'metadata'; aud.src = AUD.src; aud.hidden = true; document.body.appendChild(aud);
let audBad = false, part = null;
const fresh = () => { if (S().scr === 'c4-listen') rerender(); };
aud.addEventListener('error', () => { audBad = true; K.AV_OK[AUD.src] = false; fresh(); });
aud.addEventListener('loadedmetadata', () => { if (audBad) { audBad = false; fresh(); } audUI(); });
const dur = () => aud.duration && isFinite(aud.duration) ? aud.duration : AUD.sec;
function audUI() {
  const box = $('.pl'); $$('[data-a="aPart"]').forEach(b => b.classList.toggle('on', !!part && !aud.paused));
  if (!box) return; const t = aud.currentTime, D = dur(), pc = t / D;
  $('.pl-play', box).innerHTML = icon(aud.paused ? 'play' : 'pause'); $('.pl-play', box).setAttribute('aria-label', aud.paused ? 'Play' : 'Pause');
  $('.pl-t', box).textContent = mmss(Math.floor(t)) + ' / ' + mmss(Math.floor(D)); const r = $('.pl-r', box); if (document.activeElement !== r || !aud.paused) r.value = Math.round(pc * 1000);
  const bars = $$('.wv i', box), n = Math.round(pc * bars.length); bars.forEach((b, i) => b.classList.toggle('on', i < n));
  const ci = L.listen.cues.findIndex(c => t >= c[0] - .1 && t < c[1] + .3), who = aud.paused || ci < 0 ? '' : speakers[ci]; $$('[data-sp]', box).forEach(e => e.classList.toggle('on', e.dataset.sp === who)); $$('.trs [data-c]').forEach(e => e.classList.toggle('on', +e.dataset.c === ci && t > 0));
}
const speakers = L.listen.lines.flatMap(l => l[1].map(() => l[0]));
aud.addEventListener('timeupdate', () => { if (part && aud.currentTime >= part) { aud.pause(); part = null; } audUI(); });
['play', 'pause', 'ended', 'seeked'].forEach(e => aud.addEventListener(e, audUI));
const play = () => aud.play().catch(() => { if (aud.error) { audBad = true; fresh(); } toast(aud.error ? 'The audio file is missing. Read the conversation aloud instead.' : 'Press Play again', 'warn'); });
Object.assign(ACT, {
  aPlay: () => { part = null; if (aud.paused) { if (aud.ended || aud.currentTime >= dur() - .1) aud.currentTime = 0; play(); } else aud.pause(); },
  aReplay: () => { part = null; aud.currentTime = 0; play(); },
  aRate: el => { aud.playbackRate = +el.dataset.r; aud.defaultPlaybackRate = +el.dataset.r; $$('[data-a="aRate"]').forEach(b => b.classList.toggle('on', b === el)); },
  aSeek: el => { part = null; aud.currentTime = L.listen.cues[+el.dataset.c][0]; if (aud.paused) play(); },
  aPart: el => { if (audBad) return toast('The audio file is missing. Your teacher can read this part again.', 'warn'); if (!aud.paused) { aud.pause(); part = null; return; } aud.currentTime = +el.dataset.from; part = +el.dataset.to; play(); }
});
document.addEventListener('input', e => { if (e.target.matches('.pl-r')) { part = null; aud.currentTime = dur() * e.target.value / 1000; audUI(); } if (e.target.matches('.pl-v')) aud.volume = e.target.value / 100; });
const trans = roles => { let c = 0; return `<div class="trs">${roles ? `<p class="roles">Host: <b>${esc(roles[0])}</b> · Alex: <b>${esc(roles[1])}</b></p>` : ''}${L.listen.lines.map(l => `<p class="${l[0].toLowerCase()}"><b>${l[0]}</b><span>${l[1].map(x => `<button data-a="aSeek" data-c="${c++}">${esc(x)}</button>`).join(' ')}</span></p>`).join('')}</div>`; };
VIEWS['c4-listen'] = {
  render: () => { const s = S(), tr = isOn('tr'), a = eng.active(), roles = [a[0], a[1 % a.length]].map(x => x.name);
    return `<section class="scr pod ${tr ? 'tr' : ''}"><div class="pod-m"><figure class="pod-ph">${img('alex-podcast', { eager: true })}<figcaption><b>Alex</b> 24, a young designer</figcaption></figure>
      <div class="pod-b"><h1>${esc(L.listen.title)}</h1><p class="lead">${esc(L.listen.task)}</p>
        ${audBad ? `<div class="short"><span class="warnt">Audio file not found: ${esc(AUD.src)}. Two students can read the conversation aloud.</span></div>` : `<div class="pl"><div class="pl-w"><div class="wv" aria-hidden="true">${L.listen.peaks.map((p, i) => `<i style="height:${Math.max(6, p)}%"></i>`).join('')}</div><input class="pl-r" type="range" min="0" max="1000" value="0" aria-label="Position in the audio"></div>
          <div class="row wrap"><button class="pl-play" data-a="aPlay" aria-label="Play">${icon('play')}</button><button class="btn ghost sm" data-a="aReplay">${icon('replay')}<span>Replay</span></button><span class="pl-t">0:00</span><span class="spk"><i data-sp="Host">Host</i><i data-sp="Alex">Alex</i></span>
            <span class="pl-x"><span class="seg" role="group" aria-label="Playback speed">${[.85, 1, 1.15].map(r => `<button data-a="aRate" data-r="${r}" class="${aud.playbackRate === r ? 'on' : ''}">${r}×</button>`).join('')}</span><label class="vol">${icon('vol')}<input class="pl-v" type="range" min="0" max="100" value="${Math.round(aud.volume * 100)}" aria-label="Volume"></label></span></div></div>`}
        <div class="row wrap">${revealBtn('tr', 'Show Transcript', 'list', { off: 'Hide Transcript' })}${audBad ? '' : `<button class="rv tch" data-a="readAloud">${icon('mic')}<span>No sound? Read it aloud</span></button>`}</div></div></div>
      ${tr ? trans(audBad || K.readRoles ? roles : null) : ''}</section>`; },
  bind: () => audUI(), onReveal: k => { if (k === 'tr') { if (!isOn('tr')) K.readRoles = false; rerender(); } },
  nextLabel: () => 'Questions'
};
ACT.readAloud = () => { K.readRoles = true; S().reveal.tr = true; aud.pause(); save(); rerender(); };
VIEWS['c4-check'] = { render: () => `<section class="scr narrow"><h1>Listening Detective</h1>${taskShell('listening', (t, c) => body('listening', t, c), { doneTitle: 'Case closed!' })}</section>`, bind: () => audUI(), onReveal: redraw };
VIEWS['c4-talk'] = { render: () => `<section class="scr narrow talk1"><h1>${esc(L.discuss.q)}</h1><p class="lead">What do you think? Give one reason or one example.</p><div class="row wrap">${revealBtn('talk:a', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>${revealBox('talk:a', `<p class="big">${esc(L.discuss.a)}</p>`, 'ans')}</section>` };

/* ═════════ CHAPTER 5 · THE UNEXPECTED TWIST ═════════ */
scene('c5-exp', () => { const s = S(), o = L.dec2.o.find(x => x.id === s.dec2); if (!o) return null; const E = L.exp;
  return [{ who: 'leo', still: o.img, t: o.scene }, { who: 'leo', still: 'leo-mia', t: (s.dec1 ? E.d1[s.dec1] + ' ' : '') + E.common.t }, E.mia]; },
  { btn: 'Draw an Unexpected Event', empty: () => `<section class="scr narrow"><div class="tk empty"><h2>Where did Leo go?</h2><p class="lead">The group has not chosen a workplace yet.</p><button class="btn pri xl" data-a="goto" data-s="c3-dec2"><span>Choose a workplace</span>${icon('next')}</button></div></section>` });

const h32 = str => { let h = (S().eng.seed || 1) >>> 0; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h ^ (h >>> 15); };
const deck = () => { const d = S().eng.done.speaking || {}; return eng.queue('speaking').map(t => t.tid).concat(Object.keys(d)).sort((a, b) => (h32(a) >>> 0) - (h32(b) >>> 0)); };
let flipped = null;
function eventCard(t, c) {
  if (t.custom) return body('speaking', t, c);
  const k = 'speaking:' + c.tid, s = S(), others = eng.active().filter(x => x.id !== c.sid), pq = L.peer5[(s.peerI || 0) % L.peer5.length], ani = flipped === c.tid; flipped = null;
  return `<div class="ev ${ani ? 'ani' : ''}"><figure>${img(t.img, { eager: true })}</figure><div class="ev-b"><h2>${esc(t.t)}</h2><p class="lead">${esc(t.s)}</p><p class="situ">${esc(t.q)}</p>
      <div class="chips"><span class="muted">Try to use:</span>${t.tl.map(w => `<button class="chip" data-a="wordPeek" data-w="${w}">${esc(wordOf(w).w)}</button>`).join('')}</div>
      <div class="row wrap"><button class="rv" data-a="speakT">${icon('timer')}<span>${s.settings.speakSec} seconds</span></button>${revealBtn(k + ':h', 'Hint', 'bulb', { hot: 'h' })}${revealBtn(k + ':x', 'Show Example', 'eye', { hot: 'a' })}${revealBtn(k + ':p', 'Peer question', 'msg')}<button class="rv" data-a="useful">${icon('list')}<span>Useful Language</span></button></div>
      ${revealBox(k + ':h', `<p class="big">${esc(t.hint)}</p>`, 'hint')}${revealBox(k + ':x', `<p>${esc(t.a)}</p><p class="muted sm">One possible answer. There is no right or wrong choice.</p>`, 'ans')}
      ${revealBox(k + ':p', `<p class="big">${esc(pq)}</p><div class="row wrap">${others.length ? `<span class="muted">Asked by <b>${esc(others[(s.peerI || 0) % others.length].name)}</b></span>` : ''}<button class="btn ghost xs" data-a="peer5">${icon('shuffle')}<span>Other question</span></button></div>`, 'q')}
      <p class="muted sm">You can answer as Leo, Mia, Maya or Sam.</p></div></div>`;
}
VIEWS['c5-cards'] = {
  render: () => { const s = S(), c = eng.current('speaking'); if (c && s.cardOpen && s.cardOpen !== c.tid) s.cardOpen = null;
    if (!c || s.cardOpen) return `<section class="scr evs">${taskShell('speaking', eventCard, { doneTitle: 'You are ready for unexpected events!' })}</section>`;
    const d = s.eng.done.speaking, ids = deck();
    return `<section class="scr deckv"><h1><span class="tk-name">${esc(c.name)}</span>, choose a door</h1><div class="deck n${Math.min(6, ids.length)}">${ids.map((id, i) => { const v = d[id], t = eng.task('speaking', id); return v ? `<div class="dk used"><span class="dk-i">${t.img ? img(t.img, { eager: true }) : ''}</span><b>${esc(t.t || 'Your teacher’s question')}</b><em>${esc(eng.nameOf(v.sid))}${v.res === 'skip' ? ' · skipped' : ''}</em></div>` : `<button class="dk" data-a="drawCard" data-id="${id}" style="--n:${i % 8}" aria-label="Closed card ${i + 1}"><i class="leaf l"></i><i class="leaf r"></i><u>${i + 1}</u></button>`; }).join('')}</div>
      <div class="row wrap center"><button class="rv" data-a="useful">${icon('list')}<span>Useful Language</span></button>${(s.eng.hist.speaking || []).length ? `<button class="btn ghost sm" data-a="tUndo" data-st="speaking">${icon('undo')}<span>Back to the last card</span></button>` : ''}<span class="tch row wrap"><button class="btn ghost sm" data-a="tReassign" data-st="speaking">${icon('users')}<span>Reassign</span></button><button class="btn ghost sm" data-a="tSkip" data-st="speaking">${icon('skip')}<span>Skip ${esc(c.name)}</span></button></span></div></section>`; }
};
Object.assign(ACT, {
  drawCard: el => { if (!eng.pickTid('speaking', el.dataset.id)) return; S().cardOpen = el.dataset.id; flipped = el.dataset.id; sfx('door'); save(); rerender(); },
  speakT: () => { K.timerSet(S().settings.speakSec, 'Speaking'); K.timerStart(); },
  peer5: () => { S().peerI = (S().peerI || 0) + 1; save(); rerender(); },
  wordPeek: el => { const w = wordOf(el.dataset.w); modal(`<h2>${esc(w.w)}</h2><p class="lead">${esc(w.def)}</p><p>${fmt(w.ex[0])}</p><p class="muted" lang="uk">${esc(w.ua)}</p>`, { label: w.w }); },
  useful: () => modal(`<h2>Useful Language</h2><div class="gh">${L.useful.concat([['Peer questions', L.peer5]]).map(u => `<div><h3>${esc(u[0])}</h3>${u[1].map(x => `<p>${esc(x)}</p>`).join('')}</div>`).join('')}</div>`, { wide: true, label: 'Useful Language' })
});
VIEWS['c5-values'] = {
  render: () => { const s = S(), f = s.valFor, sel = s.values[f], full = sel.length === 3;
    return `<section class="scr vals"><div class="row between"><h1>${esc(L.values.q)}</h1><div class="seg">${[['leo', 'For Leo'], ['me', 'For us']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="valFor" data-f="${k}">${t}</button>`).join('')}</div></div>
      <div class="vgrid">${L.values.o.map(([id, t, ic]) => { const i = sel.indexOf(id); return `<button class="vcard ${i >= 0 ? 'on' : ''}" data-a="val" data-v="${id}" aria-pressed="${i >= 0}">${icon(ic)}<b>${esc(t)}</b>${i >= 0 ? `<i>${i + 1}</i>` : ''}</button>`; }).join('')}</div>
      ${full ? `<div class="fu"><p class="big">${esc(L.values.then)}</p><div class="row wrap">${revealBtn('val:a', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>${revealBox('val:a', `<p>${esc(L.values.a)}</p>`, 'ans')}</div>` : `<p class="muted center">${sel.length} of 3 chosen</p>`}</section>`; }
};
Object.assign(ACT, {
  valFor: el => { S().valFor = el.dataset.f; save(); rerender(); },
  val: el => { const s = S(), a = s.values[s.valFor], i = a.indexOf(el.dataset.v); if (i >= 0) a.splice(i, 1); else if (a.length >= 3) return toast('Only three. Take one value away first.', 'warn'); else a.push(el.dataset.v); sfx('ping'); save(); rerender(); }
});
K.shared = { film, scene, face, quote, taskShell, body, ccq, redraw };
})();
