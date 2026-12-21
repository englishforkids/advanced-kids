/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · ЕКРАНИ: Teacher Setup · Stage 1–5 (сюжет і практика)
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L39K;
const { L, B, CFG, eng, STAGES, PRESETS, VIEWS, ACT, $, $$, esc, fmt, plain, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, confirmBox, save, saveNow, go, next, rerender, sfx, readerChip, stageOf } = K;
const S = () => K.S();

/* ═════════ спільні компоненти ═════════ */
function castBadge(who, small) {
  const c = L.cast[who];
  return `<span class="cb ${small ? 'sm' : ''}" style="--cc:${c.color}"><span class="av">${img(c.avatar, { cls: 'avi', eager: true })}</span><span><b>${esc(c.name)}</b><em>${esc(c.role)}</em></span></span>`;
}
function message(key, m, opts) {
  opts = opts || {};
  const c = L.cast[m.who];
  return `<div class="msg ${opts.cls || ''}" style="--cc:${c.color}">
    <figure class="msg-ph">${img(m.img || c.img, { eager: true })}<figcaption>${castBadge(m.who)}</figcaption></figure>
    <div class="msg-body"><div class="msg-top"><span class="kick">${icon('msg')} New message · ${esc(c.name)}</span>${readerChip(key, 'Reads aloud')}</div>
      <div class="bubble">${m.paras.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="row wrap tools">${m.ua ? revealBtn(key + ':ua', 'Translation', 'globe', { hot: 't' }) : ''}${opts.extraBtns || ''}</div>
      ${m.ua ? revealBox(key + ':ua', `<p lang="uk">${esc(m.ua)}</p>`, 'uabox') : ''}
      ${m.ccq ? ccqBlock(key, m.ccq) : ''}${opts.after || ''}</div></div>`;
}
function ccqBlock(key, list, title) {
  return `<div class="ccq"><span class="kick">${esc(title || 'Check questions')}</span>${list.map((c, i) => `<div class="ccq-row"><span class="q">${esc(c.q)}</span>${revealBtn(key + ':ccq' + i, 'Answer', 'eye', { cls: 'xs' })}${revealBox(key + ':ccq' + i, `<b>${esc(c.a)}</b>`, 'inl ans')}</div>`).join('')}</div>`;
}
function msgView(id, key, opts) {
  VIEWS[id] = { render: () => `<section class="scr msgscr">${message(id, L.messages[key], opts)}</section>` };
}
function approved(n) {
  const m = L.missions[n - 1];
  return `<div class="stampwrap"><div class="stamp" aria-hidden="true"><span>APPROVED</span><em>Mission ${n} · ${esc(m.short)}</em></div>
    <div class="prog"><span class="kick">Editorial progress</span><b>${K.missionsDone()}/5 missions</b><i><em style="width:${K.missionsDone() * 20}%"></em></i></div></div>`;
}
function doneView(id, key, n) {
  VIEWS[id] = { render: () => `<section class="scr done">${approved(n)}${message(id, L.messages[key], { cls: 'compact' })}</section>` };
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = K.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ── оболонка завдання (Smart Task Distribution) ── */
function taskShell(stId, inner, opts) {
  opts = opts || {};
  const st = stageOf(stId), c = eng.current(stId), sm = eng.stageSummary(stId);
  if (!c) {
    const act = eng.active();
    return `<div class="tk empty"><div class="tk-done">${icon('check')}<h2>All ${esc(st.name.toLowerCase())} tasks done</h2>
      <p>${sm.students} students × ${sm.mult} = ${sm.total} required tasks ✓</p>${sm.short ? `<p class="warnt">${sm.short} task(s) could not be assigned — the bank has no more unique tasks. Reduce the multiplier or add an optional task.</p>` : ''}
      <div class="row wrap center"><button class="btn pri" data-a="next">Continue ${icon('next')}</button></div>
      <details class="tch optd"><summary>${icon('plus')} Add an optional task</summary><div class="row wrap">${act.map(s => `<button class="btn ghost sm" data-a="addExtra" data-st="${stId}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div></details></div></div>`;
  }
  eng.markShown(stId);
  const t = c.t, pos = sm.done + 1, tot = sm.done + sm.left;
  return `<div class="tk" data-tid="${t.id}" data-st="${stId}">
    <div class="tk-top"><span class="tk-for">${icon('users')}<span>Over to</span></span><b class="tk-name">${esc(c.name)}</b>
      <span class="tk-n">${esc(opts.unit || 'Task')} ${pos} / ${tot}${c.x ? ' · optional' : ''}</span>${t.tier !== 'main' ? `<span class="tier tch">${esc(t.tier)}</span>` : ''}</div>
    ${inner(t, c)}
    <div class="tk-teacher tch" role="group" aria-label="Teacher controls">
      <button class="btn ok sm" data-a="tDone">${icon('check')}<span>${esc(opts.doneLabel || 'Done')}</span></button>
      <button class="btn ghost sm" data-a="tSkip" title="Mark this task skipped">${icon('skip')}<span>Skip</span></button>
      <button class="btn ghost sm" data-a="tLater" title="Give this turn to the next student">${icon('clock')}<span>Later</span></button>
      <button class="btn ghost sm" data-a="tReassign">${icon('users')}<span>Reassign</span></button>
      <button class="btn ghost sm" data-a="tReplace" title="Another task for the same student">${icon('shuffle')}<span>Other task</span></button>
      <button class="btn ghost sm" data-a="tUndo" ${(S().eng.hist[stId] || []).length ? '' : 'disabled'} title="Return to the previous task">${icon('undo')}<span>Previous</span></button>
    </div></div>`;
}
const tkSt = el => el.closest('.tk').dataset.st;
Object.assign(ACT, {
  tDone: el => { const st = tkSt(el); eng.complete(st, 'ok'); sfx('ok'); rerender(); },
  tSkip: el => { const st = tkSt(el); eng.complete(st, 'skip'); rerender(); },
  tLater: el => { if (!eng.later(tkSt(el))) toast('Nobody else is waiting for this stage', 'warn'); rerender(); },
  tReplace: el => { if (!eng.replace(tkSt(el))) toast('No other unused task in this bank', 'warn'); rerender(); },
  tUndo: el => { if (!eng.undo(tkSt(el))) toast('Nothing to return to', 'warn'); rerender(); },
  tReassign: el => {
    const st = tkSt(el), c = eng.current(st);
    const m = modal(`<h2>WHO ANSWERS?</h2><p class="muted">The task moves to the chosen student; the number of tasks per student stays fair.</p><div class="row wrap">${eng.active().map(s => `<button class="btn ${c && c.sid === s.id ? 'pri' : 'ghost'}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}</div>`, { label: 'Reassign' });
    $$('[data-sid]', m).forEach(b => b.onclick = () => { eng.reassign(st, b.dataset.sid); closeModal(); rerender(); });
  }
});

/* ═════════ TEACHER SETUP ═════════ */
let suPreset = null;
const KAHOOT_RE = /^https:\/\/([a-z0-9-]+\.)*kahoot\.(it|com)\/\S+$/i;
VIEWS.setup = {
  render: () => {
    const s = S(), bridge = K.bridgeOn(), P = bridge ? window.AKBridge.P : null;
    const preset = s.eng.preset || 'compact';
    const est = K.estimate(), n = eng.active().length;
    const groups = CFG.GROUPS.concat(K.customGroups());
    const grp = bridge ? `<div class="gsel"><span class="gpill on">${icon('link')} Group ${esc(P.groupNumber || '')}</span><p class="muted sm">Launched from Teacher Dashboard — group, present students and autosave come from the platform.</p></div>`
      : `<div class="gsel">${groups.map(g => `<button class="gpill ${s.group === g.id ? 'on' : ''}" data-a="suGroup" data-g="${esc(g.id)}"><b>${esc(g.label)}</b><em>${esc(g.when || '')}</em></button>`).join('')}
        <button class="gpill add" data-a="suAddGroup">${icon('plus')}<b>Group</b><em>other group</em></button></div>
        <p class="muted sm">Each group keeps its own Lesson 39 progress in this browser. ${s.group ? '' : '<b>Choose a group</b> (or start without one).'} For cloud sync and real rosters, start from <a href="${esc(CFG.DASHBOARD_LAUNCH)}">Teacher Dashboard</a>.</p>`;
    const rows = eng.all().filter(st => st.active || !st.auto).map(st => `<div class="srow ${st.active ? '' : 'off'}"><label class="chk"><input type="checkbox" data-a="suPresent" data-sid="${st.id}" ${st.active ? 'checked' : ''} aria-label="Present"></label>
      <input class="inp" data-sid="${st.id}" value="${esc(st.name)}" maxlength="24" aria-label="Student name" ${st.auto ? 'placeholder="Student name"' : ''}>
      ${st.active ? '' : '<em class="muted sm">absent</em>'}</div>`).join('');
    const stRows = STAGES.map(st => { const R = eng.target(st.id), cap = eng.capFor(st.id);
      return `<div class="mrow"><span class="mn">${esc(st.name)}</span><span class="step"><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="-1" aria-label="Fewer ${esc(st.name)} tasks">${icon('minus')}</button><b>×${R}</b><button class="ib xs" data-a="suMult" data-st="${st.id}" data-d="1" ${R >= cap ? 'disabled' : ''} aria-label="More ${esc(st.name)} tasks">${icon('plus')}</button></span>
        <span class="mt">${n} × ${R} = <b>${n * R}</b></span>${R >= cap && cap < 4 ? `<span class="warnt sm" title="Not enough unique tasks for more">max ${cap}</span>` : ''}</div>`; }).join('');
    const over = est.min > 30;
    return `<section class="scr setup">
      <header class="su-head"><div><span class="kick">Advanced Kids 2.0 · Lesson 39 · Revision (37–38)</span><h1>Teacher Setup</h1><p class="muted">The Flow Magazine — students become the editorial team and finish Issue #01.</p></div>
        <div class="su-cast">${['mia', 'leo', 'maya', 'ethan'].map(w => `<span class="av lg">${img(L.cast[w].avatar, { cls: 'avi', eager: true })}</span>`).join('')}</div></header>
      <div class="su-grid">
        <div class="card"><h3><i>1</i>Group</h3>${grp}${bridge ? '' : `<details class="gstat"><summary>Progress of all groups</summary>${groupTable()}</details>`}</div>
        <div class="card"><h3><i>2</i>Present students <span class="cnt">${n}</span></h3>
          <div class="row"><span class="step big"><button class="ib" data-a="suCount" data-d="-1" aria-label="Fewer students">${icon('minus')}</button><b>${n}</b><button class="ib" data-a="suCount" data-d="1" aria-label="More students">${icon('plus')}</button></span><span class="muted sm">present · max 10</span></div>
          <div class="slist">${rows}</div>
          <div class="row"><input class="inp" id="suNew" placeholder="Add a student" maxlength="24"><button class="btn ghost sm" data-a="suAdd">${icon('plus')}<span>Add</span></button></div>
          <p class="muted sm">Type the real names (or initials). The lesson never invents names.</p></div>
        <div class="card"><h3><i>3</i>Lesson intensity</h3>
          <div class="seg">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button class="${preset === p ? 'on' : ''}" data-a="suPreset" data-p="${p}">${p[0].toUpperCase() + p.slice(1)}${p === 'compact' ? ' <em>default</em>' : ''}</button>`).join('')}</div>
          <div class="mults">${stRows}</div>
          <div class="est ${over ? 'warn' : ''}">${icon('clock')}<span>Core lesson ≈ <b>${est.min} min</b> · ${est.tasks} individual tasks (${est.per} per student)</span></div>
          ${over ? `<p class="warnt sm">Balanced and Intensive can go beyond the normal 25–30-minute core lesson. Skip optional follow-ups to save time.</p>` : '<p class="muted sm">Required tasks per stage = N × R (present students × multiplier). Breakout is a separate team activity.</p>'}</div>
        <div class="card"><h3><i>4</i>Breakout &amp; games</h3>
          <span class="lab">Breakout format</span><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${s.settings.format === k ? 'on' : ''}" data-a="suFormat" data-f="${k}">${t}</button>`).join('')}</div>
          <span class="lab">Kahoot link <em class="muted">(optional)</em></span>
          <div class="row"><input class="inp" id="suKahoot" type="url" placeholder="https://kahoot.it/…" value="${esc(s.settings.kahoot)}"><span class="kst">${s.settings.kahoot ? (KAHOOT_RE.test(s.settings.kahoot) ? '<span class="okt">✓ valid</span>' : '<span class="warnt">not a Kahoot link</span>') : ''}</span></div>
          <label class="chk"><input type="checkbox" data-a="suSound" ${s.settings.sound ? 'checked' : ''}> Quiet sound effects</label>
          <div class="live"><b>${icon('link')} Live Student Mode</b><span class="muted sm">Not connected in this lesson (needs a real-time backend). Teacher Mode works fully through Zoom screen sharing.</span></div></div>
      </div>
      <footer class="su-foot">${s.started ? `<button class="btn pri xl" data-a="suResume">${icon('play')}<span>Resume lesson — ${esc((K.SCREENS.find(x => x.id === (s.resumeAt || 'setup')) || {}).title || '')}</span></button><button class="btn ghost" data-a="restartLesson">${icon('reset')}<span>Start again</span></button>`
        : `<button class="btn pri xl" data-a="suStart">${icon('play')}<span>START LESSON</span></button>`}
        <span class="muted sm">Compact ≈ 28 min core lesson + 10–15 min Game Zone</span></footer>
    </section>`;
  },
  bind: root => {
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.matches('.slist input.inp')) { eng.rename(t.dataset.sid, t.value); K.draw(false); }
      if (t.id === 'suKahoot') { const v = t.value.trim(); S().settings.kahoot = v; save(); if (v && !KAHOOT_RE.test(v)) toast('This does not look like a Kahoot link', 'warn'); rerender(); }
    });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'suNew') ACT.suAdd(); });
  }
};
function groupTable() {
  const groups = CFG.GROUPS.concat(K.customGroups());
  return `<table class="tq gs"><tbody>${groups.map(g => { let st = null; try { st = JSON.parse(localStorage.getItem(K.groupKey(g.id)) || 'null'); } catch (e) { /* */ }
    if (S().group === g.id) st = S();
    const lab = !st || !st.started ? 'Not started' : st.completed ? 'Completed ✓' : 'In progress · ' + esc(((K.SCREENS.find(x => x.id === (st.resumeAt || st.scr)) || {}).title) || '');
    return `<tr><th>${esc(g.label)}</th><td>${lab}</td></tr>`; }).join('')}</tbody></table>`;
}
function rosterMemory(g, names) {
  const k = 'ak_l39_roster:' + g;
  if (names) { try { localStorage.setItem(k, JSON.stringify(names)); } catch (e) { /* */ } return names; }
  try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; }
}
Object.assign(ACT, {
  suGroup: el => {
    const g = el.dataset.g, s = S();
    if (s.group === g) return;
    if (!s.group && !s.started) {             /* перший вибір — без перезавантаження */
      s.group = g; const names = rosterMemory(g);
      if (names && names.length) { eng.setCount(names.length); eng.active().forEach((st, i) => eng.rename(st.id, names[i])); }
      saveNow(); rerender(); return;
    }
    saveNow();
    let other = localStorage.getItem(K.groupKey(g));
    if (!other) { const f = K.FRESH(); f.group = g; f.settings = Object.assign({}, s.settings); other = JSON.stringify(f);
      const names = rosterMemory(g); if (names && names.length) localStorage.setItem('ak_l39_pending_roster', JSON.stringify({ students: names.map(n => ({ name: n, active: true })), preset: s.eng.preset })); }
    localStorage.setItem(K.KEY, other);
    K.noSave(); location.reload();
  },
  suAddGroup: () => {
    const m = modal(`<h2>ADD A GROUP</h2><p class="muted">For a quick local session. Permanent groups are managed in Teacher Dashboard.</p>
      <div class="col"><input class="inp" id="ngId" placeholder="Group number, e.g. 650" maxlength="12"><input class="inp" id="ngWhen" placeholder="Schedule (optional), e.g. Tue 17:00" maxlength="40"></div>
      <div class="row end"><button class="btn pri" id="ngOk">Add group</button></div>`, { label: 'Add group' });
    $('#ngOk', m).onclick = () => { const id = $('#ngId', m).value.trim().replace(/[^\w-]/g, ''); if (!id) return toast('Enter a group number', 'warn');
      const list = K.customGroups(); if (!list.find(x => x.id === id) && !CFG.GROUPS.find(x => x.id === id)) list.push({ id, label: 'Group ' + id, when: $('#ngWhen', m).value.trim() });
      localStorage.setItem('ak_l39_groups', JSON.stringify(list)); closeModal(); rerender(); };
  },
  suPresent: el => { if (!eng.setActive(el.dataset.sid, el.checked)) { el.checked = !el.checked; toast('Maximum 10 present students', 'warn'); } rerender(); },
  suCount: el => { eng.setCount(eng.active().length + (+el.dataset.d)); rerender(); },
  suAdd: () => { const i = $('#suNew'); const v = i && i.value.trim(); if (!v) return; if (!eng.addStudent(v)) return toast('Maximum 10 present students', 'warn'); rerender(); setTimeout(() => { const n = $('#suNew'); if (n) n.focus(); }, 20); },
  suPreset: el => { const p = el.dataset.p; if (p === 'custom') { S().eng.preset = 'custom'; save(); rerender(); return; } eng.applyPreset(p); rerender(); },
  suMult: el => { const st = el.dataset.st; eng.setMult(st, eng.target(st) + (+el.dataset.d)); const before = eng.target(st); if (+el.dataset.d > 0 && before === eng.capFor(st)) toast('Not enough unique ' + stageOf(st).name.toLowerCase() + ' tasks for more — no repeats', 'warn'); rerender(); },
  suFormat: el => { S().settings.format = el.dataset.f; S().breakout = null; save(); rerender(); },
  suSound: el => { S().settings.sound = el.checked; save(); },
  suStart: () => {
    const s = S();
    if (!eng.active().length) return toast('Add at least one present student', 'warn');
    s.started = true; s.startedAt = s.startedAt || Date.now();
    if (s.group) rosterMemory(s.group, eng.active().map(x => x.name));
    save(); go('s1-cover');
  },
  suResume: () => go(S().resumeAt && S().resumeAt !== 'setup' ? S().resumeAt : 's1-cover')
});

/* ═════════ STAGE 1 · WELCOME ═════════ */
VIEWS['s1-cover'] = {
  render: () => { const c = L.cover; return `<section class="scr cover">
    <div class="cv-bg">${img('flow-cover', { eager: true, cls: 'bgimg' })}</div>
    <div class="cv-in"><div class="cv-top"><span>${esc(c.kicker)}</span><span>${esc(c.lesson)}</span><span>Issue #01</span></div>
      <h1 class="mast"><span>${esc(c.title)}</span><small>${esc(c.sub)}</small></h1>
      <p class="tagline">${esc(c.tagline)}</p>
      <ul class="cv-lines">${c.lines.map((l, i) => `<li style="--i:${i}"><i>${String(i + 1).padStart(2, '0')}</i>${esc(l)}</li>`).join('')}</ul>
      <div class="cv-cta"><button class="btn lime xl" data-a="next">${icon('sparkle')}<span>START YOUR MISSION</span></button>
        <span class="barcode" aria-hidden="true"></span></div></div></section>`; },
  nextLabel: () => 'Start'
};
let introTimer = null;
VIEWS['s1-video'] = {
  render: () => `<section class="scr vid"><div class="vid-head"><span class="kick">${icon('film')} The editorial office · 18:40 · Deadline: tonight</span></div>
    ${K.videoBlock('intro')}<p class="muted sm center">When the video ends, the Warm-up opens.</p></section>`,
  bind: root => {
    K.bindVideos(root, { onEnd: () => { clearTimeout(introTimer); introTimer = setTimeout(() => { if (S().scr === 's1-video') go('s1-warmup'); }, 900); },
      fallbackImg: 'editorial-office', onFail: () => {} });
    const b = $('[data-a="vSkip"]', root); if (b) b.onclick = () => go('s1-warmup');
  }
};
VIEWS['s1-warmup'] = {
  render: () => `<section class="scr two warm">
    <figure class="hero">${img('editorial-office', { eager: true })}<figcaption>${esc(L.warmupIntro)}</figcaption></figure>
    <div class="col">${taskShell('warmup', t => `<div class="qbig">${esc(t.q)}</div>
      <div class="row wrap tools">${revealBtn('wu:' + t.id + ':pa', 'Possible answer', 'bulb', { hot: 'a' })}${revealBtn('wu:' + t.id + ':ua', 'Translation', 'globe', { hot: 't' })}</div>
      ${revealBox('wu:' + t.id + ':pa', `<p>${esc(t.pa)}</p>`, 'ans')}${revealBox('wu:' + t.id + ':ua', `<p lang="uk">${esc(t.ua)}</p>`, 'uabox')}`, { unit: 'Question' })}
      <details class="optd tch"><summary>${icon('plus')} Optional questions</summary><ul>${L.warmupOptional.map(q => `<li>${esc(q)}</li>`).join('')}</ul></details></div></section>`
};
msgView('s1-mia', 'mia1');
VIEWS['s1-mission'] = {
  render: () => `<section class="scr missions"><header class="sh"><span class="kick">FLOW Magazine · Issue #01</span><h1>Your Editorial Mission</h1><p class="muted">Finish all five missions to unlock the publication.</p></header>
    <ol class="mgrid">${L.missions.map((m, i) => `<li class="mc ${S().missions[m.n] ? 'on' : ''}" style="--i:${i};--cc:${L.cast[m.who].color}"><span class="mn">${m.n}</span>${icon(m.icon, 'mi')}<b>${esc(m.title)}</b>
      <span class="mo">${castBadge(m.who, true)}</span><span class="ms">${S().missions[m.n] ? icon('check') + ' Approved' : 'Not started'}</span></li>`).join('')}</ol>
    <div class="center">${readerChip('s1-mission', 'First mission read by')}</div></section>`
};

/* ═════════ STAGE 2 · ARTICLES (Vocabulary) ═════════ */
msgView('s2-leo', 'leo1');
let qr = -1;
VIEWS['s2-review'] = {
  render: () => {
    if (qr >= 0) { const v = L.vocab[qr];
      return `<section class="scr qrev"><span class="kick">Quick collective review · ${qr + 1} / 10</span><div class="flash"><b>${esc(v.w)}</b>
        ${revealBox('qr:' + qr, `<p>${esc(v.def)}</p><p class="ex">“${esc(v.ex)}”</p>`, 'ans')}</div>
        <div class="row center">${revealBtn('qr:' + qr, 'Meaning', 'eye', { hot: 'a' })}<button class="btn ghost" data-a="qrNav" data-d="-1">${icon('prev')}</button><button class="btn pri" data-a="qrNav" data-d="1">${qr < 9 ? 'Next phrase' : 'Finish'} ${icon('next')}</button><button class="btn ghost sm" data-a="qrNav" data-d="99">Close</button></div></section>`; }
    return `<section class="scr review"><header class="sh"><span class="kick">${icon('book')} Reference · Lesson 37</span><h1>Vocabulary Quick Review</h1><p class="muted">Ten expressions for the articles. Click a phrase to see the meaning.</p></header>
      ${K.vocabTable('rv')}<div class="row center"><button class="btn ghost" data-a="qrNav" data-d="1">${icon('layers')}<span>Quick review — all 10, one by one</span></button></div></section>`;
  }
};
ACT.qrNav = el => { const d = +el.dataset.d; qr = d === 99 ? -1 : qr + d; if (qr > 9) qr = -1; if (qr < -1) qr = -1; rerender(); };

/* стаття з пропусками */
function artState(t) { const s = S(); s.art[t.id] = s.art[t.id] || { fill: t.ans.map(() => null), sel: 0, chk: false }; return s.art[t.id]; }
function articleHTML(t, c) {
  const st = artState(t);
  let i = 0;
  const txt = esc(t.text).replace(/\{(\d)\}/g, () => { const k = i++; const w = st.fill[k]; const mark = st.chk && w ? (w === t.ans[k] ? 'ok' : 'no') : '';
    return `<button class="slot ${w ? 'full' : ''} ${st.sel === k ? 'sel' : ''} ${mark}" data-a="slot" data-i="${k}" aria-label="Blank ${k + 1}${w ? ': ' + esc(w) : ' (empty)'}">${w ? esc(w) : '<span>' + (k + 1) + '</span>'}</button>`; });
  const used = st.fill.filter(Boolean);
  const num = B.vocab.filter(x => x.type === 'article').indexOf(t) + 1;
  return `<article class="mag ${t.img ? '' : 'noimg'}">${t.img ? `<figure class="mag-ph">${img(t.img, { eager: true })}</figure>` : ''}
    <div class="mag-body"><span class="kick">FLOW · Article ${num}</span><h2>${esc(t.title)}</h2><p class="txt">${txt}</p>
      <div class="wbank" role="group" aria-label="Word bank">${t.bank.map(w => `<button class="chip ${used.includes(w) ? 'used' : ''}" data-a="chip" data-w="${esc(w)}" ${used.includes(w) ? 'aria-pressed="true"' : ''}>${esc(w)}</button>`).join('')}</div>
      <div class="row wrap tools"><button class="btn pri sm" data-a="artCheck">${icon('check')}<span>Check</span></button>${revealBtn('art:' + t.id + ':hint', 'Hint', 'help', { hot: 'h' })}
        <button class="rv" data-a="artReveal" data-hot="a">${icon('eye')}<span>Reveal answer</span></button>${revealBtn('art:' + t.id + ':why', 'Explanation', 'bulb')}${revealBtn('art:' + t.id + ':fu', 'Follow-up', 'msg', { cls: 'tch' })}</div>
      ${revealBox('art:' + t.id + ':hint', `<ol>${t.ans.map(a => `<li>${esc((L.vocab.find(v => v.w === a) || {}).def || '')}</li>`).join('')}</ol>`, 'hint')}
      ${revealBox('art:' + t.id + ':why', `<p>${esc(t.why)}</p>`, 'ans')}${revealBox('art:' + t.id + ':fu', `<p><b>Optional:</b> ${esc(t.follow)}</p>`, 'fu')}</div></article>`;
}
function qaHTML(t, key) {
  return `<div class="qa"><span class="kick">Reserve question</span><div class="qbig">${esc(t.q)}</div>
    <div class="row wrap tools">${revealBtn(key + ':' + t.id, t.a ? 'Reveal answer' : 'Possible answer', 'eye', { hot: 'a' })}</div>
    ${revealBox(key + ':' + t.id, `<p>${esc(t.a || t.pa)}</p>`, 'ans')}</div>`;
}
VIEWS['s2-articles'] = {
  render: () => `<section class="scr arts">${taskShell('vocab', t => t.type === 'article' ? articleHTML(t) : qaHTML(t, 'vq'), { unit: 'Article' })}</section>`
};
const curT = st => { const c = eng.current(st); return c && c.t; };
Object.assign(ACT, {
  chip: el => { const t = curT('vocab'); if (!t) return; const st = artState(t); const w = el.dataset.w;
    const at = st.fill.indexOf(w); if (at >= 0) { st.fill[at] = null; st.sel = at; st.chk = false; save(); rerender(); return; }
    let k = st.pick && st.fill[st.sel] == null ? st.sel : st.fill.indexOf(null); if (k < 0) k = st.sel;
    st.fill[k] = w; st.chk = false; st.pick = false; const nx = st.fill.indexOf(null); st.sel = nx >= 0 ? nx : k; save(); rerender();
    const b = $(`.wbank [data-w="${CSS.escape(w)}"]`); if (b) b.focus(); },
  slot: el => { const t = curT('vocab'); if (!t) return; const st = artState(t); const k = +el.dataset.i;
    if (st.fill[k] && st.sel === k) st.fill[k] = null; st.sel = k; st.pick = true; st.chk = false; save(); rerender(); const b = $(`.slot[data-i="${k}"]`); if (b) b.focus(); },
  artCheck: () => { const t = curT('vocab'); if (!t) return; const st = artState(t); if (st.fill.some(x => !x)) { toast('Fill both blanks first (or answer orally)', 'warn'); return; }
    st.chk = true; save(); const ok = st.fill.every((w, i) => w === t.ans[i]); sfx(ok ? 'ok' : 'no'); rerender(); if (ok) toast('Correct! ✓', 'ok'); },
  artReveal: () => { const t = curT('vocab'); if (!t) return; const st = artState(t); st.fill = t.ans.slice(); st.chk = true; save(); rerender(); }
});

/* ═════════ STAGE 3 · CAPTIONS (Grammar) ═════════ */
msgView('s3-maya', 'maya1');
function ruleSentence(s) {
  return esc(s).replace(/\[\[x:(.+?)\]\]\s?/g, (m, w) => `<span class="cutw"><s>${w}</s>&nbsp;</span>`)
    .replace(/\[\[a:(.+?)\]\]/g, '<span class="ga">$1</span>').replace(/\[\[p:(.+?)\]\]/g, '<span class="gp">$1</span>');
}
VIEWS['s3-rule'] = {
  render: () => {
    const r = L.rule, played = !!S().rulePlayed;
    const col = (x, cls) => `<div class="rc ${cls}"><figure>${img(x.img, { eager: true })}<span class="rlab">${x.label}</span></figure>
      <p class="rs ${played ? 'cut' : ''}">${ruleSentence(x.full)}</p>
      <p class="rm"><b>${esc(x.meaning)}</b> <span class="pill ${cls}">${esc(x.use)}</span></p></div>`;
    return `<section class="scr rule"><header class="sh"><span class="kick">${icon('scissors')} Grammar Quick Reminder · Lesson 38</span><h1>Shorter captions, same meaning</h1></header>
      <div class="rcols">${col(r.active, 'a')}${col(r.passive, 'p')}</div>
      <div class="row center"><button class="btn lime" data-a="rulePlay">${icon(played ? 'replay' : 'scissors')}<span>${played ? 'Replay the cut' : 'Cut the extra words'}</span></button>${revealBtn('rule:ua', 'Translation', 'globe', { hot: 't' })}</div>
      <div class="rbox"><p class="lead">${esc(r.simple)}</p>${revealBox('rule:ua', `<p lang="uk">${esc(r.ua)}</p>`, 'uabox')}
        <div class="exs">${r.examples.map(e => `<span class="ex ${e[2]}"><s>${esc(e[0])}</s>${icon('next')}<b>${esc(e[1])}</b></span>`).join('')}</div>
        <p class="muted sm">${esc(r.note)}</p></div>
      ${ccqBlock('rule', r.ccq)}</section>`;
  },
  bind: root => { if (S().rulePlayed) $$('.rs', root).forEach(p => p.classList.add('cut', 'instant')); }
};
ACT.rulePlay = () => {
  const ps = $$('.rs'); ps.forEach(p => { p.classList.remove('cut', 'instant'); void p.offsetWidth; });
  setTimeout(() => { ps.forEach(p => p.classList.add('cut')); sfx('ping'); }, 60);
  if (!S().rulePlayed) { S().rulePlayed = true; save(); const b = $('[data-a="rulePlay"]'); if (b) b.innerHTML = icon('replay') + '<span>Replay the cut</span>'; }
};

/* токени речення */
function tokens(s) {
  const out = []; const re = /\[\[(.+?)\]\]|(\S+)/g; let m;
  while ((m = re.exec(s))) { if (m[1]) m[1].split(/\s+/).forEach(w => out.push({ w, rm: true })); else out.push({ w: m[2], rm: false }); }
  return out;
}
const bare = w => w.replace(/[.,!?;:“”"]/g, '');
function gState(t) { const s = S(); s.gram[t.id] = s.gram[t.id] || { cut: [], sel: null, chk: false, acc: null }; return s.gram[t.id]; }
function grammarHTML(t) {
  const g = gState(t), K2 = 'gr:' + t.id, shown = isOn(K2 + ':ans');
  let body = '';
  if (t.type === 'cut') {
    const tk = tokens(t.s);
    body = `<p class="sent tokens" aria-label="Click the words that can disappear">${tk.map((x, i) => { const cut = g.cut.includes(i) || (shown && x.rm); const mk = g.chk ? (x.rm === g.cut.includes(i) ? '' : (g.cut.includes(i) ? 'no' : 'miss')) : '';
      return `<button class="tok ${cut ? 'cut' : ''} ${mk}" data-a="tok" data-i="${i}" aria-pressed="${cut}">${esc(x.w)}</button>`; }).join(' ')}</p>
      <p class="muted sm">Click the words that disappear.</p>`;
  } else if (t.type === 'choose') {
    const parts = t.s.split('______');
    const chosen = g.sel != null ? t.o[g.sel] : null;
    body = `<p class="sent">${esc(parts[0])}<span class="gapw ${g.chk ? (g.sel === t.c ? 'ok' : 'no') : ''}">${chosen ? esc(chosen) : '______'}</span>${esc(parts[1] || '')}</p>
      <div class="opts">${t.o.map((o, i) => `<button class="opt ${g.sel === i ? 'sel' : ''} ${g.chk && g.sel === i ? (i === t.c ? 'ok' : 'no') : ''} ${shown && i === t.c ? 'ok' : ''}" data-a="gOpt" data-i="${i}"><i>${'ABC'[i]}</i>${esc(o)}</button>`).join('')}</div>`;
  } else if (t.type === 'fix') {
    const tk = t.s.split(/\s+/);
    body = `<p class="sent tokens">${tk.map((w, i) => { const isW = bare(w) === t.wrong; const sel = g.sel === i;
      const mk = (g.chk && sel) ? (isW ? 'ok' : 'no') : ''; const fixd = shown && isW;
      return fixd ? `<span class="tok fixed"><s>${esc(w)}</s> <b>${esc(t.fix)}</b></span>` : `<button class="tok ${sel ? 'sel' : ''} ${mk}" data-a="gFix" data-i="${i}">${esc(w)}</button>`; }).join(' ')}</p>
      <p class="muted sm">Click the wrong word. Then say the correct form.</p>`;
  } else {
    body = `<p class="ins">${esc(t.ins)}</p><div class="starters">${t.starters.map(x => `<span class="chip st">${esc(x)}</span>`).join('')}</div>
      <div class="accept tch">${g.acc === true ? `<span class="okt big">${icon('check')} Accepted by the teacher</span>` : g.acc === false ? '<span class="warnt">Try again — check the -ing / V3 form</span>' : ''}
        <div class="row wrap"><button class="btn ok sm" data-a="gAccept" data-v="1">${icon('check')}<span>Accept</span></button><button class="btn ghost sm" data-a="gAccept" data-v="0">Try again</button></div></div>`;
  }
  const ansTxt = t.type === 'create' ? `<ul>${t.pa.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : `<p class="big">${esc(t.a)}</p>`;
  return `<div class="cap ${t.img ? '' : 'noimg'}">${t.img ? `<figure class="cap-ph">${img(t.img, { eager: true })}<figcaption>${t.type === 'create' ? 'Your caption here…' : esc(plain(t.s).replace(/\[\[|\]\]/g, '').replace('______', '…'))}</figcaption></figure>` : ''}
    <div class="cap-body"><span class="kick">${icon('scissors')} ${esc(t.label)}</span>${t.type !== 'create' ? `<p class="ins">${esc(t.ins)}</p>` : ''}${body}
      <div class="row wrap tools">${t.type !== 'create' ? `<button class="btn pri sm" data-a="gCheck">${icon('check')}<span>Check</span></button>` : ''}
        ${revealBtn(K2 + ':ans', t.type === 'create' ? 'Possible answers' : 'Reveal answer', 'eye', { hot: 'a' })}${revealBtn(K2 + ':why', 'Explanation', 'bulb', { hot: 'h' })}</div>
      ${revealBox(K2 + ':ans', ansTxt, 'ans')}${revealBox(K2 + ':why', `<p>${esc(t.why)}</p><p class="muted sm">${t.kind === 'active' ? 'ACTIVE → -ing' : t.kind === 'passive' ? 'PASSIVE → V3' : 'Active (-ing) or passive (V3)'}</p>`, 'hint')}</div></div>`;
}
VIEWS['s3-captions'] = { render: () => `<section class="scr caps">${taskShell('grammar', t => grammarHTML(t), { unit: 'Caption' })}</section>` };
ACT['rv'] = (orig => el => { orig(el); if (/^gr:.+:ans$/.test(el.dataset.k)) rerender(); })(ACT.rv);
Object.assign(ACT, {
  tok: el => { const t = curT('grammar'); if (!t) return; const g = gState(t); const i = +el.dataset.i; g.cut = g.cut.includes(i) ? g.cut.filter(x => x !== i) : g.cut.concat(i); g.chk = false; save(); rerender(); const b = $(`.tok[data-i="${i}"]`); if (b) b.focus(); },
  gOpt: el => { const t = curT('grammar'); if (!t) return; const g = gState(t); g.sel = +el.dataset.i; g.chk = false; save(); rerender(); },
  gFix: el => { const t = curT('grammar'); if (!t) return; const g = gState(t); g.sel = +el.dataset.i; g.chk = false; save(); rerender(); },
  gAccept: el => { const t = curT('grammar'); if (!t) return; const g = gState(t); g.acc = el.dataset.v === '1'; save(); sfx(g.acc ? 'ok' : 'no'); rerender(); },
  gCheck: () => { const t = curT('grammar'); if (!t) return; const g = gState(t); let ok;
    if (t.type === 'cut') { const tk = tokens(t.s); if (!g.cut.length) return toast('Click the words that disappear first', 'warn'); ok = tk.every((x, i) => x.rm === g.cut.includes(i)); }
    else if (t.type === 'choose') { if (g.sel == null) return toast('Choose an option first', 'warn'); ok = g.sel === t.c; }
    else if (t.type === 'fix') { if (g.sel == null) return toast('Click the wrong word first', 'warn'); ok = bare(t.s.split(/\s+/)[g.sel]) === t.wrong; }
    g.chk = true; save(); sfx(ok ? 'ok' : 'no'); rerender(); toast(ok ? 'Correct! ✓' : 'Not yet — try again', ok ? 'ok' : 'warn'); }
});

/* ═════════ STAGE 4 · INTERVIEW (Listening) ═════════ */
VIEWS['s4-ethan'] = { render: () => `<section class="scr msgscr">${message('s4-ethan', L.messages.ethan1, { after: `<figure class="mini-ph">${img('sophie-mural')}<figcaption>Sophie · young artist</figcaption></figure>` })}</section>` };
VIEWS['s4-before'] = {
  render: () => `<section class="scr two before"><figure class="hero">${img('sophie-mural', { eager: true })}<figcaption>Sophie and her newest project</figcaption></figure>
    <div class="col"><span class="kick">${icon('mic')} Before listening · Predict</span><h1>What do you think?</h1>
      <ol class="pred">${L.interview.predict.map((q, i) => `<li><i>${i + 1}</i><span>${esc(q)}</span>${readerChip('pred' + i, 'Guess')}</li>`).join('')}</ol>
      <p class="muted">Keep your guesses — we’ll check them after the interview.</p></div></section>`
};
let audioEl = null, ttsOn = false;
VIEWS['s4-audio'] = {
  render: () => {
    const a = CFG.MEDIA.audio['sophie-interview'];
    return `<section class="scr listen"><div class="lp">
      <figure class="lp-ph">${img('sophie-mural', { eager: true })}<span class="onair">${icon('mic')} EXCLUSIVE INTERVIEW</span></figure>
      <div class="lp-body"><span class="kick">FLOW · Listening</span><h1>${esc(a.title)}</h1><p class="muted">Sophie talks about the mural painted for the magazine.</p>
        <div class="player" id="player" aria-label="Audio player">
          <audio id="aud" preload="metadata" src="${esc(a.src)}"></audio>
          <div class="pl-row"><button class="pbig" data-a="aPlay" aria-label="Play">${icon('play')}</button>
            <div class="pl-mid"><input type="range" id="aSeek" min="0" max="1000" value="0" aria-label="Progress"><div class="pl-t"><span id="aCur">0:00</span><span id="aDur">—</span></div></div></div>
          <div class="pl-row sm"><button class="btn ghost sm" data-a="aReplay">${icon('replay')}<span>Replay</span></button>
            <label class="pl-vol">${icon('vol')}<input type="range" id="aVol" min="0" max="1" step="0.05" value="1" aria-label="Volume"></label>
            <label class="pl-sp">Speed <select id="aSpeed" aria-label="Playback speed">${[0.75, 0.9, 1, 1.15].map(v => `<option value="${v}" ${v === 1 ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>
            ${revealBtn('lis:tr', 'Transcript', 'list', { cls: 'tch' })}</div>
        </div>
        <div class="amiss tch" id="aMiss" hidden><b>${icon('help')} Teacher: the audio file <code>${esc(a.src.replace(/^.*\//, ''))}</code> is not available.</b>
          <p>Read the script yourself (open the Transcript) or use the browser voice below. It is a computer voice, not a real recording.</p>
          <button class="btn ghost sm" data-a="aTTS">${icon('vol')}<span>Browser voice (fallback)</span></button></div>
        ${revealBox('lis:tr', `<ol class="trans" id="trans">${L.interview.lines.map((l, i) => `<li data-i="${i}"><b>${esc(l.who)}:</b> ${fmt(l.t)}</li>`).join('')}</ol>`, 'trbox tch')}
        <p class="muted sm tch">${esc(a.generated || '')}</p></div></div></section>`;
  },
  bind: root => {
    const a = $('#aud', root), seek = $('#aSeek', root), marks = CFG.MEDIA.audio['sophie-interview'].marks || [];
    audioEl = a;
    const miss = () => { const m = $('#aMiss', root); if (m) m.hidden = false; $('#player', root).classList.add('dead'); };
    a.addEventListener('error', miss);
    a.addEventListener('loadedmetadata', () => { if (a.isConnected) $('#aDur', root).textContent = K.mmss(Math.round(a.duration)); });
    a.addEventListener('timeupdate', () => {
      if (!a.isConnected) return;
      if (a.duration) seek.value = Math.round(1000 * a.currentTime / a.duration);
      $('#aCur', root).textContent = K.mmss(Math.floor(a.currentTime));
      let li = -1; marks.forEach((m, i) => { if (a.currentTime >= m) li = i; });
      $$('#trans li', root).forEach((el, i) => el.classList.toggle('on', i === li && !a.paused));
    });
    const sync = () => { if (!a.isConnected) return; const b = $('[data-a="aPlay"]', root); b.innerHTML = icon(a.paused ? 'play' : 'pause'); b.setAttribute('aria-label', a.paused ? 'Play' : 'Pause'); $('#player', root).classList.toggle('playing', !a.paused); };
    a.addEventListener('play', sync); a.addEventListener('pause', sync); a.addEventListener('ended', () => { sync(); S().heard = true; save(); });
    seek.addEventListener('input', () => { if (a.duration) a.currentTime = a.duration * seek.value / 1000; });
    $('#aVol', root).addEventListener('input', e => { a.volume = +e.target.value; });
    $('#aSpeed', root).addEventListener('change', e => { a.playbackRate = +e.target.value; });
  }
};
Object.assign(ACT, {
  aPlay: () => { const a = audioEl; if (!a) return; if (a.paused) a.play().catch(() => { const m = $('#aMiss'); if (m && a.error) m.hidden = false; }); else a.pause(); },
  aReplay: () => { const a = audioEl; if (!a) return; a.currentTime = 0; a.play().catch(() => {}); },
  aTTS: () => {
    if (!('speechSynthesis' in window)) return toast('This browser has no built-in voice — please read the script', 'warn');
    if (ttsOn) { speechSynthesis.cancel(); ttsOn = false; return; }
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    const pickV = re => vs.find(v => re.test(v.name)) || vs[0];
    const vInt = pickV(/male|daniel|david|george|guy|alex/i), vSoph = pickV(/female|samantha|zira|susan|karen|aria|jenny/i);
    ttsOn = true;
    L.interview.lines.forEach((l, i) => { const u = new SpeechSynthesisUtterance(plain(l.t)); u.rate = .92; u.voice = l.who === 'Sophie' ? vSoph : vInt; u.pitch = l.who === 'Sophie' ? 1.15 : .95;
      u.onstart = () => $$('#trans li').forEach((el, j) => el.classList.toggle('on', j === i)); if (i === L.interview.lines.length - 1) u.onend = () => { ttsOn = false; }; speechSynthesis.speak(u); });
    toast('Browser voice — not a real recording');
  }
});
function lisHTML(t) {
  const g = S().lis[t.id] = S().lis[t.id] || { sel: null, chk: false };
  const K2 = 'lq:' + t.id;
  let body = '';
  if (t.type === 'mc') body = `<div class="opts">${t.o.map((o, i) => `<button class="opt ${g.sel === i ? 'sel' : ''} ${g.chk && g.sel === i ? (i === t.c ? 'ok' : 'no') : ''}" data-a="lOpt" data-i="${i}"><i>${'ABC'[i]}</i>${esc(o)}</button>`).join('')}</div>`;
  else if (t.type === 'tf') body = `<div class="opts two">${[true, false].map(v => `<button class="opt ${g.sel === v ? 'sel' : ''} ${g.chk && g.sel === v ? (v === t.c ? 'ok' : 'no') : ''}" data-a="lOpt" data-v="${v}"><i>${v ? 'T' : 'F'}</i>${v ? 'True' : 'False'}</button>`).join('')}</div>`;
  const line = t.line != null ? L.interview.lines[t.line] : null;
  return `<div class="lq"><span class="kick">${icon('mic')} ${esc(t.label)}</span><div class="qbig">${esc(t.q)}</div>${body}
    <div class="row wrap tools">${t.type === 'mc' || t.type === 'tf' ? `<button class="btn pri sm" data-a="lCheck">${icon('check')}<span>Check</span></button>` : ''}
      ${revealBtn(K2 + ':a', t.a ? 'Reveal answer' : 'Possible answer', 'eye', { hot: 'a' })}${line ? revealBtn(K2 + ':line', 'Show the line', 'list', { hot: 'h' }) : ''}</div>
    ${revealBox(K2 + ':a', `<p class="big">${esc(t.a || t.pa)}</p>`, 'ans')}${line ? revealBox(K2 + ':line', `<p><b>${esc(line.who)}:</b> ${fmt(line.t)}</p>`, 'hint') : ''}</div>`;
}
VIEWS['s4-questions'] = {
  render: () => `<section class="scr two lqs"><aside class="mini">${img('sophie-mural', { eager: true })}<div class="mini-pl"><button class="btn ghost sm" data-a="miniPlay">${icon('play')}<span>Play the interview again</span></button><audio id="aud2" preload="none" src="${esc(CFG.MEDIA.audio['sophie-interview'].src)}"></audio></div></aside>
    <div class="col">${taskShell('listening', t => lisHTML(t), { unit: 'Question' })}</div></section>`
};
Object.assign(ACT, {
  miniPlay: el => { const a = $('#aud2'); if (!a) return; if (a.paused) { a.play().then(() => { el.innerHTML = icon('pause') + '<span>Pause</span>'; }).catch(() => toast('Audio not available — read the script', 'warn')); a.onended = () => { el.innerHTML = icon('play') + '<span>Play the interview again</span>'; }; } else { a.pause(); el.innerHTML = icon('play') + '<span>Play the interview again</span>'; } },
  lOpt: el => { const t = curT('listening'); if (!t) return; const g = S().lis[t.id]; g.sel = el.dataset.v != null ? el.dataset.v === 'true' : +el.dataset.i; g.chk = false; save(); rerender(); },
  lCheck: () => { const t = curT('listening'); if (!t) return; const g = S().lis[t.id]; if (g.sel == null) return toast('Choose an answer first', 'warn'); g.chk = true; save(); const ok = g.sel === t.c; sfx(ok ? 'ok' : 'no'); toast(ok ? 'Correct! ✓' : 'Not quite — listen again', ok ? 'ok' : 'warn'); rerender(); }
});
doneView('s2-done', 'leo2', 1);
doneView('s3-done', 'maya2', 2);
doneView('s4-done', 'ethan2', 3);

/* ═════════ STAGE 5 · READERS’ VOICE (Speaking) ═════════ */
msgView('s5-mia', 'mia2');
function speakHTML(t, c) {
  const K2 = 'sp:' + t.id, peer = S().peer && S().peer[t.id];
  return `<div class="spk"><figure class="spk-ph">${img(t.img, { eager: true })}<span class="spk-t">${esc(t.title)}</span></figure>
    <div class="spk-body"><span class="kick">${icon('msg')} Readers’ Voice</span><div class="qbig">${esc(t.q)}</div>
      <div class="row wrap tools">${revealBtn(K2 + ':ua', 'Translation', 'globe', { hot: 't' })}${revealBtn(K2 + ':help', 'Vocabulary help', 'book', { hot: 'h' })}${revealBtn(K2 + ':fu', 'Follow-up', 'msg', { cls: 'tch' })}${revealBtn(K2 + ':pa', 'Possible answer', 'bulb', { hot: 'a' })}</div>
      ${revealBox(K2 + ':ua', `<p lang="uk">${esc(t.ua)}</p>`, 'uabox')}
      ${revealBox(K2 + ':help', `<div class="chips">${t.help.map(h => `<span class="chip vx">${esc(h)}</span>`).join('')}<button class="chip more" data-a="words">all 10 ${icon('book')}</button></div>`, 'hint')}
      ${revealBox(K2 + ':fu', `<ul>${t.follow.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`, 'fu')}
      ${revealBox(K2 + ':pa', `<p>${esc(t.pa)}</p>`, 'ans')}
      <div class="peer">${peer ? `<span class="pq">${icon('users')}<b>${esc(peer.name)}</b> asks ${esc(c.name)}: <em>“${esc(peer.q)}”</em></span>` : ''}<button class="btn ghost sm" data-a="askPeer">${icon('shuffle')}<span>Ask a Classmate</span></button></div></div></div>`;
}
VIEWS['s5-cards'] = { render: () => `<section class="scr spks">${taskShell('speaking', (t, c) => speakHTML(t, c), { unit: 'Card', doneLabel: 'Next student' })}</section>` };
ACT.askPeer = () => {
  const c = eng.current('speaking'); if (!c) return;
  const others = eng.active().filter(s => s.id !== c.sid);
  if (!others.length) return toast('Nobody else is present to ask', 'warn');
  const who = others[K.rnd(others.length)], q = L.peerQuestions[K.rnd(L.peerQuestions.length)];
  const s = S(); s.peer = s.peer || {}; s.peer[c.t.id] = { name: who.name, q }; save(); sfx('ping'); rerender();
};
doneView('s5-done', 'mia3', 4);

K.shared = { message, castBadge, ccqBlock, approved, shuffle, taskShell };
})();
