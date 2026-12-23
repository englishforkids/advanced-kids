/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · ЕКРАНИ: Teacher Setup · Stage 1–6
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L40K;
const { L, B, V, CFG, LOFT, eng, STAGES, VIEWS, ACT, $, $$, esc, fmt, plain, shortForm, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, rerender, sfx, readerChip, stageOf } = K;
const S = () => K.S();

/* ═════════ спільні компоненти ═════════ */
function ccq(key, list, title) {
  return `<div class="ccq"><span class="kick">${esc(title || 'Check')}</span>${list.map((c, i) => `<div class="ccq-row"><span>${esc(c.q)}</span>${revealBtn(key + ':q' + i, 'Answer', 'eye', { cls: 'xs' })}${revealBox(key + ':q' + i, `<b>${esc(c.a)}</b>`, 'inl')}</div>`).join('')}</div>`;
}
/* репліка героя: вирізаний портрет із ваших відео + великий текст */
function speech(who, text, key, opts) {
  opts = opts || {}; const c = L.cast[who];
  return `<div class="speech ${opts.cls || ''}" style="--cc:${c.color}"><div class="fig">${img(opts.cut || c.cut, { cls: 'cut', eager: true })}</div>
    <div class="say"><div class="say-h"><b>${esc(c.name)}</b>${key ? readerChip(key, 'Read aloud') : ''}</div><p>${esc(text)}</p></div></div>`;
}
/* кінець етапу: герой + модель лофта, що змінилася */
function milestone(title, bridge, key, extra, side) {
  const b = L.bridges[bridge];
  return `<section class="mile ${side ? 'ex' : ''}"><div class="mile-l">${extra || ''}<h2>${esc(title)}</h2>${speech(b.who, b.t, key)}
    <div class="row"><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button></div></div>
    <div class="mile-r">${side || ''}<button class="loftbtn" data-a="loftView" aria-label="Open the model">${K.loft()}</button></div></section>`;
}
function optionalAdd(stId) {
  return `<details class="optd tch"><summary>${icon('plus')} Add an optional task</summary><div class="row wrap">${eng.active().map(s => `<button class="btn ghost sm" data-a="addExtra" data-st="${stId}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div></details>`;
}
function shortNote(stId) {
  const sm = eng.stageSummary(stId); if (!sm.short) return '';
  return `<p class="warnt sm tch">${sm.short} task(s) could not be assigned: the bank has only ${eng.capacity(stId)} unique tasks. Nothing is repeated.${!S().eng.expanded[stId] && eng.extraCount(stId) ? ` <button class="btn ghost xs" data-a="expand" data-st="${stId}">Use expanded bank (+${eng.extraCount(stId)})</button>` : ''}</p>`;
}
/* ── оболонка завдання ── */
function taskShell(stId, inner, opts) {
  opts = opts || {};
  const st = stageOf(stId), c = eng.current(stId), sm = eng.stageSummary(stId);
  if (!c || (opts.only && !opts.only(c.t))) {
    if (!sm.done && !sm.left) return `<div class="tk empty"><h2>This practice is off (×0)</h2><p class="muted">Nothing was deleted. Give a task to a student to open it by hand.</p><div class="row wrap center">${eng.active().map(s => `<button class="btn ghost" data-a="addExtra" data-st="${stId}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div><button class="btn pri" data-a="next"><span>Continue</span>${icon('next')}</button></div>`;
    return `${opts.done ? opts.done(sm) : ''}<div class="aft">${shortNote(stId)}<div class="row wrap">${(S().eng.hist[stId] || []).length ? `<button class="btn ghost sm" data-a="tUndo" data-st="${stId}">${icon('undo')}<span>Back to the last task</span></button>` : ''}${optionalAdd(stId)}</div></div>`;
  }
  eng.markShown(stId);
  const t = c.t, pos = sm.done + 1, tot = sm.done + sm.left, hist = (S().eng.hist[stId] || []).length;
  return `<div class="tk ${opts.cls || ''}" data-tid="${t.id}">
    <div class="tk-top"><b class="tk-name">${esc(c.name)}</b><span class="tk-n">${c.x ? 'Optional · ' : ''}${pos} / ${tot}</span><i class="tk-bar"><em style="width:${100 * sm.done / tot}%"></em></i></div>
    ${inner(t, c)}
    <div class="tk-ctl" role="group" aria-label="Task controls">
      <button class="btn ghost sm" data-a="tUndo" data-st="${stId}" ${hist ? '' : 'disabled'}>${icon('prev')}<span>Previous</span></button>
      <button class="btn ok" data-a="tDone" data-st="${stId}">${icon('check')}<span>${esc(opts.doneLabel || 'Done')}</span></button>
      <button class="btn ghost sm" data-a="tSkip" data-st="${stId}">${icon('skip')}<span>Skip</span></button>
      <span class="tk-more tch"><button class="btn ghost sm" data-a="tLater" data-st="${stId}" title="Another student goes first">${icon('clock')}<span>Later</span></button><button class="btn ghost sm" data-a="tReplace" data-st="${stId}" title="Another task for this student">${icon('shuffle')}<span>Other task</span></button><button class="btn ghost sm" data-a="tReassign" data-st="${stId}" title="Choose who answers">${icon('users')}<span>Reassign</span></button></span>
    </div></div>`;
}
Object.assign(ACT, {
  tDone: el => { eng.complete(el.dataset.st, 'ok'); sfx('ok'); rerender(); },
  tSkip: el => { eng.complete(el.dataset.st, 'skip'); rerender(); },
  tLater: el => { if (!eng.later(el.dataset.st)) toast('Nobody else is waiting in this stage', 'warn'); rerender(); },
  tReplace: el => { if (!eng.replace(el.dataset.st)) toast('No other unused task in this bank', 'warn'); rerender(); },
  tUndo: el => { if (!eng.undo(el.dataset.st)) toast('This is the first task', 'warn'); rerender(); },
  tReassign: el => { const st = el.dataset.st, c = eng.current(st);
    const m = modal(`<h2>Who answers?</h2><p class="muted">Turns are swapped, so everybody still has the same number of tasks.</p><div class="row wrap">${eng.active().map(s => `<button class="btn ${c && c.sid === s.id ? 'pri' : 'ghost'}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div>`, { label: 'Reassign' });
    $$('[data-sid]', m).forEach(b => { b.onclick = () => { eng.reassign(st, b.dataset.sid); closeModal(); rerender(); }; }); },
  expand: el => { const st = el.dataset.st, on = !S().eng.expanded[st]; eng.useExpanded(st, on); toast(on ? 'Expanded bank is on: ' + eng.capacity(st) + ' unique tasks' : 'Expanded bank is off'); rerender(); },
  fitMult: el => { const st = el.dataset.st; eng.setMult(st, eng.fits(st)); rerender(); }
});

/* ═════════ TEACHER SETUP ═════════ */
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
const tog = (k, t, d) => `<label class="tog"><input type="checkbox" data-a="suSet" data-k="${k}" ${S().settings[k] ? 'checked' : ''}><i></i><span><b>${t}</b><em>${d}</em></span></label>`;
VIEWS.setup = {
  render: () => {
    const s = S(), bridge = K.bridgeOn(), P = bridge ? window.AKBridge.P : null, preset = s.eng.preset || 'compact', est = K.estimate(), n = eng.active().length;
    const groups = CFG.GROUPS.concat(K.customGroups());
    const grp = bridge ? `<p class="gline">${icon('link')} <b>Group ${esc(P.groupNumber || '')}</b> <span class="muted">Students and autosave come from Teacher Dashboard.</span></p>`
      : `<div class="gsel">${groups.map(g => `<button class="gpill ${s.group === g.id ? 'on' : ''}" data-a="suGroup" data-g="${esc(g.id)}"><b>${esc(g.label)}</b><em>${esc(g.when || '')}</em></button>`).join('')}<button class="gpill add" data-a="suAddGroup">${icon('plus')}<b>Other</b></button></div>
        <p class="muted sm">Each group keeps its own progress in this browser. For cloud sync, start from <a href="${esc(CFG.DASHBOARD_LAUNCH)}">Teacher Dashboard</a>.</p>`;
    const rows = eng.all().filter(st => st.active || !st.auto).map(st => `<div class="srow ${st.active ? '' : 'off'}"><input type="checkbox" data-a="suPresent" data-sid="${st.id}" ${st.active ? 'checked' : ''} aria-label="${esc(st.name)} is present"><input class="inp" data-sid="${st.id}" value="${st.auto ? '' : esc(st.name)}" placeholder="${esc(st.name)}" maxlength="24" aria-label="Student name"></div>`).join('');
    const mult = STAGES.map(st => { const R = eng.target(st.id), cap = eng.capacity(st.id), sh = eng.shortage(st.id);
      return `<tr class="${sh ? 'bad' : ''}"><th>${esc(st.short)}</th><td><span class="step"><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="-1" ${R <= 0 ? 'disabled' : ''} aria-label="Fewer ${esc(st.short)} tasks">${icon('minus')}</button><b>×${R}</b><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="1" ${R >= 5 ? 'disabled' : ''} aria-label="More ${esc(st.short)} tasks">${icon('plus')}</button></span></td><td class="num"><b>${n * R}</b></td><td class="num muted">${cap}${s.eng.expanded[st.id] ? '+' : ''}</td></tr>
        ${sh ? `<tr class="badr"><td colspan="4"><span class="warnt">${n} × ${R} = ${n * R}, but there are only ${cap} unique tasks (${sh} missing).</span> ${eng.fits(st.id) && eng.fits(st.id) < R ? `<button class="btn ghost xs" data-a="fitMult" data-st="${st.id}">Reduce to ×${eng.fits(st.id)}</button>` : ''}${!s.eng.expanded[st.id] && eng.extraCount(st.id) ? `<button class="btn ghost xs" data-a="expand" data-st="${st.id}">Use expanded bank (+${eng.extraCount(st.id)})</button>` : ''}</td></tr>` : ''}${!R ? `<tr class="badr"><td colspan="4" class="muted sm">Skipped. You can still open this practice by hand.</td></tr>` : ''}`; }).join('');
    const res = K.SCREENS.find(x => x.id === (s.resumeAt || 'x'));
    return `<section class="scr setup"><header class="su-head"><div><h1>Teacher Setup</h1><p class="muted">Lesson 40 · ${esc(L.official)} · ${esc(L.title)}</p></div>
        <div class="row wrap">${s.started ? `<button class="btn pri xl" data-a="suResume">${icon('play')}<span>Resume Lesson</span></button><span class="muted sm">${res ? esc(res.title) : ''}</span>` : `<button class="btn pri xl" data-a="suStart">${icon('play')}<span>Start Lesson</span></button>`}</div></header>
      <div class="su-grid"><div class="col">
        <div class="card"><h3>Group</h3>${grp}</div>
        <div class="card"><h3>Students <span class="step big"><button class="ib xs" data-a="suCount" data-d="-1" aria-label="Fewer students">${icon('minus')}</button><b>${n}</b><button class="ib xs" data-a="suCount" data-d="1" aria-label="More students">${icon('plus')}</button></span></h3>
          <div class="slist">${rows}</div><div class="row"><input class="inp" id="suNew" placeholder="Add a student" maxlength="24" aria-label="New student name"><button class="btn ghost sm" data-a="suAdd">${icon('plus')}<span>Add</span></button></div></div>
        </div>
        <div class="card tasks"><h3>Individual tasks</h3><div class="seg">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button class="${preset === p ? 'on' : ''}" data-a="suPreset" data-p="${p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
          <table class="mt"><thead><tr><th>Stage</th><th>Per student</th><th class="num">Total</th><th class="num">In the bank</th></tr></thead><tbody>${mult}</tbody></table>
          <p class="est ${est.min > 36 ? 'warn' : ''}">${icon('clock')}<span><b>≈ ${est.min} min</b> core lesson · ${est.tasks} tasks, ${est.per} per student</span></p></div>
        <div class="col"><div class="card"><h3>Breakout</h3><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${s.settings.format === k ? 'on' : ''}" data-a="suFormat" data-f="${k}">${t}</button>`).join('')}</div>
          <div class="seg">${[180, 240, 300, 420].map(x => `<button class="${s.settings.prepSec === x ? 'on' : ''}" data-a="suPrep" data-s="${x}">${x / 60} min</button>`).join('')}</div>
          <label class="lab">Custom, minutes <input class="inp" id="suPrepC" type="number" min="1" max="30" step="0.5" value="${s.settings.prepSec / 60}"></label></div>
        <div class="card"><h3>Lesson options</h3>${tog('optional', 'Optional activities', 'Grammar flashbacks, extra questions, exit ticket')}${tog('videos', 'Videos', 'Intro and finale, 10 seconds each')}${tog('sound', 'Sound effects', 'Quiet signals')}${tog('motion', 'Animations', 'Celebration and transitions')}
          <label class="lab">Kahoot link <input class="inp" id="suKahoot" type="url" placeholder="Link not configured" value="${esc(s.settings.kahoot)}"></label></div>
        ${s.started ? `<div class="card"><h3>Saved lesson</h3><div class="row wrap"><button class="btn danger sm" data-a="restartLesson">${icon('trash')}<span>Reset Lesson</span></button>${bridge ? '' : `<button class="btn ghost sm" data-a="newSession">${icon('plus')}<span>Start New Session</span></button>`}</div></div>` : ''}</div></div></section>`;
  },
  bind: root => {
    if (root.dataset.su) return; root.dataset.su = 1;
    root.addEventListener('change', e => { const t = e.target;
      if (t.matches('.slist input.inp')) { eng.rename(t.dataset.sid, t.value); K.draw(false); }
      if (t.id === 'suPrepC') { const v = parseFloat(t.value); if (v >= 1 && v <= 30) { S().settings.prepSec = Math.round(v * 60); save(); rerender(); } }
      if (t.id === 'suKahoot') { const v = t.value.trim(); if (v && !KAHOOT_RE.test(v)) { toast('This is not a Kahoot link (https://…kahoot.it/…)', 'warn'); return; } S().settings.kahoot = v; save(); } });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'suNew') ACT.suAdd(); });
  }
};
const rosterKey = g => 'ak_l40_roster:' + g;
const roster = g => { try { return JSON.parse(localStorage.getItem(rosterKey(g)) || 'null'); } catch (e) { return null; } };
Object.assign(ACT, {
  suGroup: el => {
    const g = el.dataset.g, s = S(); if (s.group === g) return;
    const names = roster(g), saved = localStorage.getItem(K.groupKey(g));
    if (!s.group && !s.started && !saved) { s.group = g; if (names && names.length) { eng.setCount(names.length); eng.active().forEach((st, i) => eng.rename(st.id, names[i])); } saveNow(); rerender(); return; }
    saveNow();
    let other = saved;
    if (!other) { const f = K.FRESH(); f.group = g; f.settings = Object.assign({}, s.settings); other = JSON.stringify(f); if (names && names.length) localStorage.setItem('ak_l40_pending', JSON.stringify({ students: names.map(n => ({ name: n, active: true })), preset: s.eng.preset })); }
    K.noSave(); localStorage.setItem(K.KEY, other); location.reload();
  },
  suAddGroup: () => {
    const m = modal(`<h2>Add a group</h2><p class="muted">For a local session. Permanent groups live in Teacher Dashboard.</p><div class="col"><input class="inp" id="ngId" placeholder="Group number, e.g. 650" maxlength="12"><input class="inp" id="ngWhen" placeholder="Schedule (optional)" maxlength="40"></div><div class="row end"><button class="btn pri" id="ngOk">Add group</button></div>`, { label: 'Add group' });
    $('#ngOk', m).onclick = () => { const id = $('#ngId', m).value.trim().replace(/[^\w-]/g, ''); if (!id) return toast('Enter a group number', 'warn'); const list = K.customGroups(); if (!list.concat(CFG.GROUPS).find(x => x.id === id)) list.push({ id, label: 'Group ' + id, when: $('#ngWhen', m).value.trim() }); localStorage.setItem('ak_l40_groups', JSON.stringify(list)); closeModal(); rerender(); };
  },
  suPresent: el => { if (!eng.setActive(el.dataset.sid, el.checked)) toast('Maximum 12 students', 'warn'); rerender(); },
  suCount: el => { const n = eng.active().length + +el.dataset.d; if (n > 12) return toast('Maximum 12 students', 'warn'); eng.setCount(n); rerender(); },
  suAdd: () => { const i = $('#suNew'), v = i && i.value.trim(); if (!v) return; const free = eng.active().find(s => s.auto); if (free) eng.rename(free.id, v); else if (!eng.addStudent(v)) return toast('Maximum 12 students', 'warn'); rerender(); setTimeout(() => { const n = $('#suNew'); if (n) n.focus(); }, 20); },
  suPreset: el => { const p = el.dataset.p; if (p === 'custom') { S().eng.preset = 'custom'; save(); } else eng.applyPreset(p); rerender(); },
  suMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + +el.dataset.d); rerender(); },
  suFormat: el => { S().settings.format = el.dataset.f; save(); rerender(); },
  suPrep: el => { S().settings.prepSec = +el.dataset.s; save(); rerender(); },
  suSet: el => { S().settings[el.dataset.k] = el.checked; save(); K.draw(false); },
  suStart: () => { const s = S(); if (!eng.active().length) return toast('Add at least one student', 'warn'); s.started = true; s.startedAt = Date.now(); if (s.group) localStorage.setItem(rosterKey(s.group), JSON.stringify(eng.active().filter(x => !x.auto).map(x => x.name))); save(); go('s1-hero'); },
  suResume: () => go(S().resumeAt && S().resumeAt !== 'setup' ? S().resumeAt : 's1-hero')
});

/* ═════════ STAGE 1 · THE EMPTY BUILDING ═════════ */
VIEWS['s1-hero'] = {
  render: () => `<section class="herox"><div class="hx-bg">${img('empty-hangout', { eager: true, cls: 'bgimg' })}</div>
    <div class="hx-in"><p class="hx-k">Lesson 40</p><h1><span>The Ultimate</span><span class="t">Teen Hangout</span></h1><p class="hx-o">${esc(L.official)}</p><p class="hx-s">${esc(L.tagline)}</p>
      <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Start Lesson</span>${icon('next')}</button><button class="btn glass" data-a="goto" data-s="setup">Teacher Setup</button></div></div></section>`,
  nextLabel: () => 'Start'
};
VIEWS['s1-video'] = {
  render: () => `<section class="scr vid"><h1>The Big Opportunity</h1>${K.videoBlock('intro')}</section>`,
  bind: root => K.bindVideos(root, { onEnd: () => { const b = $('#nextBtn'); b.classList.add('nudge'); setTimeout(() => b.classList.remove('nudge'), 2400); }, fallbackImg: 'loft-idea' })
};
VIEWS['s1-chat'] = {
  render: () => { const n = Math.min(S().chatN, L.chat.length), all = n >= L.chat.length;
    return `<section class="scr chat"><figure class="chat-ph">${img('loft-idea', { eager: true })}</figure><div class="chat-b" aria-live="polite">
      ${L.chat.slice(0, n).map((m, i) => { const c = L.cast[m.who]; return `<div class="cm ${m.who} ${i === n - 1 ? 'new' : ''}" style="--cc:${c.color}"><span class="av">${img(c.avatar, { cls: 'avi', eager: true })}</span><div><div class="cm-h"><b>${c.name}</b>${readerChip('chat' + i, 'Read')}</div><p>${esc(m.t)}</p></div></div>`; }).join('')}
      ${all ? `<div class="mission"><span>${icon('flag')} Your Mission</span><p>${esc(L.missionText)}</p></div>` : `<button class="btn pri" data-a="chatMore">${icon('msg')}<span>Next message</span></button>`}</div></section>`; },
  next: () => { if (S().chatN < L.chat.length) { ACT.chatMore(); return false; } }
};
ACT.chatMore = () => { S().chatN = Math.min(L.chat.length, S().chatN + 1); save(); sfx('ping'); rerender(); };
VIEWS['s1-idea'] = {
  render: () => `<section class="scr idea"><h1>${esc(L.idea.q)}</h1>${taskShell('warmup', (t, c) => { const mine = S().ideas[c.sid];
    return `<div class="icards">${L.idea.cards.map((x, i) => `<button class="icard ${mine === i ? 'on' : ''}" data-a="ideaPick" data-i="${i}" data-sid="${c.sid}" aria-pressed="${mine === i}">${icon(x[1])}<b>${esc(x[0])}</b><span class="dots">${Object.entries(S().ideas).filter(e => e[1] === i && e[0] !== c.sid).map(e => `<i title="${esc(eng.nameOf(e[0]))}">${esc(eng.nameOf(e[0]).slice(0, 2))}</i>`).join('')}</span></button>`).join('')}</div>
      <div class="phr">${L.idea.support.map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <div class="row wrap">${revealBtn('warmup:' + t.id + ':fu', 'Follow-up question', 'msg', { hot: 'h' })}${revealBtn('warmup:' + t.id + ':a', 'Example answer', 'bulb', { hot: 'a' })}</div>
      ${revealBox('warmup:' + t.id + ':fu', `<p class="big">${esc(t.follow)}</p>`, 'q')}${revealBox('warmup:' + t.id + ':a', `<p>${esc(t.pa)}</p>`, 'ans')}`; },
    { doneLabel: 'Next student', done: () => milestone('Great first ideas!', 'idea', 'b-idea', ideaSum()) })}</section>`
};
const ideaSum = () => { const n = {}; Object.values(S().ideas).forEach(i => { n[i] = (n[i] || 0) + 1; }); const r = Object.entries(n).sort((a, b) => b[1] - a[1]); return r.length ? `<div class="isum">${r.map(([i, k]) => `<span>${icon(L.idea.cards[i][1])}<b>${esc(L.idea.cards[i][0])}</b>${k > 1 ? ' ×' + k : ''}</span>`).join('')}</div>` : ''; };
ACT.ideaPick = el => { const s = S(), i = +el.dataset.i; if (s.ideas[el.dataset.sid] === i) delete s.ideas[el.dataset.sid]; else s.ideas[el.dataset.sid] = i; save(); rerender(); };

/* ═════════ STAGE 2 · FIND YOUR PEOPLE ═════════ */
function vocabCard(t) {
  if (t.kind === 'ask') return askCard(t);
  const c = V.CATS[t.cat], k = 'vocab:' + t.id, w = V.list.find(v => v.id === t.word), p = S().pick[t.id];
  return `<div class="vs" style="--cat:${c.color}"><span class="cat">${esc(c.t)}</span><p class="situ">${esc(t.s)}</p>
    ${isOn(k + ':o') && !isOn(k + ':a') ? '' : `<div class="ansline ${isOn(k + ':a') ? 'on' : ''}">${isOn(k + ':a') ? esc(t.a) : '?'}</div>`}
    ${isOn(k + ':o') ? `<div class="opts">${t.o.map((o, i) => `<button class="opt ${p === i ? (o === t.a ? 'ok' : 'no') : ''}" data-a="vOpt" data-id="${t.id}" data-i="${i}">${esc(o)}</button>`).join('')}</div>` : ''}
    <div class="row wrap">${revealBtn(k + ':h', 'Hint', 'help', { hot: 'h' })}${revealBtn(k + ':o', 'Options', 'list')}${revealBtn(k + ':a', 'Reveal Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}${isOn(k + ':a') ? revealBtn(k + ':ua', 'Translation', 'globe', { hot: 't' }) : ''}</div>
    ${revealBox(k + ':h', `<p>${esc(w.def)}</p>`, 'hint')}${revealBox(k + ':ua', `<p lang="uk">${esc(w.ua)}</p>`, 'ua')}</div>`;
}
function askCard(t) { const k = 'vocab:' + t.id;
  return `<div class="ask"><p class="situ">${esc(t.s)}</p><div class="phr">${L.whoStarters.map(x => `<span>${esc(x)}</span>`).join('')}</div><div class="row wrap">${revealBtn(k + ':a', 'Example answer', 'bulb', { hot: 'a' })}<button class="rv" data-a="words">${icon('book')}<span>Vocabulary Bank</span></button></div>${revealBox(k + ':a', `<p>${esc(t.pa)}</p>`, 'ans')}</div>`; }
const redraw = (k) => { if (/:(a|o)$/.test(k)) rerender(); };
VIEWS['s2-sprint'] = {
  render: () => `<section class="scr sprint"><h1>Read the situation. Find the best expression.</h1>${taskShell('vocab', vocabCard, { only: t => t.kind === 'sit', doneLabel: 'Next', done: () => `<div class="tk empty">${icon('check', 'bigok')}<h2>Vocabulary Sprint completed</h2>${sprintWords()}<button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button></div>` })}</section>`,
  onReveal: redraw
};
const sprintWords = () => { const d = Object.keys(S().eng.done.vocab || {}).map(id => eng.task('vocab', id)).filter(t => t && t.kind === 'sit'); return `<div class="chips center">${d.map(t => `<span class="chip" style="--cat:${V.CATS[t.cat].color}">${esc(t.a)}</span>`).join('')}</div>`; };
ACT.vOpt = el => { const t = eng.task('vocab', el.dataset.id); S().pick[t.id] = +el.dataset.i; const ok = t.o[+el.dataset.i] === t.a; sfx(ok ? 'ok' : 'no'); if (ok) S().reveal['vocab:' + t.id + ':a'] = true; save(); rerender(); };
VIEWS['s2-who'] = {
  render: () => { const c = eng.current('vocab'), asks = B.vocab.filter(t => t.kind === 'ask'), assigned = (c && c.t.kind === 'ask') || eng.queue('vocab').some(t => (eng.task('vocab', t.tid) || {}).kind === 'ask');
    if (assigned && c.t.kind === 'ask') return `<section class="scr sprint"><h1>Answer the question using Unit 4 vocabulary.</h1>${taskShell('vocab', askCard, { doneLabel: 'Next student' })}</section>`;
    const had = Object.keys(S().eng.done.vocab || {}).some(id => (eng.task('vocab', id) || {}).kind === 'ask');
    if (had || S().whoDone) return `<section class="scr">${milestone('Now we know our team', 'who', 'b-who')}</section>`;
    const s = S(), i = s.whoQ == null ? (s.whoQ = s.eng.seed % asks.length) : s.whoQ, t = asks[i];
    return `<section class="scr sprint"><h1>Answer the question using Unit 4 vocabulary.</h1><div class="tk"><div class="tk-top"><b class="tk-name">Everyone</b><span class="tk-n">one question for the whole class</span></div>${askCard(t)}
      <div class="tk-ctl"><button class="btn ghost sm" data-a="whoOther">${icon('shuffle')}<span>Other question</span></button><button class="btn ok" data-a="whoDone">${icon('check')}<span>Done</span></button></div></div></section>`; }
};
ACT.whoOther = () => { S().whoQ = (S().whoQ + 5) % 12; save(); rerender(); };
ACT.whoDone = () => { S().whoDone = true; save(); sfx('ok'); rerender(); };

/* ═════════ STAGE 3 · WHAT TEENS REALLY WANT ═════════ */
VIEWS['s3-predict'] = {
  render: () => { const p = S().predict, max = Math.max(0, ...Object.values(p));
    return `<section class="scr predict"><figure class="pr-ph">${img('community-survey', { eager: true })}</figure><div class="pr-b">${speech('mia', L.bridges.predict.t, 'b-predict', { cls: 'mini' })}<h1>${esc(L.predict.q)}</h1>
      <div class="vote">${L.predict.o.map((o, i) => `<button data-a="pred" data-i="${i}" class="${p[i] && p[i] === max ? 'top' : ''}">${icon(o[1])}<b>${esc(o[0])}</b><em>${p[i] || 0}</em></button>`).join('')}</div>
      <p class="muted">Quick group vote: one click for each hand. ${max ? `<button class="lnk" data-a="predReset">Clear votes</button>` : ''}</p></div></section>`; }
};
ACT.pred = el => { const p = S().predict, i = el.dataset.i, tot = Object.values(p).reduce((a, b) => a + b, 0); if (tot >= eng.active().length) return toast('Everybody has voted (' + tot + ')', 'warn'); p[i] = (p[i] || 0) + 1; save(); rerender(); };
ACT.predReset = () => { S().predict = {}; save(); rerender(); };

/* частини читання: 5 абзаців → об’єднати (менше учнів) або поділити по реченнях (більше) */
function readParts(n) {
  let parts = L.reading.paras.map((p, i) => ({ para: [i], s: p.t.split(/(?<=[.!?])\s+(?=[A-Z[])/).map(x => ({ i, t: x })) }));
  const len = p => p.s.reduce((a, x) => a + plain(x.t).length, 0);
  while (parts.length > n) { let b = 0, m = 1e9; for (let i = 0; i < parts.length - 1; i++) { const l = len(parts[i]) + len(parts[i + 1]); if (l < m) { m = l; b = i; } } parts.splice(b, 2, { s: parts[b].s.concat(parts[b + 1].s) }); }
  while (parts.length < n) { let b = -1, m = 0; parts.forEach((p, i) => { if (p.s.length > 1 && len(p) > m) { m = len(p); b = i; } }); if (b < 0) break; const p = parts[b]; let k = 1, best = 1e9; for (let i = 1; i < p.s.length; i++) { const d = Math.abs(len({ s: p.s.slice(0, i) }) - len(p) / 2); if (d < best) { best = d; k = i; } } parts.splice(b, 1, { s: p.s.slice(0, k) }, { s: p.s.slice(k) }); }
  return parts;
}
const readHTML = (p, first) => { let out = '', cur = -1; p.s.forEach(x => { const w = L.reading.paras[x.i]; if (x.i !== cur) { if (cur >= 0) out += '</p>'; out += `<p>${w.who && (first == null || first[x.i] !== false) ? `<span class="rp">${img('cast-' + w.who, { cls: 'avi', eager: true })}</span>` : ''}`; if (first) first[x.i] = false; cur = x.i; } out += fmt(x.t) + ' '; }); return out + '</p>'; };
VIEWS['s3-read'] = {
  render: () => { const r = S().read, parts = readParts(r.parts), one = r.mode === 'one'; r.i = Math.max(0, Math.min(parts.length - 1, r.i)); const first = {};
    const show = one ? [[parts[r.i], r.i]] : parts.map((p, i) => [p, i]);
    return `<section class="scr read ${r.hl ? 'hl' : ''}"><div class="rtools"><div class="seg"><button class="${one ? '' : 'on'}" data-a="rMode" data-m="full">Full text</button><button class="${one ? 'on' : ''}" data-a="rMode" data-m="one">One part at a time</button></div>
        <span class="step tch" title="Reading parts"><button class="ib xs" data-a="rParts" data-d="-1" ${parts.length <= 1 ? 'disabled' : ''} aria-label="Combine parts">${icon('minus')}</button><b>${parts.length} parts</b><button class="ib xs" data-a="rParts" data-d="1" ${parts.length >= 12 ? 'disabled' : ''} aria-label="Split parts">${icon('plus')}</button></span>
        <button class="rv ${r.hl ? 'on' : ''}" data-a="rHl" aria-pressed="${r.hl}">${icon('pen')}<span>Highlight Grammar</span></button>
        ${r.hl ? '<span class="legend"><i class="gn">Nominalisation</i><i class="gc">Conditionals</i><i class="gr">Relative clauses</i></span>' : ''}</div>
      <article class="paper ${one ? 'one' : ''}"><h1>${esc(L.reading.title)}</h1>${show.map(([p, i]) => `<div class="rpart">${readerChip('read' + parts.length + '-' + i, String(i + 1))}${readHTML(p, one ? null : first)}</div>`).join('')}
        ${one ? `<div class="row between"><button class="btn ink" data-a="rGo" data-d="-1" ${r.i ? '' : 'disabled'}>${icon('prev')}<span>Previous part</span></button><b>${r.i + 1} / ${parts.length}</b><button class="btn ink" data-a="rGo" data-d="1" ${r.i < parts.length - 1 ? '' : 'disabled'}><span>Next part</span>${icon('next')}</button></div>` : ''}</article></section>`; }
};
Object.assign(ACT, {
  rMode: el => { S().read.mode = el.dataset.m; S().read.i = 0; save(); rerender(); }, rHl: () => { S().read.hl = !S().read.hl; save(); rerender(); },
  rParts: el => { const n = readParts(S().read.parts).length + +el.dataset.d; S().read.parts = Math.max(1, Math.min(12, n)); save(); rerender(); }, rGo: el => { S().read.i += +el.dataset.d; save(); rerender(); }
});
VIEWS['s3-check'] = {
  render: () => `<section class="scr check"><h1>Check the Survey</h1>${taskShell('reading', t => { const k = 'reading:' + t.id, p = L.reading.paras[t.para];
    return `<p class="situ">${esc(t.q)}</p><div class="row wrap">${revealBtn(k + ':t', 'Show Text', 'book', { hot: 'h', off: 'Hide Text' })}${revealBtn(k + ':a', 'Reveal Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}</div>
      ${revealBox(k + ':a', `<p class="big">${esc(t.a)}</p>`, 'ans')}${revealBox(k + ':t', `${p.who ? `<span class="rp">${img('cast-' + p.who, { cls: 'avi' })}</span>` : ''}<p>${esc(plain(p.t))}</p>`, 'txt')}`; },
    { doneLabel: 'Next', done: () => `<div class="tk empty">${icon('check', 'bigok')}<h2>Survey completed</h2><button class="btn pri xl" data-a="next"><span>Make a decision</span>${icon('next')}</button>
      ${S().settings.optional ? `<details class="optd"><summary>${icon('msg')} Extra discussion</summary><ul>${L.reading.personal.map(q => `<li>${esc(q)}</li>`).join('')}</ul></details>` : ''}</div>` })}</section>`
};
VIEWS['s3-decide'] = {
  render: () => { const s = S(), d = s.decision;
    return `<section class="scr decide"><h1>${esc(L.decide.q)}</h1><div class="dgrid">${L.decide.o.map((o, i) => `<button class="dcard ${d === i ? 'on' : ''}" data-a="dec" data-i="${i}" aria-pressed="${d === i}"><span class="zrow">${(i ? ['gaming', 'creative', 'chill'] : ['gaming']).map(z => LOFT.room(z)).join('')}</span><b>${esc(o)}</b></button>`).join('')}</div>
      <label class="lab tch">Our reason (optional) <input class="inp" id="decN" maxlength="160" value="${esc(s.decisionNote)}" placeholder="because…"></label>
      ${d != null ? speech('mia', L.bridges.decide.t, 'b-decide', { cls: 'mini' }) : ''}</section>`; },
  bind: root => { const i = $('#decN', root); if (i) i.onchange = () => { S().decisionNote = i.value.trim(); save(); }; }
};
ACT.dec = el => { const s = S(); s.decision = s.decision === +el.dataset.i ? null : +el.dataset.i; save(); sfx('ping'); rerender(); };

/* ═════════ STAGE 4 · THE OFFICIAL PROPOSAL ═════════ */
VIEWS['s4-flash'] = {
  render: () => { const n = L.nominal;
    return `<section class="scr flash"><h1>${esc(n.simple)}</h1><div class="fl2"><div class="flips">${n.pairs.map((p, i) => `<button class="flip ${isOn('nf:' + i) ? 'on' : ''}" data-a="flip" data-i="${i}" aria-pressed="${isOn('nf:' + i)}"><span class="f">${esc(p[0])}</span><span class="b">${esc(p[1])}</span></button>`).join('')}</div>
      <div class="col"><figure class="flfig bp">${img('project-proposal', { eager: true })}</figure><div class="exbox"><p class="old">${esc(n.ex[0])}</p>${icon('next')}<p>${esc(n.ex[1]).replace('decision', '<span class="gn on">decision</span>')}</p></div>${ccq('nom', n.ccq)}
        <div class="row wrap"><button class="btn ghost sm" data-a="flipAll">${icon('layers')}<span>Turn all cards</span></button>${revealBtn('nom:ua', 'Translation', 'globe', { hot: 't' })}</div>${revealBox('nom:ua', `<p lang="uk">${esc(n.ua)}</p>`, 'ua')}</div></div></section>`; }
};
ACT.flip = el => { const k = 'nf:' + el.dataset.i; S().reveal[k] = !S().reveal[k]; save(); el.classList.toggle('on', S().reveal[k]); el.setAttribute('aria-pressed', S().reveal[k]); };
ACT.flipAll = () => { const all = L.nominal.pairs.every((p, i) => isOn('nf:' + i)); L.nominal.pairs.forEach((p, i) => { S().reveal['nf:' + i] = !all; }); save(); rerender(); };
const docLine = t => { if (t.type === 'gap') { const p = t.s.split('___'); return `${esc(p[0])}<b>${esc(t.a)}</b>${esc(p[1])}`; } return `<b>${esc(t.a.split(' / ')[0])}</b>`; };
const docDone = () => Object.entries(S().eng.done.nominal || {}).filter(e => e[1].res !== 'skip').sort((a, b) => a[1].at - b[1].at).map(e => eng.task('nominal', e[0])).filter(Boolean);
VIEWS['s4-doc'] = {
  render: () => `<section class="scr docs">${taskShell('nominal', t => { const k = 'nominal:' + t.id, on = isOn(k + ':a'), p = (t.s || '').split('___');
    return `<div class="docwin"><div class="doch"><span>${icon('mag')} Official proposal</span><em>Draft · The Ultimate Teen Hangout</em></div><div class="docp"><ol class="docl">${docDone().slice(-2).map(x => `<li>${docLine(x)}</li>`).join('')}</ol>
        ${t.type === 'gap' ? `<p class="docs-s">${esc(p[0])}<span class="blank ${on ? 'on' : ''}">${on ? esc(t.a) : '&nbsp;'}</span>${esc(p[1])}</p><p class="from">(${esc(t.from)})</p>` : `<p class="from">Make it more formal:</p><p class="docs-s">${esc(t.s)}</p>${on ? `<p class="docs-s new">${esc(t.a)}</p>` : ''}`}</div></div>
      <div class="row wrap">${revealBtn(k + ':h', 'Hint', 'help', { hot: 'h' })}${revealBtn(k + ':a', 'Show Answer', 'eye', { hot: 'a', off: 'Hide Answer' })}</div>${revealBox(k + ':h', `<p>${esc(t.hint || 'What is the noun? Think about the ending: -ion, -ment, -ity…')}</p>`, 'hint')}`; },
    { doneLabel: 'Next', done: () => milestone('Our official proposal', 'proposal', 'b-prop', '', `<div class="docfin"><ol class="docl">${docDone().slice(0, 6).map(x => `<li>${docLine(x)}</li>`).join('')}</ol><div class="stamp" aria-label="Proposal approved">Proposal approved</div></div>`) })}</section>`,
  onReveal: redraw
};

/* ═════════ STAGE 5 · THE HOUSE RULES ═════════ */
VIEWS['s5-flash'] = {
  render: () => { const c = L.cond; return `<section class="scr flash"><h1>What does the condition mean?</h1><div class="conds">${c.rows.map((r, i) => `<div class="cond"><b>${esc(r.k)}</b><span>${esc(r.m)}</span><p>${esc(r.ex).replace(new RegExp(r.k, 'i'), m => `<mark>${m}</mark>`)}</p></div>`).join('')}</div>
    <div class="fl2"><div class="col">${ccq('cond', c.ccq)}<div class="row wrap">${revealBtn('cond:ua', 'Translation', 'globe', { hot: 't' })}</div>${revealBox('cond:ua', `<p lang="uk">${esc(c.ua)}</p>`, 'ua')}</div><figure class="flfig">${img('house-rules', { eager: true })}</figure></div></section>`; }
};
VIEWS['s5-cases'] = {
  render: () => `<section class="scr cases"><h1>Read the situation and suggest a solution.</h1>${taskShell('conditional', t => { const k = 'conditional:' + t.id;
    return `<div class="case"><div class="case-i i-${t.icon}">${icon(t.icon)}</div><div><h2>${esc(t.t)}</h2><p class="lead">${esc(t.sit)}</p><p class="prompt"><span>${esc(t.k)}</span>${esc(t.prompt)}</p></div></div>
      <div class="row wrap">${revealBtn(k + ':h', 'Hint', 'help', { hot: 'h' })}${revealBtn(k + ':a', 'Model answer', 'eye', { hot: 'a' })}</div>${revealBox(k + ':h', `<p>${esc(t.hint)}</p>`, 'hint')}${revealBox(k + ':a', `<p class="big">${esc(t.a)}</p><p class="muted sm">One possible answer. Your idea can be different.</p>`, 'ans')}`; },
    { doneLabel: 'Next', done: () => milestone('Our House Rules', 'rules', 'b-rules', '', `<div class="board"><ol>${L.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>`) })}</section>`
};

/* ═════════ STAGE 6 · MEET OUR VISITORS ═════════ */
const cutSent = (s, on) => esc(s).replace(/\[\[x:(.+?)\]\]\s?/g, (m, w) => `<span class="cutw"><s>${w}</s>&nbsp;</span>`).replace(/\[\[a:(.+?)\]\]/g, '<span class="ga">$1</span>').replace(/\[\[p:(.+?)\]\]/g, '<span class="gp">$1</span>');
VIEWS['s6-flash'] = {
  render: () => { const r = L.rel, on = isOn('rel:cut'), card = (x, cls, lab) => `<div class="rc ${cls}"><figure>${img(x.img, { eager: true })}</figure><div><span class="voice ${cls}">${lab}</span><p class="cutline ${on ? 'cut' : ''}">${cutSent(x.full)}</p><p class="muted">${esc(x.rule)}</p></div></div>`;
    return `<section class="scr flash"><div class="row between"><h1>${esc(r.simple)}</h1><button class="btn pri" data-a="relCut">${icon(on ? 'replay' : 'scissors')}<span>${on ? 'Show the full sentences' : 'Cut the extra words'}</span></button></div><div class="rcs">${card(r.active, 'active', 'Active → V-ing')}${card(r.passive, 'passive', 'Passive → V3')}</div>
      <div class="fl2">${ccq('rel', r.ccq)}<div>${revealBtn('rel:ua', 'Translation', 'globe', { hot: 't' })}${revealBox('rel:ua', `<p lang="uk">${esc(r.ua)}</p>`, 'ua')}</div></div></section>`; }
};
ACT.relCut = () => { const s = S(), on = s.reveal['rel:cut'] = !s.reveal['rel:cut']; save(); $$('.cutline').forEach(p => p.classList.toggle('cut', on)); const b = $('[data-a="relCut"]'); b.innerHTML = icon(on ? 'replay' : 'scissors') + `<span>${on ? 'Show the full sentences' : 'Cut the extra words'}</span>`; if (on) sfx('ping'); };
VIEWS['s6-short'] = {
  render: () => `<section class="scr short"><h1>Rewrite the sentence using a reduced relative clause.</h1>${taskShell('relative', t => { const k = 'relative:' + t.id, on = isOn(k + ':a');
    return `<p class="situ cutline ${on ? 'cut ' + t.voice : ''}">${on ? cutSent(t.s) : esc(plain(t.s))}</p>
      <div class="row wrap">${revealBtn(k + ':h', 'Hint', 'help', { hot: 'h' })}${revealBtn(k + ':a', 'Reveal Answer', 'scissors', { hot: 'a', off: 'Hide Answer' })}</div>
      ${revealBox(k + ':h', `<p>Who or what does the action? ${t.voice === 'active' ? 'The person does it' : 'The thing receives it'} → <b>${t.voice === 'active' ? 'V-ing' : 'V3'}</b>. Which two words can go?</p>`, 'hint')}
      ${on ? `<p class="short-a"><span class="voice ${t.voice}">${t.voice === 'active' ? 'Active · V-ing' : 'Passive · V3'}</span></p>` : ''}`; },
    { doneLabel: 'Next', done: () => milestone('Our visitors are ready to come', 'visitors', 'b-vis', '', `<figure class="vph">${img('teen-visitors', { eager: true })}</figure>`) })}</section>`,
  onReveal: k => { redraw(k); }
};

K.shared = { speech, milestone, taskShell, ccq };
})();
