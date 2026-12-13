/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · ЕКРАНИ 0–7 (Teacher Setup → Explain This Photo!)
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L38K;
const { L, B, M, CFG, eng, STAGES, PRESETS, VIEWS, UI, $, $$, esc, fmt, plain, icon, img, explorer, bindExplorers, PXS, pxSetStage, videoBlock,
  sfx, toast, modal, closeModal, save, go, setStep, stepKey, uaBtn, uaBlock, uaOn, bubble, dialogue, estimate, stageOf, hash } = K;
const S = K.S();
const FOC = CFG.FOCAL;
const initials = n => String(n).trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
const shuffleIdx = (n, seed) => Array.from({ length: n }, (_, i) => i).sort((a, b) => hash(seed + ':' + a) - hash(seed + ':' + b));
const ST_LABEL = ['EXTREME CLOSE-UP', 'CLOSE-UP', 'MEDIUM SHOT', 'FULL PHOTO'];
const stagesWithLabels = arr => arr.map((s, i) => Object.assign({ label: ST_LABEL[i] }, s));
const nextBtn = (label, a) => `<button class="btn pri big" data-a="${a || 'next'}">${esc(label)}${icon('next')}</button>`;
const sceneHead = (n, kicker, title, extra) => `<header class="shead"><span class="kick">${n != null ? `<b>${String(n).padStart(2, '0')}</b>` : ''}${esc(kicker)}</span><h1>${esc(title)}</h1>${extra || ''}</header>`;

/* ═════════ спільне: хід учня ═════════ */
function turnHead(st, cur) {
  const stg = stageOf(st), sum = eng.stageSummary(st), tot = sum.done + sum.left, mine = eng.doneOf(st, cur.sid).length;
  return `<div class="turnhead" style="--sc:${stg.color}">
    <span class="spill">${esc(stg.name.toUpperCase())} · ${Math.min(sum.done + 1, tot)}/${tot}</span>
    <h2 class="who"><span class="cam">${icon('camera')}</span><span>${esc(cur.name)}<small>’s turn</small></span></h2>
    <span class="mine tch">${esc(cur.name)}: task ${mine + 1} of ${Math.max(eng.target(st), mine + 1)}</span>
    <div class="ppl" aria-label="Turns">${eng.active().map(s => { const d = eng.doneOf(st, s.id).length, tg = eng.target(st); return `<i class="${s.id === cur.sid ? 'on' : ''} ${d >= tg && tg ? 'done' : ''}" title="${esc(s.name)} · ${d}/${tg}">${esc(initials(s.name))}</i>`; }).join('')}</div></div>`;
}
function turnTools(st, cur, opts) {
  opts = opts || {};
  return `<div class="ttools">
    ${opts.left || ''}
    <span class="grow"></span>
    <details class="chg tch"><summary class="btn ghost sm">${icon('users')}Change student</summary><div class="chgl">${eng.active().filter(s => s.id !== cur.sid).map(s => `<button class="btn ghost sm" data-a="reassign" data-st="${st}" data-sid="${s.id}">${esc(s.name)}</button>`).join('') || '<span class="muted sm">No other students</span>'}</div></details>
    ${opts.noReplace ? '' : `<button class="btn ghost sm tch" data-a="tReplace" data-st="${st}" title="Another question for the same student">${icon('shuffle')}Another</button>`}
    <button class="btn ghost sm tch" data-a="tLater" data-st="${st}" title="Answer later">${icon('clock')}Later</button>
    <button class="btn ghost sm tch" data-a="tSkip" data-st="${st}">${icon('skip')}Skip</button>
    ${opts.noDone ? '' : `<button class="btn pri" data-a="tDone" data-st="${st}">${icon('check')}${esc(opts.doneLabel || 'Next student')}</button>`}</div>`;
}
function allDone(st, msg, btn) {
  const sum = eng.stageSummary(st);
  return `<div class="alldone"><div class="okc">${icon('check')}</div><h2>${sum.mult ? 'All turns completed!' : 'Individual practice skipped (×0)'}</h2>
    <p>${esc(msg || '')}</p><p class="muted tch">${sum.done} task${sum.done === 1 ? '' : 's'} completed${sum.short ? ' · ' + sum.short + ' turns could not be filled (not enough unused tasks)' : ''}.</p>${btn || nextBtn('Continue')}</div>`;
}
function completeTurn(st, res, info) {
  const t = eng.complete(st, res, info);
  if (t) { sfx(res === 'skip' ? 'tick' : 'ok'); UI.ans = {}; UI.hint = {}; UI.extra = {}; }
  K.draw();
}
const turnAct = {
  tDone: b => completeTurn(b.dataset.st, b.dataset.res || 'ok', turnInfo(b.dataset.st)),
  tSkip: b => completeTurn(b.dataset.st, 'skip', turnInfo(b.dataset.st)),
  tLater: b => { if (!eng.later(b.dataset.st)) toast('No other student is waiting in this round'); UI.ans = {}; UI.extra = {}; K.draw(); },
  tReplace: b => { if (!eng.replace(b.dataset.st)) toast('No more unused tasks of this type'); UI.ans = {}; UI.extra = {}; K.draw(); },
  reassign: b => { eng.reassign(b.dataset.st, b.dataset.sid); UI.ans = {}; UI.extra = {}; K.draw(); }
};
function turnInfo(st) { const c = eng.current(st); return c && c.portion ? { portion: c.portion } : null; }
function turnNext(st) { const c = eng.current(st); if (!c) return false; completeTurn(st, 'ok', turnInfo(st)); return true; }
const starters = (list, id) => `<details class="starters" ${UI.extra['st' + id] ? 'open' : ''}><summary>${icon('msg')}Language support</summary><div class="chips">${list.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></details>`;
function evalBar(st) {
  return `<div class="evals tch" role="group" aria-label="Teacher evaluation">
    <button class="btn ok sm" data-a="tDone" data-st="${st}">${icon('check')}Completed</button>
    <button class="btn ok sm" data-a="evalOk" data-st="${st}" data-m="Good idea!">${icon('bulb')}Good idea</button>
    <button class="btn ok sm" data-a="evalOk" data-st="${st}" data-m="Great language!">${icon('star')}Great language</button>
    <button class="btn blue sm" data-a="evalTip" data-m="Try adding an -ING clause: “The person wearing…”">+ -ING clause</button>
    <button class="btn orange sm" data-a="evalTip" data-m="Try adding a V3 clause: “The photos taken by…”">+ V3 clause</button></div>`;
}
turnAct.evalOk = b => { toast(b.dataset.m, 'ok'); completeTurn(b.dataset.st, 'ok'); };
turnAct.evalTip = b => toast(b.dataset.m, 'tip');

/* ═════════ SCREEN 0 · TEACHER SETUP ═════════ */
const SEC_LABEL = { warmup: 'Warm-up', vocab: 'Vocabulary', reading: 'Reading', grammar: 'Grammar', speaking: 'Speaking' };
VIEWS.setup = {
  steps: () => ['main'],
  render() {
    const bridge = K.bridgeOn(), P = bridge ? window.AKBridge.P : null;
    const est = estimate(), act = eng.active(), preset = S.eng.preset || 'custom';
    const resume = S.started && S.lastScr && S.lastScr !== 'setup';
    const seg = (name, val, opts) => `<div class="seg" role="radiogroup">${opts.map(([v, t, dis]) => `<button role="radio" aria-checked="${val === v}" class="${val === v ? 'on' : ''}" data-a="set" data-k="${name}" data-v="${v}" ${dis ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
    return `<div class="setup"><header class="suhead"><span class="kick"><b>38</b>ADVANCED KIDS 2.0 · TEACHER SETUP</span><h1>THE PHOTO CHALLENGE</h1><p class="sub">One Picture, Many Stories · Reduced Relative Clauses · Revision of Lesson 37</p></header>
    <div class="sugrid">
      <section class="card"><h3><i>1</i>Group</h3>
        ${bridge ? `<div class="grp on">${icon('link')}<div><b>${P.quick ? 'Quick Session' : 'Group ' + esc(P.groupNumber || '')}</b><span>Loaded from Teacher Dashboard · progress, attendance and completion are synced.</span></div></div>`
          : `<div class="grp">${icon('users')}<div><b>No group selected</b><span>Temporary names · local-only progress (this browser).</span></div></div>
            <a class="btn ghost" href="${esc(CFG.DASHBOARD_LAUNCH)}">${icon('ext')}Choose a group in Teacher Dashboard</a><p class="muted sm">Groups 633 (Mon &amp; Wed 19:00) and 645 (Sat 13:00) — or any other group — load their students and keep separate progress when launched from the dashboard.</p>`}
      </section>
      <section class="card"><h3><i>2–5</i>Students · ${act.length} present</h3>
        ${bridge ? `<div class="chips">${act.map(s => `<span class="chip">${esc(s.name)}</span>`).join('')}</div><p class="muted sm">Names and attendance come from Group ${esc(P.groupNumber || '')}. Late arrivals, absences and temporary guests:</p>
          <button class="btn ghost" data-a="attendance">${icon('users')}Edit attendance (synced)</button>` : `<div class="row"><span>Number of students</span><span class="stepper"><button data-a="cnt" data-d="-1" aria-label="Fewer students">${icon('minus')}</button><output>${act.length}</output><button data-a="cnt" data-d="1" aria-label="More students">${icon('plus')}</button></span></div>
        <div class="slist">${eng.all().map(s => `<div class="srow ${s.active ? '' : 'off'}"><input type="checkbox" data-a="present" data-id="${s.id}" ${s.active ? 'checked' : ''} aria-label="${esc(s.name)} present"><input class="in" data-nm="${s.id}" value="${esc(s.name)}" maxlength="24" aria-label="Student name"></div>`).join('')}</div>
        <div class="row"><input class="in" id="newSt" maxlength="24" placeholder="Add temporary student"><button class="btn ghost sm" data-a="addSt">${icon('plus')}Add</button></div>`}
      </section>
      <section class="card"><h3><i>6</i>Classroom mode</h3>
        ${seg('mode', 'teacher', [['teacher', 'Teacher-Led (Zoom)'], ['live', 'Live Classroom', true]])}
        <p class="muted sm">Teacher-Led: the whole lesson works from one shared screen. Live Classroom Mode is <b>unavailable</b> for this lesson until a real-time backend is configured.</p></section>
      <section class="card wide"><h3><i>7</i>Smart Task Distribution 2.0</h3>
        ${seg('preset', preset, [['compact', 'Compact'], ['balanced', 'Balanced'], ['intensive', 'Intensive'], ['custom', 'Custom']])}
        <table class="mtab"><thead><tr><th>Section</th><th>× per student</th><th>Tasks (N × R)</th></tr></thead><tbody>
        ${STAGES.map(st => `<tr><td><span class="dotc" style="background:${st.color}"></span>${SEC_LABEL[st.id]}</td><td><span class="stepper"><button data-a="mult" data-st="${st.id}" data-d="-1" aria-label="Less ${SEC_LABEL[st.id]}">${icon('minus')}</button><output>×${eng.target(st.id)}</output><button data-a="mult" data-st="${st.id}" data-d="1" aria-label="More ${SEC_LABEL[st.id]}">${icon('plus')}</button></span></td><td>${act.length} × ${eng.target(st.id)} = <b>${act.length * eng.target(st.id)}</b></td></tr>`).join('')}
        </tbody></table>
        <div class="sum"><div><b>${est.per}</b><span>tasks per student</span></div><div><b>${est.tasks}</b><span>individual tasks</span></div><div><b>≈ ${est.min} min</b><span>core lesson (target 28)</span></div></div>
        <p class="muted sm">No listening multiplier — this lesson has no separate Listening section. Shared story scenes are not counted. Extra multipliers make the lesson longer${est.min > 30 ? ' — <b class="warnc">this setup is longer than 30 minutes</b>' : ''}.</p></section>
      <section class="card"><h3><i>8</i>Breakout</h3>
        <label class="lab">Mode</label>${seg('breakoutMode', S.settings.breakoutMode, [['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']])}
        <label class="lab">Photos</label>${seg('photoMode', S.settings.photoMode, [['same', 'Same photo'], ['different', 'Different'], ['random', 'Random']])}
        <label class="lab">Preparation time</label>${seg('prepMin', String(S.settings.prepMin), [['2', '2 min'], ['3', '3 min'], ['4', '4 min'], ['5', '5 min']])}</section>
      <section class="card"><h3><i>9–11</i>Sound · Video · Ukrainian</h3>
        <label class="tg"><input type="checkbox" data-a="tog" data-k="sound" ${S.settings.sound ? 'checked' : ''}><span>Sound effects (soft)</span></label>
        <label class="tg"><input type="checkbox" data-a="tog" data-k="videos" ${S.settings.videos ? 'checked' : ''}><span>Story videos (01, 03, 05)</span></label>
        <label class="tg"><input type="checkbox" data-a="tog" data-k="optVideos" ${S.settings.optVideos ? 'checked' : ''}><span>Optional videos (02 supermarket, 04 cat)</span></label>
        <label class="tg"><input type="checkbox" data-a="tog" data-k="ua" ${S.settings.ua ? 'checked' : ''}><span>Ukrainian translation buttons (hidden by default)</span></label></section>
    </div>
    <div class="sugo">${resume ? `<button class="btn pri big" data-a="resume">${icon('play')}Resume Lesson · Screen ${K.SCREENS.find(s => s.id === S.lastScr).n}</button><button class="btn ghost" data-a="start">${icon('replay')}Go to Screen 1</button>`
      : `<button class="btn pri big" data-a="start">${icon('play')}Start Lesson</button>`}
      ${S.started ? `<button class="btn ghost" data-a="newSession">${icon('plus')}Start New Session</button><button class="btn danger sm" data-a="resetAll">${icon('trash')}Reset progress</button>` : ''}
      <a class="btn ghost" href="${esc(CFG.PLATFORM_HOME)}">${icon('home')}Course dashboard</a></div></div>`;
  },
  after(k, root) {
    $$('[data-nm]', root).forEach(i => i.addEventListener('change', () => { eng.rename(i.dataset.nm, i.value); K.draw(); }));
    const ns = $('#newSt', root); if (ns) ns.addEventListener('keydown', e => { if (e.key === 'Enter') VIEWS.setup.act.addSt(); });
  },
  act: {
    cnt: b => { eng.setCount(eng.active().length + (+b.dataset.d)); K.draw(); },
    present: b => { if (!eng.setActive(b.dataset.id, b.checked)) { toast('Maximum 10 active students'); } K.draw(); },
    addSt: () => { const i = $('#newSt'); const id = eng.addStudent(i ? i.value : ''); if (!id) toast('Maximum 10 active students'); K.draw(); },
    mult: b => { const st = b.dataset.st, v = eng.target(st) + (+b.dataset.d); if (v > eng.capFor(st)) toast('Not enough different tasks for ×' + v + ' with ' + eng.active().length + ' students'); eng.setMult(st, v); K.draw(); },
    set: b => { const k = b.dataset.k, v = b.dataset.v;
      if (k === 'preset') { if (v !== 'custom') eng.applyPreset(v); else { S.eng.preset = 'custom'; } }
      else if (k === 'prepMin') S.settings.prepMin = +v;
      else if (k !== 'mode') { S.settings[k] = v; S.breakout = null; }
      save(); K.draw(); },
    tog: b => { S.settings[b.dataset.k] = b.checked; save(); K.draw(); },
    start: () => { S.started = true; S.startedAt = S.startedAt || Date.now(); go('s1'); },
    resume: () => go(S.lastScr)
  }
};

/* ═════════ SCREEN 1 · YOU'VE GOT A MESSAGE ═════════ */
VIEWS.s1 = {
  steps: () => ['title', 'video', 'chat', 'site'],
  nextLabel: k => k === 'title' ? 'Start episode' : k === 'chat' && (S.chat.s1 || 1) < L.chat1.length ? 'Next message' : k === 'site' ? 'Enter the challenge' : null,
  render(k) {
    if (k === 'title') return `<div class="cine">${img('mia-room', { cls: 'bgimg kb', eager: true })}<div class="cinefx"></div>
      <div class="cinetxt"><span class="eplabel">${icon('film')}ADVANCED KIDS 2.0 · EPISODE</span><div class="lno">LESSON 38</div>
      <h1 class="mega">THE PHOTO<br>CHALLENGE</h1><p class="subt">One Picture, Many Stories</p>
      <p class="tagline">${esc(L.meta.tagline)} ${uaBtn('tag')}</p>${uaBlock('tag', L.meta.taglineUa)}
      <div class="castrow">${['mia', 'leo'].map(c => `<span class="castc">${img(L.cast[c].img, { cls: 'avi', eager: true })}<b>${esc(L.cast[c].name)}</b></span>`).join('')}</div>
      <button class="btn pri huge" data-a="s1start">${icon('play')}START EPISODE</button></div></div>`;
    if (k === 'video') return `<div class="vstage">${videoBlock('01-mia-message', { skip: true })}<div class="notif">${img('cast-leo', { cls: 'avi', eager: true })}<div><b>Leo</b><span>Mia? Are you alive? 😂</span></div></div></div>`;
    if (k === 'chat') {
      const n = S.chat.s1 || 1, msgs = L.chat1.slice(0, n);
      const nxt = UI.typing ? L.chat1[n] : null;
      return `<div class="chatscene"><div class="duo" aria-hidden="true"><div>${img('leo-phone', { cls: 'bgimg', eager: true })}<span>LEO</span></div><div>${img('mia-room', { cls: 'bgimg', eager: true })}<span>MIA</span></div></div>
        <div class="phone uascope"><div class="phead">${img('cast-leo', { cls: 'avi', eager: true })}<div><b>Leo</b><span>online</span></div></div>
          <div class="pbody" id="pbody">${msgs.map((m, i) => m.link ? `<div class="lnk"><div class="lthumb">${img('photo-challenge', { eager: true })}</div><div><b>THE PHOTO CHALLENGE</b><span>One Picture. Many Stories.</span><button class="btn pri sm" data-a="openLink">${icon('link')}OPEN LINK</button></div></div>` : bubble(m, i, { me: 'mia', readers: S.readers, k: 'c' })).join('')}${nxt ? `<div class="typing ${nxt.who === 'mia' ? 'me' : ''}" aria-label="${esc(L.cast[nxt.who].name)} is typing"><i></i><i></i><i></i><span>${esc(L.cast[nxt.who].name)} is typing…</span></div>` : ''}</div></div>
        <aside class="chatside tch"><h3>${icon('msg')}Read the chat</h3><p>Two students read Mia and Leo aloud.</p>
          ${S.readers ? `<p class="rdrs"><b>Mia</b> — ${esc(eng.nameOf(S.readers.mia))}<br><b>Leo</b> — ${esc(eng.nameOf(S.readers.leo))}</p>` : ''}
          <div class="col"><button class="btn pri" data-a="msgNext" ${n >= L.chat1.length ? 'disabled' : ''}>${icon('next')}Next message</button><button class="btn ghost" data-a="msgAll">Show all</button>
          <button class="btn ghost" data-a="msgReplay">${icon('replay')}Replay conversation</button><button class="btn ghost" data-a="readers">${icon('users')}Assign readers</button>
          ${uaOn() ? `<button class="btn ghost" data-a="uaAll">${icon('globe')}Translation</button>` : ''}</div></aside></div>`;
    }
    /* site */
    const ch = S.choice ? L.choice.find(c => c.k === S.choice) : null;
    return `<div class="sitescene"><div class="browser"><div class="bbar"><i></i><i></i><i></i><span>thephotochallenge.com</span></div>
      <div class="bhero">${img('photo-challenge', { eager: true })}<div class="bhtxt"><h2>${esc(L.site.title)}</h2>${L.site.lines.map(x => `<p>${esc(x)}</p>`).join('')}<p class="q">${esc(L.site.q)}</p>${uaBtn('site')}${uaBlock('site', L.site.ua)}</div></div></div>
      <div class="sitechat uascope">${L.chat1b.map((m, i) => bubble(m, i, { me: 'mia', readers: S.readers, k: 'b' })).join('')}
        <div class="choices" role="group" aria-label="Group answer">${L.choice.map(c => `<button class="choice ${S.choice === c.k ? 'on' : ''}" data-a="choose" data-k="${c.k}"><b>${c.k}</b>${esc(c.t)}</button>`).join('')}</div>
        ${ch ? bubble({ who: 'leo', t: ch.reply, ua: ch.replyUa }, 9, { me: 'mia', k: 'r' }) : '<p class="muted sm tch">Choose the group’s answer.</p>'}
        <details class="bonus"><summary>${icon('bulb')}Bonus: ${esc(L.bonusQ.q)}</summary><div class="chips">${L.bonusQ.a.map(x => `<span class="chip g">${esc(x)}</span>`).join('')}</div>${uaBlock('bq', L.bonusQ.ua)}</details>
        <button class="btn pri big" data-a="next">ENTER THE CHALLENGE${icon('next')}</button></div></div>`;
  },
  after(k, root) {
    if (k === 'chat') { const pb = $('#pbody', root); if (pb) pb.scrollTop = pb.scrollHeight; }
    if (k === 'video' && UI.autoplay) { UI.autoplay = false; const v = $('video', root); if (v) v.play().catch(() => {}); }
  },
  next(k) {
    if (k === 'title') { VIEWS.s1.act.s1start(); return true; }
    if (k === 'chat' && (S.chat.s1 || 1) < L.chat1.length) { VIEWS.s1.act.msgNext(); return true; }
    if (k === 'chat') { VIEWS.s1.act.openLink(); return true; }
    if (k === 'site' && !S.choice) { toast('Choose the group’s answer first (A, B or C)'); return true; }
    return false;
  },
  prev(k) { if (k === 'chat' && (S.chat.s1 || 1) > 1) { S.chat.s1--; save(); K.draw(); return true; } return false; },
  act: {
    s1start: () => { UI.autoplay = true; sfx('ping'); setStep('video'); },
    msgNext: () => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const show = () => { clearTimeout(UI.typeT); UI.typing = false; S.chat.s1 = Math.min(L.chat1.length, (S.chat.s1 || 1) + 1); sfx('ping'); save(); if (S.scr === 's1' && stepKey() === 'chat') K.draw(); };
      if (UI.typing || reduce) return show();
      UI.typing = true; K.draw(); UI.typeT = setTimeout(show, 650); },
    msgAll: () => { S.chat.s1 = L.chat1.length; save(); K.draw(); },
    msgReplay: () => { S.chat.s1 = 1; save(); K.draw(); let n = 1; clearInterval(UI.replayT); UI.replayT = setInterval(() => { if (S.scr !== 's1' || stepKey() !== 'chat' || n >= L.chat1.length) { clearInterval(UI.replayT); return; } n++; S.chat.s1 = n; sfx('ping'); save(); K.draw(); }, 1300); },
    readers: () => { const act = eng.active(); if (!act.length) return; const off = (S.readersN || 0) % act.length; S.readersN = (S.readersN || 0) + 2;
      S.readers = { mia: act[off].id, leo: act[(off + 1) % act.length].id }; save(); K.draw(); },
    openLink: () => { sfx('shutter'); setStep('site'); },
    choose: b => { S.choice = b.dataset.k; sfx('ping'); save(); K.draw(); }
  },
  preload: () => ['supermarket']
};

/* ═════════ SCREEN 2 · WHAT AM I LOOKING AT? ═════════ */
const SUP_STAGES = stagesWithLabels(FOC.supermarket);
VIEWS.s2 = {
  steps: () => ['reveal'].concat(eng.target('warmup') ? ['theory'] : [], ['end']),
  nextLabel: k => k === 'reveal' && (S.reveal.sup || 0) < 3 ? 'Next reveal' : k === 'theory' && eng.current('warmup') ? 'Next student' : k === 'end' ? 'Next challenge' : null,
  render(k) {
    const stg = S.reveal.sup || 0;
    if (k === 'reveal') return `<div class="photoscene">${sceneHead('01', 'PHOTO 01 · WARM-UP', stg === 3 ? 'THE UNEXPECTED CONCERT' : 'WHAT AM I LOOKING AT?', `<span class="hint">Shared discovery — shout out your ideas!</span>`)}
      ${explorer('sup', 'supermarket', { stages: SUP_STAGES, details: true, cls: 'big' })}</div>`;
    if (k === 'theory') {
      const c = eng.current('warmup');
      if (!c) return allDone('warmup', 'Everyone shared a theory.', nextBtn('Continue'));
      return `<div class="turn split">${explorer('sup2', 'supermarket', { details: true })}
        <div class="tpanel uascope">${turnHead('warmup', c)}<p class="kick2">YOUR THEORY</p><h2 class="q">${esc(c.t.q)} ${c.t.ua ? uaBtn('wq') : ''}</h2>${uaBlock('wq', c.t.ua)}
          ${starters(L.warmupStarters, 'w')}
          <div class="theories tch"><div class="row"><input class="in" id="thIn" maxlength="90" placeholder="Record a short theory (optional, max 3)"><button class="btn ghost sm" data-a="thSave" ${S.theories.length >= 3 ? 'disabled' : ''}>${icon('plus')}Save</button></div>
            ${S.theories.map((t, i) => `<span class="chip th">“${esc(t.t)}” <em>${esc(t.by || '')}</em><button class="x" data-a="thDel" data-i="${i}" aria-label="Delete theory">${icon('x')}</button></span>`).join('')}</div>
          ${turnTools('warmup', c)}</div></div>`;
    }
    return `<div class="endscene">${img('supermarket', { cls: 'bgimg dim' })}<div class="endbox">${dialogue(L.s2end, 'e2')}${nextBtn('NEXT CHALLENGE')}</div></div>`;
  },
  after(k, root) {
    if (k === 'reveal') bindExplorers(root, { sup: { stages: SUP_STAGES, stage: S.reveal.sup || 0, details: L.supermarketDetails, onStage: n => { S.reveal.sup = n; save(); const h = $('.photoscene .shead h1', root); if (h) h.textContent = n === 3 ? 'THE UNEXPECTED CONCERT' : 'WHAT AM I LOOKING AT?'; K.drawCtrl(); } } });
    if (k === 'theory') { bindExplorers(root, { sup2: { details: L.supermarketDetails } }); eng.markShown('warmup'); const i = $('#thIn', root); if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') VIEWS.s2.act.thSave(); }); }
  },
  next(k) {
    if (k === 'reveal') { const st = PXS.get('sup'); if (st && st.stage < 3) { pxSetStage(st, st.stage + 1); return true; } if (!st && (S.reveal.sup || 0) < 3) { S.reveal.sup = 3; save(); K.draw(); return true; } }
    if (k === 'theory') return turnNext('warmup');
    return false;
  },
  prev(k) { if (k === 'reveal') { const st = PXS.get('sup'); if (st && st.stage > 0) { pxSetStage(st, st.stage - 1); return true; } } return false; },
  act: Object.assign({
    thSave: () => { const i = $('#thIn'); const v = i && i.value.trim(); if (!v || S.theories.length >= 3) return; const c = eng.current('warmup'); S.theories.push({ t: v.slice(0, 90), by: c ? c.name : '' }); save(); K.draw(); },
    thDel: b => { S.theories.splice(+b.dataset.i, 1); save(); K.draw(); }
  }, turnAct),
  preload: k => k === 'end' ? ['cat-model'] : null,
  restart: () => { S.reveal.sup = 0; }
};

/* ═════════ SCREEN 3 · BACK IN THE ZONE ═════════ */
const vocabByTag = tag => L.vocab.find(v => tag.indexOf(v.w.split(' ')[0]) === 0 || v.w === tag) || L.vocab.find(v => v.w.slice(0, 8) === tag.slice(0, 8));
function vocabCard(c) {
  const t = c.t, a = UI.ans[c.tid] || {}, open = t.f === 'explain' || t.f === 'personal';
  const ord = shuffleIdx(t.o.length, S.seed + t.id);
  const sit = esc(t.s).replace(/_{4,}/g, '<span class="gap">______</span>').replace(/\n/g, '<br>');
  const v = vocabByTag(t.tag) || {};
  const pic = t.img ? img(t.img, { cls: 'ph' }) : `<div class="wordart"><span>${icon('sparkle')}</span><b>${esc(v.w || t.tag)}</b><em>Lesson 37 · Flow &amp; Fun</em></div>`;
  return `<div class="turn split vocab">${`<div class="vpic">${pic}</div>`}
    <div class="tpanel uascope">${turnHead('vocab', c)}<p class="kick2">${esc(L.vocabIntro.t)} · ${esc({ choose: 'Choose the expression', complete: 'Complete the sentence', match: 'Match the situation', explain: 'Explain the expression', personal: 'Give a personal example' }[t.f])}</p>
      <p class="instr">${esc(open ? (t.f === 'explain' ? 'Explain in simple English.' : 'Answer with your own example.') : L.vocabIntro.i)} ${uaBtn('vi')}</p>${uaBlock('vi', L.vocabIntro.ua)}
      <div class="sit">${sit}</div>
      ${open ? `<div class="model ${a.rev ? 'on' : ''}">${a.rev ? `<b>Model:</b> ${esc(t.o[0])}` : ''}</div>`
        : `<div class="opts" role="group">${ord.map((i, j) => { const st = a.pick === i ? (i === 0 ? 'ok' : 'bad') : (a.rev && i === 0 ? 'ok' : ''); return `<button class="opt ${st}" data-a="vPick" data-i="${i}" ${a.done ? 'disabled' : ''}><b>${'ABC'[j]}</b>${esc(t.o[i])}</button>`; }).join('')}</div>`}
      <div class="fbk" aria-live="polite">${a.msg ? `<p class="${a.ok ? 'okt' : 'badt'}">${esc(a.msg)}</p>` : ''}${UI.hint[c.tid] ? `<p class="hintt">${icon('bulb')} Hint: we need an expression that means “${esc(v.en || '')}”</p>` : ''}
        ${a.expl ? `<p class="expl"><b>Explanation:</b> ${esc(t.expl)}</p>` : ''}${a.follow && t.follow ? `<p class="follow"><b>Follow-up:</b> ${esc(t.follow)}</p>` : ''}</div>
      <div class="ttools sub">${!open ? `<button class="btn ghost sm" data-a="vRetry">${icon('replay')}Try again</button>` : ''}<button class="btn ghost sm" data-a="vHint">${icon('bulb')}Hint</button>
        <button class="btn ghost sm" data-a="vRev">${icon('eye')}${open ? 'Model answer' : 'Reveal answer'}</button><button class="btn ghost sm" data-a="vExpl">Explanation</button>${t.follow ? `<button class="btn ghost sm" data-a="vFollow">Follow-up</button>` : ''}</div>
      ${open ? evalBar('vocab') : ''}
      ${turnTools('vocab', c, { noDone: open })}</div></div>`;
}
VIEWS.s3 = {
  steps: () => (eng.target('vocab') ? ['cards'] : []).concat(['end']),
  nextLabel: k => k === 'cards' && eng.current('vocab') ? 'Next student' : k === 'end' ? 'Reveal the real story' : null,
  render(k) {
    if (k === 'cards') { const c = eng.current('vocab'); return c ? vocabCard(c) : allDone('vocab', 'Lesson 37 expressions — revised!'); }
    return `<div class="endscene">${img('mia-room', { cls: 'bgimg dim' })}<div class="endbox">${sceneHead(null, 'BACK IN THE ZONE', 'READY TO GET CREATIVE?')}${dialogue(L.s3end, 'e3')}${nextBtn('REVEAL THE REAL STORY')}</div></div>`;
  },
  after(k) { if (k === 'cards') eng.markShown('vocab'); },
  next(k) { return k === 'cards' ? turnNext('vocab') : false; },
  hint() { const c = eng.current('vocab'); if (c) { UI.hint[c.tid] = !UI.hint[c.tid]; K.draw(); } },
  answer() { const c = eng.current('vocab'); if (c) VIEWS.s3.act.vRev(); },
  act: Object.assign({
    vPick: b => { const c = eng.current('vocab'); if (!c) return; const i = +b.dataset.i, ok = i === 0;
      UI.ans[c.tid] = Object.assign(UI.ans[c.tid] || {}, { pick: i, ok, done: ok, msg: ok ? L.praise[Math.floor(hash(c.tid) * L.praise.length)] : 'Not quite — read the situation again. What happened?' });
      sfx(ok ? 'ok' : 'no'); K.draw(); },
    vRetry: () => { const c = eng.current('vocab'); if (c) { UI.ans[c.tid] = {}; K.draw(); } },
    vHint: () => VIEWS.s3.hint(),
    vRev: () => { const c = eng.current('vocab'); if (!c) return; UI.ans[c.tid] = Object.assign(UI.ans[c.tid] || {}, { rev: true, done: true, pick: c.t.f === 'explain' || c.t.f === 'personal' ? undefined : 0, ok: true, msg: '' }); K.draw(); },
    vExpl: () => { const c = eng.current('vocab'); if (!c) return; UI.ans[c.tid] = Object.assign(UI.ans[c.tid] || {}, { expl: !(UI.ans[c.tid] || {}).expl }); K.draw(); },
    vFollow: () => { const c = eng.current('vocab'); if (!c) return; UI.ans[c.tid] = Object.assign(UI.ans[c.tid] || {}, { follow: !(UI.ans[c.tid] || {}).follow }); K.draw(); }
  }, turnAct),
  preload: () => ['supermarket']
};

/* ═════════ SCREEN 4 · THE REAL STORY ═════════ */
const R = L.reading;
function readingText(opt) {
  opt = opt || {};
  const upto = opt.upto != null ? opt.upto : R.s.length - 1, from = opt.from != null ? opt.from : -1, to = opt.to != null ? opt.to : -1;
  return `<div class="rtext ${S.read.hlg ? 'hl-g' : ''} ${S.read.hlv ? 'hl-v' : ''}">${R.paras.map((p, pi) => {
    const shown = p.filter(i => i <= upto); if (!shown.length) return '';
    return `<p class="para">${shown.map(i => `<span class="sen ${i >= from && i <= to ? 'cur' : (from >= 0 && i < from ? 'past' : '')}">${fmt(R.s[i].t)}${uaOn() ? `<span class="ua" data-ua="s${i}" lang="uk">${esc(R.s[i].ua)}</span>` : ''}</span> `).join('')}</p>`; }).join('')}</div>`;
}
const readTools = () => `<div class="rtools tch"><button class="btn ghost sm ${S.read.full ? 'on' : ''}" data-a="rFull">${icon('book')}Full text</button>
  <button class="btn ghost sm ${S.read.hlv ? 'on' : ''}" data-a="rHlv"><span class="dotc" style="background:var(--voc)"></span>Vocabulary</button>
  <button class="btn ghost sm ${S.read.hlg ? 'on' : ''}" data-a="rHlg"><span class="dotc" style="background:var(--act)"></span>Grammar</button>
  ${uaOn() ? `<button class="btn ghost sm" data-a="uaAll">${icon('globe')}UA</button>` : ''}
  <span class="grow"></span><button class="btn ghost sm ${S.read.lay === 'photo' ? 'on' : ''}" data-a="rLay" data-v="photo">Focus photo</button><button class="btn ghost sm ${S.read.lay === 'text' ? 'on' : ''}" data-a="rLay" data-v="text">Focus text</button></div>`;
function readingTurn(c, onlyR1) {
  if (!c || (onlyR1 && c.r !== 1)) return allDone('reading', onlyR1 ? 'Everyone has read a part of the story.' : 'Great reading!', nextBtn('Continue'));
  const ph = UI.extra['rp' + c.tid] || (c.r === 1 ? 'read' : 'q');
  const p = c.portion, lay = S.read.lay || '';
  const textPart = c.r === 1 ? (p ? readingText(S.read.full ? { from: p[0], to: p[1] } : { upto: p[1], from: p[0], to: p[1] }) : `<p class="muted">The whole story has been read — answer from memory or look back.</p>${readingText({})}`) : (S.read.full ? readingText({}) : '');
  const qa = `<div class="rq ${ph === 'q' ? 'on' : ''}">${ph === 'q' ? `<p class="kick2">${c.t.f === 'tf' ? 'TRUE OR FALSE' : 'QUESTION'}</p><h3 class="q">${esc(c.t.q)}</h3>
      <div class="ans ${UI.ans[c.tid] ? 'on' : ''}">${UI.ans[c.tid] ? `${icon('check')}<span>${esc(c.t.a)}</span>` : `<button class="btn ghost sm" data-a="rAns">${icon('eye')}Show answer (A)</button>`}</div>` : `<button class="btn pri" data-a="rQ">${icon('help')}Comprehension question</button>`}</div>`;
  return `<div class="turn reading lay-${lay}"><div class="rphoto">${explorer('rd', 'supermarket', { details: true })}</div>
    <div class="tpanel rpanel uascope">${turnHead('reading', c)}<div class="rtitle"><span class="kick2">${esc(L.cast.emma.name)} · ${c.r === 1 ? 'READ YOUR PART' : 'MORE QUESTIONS'}</span><h2>${esc(R.title)}</h2></div>
      ${readTools()}<div class="rscroll">${textPart}${qa}</div>${turnTools('reading', c, { doneLabel: ph === 'q' ? 'Next student' : 'Done' })}</div></div>`;
}
VIEWS.s4 = {
  steps: () => (S.settings.optVideos && S.settings.videos ? ['video'] : []).concat(['theories', 'profile'], eng.target('reading') ? ['read'] : [], eng.target('reading') > 1 ? ['more'] : [], ['discuss', 'highlight']),
  nextLabel: k => ({ video: 'Continue', theories: 'Meet the photographer', profile: 'Read the story', discuss: 'Highlight special phrases', highlight: 'Discover the secret' })[k] || (eng.current('reading') ? 'Next' : null),
  render(k) {
    if (k === 'video') return `<div class="vstage">${sceneHead(null, 'ACT 2 · THE TRUTH BEHIND THE PHOTO', 'SEE WHAT REALLY HAPPENED')}${videoBlock('02-supermarket-concert', { skip: true })}</div>`;
    if (k === 'theories') return `<div class="turn split">${explorer('th', 'supermarket', {})}<div class="tpanel">${sceneHead(null, 'ACT 2', 'HAS YOUR THEORY CHANGED?')}
      ${S.theories.length ? `<div class="thlist">${S.theories.map(t => `<div class="thc">${icon('msg')}<p>“${esc(t.t)}”</p><em>${esc(t.by)}</em></div>`).join('')}</div>` : `<p class="instr">What was your theory? Was anyone close?</p>`}
      ${nextBtn('Meet the photographer')}</div></div>`;
    if (k === 'profile') return `<div class="profscene">${img('supermarket', { cls: 'bgimg dim' })}<div class="prof uascope"><div class="pava">${icon('camera')}</div><div><h2>EMMA BROOKS</h2><p class="role">${esc(L.cast.emma.role)}</p></div>
      <div class="pmsg"><p>${esc(L.emmaMsg.t)} ${uaBtn('em')}</p>${uaBlock('em', L.emmaMsg.ua)}</div>${nextBtn('READ THE STORY')}</div></div>`;
    if (k === 'read') return readingTurn(eng.current('reading'), true);
    if (k === 'more') return readingTurn(eng.current('reading'), false);
    if (k === 'discuss') { const d = L.discussion[S.discuss || 0];
      return `<div class="discscene">${img('supermarket', { cls: 'bgimg dim' })}<div class="endbox uascope">${sceneHead(null, 'POST-READING DISCUSSION', 'LET’S TALK')}<h2 class="q big">${esc(d.q)} ${uaBtn('dq')}</h2>${uaBlock('dq', d.ua)}
        <div class="chips tch">${L.discussion.map((x, i) => `<button class="chip ${i === (S.discuss || 0) ? 'on' : ''}" data-a="disc" data-i="${i}">${esc(x.q)}</button>`).join('')}</div><p class="muted sm tch">One shared question — everyone can answer.</p>${nextBtn('HIGHLIGHT SPECIAL PHRASES', 'hlNow')}</div></div>`; }
    /* highlight */
    return `<div class="turn hlscene"><div class="tpanel uascope"><div class="rtitle"><span class="kick2">${esc(L.cast.emma.name)} · ${esc(R.title)}</span>
      ${S.read.hlg ? `<div class="legend"><span class="ga">-ING · active</span><span class="gp">V3 · passive</span>${uaOn() ? `<button class="btn ghost sm" data-a="uaAll">${icon('globe')}UA</button>` : ''}</div>` : ''}</div>
      <div class="rscroll">${readingText({})}</div></div>
      <div class="hlside">${S.read.hlg ? `${dialogue(L.s4end, 'e4')}${nextBtn('DISCOVER THE SECRET')}` : `${explorer('hl', 'supermarket', { details: true })}<button class="btn pri big" data-a="hlNow">${icon('sparkle')}HIGHLIGHT SPECIAL PHRASES</button>`}</div></div>`;
  },
  after(k, root) {
    bindExplorers(root, { rd: { details: L.supermarketDetails }, hl: { details: L.supermarketDetails } });
    if (k === 'read' || k === 'more') { const c = eng.current('reading'); if (c && (k === 'more' || c.r === 1)) eng.markShown('reading');
      const tgt = $('.rq.on', root) || $('.rscroll .sen.cur', root); if (tgt) { const sc = $('.rscroll', root); if (sc) sc.scrollTop = Math.max(0, tgt.classList.contains('rq') ? tgt.offsetTop + tgt.offsetHeight - sc.clientHeight + 10 : tgt.offsetTop - 20); } }
  },
  next(k) {
    if (k === 'read' || k === 'more') {
      const c = eng.current('reading'); if (!c || (k === 'read' && c.r !== 1)) return false;
      const ph = UI.extra['rp' + c.tid] || (c.r === 1 ? 'read' : 'q');
      if (ph === 'read') { UI.extra['rp' + c.tid] = 'q'; K.draw(); return true; }
      return turnNext('reading');
    }
    if (k === 'discuss') { VIEWS.s4.act.hlNow(); return true; }
    if (k === 'highlight' && !S.read.hlg) { VIEWS.s4.act.hlNow(); return true; }
    return false;
  },
  answer(k) { const c = eng.current('reading'); if (c && (k === 'read' || k === 'more')) { UI.extra['rp' + c.tid] = 'q'; UI.ans[c.tid] = true; K.draw(); } },
  act: Object.assign({
    rQ: () => { const c = eng.current('reading'); if (c) { UI.extra['rp' + c.tid] = 'q'; K.draw(); } },
    rAns: () => VIEWS.s4.answer(stepKey()),
    rFull: () => { S.read.full = !S.read.full; save(); K.draw(); },
    rHlv: () => { S.read.hlv = !S.read.hlv; save(); K.draw(); },
    rHlg: () => { S.read.hlg = !S.read.hlg; save(); K.draw(); },
    rLay: b => { S.read.lay = S.read.lay === b.dataset.v ? '' : b.dataset.v; save(); K.draw(); setTimeout(() => PXS.forEach(st => K.pxApply(st)), 30); },
    disc: b => { S.discuss = +b.dataset.i; save(); K.draw(); },
    hlNow: () => { S.read.hlg = true; sfx('shutter'); save(); if (stepKey() !== 'highlight') setStep('highlight'); else K.draw(); }
  }, turnAct)
};

/* ═════════ SCREEN 5 · LESS IS MORE ═════════ */
function transformRow(ex, i, kind, done) {
  return `<button class="trow ${done ? 'done' : ''} ${kind}" data-a="gTrans" data-k="${kind}" data-i="${i}" aria-label="Transform">${ex.full.map((w, j) => `<span class="${j === 1 ? 'rm' : j === ex.key ? 'key' : ''}">${esc(w)}</span>`).join(' ')}<em>${done ? icon('check') : icon('scissors')}</em></button>`;
}
function ccqBlock(c, id) {
  return `<div class="ccq"><p class="kick2">CHECK</p><p class="ccs">${esc(c.s)}</p>${c.qs.map((q, i) => `<div class="ccrow"><span>${esc(q.q)}</span>${UI.ans[id + i] ? `<b>${esc(q.a)}</b>` : `<button class="btn ghost sm" data-a="gReveal" data-id="${id + i}">Answer</button>`}</div>`).join('')}</div>`;
}
VIEWS.s5 = {
  steps: () => ['spot', 'active', 'passive', 'golden'],
  nextLabel: k => k === 'golden' ? 'The Caption Challenge' : null,
  render(k) {
    if (k === 'spot') {
      const g = L.g51, cut = !!UI.extra.g51;
      return `<div class="gscene">${sceneHead(null, 'ACT 3 · THE SECRET OF SHORT CAPTIONS', 'SPOT THE DIFFERENCE')}
        <div class="gsplit"><div class="gphoto">${img('supermarket', { cls: 'ph', pos: '18% 40%' })}</div><div class="gcol">
          <div class="cap a"><span class="lbl">CAPTION A</span><p class="sentence ${cut ? 'cut' : ''}">The boy <button class="rmw" data-a="g51cut" aria-label="Remove who is"><span>who</span> <span>is</span></button> playing the guitar is Daniel.</p></div>
          <div class="cap b"><span class="lbl">CAPTION B</span><p class="sentence">The boy <span class="ga">playing</span> the guitar is Daniel.</p></div>
          <p class="muted sm">${cut ? 'Two words gone — same meaning!' : 'Click the words in Caption A that we can remove.'}</p>
          <div class="dq">${g.qs.map((q, i) => `<div class="ccrow uascope"><span>${esc(q.q)} ${uaBtn('g51' + i)}</span>${UI.ans['d' + i] ? `<b>${esc(q.a)}</b>` : `<button class="btn ghost sm" data-a="gReveal" data-id="d${i}">Answer</button>`}${uaBlock('g51' + i, q.ua)}</div>`).join('')}</div></div></div></div>`;
    }
    if (k === 'active' || k === 'passive') {
      const g = k === 'active' ? L.g52 : L.g53, kind = k === 'active' ? 'a' : 'p';
      return `<div class="gscene ${k}">${sceneHead(null, k === 'active' ? 'BLUE · -ING' : 'ORANGE · V3', g.title)}
        <div class="gsplit"><div class="gcol"><p class="instr big">${esc(g.en)} ${uaBtn('ge' + k)}</p>${uaBlock('ge' + k, g.ua)}
          <div class="trows">${g.ex.map((ex, i) => transformRow(ex, i, kind, UI.extra['tr' + kind + i])).join('')}</div>
          <div class="rule ${kind}"><b>RULE FOR TODAY’S EXAMPLES</b>${g.rule.map(r => `<p>${esc(r)}</p>`).join('')}${uaBlock('gr' + k, g.ruleUa)}</div>
          ${k === 'passive' ? `<details class="v3"><summary>${icon('list')}V3 reference</summary><table>${L.v3.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td></tr>`).join('')}</table></details>` : ''}</div>
          <div class="gcol">${ccqBlock(g.ccq, k)}</div></div></div>`;
    }
    const g = L.golden;
    return `<div class="gscene golden">${sceneHead(null, 'THE GOLDEN RULE', 'WHO IS DOING THE ACTION?')}${goldenHTML()}<div class="uascope gua">${uaBtn('gold')}${uaBlock('gold', g.ua)}</div></div>`;
  },
  hint() { toast('Ask: WHO IS DOING THE ACTION? Doing → -ING · receiving → V3', 'tip'); },
  answer(k) { if (k === 'spot') { for (let i = 0; i < 4; i++) if (!UI.ans['d' + i]) { UI.ans['d' + i] = true; break; } K.draw(); } else if (k === 'active' || k === 'passive') { for (let i = 0; i < 3; i++) if (!UI.ans[k + i]) { UI.ans[k + i] = true; break; } K.draw(); } },
  act: {
    g51cut: () => { UI.extra.g51 = true; sfx('shutter'); K.draw(); },
    gReveal: b => { UI.ans[b.dataset.id] = true; K.draw(); },
    gTrans: b => { UI.extra['tr' + b.dataset.k + b.dataset.i] = true; sfx('shutter'); K.draw(); }
  },
  preload: () => ['cat-model', 'cardboard-castle', 'bicycle-art']
};
function goldenHTML() {
  const g = L.golden;
  return `<div class="gold"><div class="gside a"><div class="gim">${img('cat-model', { cls: 'ph', zoom: [1.7, '20%', '50%'] })}</div><div class="gtx"><p class="s"><span class="ga">${esc(g.left.s.replace(/^The girl /, '').replace(/\.$/, ''))}</span></p><p class="s0">${esc(g.left.s)}</p><p>${esc(g.left.who)}</p><b class="tag">${g.left.tag}</b></div></div>
    <div class="gq">${icon('help')}<b>${esc(g.q)}</b></div>
    <div class="gside p"><div class="gim">${img('cat-model', { cls: 'ph', zoom: [3, '41%', '38%'] })}</div><div class="gtx"><p class="s0">${esc(g.right.s)}</p><p>${esc(g.right.who)}</p><b class="tag">${g.right.tag}</b></div></div></div>`;
}

/* ═════════ SCREEN 6 · THE CAPTION CHALLENGE ═════════ */
function grammarCard(c) {
  const t = c.t, a = UI.extra['g' + c.tid] || { sel: [] }, kind = t.kind;
  const round = c.r % 2 === 1 ? L.round1 : L.round2, rinfo = t.sub === 'error' ? L.roundErr : (t.f === 'cut' ? L.round1 : L.round2);
  const rl = `ROUND ${c.r}${c.r > 2 ? ' · BONUS' : ''} — ${rinfo.t}`;
  let body = '';
  const typeBadge = a.done ? `<span class="kb ${kind}">${kind === 'active' ? 'ACTIVE · -ING' : 'PASSIVE · V3'}</span>` : '';
  if (t.f === 'cut') {
    body = `<div class="cutter ${a.done ? 'done' : ''}">${t.w.map((w, i) => { const rm = t.rm.includes(i), sel = a.sel.includes(i);
      const keyW = a.done && i === t.rm[1] + 1;
      return `<button class="tok ${sel ? 'sel' : ''} ${a.done && rm ? 'gone' : ''} ${keyW ? 'key ' + kind : ''} ${a.bad && a.bad.includes(i) ? 'wrong' : ''}" data-a="cutTok" data-i="${i}" ${a.done ? 'tabindex="-1"' : ''}>${esc(w)}</button>`; }).join('')}</div>
      ${a.done ? `<p class="final ${kind}">${fmtAns(t)}</p>` : ''}`;
  } else if (t.sub === 'error') {
    body = `<div class="cutter err ${a.done ? 'done' : ''}">${t.w.map((w, i) => `<button class="tok ${a.pick === i ? (i === t.wrong ? 'okk' : 'wrong') : ''} ${a.done && i === t.wrong ? 'fixed ' + kind : ''}" data-a="errTok" data-i="${i}">${esc(a.done && i === t.wrong ? t.fix : w)}</button>`).join('')}</div>
      ${a.done ? `<p class="final ${kind}">${esc(t.full)}</p>` : ''}`;
  } else {
    const ord = shuffleIdx(t.o.length, S.seed + t.id);
    const parts = t.q.split('___');
    body = `<p class="gq2">${esc(parts[0])}<span class="gap ${a.done ? kind : ''}">${a.done ? esc(t.o[0]) : '______'}</span>${esc(parts[1] || '')}</p>
      <div class="opts two">${ord.map((i, j) => `<button class="opt ${a.pick === i ? (i === 0 ? 'ok' : 'bad') : ''}" data-a="fixPick" data-i="${i}" ${a.done ? 'disabled' : ''}><b>${'AB'[j]}</b>${esc(t.o[i])}</button>`).join('')}</div>`;
  }
  const tools = t.f === 'cut' ? `<button class="btn ghost sm" data-a="cutCheck" ${a.done ? 'disabled' : ''}>${icon('check')}Check</button><button class="btn ghost sm" data-a="cutUndo" ${a.done ? 'disabled' : ''}>${icon('undo')}Undo</button>
      <button class="btn ghost sm" data-a="gReset">${icon('reset')}Reset</button><button class="btn ghost sm" data-a="gHint">${icon('bulb')}Hint</button><button class="btn ghost sm" data-a="gShow">${icon('scissors')}Reveal transformation</button>`
    : `<button class="btn ghost sm" data-a="gReset">${icon('replay')}Try again</button><button class="btn ghost sm" data-a="gHint">${icon('bulb')}Hint</button><button class="btn ghost sm" data-a="gShow">${icon('eye')}Reveal answer</button>`;
  return `<div class="turn split gram"><div class="vpic">${img(t.img || 'cat-model', { cls: 'ph' })}</div>
    <div class="tpanel uascope">${turnHead('grammar', c)}<p class="kick2">${esc(rl)}</p><p class="instr">${esc(rinfo.i)} ${uaBtn('gi')}</p>${uaBlock('gi', rinfo.ua)}
      <div class="gbody">${body}</div>
      <div class="fbk" aria-live="polite">${typeBadge}${a.msg ? `<p class="${a.ok ? 'okt' : 'badt'}">${esc(a.msg)}</p>` : ''}${UI.hint[c.tid] ? `<p class="hintt">${icon('bulb')} ${esc(t.f === 'cut' ? 'Find who / which / that + is / are / was / were.' : t.sub === 'error' ? 'Look at the verb after the noun. Does the person DO the action or RECEIVE it?' : (kind === 'active' ? L.support.active : L.support.diff))}</p>` : ''}
        ${a.done || a.expl ? `<p class="expl"><b>Why?</b> ${esc(t.expl || (kind === 'active' ? 'The person or thing does the action → -ING.' : 'Someone did the action to it → V3.'))}</p>` : ''}</div>
      <div class="ttools sub">${tools}<button class="btn ghost sm" data-a="gExpl">Explanation</button></div>
      ${turnTools('grammar', c)}</div></div>`;
}
function fmtAns(t) { const w = t.w.filter((_, k) => !t.rm.includes(k)); const key = t.rm[1] + 1 - 2; return w.map((x, i) => i === key ? `<span class="${t.kind === 'active' ? 'ga' : 'gp'}">${esc(x)}</span>` : esc(x)).join(' '); }
VIEWS.s6 = {
  steps: () => ['intro'].concat(S.settings.optVideos && S.settings.videos ? ['catvideo'] : [], eng.target('grammar') ? ['turns'] : [], ['done']),
  nextLabel: k => k === 'turns' && eng.current('grammar') ? 'Next student' : k === 'done' ? 'The next photo' : null,
  render(k) {
    if (k === 'intro') return `<div class="capscene uascope">${sceneHead(null, 'GRAMMAR PRACTICE', 'THE CAPTION CHALLENGE')}
      <div class="hostline">${icon('award')}<p>${esc(L.s6host.t)} ${uaBtn('h6')}</p></div>${uaBlock('h6', L.s6host.ua)}
      <div class="gallery">${L.s6photos.map(p => `<figure>${img(p.id, { cls: 'ph' })}<figcaption><b>PHOTO ${p.n}</b>${esc(p.t)}</figcaption></figure>`).join('')}</div>
      <div class="row center"><button class="btn ghost tch" data-a="extraMistakes">${icon('list')}Optional: Find the mistake</button>${nextBtn('START THE CHALLENGE')}</div></div>`;
    if (k === 'catvideo') return `<div class="vstage">${sceneHead('02', 'PHOTO 02', 'THE CAT MODEL')}${videoBlock('04-cat-portrait', { skip: true })}</div>`;
    if (k === 'turns') { const c = eng.current('grammar'); return c ? grammarCard(c) : allDone('grammar', 'Every caption is shorter now!'); }
    return `<div class="endscene">${img('cat-model', { cls: 'bgimg dim' })}<div class="endbox"><div class="badge">${icon('award')}</div><h1 class="mega sm">CAPTION CHALLENGE COMPLETED</h1><p class="subt">You are now official Photo Challenge storytellers!</p>${dialogue(L.s6end, 'e6')}${nextBtn('THE NEXT PHOTO')}</div></div>`;
  },
  after(k) { if (k === 'turns') eng.markShown('grammar'); },
  next(k) { return k === 'turns' ? turnNext('grammar') : false; },
  hint() { const c = eng.current('grammar'); if (c) { UI.hint[c.tid] = !UI.hint[c.tid]; K.draw(); } },
  answer() { if (eng.current('grammar')) VIEWS.s6.act.gShow(); },
  act: Object.assign({
    cutTok: b => { const c = eng.current('grammar'); if (!c) return; const t = c.t, a = UI.extra['g' + c.tid] = UI.extra['g' + c.tid] || { sel: [] }; if (a.done) return;
      const i = +b.dataset.i;
      if (i === t.main) { toast('Keep the main verb — the sentence needs it!', 'tip'); sfx('no'); return; }
      a.sel = a.sel.includes(i) ? a.sel.filter(x => x !== i) : a.sel.concat(i); a.msg = ''; a.bad = null; K.draw(); },
    cutUndo: () => { const c = eng.current('grammar'); const a = c && UI.extra['g' + c.tid]; if (a && a.sel.length) { a.sel.pop(); a.msg = ''; a.bad = null; K.draw(); } },
    cutCheck: () => { const c = eng.current('grammar'); if (!c) return; const t = c.t, a = UI.extra['g' + c.tid] = UI.extra['g' + c.tid] || { sel: [] };
      const ok = a.sel.length === t.rm.length && t.rm.every(i => a.sel.includes(i));
      if (ok) { a.done = true; a.ok = true; a.msg = 'Perfect caption! Now say the short sentence.'; sfx('shutter'); setTimeout(() => sfx('ok'), 150); setTimeout(() => K.flash($('.gram .vpic')), 0); }
      else { a.ok = false; a.bad = a.sel.filter(i => !t.rm.includes(i)); a.msg = !a.sel.length ? 'Click the words we can remove.' : a.bad.length ? 'Those words carry meaning — keep them. Remove only who / which / that + be.' : 'Almost! Find one more word.'; sfx('no'); }
      K.draw(); },
    errTok: b => { const c = eng.current('grammar'); if (!c) return; const t = c.t, a = UI.extra['g' + c.tid] = UI.extra['g' + c.tid] || { sel: [] }; if (a.done) return;
      const i = +b.dataset.i; a.pick = i;
      if (i === t.wrong) { a.done = true; a.ok = true; a.msg = 'You’ve got it! “' + t.w[i] + '” → “' + t.fix + '”.'; sfx('ok'); } else { a.ok = false; a.msg = 'That word is fine. ' + (t.kind === 'active' ? L.support.active : L.support.v3); sfx('no'); }
      K.draw(); },
    fixPick: b => { const c = eng.current('grammar'); if (!c) return; const t = c.t, a = UI.extra['g' + c.tid] = UI.extra['g' + c.tid] || { sel: [] }; if (a.done) return;
      const i = +b.dataset.i; a.pick = i;
      if (i === 0) { a.done = true; a.ok = true; a.msg = L.praise[Math.floor(hash(c.tid) * L.praise.length)]; sfx('ok'); }
      else { a.ok = false; a.msg = t.kind === 'passive' ? (/paint/.test(t.q) ? L.support.passive : L.support.v3) : L.support.active; sfx('no'); }
      K.draw(); },
    gReset: () => { const c = eng.current('grammar'); if (c) { UI.extra['g' + c.tid] = { sel: [] }; K.draw(); } },
    gHint: () => VIEWS.s6.hint(),
    gExpl: () => { const c = eng.current('grammar'); if (!c) return; const a = UI.extra['g' + c.tid] = UI.extra['g' + c.tid] || { sel: [] }; a.expl = !a.expl; K.draw(); },
    gShow: () => { const c = eng.current('grammar'); if (!c) return; const t = c.t, a = UI.extra['g' + c.tid] = UI.extra['g' + c.tid] || { sel: [] };
      if (t.f === 'cut') a.sel = t.rm.slice(); if (t.sub === 'error') a.pick = t.wrong; if (t.f === 'fix' && t.sub !== 'error') a.pick = 0;
      a.done = true; a.ok = true; a.msg = ''; sfx('shutter'); K.draw(); },
    extraMistakes: () => { const m = modal(`<h2>OPTIONAL · FIND THE MISTAKE</h2><p class="muted">Extra practice — not part of the Compact lesson.</p>
      <div class="col">${L.extraMistakes.map((x, i) => `<div class="mrow"><p class="wrongs">${icon('x')}${esc(x.w)}</p><p class="rights" hidden>${icon('check')}${esc(x.r)}</p><button class="btn ghost sm" data-mi="${i}">Show correct</button></div>`).join('')}</div>`, { wide: true, label: 'Find the mistake' });
      $$('[data-mi]', m).forEach(b => b.onclick = () => { b.previousElementSibling.hidden = false; b.remove(); }); }
  }, turnAct),
  preload: () => ['wedding-dinosaur']
};

/* ═════════ SCREEN 7 · EXPLAIN THIS PHOTO! ═════════ */
const WED_STAGES = stagesWithLabels(FOC.wedding).map((s, i) => Object.assign(s, { label: ['THE COUPLE', 'THE DECORATIONS', 'THE PHOTOGRAPHER…?', 'FULL PHOTO'][i] }));
const dinoVideoOn = () => S.settings.videos && !UI.extra.dinoNoVideo;
VIEWS.s7 = {
  steps: () => ['teaser', 'video', 'wait'].concat(eng.target('speaking') ? ['turns'] : [], ['story']),
  nextLabel: k => k === 'teaser' ? 'Watch the video' : k === 'video' && !dinoVideoOn() && (S.reveal.wed || 0) < 3 ? 'Next reveal' : k === 'turns' && eng.current('speaking') ? 'Next student' : k === 'story' && !S.reveal.dinoStory ? 'Reveal the story' : k === 'story' ? 'Enter the final round' : null,
  render(k) {
    if (k === 'teaser') return `<div class="photoscene">${sceneHead('05', 'ACT 4 · EXPLAIN THE UNEXPLAINABLE', 'A BEAUTIFUL WEDDING', `<span class="hint big">Everything looks perfectly normal… Right?</span>`)}
      ${explorer('wt', 'wedding-dinosaur', { cls: 'big locked', stages: [Object.assign({ q: '' }, FOC.weddingTeaser)] })}<div class="row center">${nextBtn('WATCH THE VIDEO', 'watchDino')}</div></div>`;
    if (k === 'video') {
      if (dinoVideoOn()) return `<div class="vstage">${videoBlock('03-wedding-dinosaur', { skip: false })}</div>`;
      return `<div class="photoscene">${sceneHead('05', 'PHOTO 05', 'A BEAUTIFUL WEDDING…')}${explorer('wv', 'wedding-dinosaur', { cls: 'big', stages: WED_STAGES })}</div>`;
    }
    if (k === 'wait') return `<div class="photoscene">${sceneHead('05', 'PHOTO 05 · THE WEDDING DINOSAUR', 'WAIT… WHAT?!', `<span class="hint big">Can you explain this photo?</span>`)}${explorer('ww', 'wedding-dinosaur', { cls: 'big' })}</div>`;
    if (k === 'turns') {
      const c = eng.current('speaking'); if (!c) return allDone('speaking', 'So many theories! Time for the truth…', nextBtn('REVEAL THE STORY'));
      return `<div class="turn split">${explorer('ws', 'wedding-dinosaur', {})}<div class="tpanel uascope">${turnHead('speaking', c)}<p class="kick2">EVERYONE HAS A THEORY</p>
        <h2 class="q">${esc(c.t.q)} ${c.t.ua ? uaBtn('sq') : ''}</h2>${uaBlock('sq', c.t.ua)}<p class="instr">Try to use one short caption phrase: <span class="ga">The person wearing…</span> / <span class="gp">The photos taken by…</span></p>
        ${starters(L.dinoStarters, 'd')}<details class="starters"><summary>${icon('users')}Peer questions</summary><div class="chips">${L.peerQs.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></details>
        ${evalBar('speaking')}${turnTools('speaking', c, { noDone: true })}</div></div>`;
    }
    return `<div class="turn split storyscene"><div class="lcol">${explorer('wst', 'wedding-dinosaur', {})}${S.reveal.dinoStory ? dialogue(L.s7end, 'e7') : ''}</div><div class="tpanel uascope">${sceneHead(null, 'THE REAL STORY', S.reveal.dinoStory ? 'A PROMISE IS A PROMISE' : 'READY FOR THE TRUTH?')}
      ${S.reveal.dinoStory ? `<div class="rtext ${S.read.dhl ? 'hl-g' : ''}">${L.dinoStory.map((s, i) => `<p class="para">${fmt(s.t)}${uaOn() ? `<span class="ua" data-ua="ds${i}" lang="uk">${esc(s.ua)}</span>` : ''}</p>`).join('')}</div>
        <p class="muted sm">This is the fictional photographer’s explanation in our story.</p>
        <div class="row"><button class="btn ghost sm ${S.read.dhl ? 'on' : ''}" data-a="dHl"><span class="dotc" style="background:var(--act)"></span>Highlight grammar</button>${uaOn() ? `<button class="btn ghost sm" data-a="uaAll">${icon('globe')}UA</button>` : ''}</div>
        ${nextBtn('ENTER THE FINAL ROUND')}` : `<button class="btn pri huge" data-a="dinoStory">${icon('eye')}REVEAL THE STORY</button>`}</div></div>`;
  },
  videoOpts: () => ({ onEnd: (vid, failed) => { if (vid !== '03-wedding-dinosaur') return; if (failed) { UI.extra.dinoNoVideo = true; K.draw(); } else { sfx('shutter'); toast('Freeze frame — WAIT… WHAT?!'); } } }),
  after(k, root) {
    const st = S.reveal.wed || 0;
    bindExplorers(root, { wt: { stages: [Object.assign({ q: '' }, FOC.weddingTeaser)] }, wv: { stages: WED_STAGES, stage: st, onStage: n => { S.reveal.wed = n; save(); K.drawCtrl(); } } });
    if (k === 'video' && UI.autoplay) { UI.autoplay = false; const v = $('video', root); if (v) v.play().catch(() => {}); }
    if (k === 'turns') eng.markShown('speaking');
  },
  next(k) {
    if (k === 'teaser') { VIEWS.s7.act.watchDino(); return true; }
    if (k === 'video' && !dinoVideoOn()) { const st = PXS.get('wv'); if (st && st.stage < 3) { pxSetStage(st, st.stage + 1); return true; } }
    if (k === 'turns') { const c = eng.current('speaking'); if (c) { completeTurn('speaking', 'ok'); return true; } }
    if (k === 'story' && !S.reveal.dinoStory) { VIEWS.s7.act.dinoStory(); return true; }
    return false;
  },
  prev(k) { if (k === 'video' && !dinoVideoOn()) { const st = PXS.get('wv'); if (st && st.stage > 0) { pxSetStage(st, st.stage - 1); return true; } } return false; },
  act: Object.assign({
    watchDino: () => { UI.autoplay = true; setStep('video'); },
    dinoStory: () => { S.reveal.dinoStory = true; sfx('shutter'); save(); K.draw(); },
    dHl: () => { S.read.dhl = !S.read.dhl; save(); K.draw(); }
  }, turnAct),
  preload: () => ['pool-party'],
  restart: () => { S.reveal.wed = 0; S.reveal.dinoStory = false; }
};

/* ═════════ GRAMMAR HELP · WORDS · TIMER (доступні з шапки) ═════════ */
window.L38UI = window.L38UI || {};
Object.assign(window.L38UI, {
  goldenHTML,
  grammarHelp() {
    modal(`<h2>GRAMMAR HELP · LESS IS MORE</h2>${goldenHTML()}
      <div class="gsplit two"><div class="rule a"><b>ACTIVE → -ING</b><p>The boy <s>who is</s> <span class="ga">playing</span> the guitar…</p><p class="muted sm">The person or thing DOES the action.</p></div>
      <div class="rule p"><b>PASSIVE → V3</b><p>The song <s>that was</s> <span class="gp">written</span> by Daniel…</p><p class="muted sm">Someone does the action TO it.</p></div></div>
      <p class="muted sm">Remove who / which / that + is / are / was / were.</p>${uaOn() ? `<p class="ua show sm" lang="uk">${esc(L.golden.ua)}</p>` : ''}`, { wide: true, label: 'Grammar help' });
  },
  wordsRef() {
    modal(`<h2>LESSON 37 · FLOW &amp; FUN</h2><div class="wgrid">${L.vocab.map(v => `<div class="wc"><b>${esc(v.w)}${v.informal ? ' <em>informal</em>' : ''}</b><span>${esc(v.en)}</span><i>${esc(v.ex)}</i>${uaOn() ? `<span class="ua show" lang="uk">${esc(v.ua)}</span>` : ''}</div>`).join('')}</div>`, { wide: true, label: 'Vocabulary' });
  },
  timerModal() {
    const m = modal(`<h2>TIMER</h2><div class="row center">${[30, 60, 120, 180].map(s => `<button class="btn ghost" data-ts="${s}">${s < 60 ? s + ' s' : s / 60 + ' min'}</button>`).join('')}</div><div id="tpm">${K.timerPanel()}</div>`, { label: 'Timer' });
    $$('[data-ts]', m).forEach(b => b.onclick = () => { K.timerSet(+b.dataset.ts, 'Timer', 'global'); $('#tpm', m).innerHTML = K.timerPanel(); });
  }
});
})();
