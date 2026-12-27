/* TEACHER · ЗАПУСК УРОКУ = оновлений Teacher Setup
   Step 1 Select Group → Step 2 Today's Participants → Step 3 Smart Task Distribution → Start
   Resume: CONTINUE WHERE YOU LEFT OFF (стан уроку з хмари, можна оновити склад присутніх) */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, Core = window.AKCore, esc = TA.esc, $ = TA.$;
  const REG = window.AK_LESSON_REGISTRY || {};
  const STATUS = [['present', 'Present'], ['late', 'Late'], ['absent', 'Absent'], ['excused', 'Excused']];

  async function lessonsList() {
    if (!TA.cache.lessons) TA.cache.lessons = await DB.select('lessons', 'id, number, title, page_url, sections, lesson_type', {}, { order: 'number' });
    return TA.cache.lessons;
  }

  /* відкрити сторінку уроку з пакетом запуску */
  function openLesson(packet, lesson) {
    packet.reg = Object.assign({ model: 'compatible', key: null }, REG[lesson.number] || {});
    Core.savePacket(packet);
    try { sessionStorage.setItem('ak_bridge_ctx:' + lesson.number, packet.sessionId); } catch (e) { /* */ }
    location.href = TA.lessonUrl(lesson.page_url, 'ak=' + encodeURIComponent(packet.sessionId));
  }

  TA.views.launch = async (main, r) => {
    const d = await TA.dash(true);
    const lessons = await lessonsList();
    const groups = d.groups.filter(g => g.status === 'active');
    const st = { groupId: r.q.get('group') || '', lessonNo: +r.q.get('lesson') || 0, sessionId: r.q.get('session') || '', quick: r.q.get('quick') === '1', step: 1, roster: [], restartFrom: null };
    TA.crumbs([['Dashboard', '#/dashboard'], ['Start Lesson']]);

    /* ───────── Resume ───────── */
    if (st.sessionId) {
      const s = await Core.resumeLessonSession(st.sessionId);
      if (!s) { main.innerHTML = '<div class="ghost"><h3>Session not found</h3></div>'; return; }
      if (s.status === 'finished' || s.status === 'abandoned') { location.hash = `#/launch?${s.group_id ? 'group=' + s.group_id + '&' : ''}lesson=${s.lesson.number}`; return; }
      const lesson = lessons.find(l => l.id === s.lesson_id);
      const g = s.group;
      const sameDay = s.last_class_date === TA.today();
      main.innerHTML = `<section class="card resume" style="max-width:760px">
        <span class="kicker" style="color:var(--amber)">Continue where you left off</span>
        <h1 style="margin:8px 0 2px">${g ? 'Group ' + esc(g.number) : 'Quick Session'}</h1>
        <h2 style="font-size:20px; color:var(--muted)">Lesson ${s.lesson.number} — ${esc(s.lesson.title)}</h2>
        <dl class="kv" style="margin:16px 0">
          <dt>Last section</dt><dd>${esc(s.current_section || s.current_screen || '—')}</dd>
          <dt>Last task</dt><dd>${esc(s.current_task || '—')}</dd>
          <dt>Lesson progress</dt><dd>${s.session_progress ? Math.round(s.session_progress) + '%' : '—'}</dd>
          <dt>Last saved</dt><dd>${TA.ago(s.updated_at)}${s.status === 'paused' ? ' · saved for later' : ''}</dd>
          <dt>Participants</dt><dd>${(s.active_students || []).filter(x => x.present).map(x => esc(x.name)).join(', ') || '—'}</dd></dl>
        ${!sameDay ? '<p class="pill warn">Інший день — перевірте, хто сьогодні присутній. Відвідуваність запишеться на нову дату.</p>' : ''}
        <div class="row" style="margin-top:14px"><button class="btn primary lg" type="button" id="resume">${TA.icon('play')} Resume Lesson</button>
          <button class="btn" type="button" id="restart">Restart Lesson</button><button class="btn ghost" type="button" id="another">Start Another Lesson</button></div>
        <p class="help" style="margin-top:10px">Restart Lesson створює нову сесію; історія попередньої зберігається.</p></section><div id="resumeAtt"></div>`;
      const go = (roster) => {
        const packet = { v: 1, sessionId: s.id, groupId: g && g.id, groupNumber: g && g.number, groupColor: g && g.color, lessonId: s.lesson_id, lessonNo: s.lesson.number,
          lessonTitle: s.lesson.title, mode: 'resume', rev: s.rev, startedAt: s.started_at, roster, settings: s.teacher_setup_settings || {},
          lessonState: s.lesson_state || null, lessonStateKey: s.lesson_state_key || null, present: document.body.classList.contains('present'), quick: !g, attendanceDate: TA.today() };
        if (!lesson || !lesson.page_url) return TA.toast('This lesson page is not published on the site', 'bad');
        openLesson(packet, lesson);
      };
      const rosterFrom = () => (s.active_students || []).map(x => ({ id: x.student_id || x.guest_id || DB.uuid(), name: x.name, present: !!x.present, status: x.status || (x.present ? 'present' : 'absent'), guest: !!x.guest, avatar: x.avatar || '🙂' }));
      $('#resume').onclick = async () => {
        if (sameDay) return go(rosterFrom());
        // новий день: оновити склад присутніх
        st.roster = rosterFrom(); if (g) { const fresh = await Core.getGroupStudents(g.id); fresh.forEach(f => { if (!st.roster.find(x => x.id === f.id)) st.roster.push({ id: f.id, name: f.name, avatar: f.avatar, present: true, status: 'present' }); }); }
        st.roster.forEach(x => { if (!x.guest) { x.present = true; x.status = 'present'; } });
        $('#resumeAtt').innerHTML = `<section class="card" style="max-width:760px; margin-top:14px"><h3>Today's participants</h3><div id="ros" style="margin-top:10px"></div>
          <div class="row end" style="margin-top:12px"><button class="btn primary" type="button" id="goRes">${TA.icon('play')} Resume with these students</button></div></section>`;
        drawRoster($('#ros'), st, g);
        $('#goRes').onclick = async () => {
          try { await Core.saveLessonState(s.id, { active_students: st.roster.map(packStudent) }, null, true);
            await Core.updateAttendance(s.id, st.roster.filter(x => !x.guest).map(x => ({ student_id: x.id, status: x.status })), TA.today()); } catch (e) { TA.fail(e); return; }
          go(st.roster);
        };
      };
      $('#restart').onclick = async () => { if (await TA.confirm('Restart this lesson?', 'Почнеться нова сесія з першого екрана. Історія попередньої сесії та її результати збережуться.', 'Restart')) location.hash = `#/launch?${g ? 'group=' + g.id + '&' : 'quick=1&'}lesson=${s.lesson.number}&restartFrom=${s.id}`; };
      $('#another').onclick = () => { location.hash = `#/launch?${g ? 'group=' + g.id : 'quick=1'}&choose=1`; };
      return;
    }
    st.restartFrom = r.q.get('restartFrom');

    /* група за замовчуванням: передана з картки → найближча за розкладом */
    if (!st.groupId && !st.quick) { const up = TA.upcoming(groups); if (up) st.groupId = up.g.id; st.suggested = !!up; }
    const groupOf = () => groups.find(g => g.id === st.groupId);

    main.innerHTML = `<div class="vhead"><h1 class="dsp">Start Lesson</h1><span class="sub">Teacher Setup</span></div>
      <div class="steps" aria-label="Steps"><span data-s="1">1 · Select group</span><span data-s="2">2 · Participants</span><span data-s="3">3 · Task distribution</span></div>
      <div id="stepBody"></div>`;
    const setSteps = () => main.querySelectorAll('.steps [data-s]').forEach(x => { x.className = +x.dataset.s === st.step ? 'on' : +x.dataset.s < st.step ? 'done' : ''; });

    const step1 = async () => {
      st.step = 1; setSteps();
      const body = $('#stepBody');
      const lessonOptions = lessons.filter(l => l.page_url);
      const g = groupOf();
      if (!st.lessonNo && g && g.next && g.next.number) st.lessonNo = g.next.number;
      if (!st.lessonNo && lessonOptions.length) st.lessonNo = lessonOptions[lessonOptions.length - 1].number;
      body.innerHTML = `<section class="card"><h3>SELECT YOUR GROUP</h3>${st.suggested && g ? `<p class="small muted">Suggested by schedule: Group ${esc(g.number)}</p>` : ''}
        <div class="gpick" style="margin-top:12px">${groups.map(x => `<button type="button" data-g="${x.id}" class="${x.id === st.groupId && !st.quick ? 'on' : ''}" style="--gc:${x.color}" aria-pressed="${x.id === st.groupId && !st.quick}">
            <b>Group ${esc(x.number)}</b><span class="small muted">${esc(TA.schedText(x.schedule))}</span><br><span class="small">${x.students} students · next L${x.next && x.next.number || '—'}</span>
            ${x.active_session ? '<br><span class="pill warn">◐ unfinished lesson</span>' : ''}</button>`).join('')}
          <button type="button" data-new style="--gc:var(--mint)"><b>+</b><span class="small">Create New Group</span></button>
          <button type="button" data-quick class="${st.quick ? 'on' : ''}" style="--gc:var(--amber)" aria-pressed="${st.quick}"><b>⚡</b><span class="small">Quick Session — без прив'язки до групи</span></button></div></section>
        <section class="card" style="margin-top:14px"><h3>Lesson</h3>
          <select class="in" id="lsel" style="margin-top:10px">${lessons.map(l => `<option value="${l.number}" ${l.number === st.lessonNo ? 'selected' : ''} ${l.page_url ? '' : 'disabled'}>${l.number}. ${esc(l.title)}${l.page_url || TA.isPlaceholder(l) ? '' : ` (${TA.lessonStatus(l)})`}</option>`).join('')}</select>
          <p class="help" style="margin-top:6px" id="lint"></p></section>
        <div class="row end" style="margin-top:16px"><button class="btn primary lg" type="button" id="next1">Next: participants →</button></div>`;
      const lintUpd = () => { const n = +$('#lsel').value; $('#lint').textContent = `Integration: ${TA.integration(n)}` + ({ engine: ' — імена, присутність і множники передаються в урок напряму.', config: ' — імена присутніх і множники підставляються автоматично.', seed: ' — імена присутніх підставляються автоматично.', compatible: ' — урок не має списку учнів; працюють відвідуваність, автозбереження, оцінювання і Finish Lesson.' }[(REG[n] || {}).model] || ''); };
      lintUpd(); $('#lsel').onchange = () => { st.lessonNo = +$('#lsel').value; lintUpd(); };
      body.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { st.groupId = b.dataset.g; st.quick = false; const gg = groupOf(); if (gg && gg.next && gg.next.number && !r.q.get('lesson')) st.lessonNo = gg.next.number; step1(); });
      body.querySelector('[data-new]').onclick = () => TA.groupForm(null);
      body.querySelector('[data-quick]').onclick = () => { st.quick = true; st.groupId = ''; step1(); };
      $('#next1').onclick = async () => {
        if (!st.quick && !st.groupId) return TA.toast('Select a group or Quick Session');
        const gg = groupOf();
        if (gg && gg.active_session && !st.restartFrom) {
          const v = await TA.dialog({ title: 'Unfinished lesson', body: `<p>Group ${esc(gg.number)} has an unfinished lesson: <b>Lesson ${gg.active_session.lesson_number} — ${esc(gg.active_session.lesson_title)}</b>.</p>`,
            actions: [{ label: 'Start new anyway', kind: 'ghost', value: 'new' }, { label: 'Continue it', kind: 'primary', value: 'resume' }] });
          if (v === 'resume') { location.hash = `#/launch?group=${gg.id}&session=${gg.active_session.id}`; return; }
          if (!v) return;
          if (gg.active_session.lesson_number === st.lessonNo) st.restartFrom = gg.active_session.id;
        }
        await loadRoster(); step2();
      };
    };

    async function loadRoster() {
      const g = groupOf();
      if (!g) { st.roster = st.roster.filter(x => x.guest); st.settings = null; return; }
      const [students, gs] = await Promise.all([Core.getGroupStudents(g.id), Core.getGroupSettings(g.id)]);
      const order = ((gs && gs.teacher_setup) || {}).order || [];
      students.sort((a, b) => { const ia = order.indexOf(a.id), ib = order.indexOf(b.id); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.sort - b.sort; });
      st.roster = students.map(s => ({ id: s.id, name: s.name, fullName: s.fullName, avatar: s.avatar, present: true, status: 'present' })).concat(st.roster.filter(x => x.guest));
      st.settings = gs;
    }

    const step2 = () => {
      st.step = 2; setSteps();
      const g = groupOf();
      $('#stepBody').innerHTML = `<section class="card"><div class="row between"><h3>TODAY'S PARTICIPANTS${g ? ` · Group ${esc(g.number)}` : ' · Quick Session'}</h3><span class="pill ok" id="cnt"></span></div>
        <div class="row" style="margin:12px 0"><button class="btn sm" type="button" id="all">Select All</button><button class="btn sm" type="button" id="none">Deselect All</button>
          <button class="btn sm" type="button" id="guest">${TA.icon('plus')} Add Guest</button>${g ? `<button class="btn sm" type="button" id="addSt">${TA.icon('plus')} Add Student</button>` : ''}</div>
        <div id="ros"></div><p class="help" style="margin-top:8px">Відсутні учні лишаються в групі й зберігають доступ до матеріалів, але не отримують завдань і не потрапляють до Random Wheel. Склад можна змінити й під час уроку.</p></section>
        <div class="row between" style="margin-top:16px"><button class="btn ghost" type="button" id="back2">← Back</button><button class="btn primary lg" type="button" id="next2">Next: task distribution →</button></div>`;
      drawRoster($('#ros'), st, g, () => { $('#cnt').textContent = `${st.roster.filter(x => x.present).length} of ${st.roster.length} students present`; });
      $('#all').onclick = () => { st.roster.forEach(x => { x.present = true; if (x.status === 'absent' || x.status === 'excused') x.status = 'present'; }); step2(); };
      $('#none').onclick = () => { st.roster.forEach(x => { x.present = false; x.status = 'absent'; }); step2(); };
      $('#guest').onclick = async () => {
        let av = '🙂';
        const name = await TA.dialog({ title: 'Add Guest', body: `<label class="f">Guest name<input class="in" id="gn" maxlength="24"></label><div class="avatars" style="margin-top:10px">${TA.AVATARS.slice(0, 15).map(a => `<button type="button" data-a="${a}" aria-pressed="${a === av}">${a}</button>`).join('')}</div>
          <p class="help" style="margin-top:8px">Гість бере участь в уроці та розподілі завдань. Постійний профіль створюється лише після вашого вибору в кінці уроку.</p>`,
          onOpen: root => root.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { av = b.dataset.a; root.querySelectorAll('[data-a]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }),
          actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Add', kind: 'primary', fn: root => root.querySelector('#gn').value.trim() || false }] });
        if (name) { st.roster.push({ id: 'guest-' + DB.uuid().slice(0, 8), name, avatar: av, present: true, status: 'present', guest: true }); step2(); }
      };
      if ($('#addSt')) $('#addSt').onclick = async () => {
        const name = await TA.dialog({ title: `Add Student to Group ${esc(g.number)}`, body: '<label class="f">Student name<input class="in" id="sn" maxlength="40"></label>',
          actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Add to group', kind: 'primary', fn: root => root.querySelector('#sn').value.trim() || false }] });
        if (!name) return;
        try { const id = await DB.rpc('teacher_add_student', { p_group: g.id, p_name: name }); st.roster.push({ id, name, avatar: '🙂', present: true, status: 'present' }); TA.invalidate(); step2(); } catch (e) { TA.fail(e); }
      };
      $('#back2').onclick = () => step1();
      $('#next2').onclick = () => { if (!st.roster.some(x => x.present)) return TA.toast('Select at least one participant'); step3(); };
    };

    const step3 = () => {
      st.step = 3; setSteps();
      const g = groupOf(), lesson = lessons.find(l => l.number === st.lessonNo);
      const regSt = (REG[st.lessonNo] || {}).stages;            // етапи, які справді є в коді уроку
      const sections = regSt && regSt.length ? regSt : lesson && lesson.sections && lesson.sections.length ? lesson.sections : Core.SECTIONS.map(s => s.id);
      const saved = (st.settings && st.settings.teacher_setup) || {};
      if (!st.mult) { st.mult = Object.assign({}, Core.PRESETS[saved.preset] || Core.PRESETS.compact, saved.mult || {}); st.preset = Core.matchPreset(st.mult, sections); }
      if (st.evaluation == null) st.evaluation = st.settings ? st.settings.classroom_evaluation !== false : true;
      const n = st.roster.filter(x => x.present).length;
      const t = Core.computeTasks(n, st.mult, sections);
      const model = (REG[st.lessonNo] || {}).model;
      $('#stepBody').innerHTML = `<section class="card"><div class="row between"><h3>SMART TASK DISTRIBUTION 2.0</h3><span class="pill">ACTIVE STUDENTS: ${n}</span></div>
        <div class="seg" id="preset" role="group" aria-label="Preset" style="margin-top:12px">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button type="button" data-p="${p}" aria-pressed="${st.preset === p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
        <div style="margin-top:10px">${t.rows.map(x => `<div class="mult"><span>${x.name}</span><span class="stepper"><button type="button" data-d="-1" data-s="${x.id}" aria-label="Less ${x.name}">−</button><output>×${x.r}</output><button type="button" data-d="1" data-s="${x.id}" aria-label="More ${x.name}">+</button></span>
          <span class="mono" style="min-width:90px; text-align:right">= ${x.tasks} tasks</span></div>`).join('')}</div>
        <div class="row between" style="margin-top:12px"><span>TOTAL: <span class="total">${t.total}</span> tasks</span><span class="muted">≈ ${t.minutes} min of tasks</span></div>
        <p class="help">TOTAL TASKS = N × R · відображаються лише етапи, які є в цьому уроці.${model === 'engine' ? ' Урок сам перевіряє, чи вистачає запитань у банку, і попереджає, якщо множник завеликий.' : model === 'config' ? ' Множники передаються в урок, якщо він підтримує відповідні етапи.' : ' Цей урок має власний розподіл завдань — множники збережуться для групи.'}</p>
        <div class="divider"></div>
        <label class="chk"><input type="checkbox" id="remember" ${st.settings ? (st.settings.remember_setup !== false ? 'checked' : '') : 'disabled'}> Remember settings for this group</label>
        <label class="chk" style="margin-top:6px"><input type="checkbox" id="eval" ${st.evaluation ? 'checked' : ''}> Classroom evaluation (Correct / With help / Incorrect)</label>
        <label class="chk" style="margin-top:6px"><input type="checkbox" id="pres" ${document.body.classList.contains('present') ? 'checked' : ''}> Start in Presentation Mode (for Zoom screen sharing)</label>
        ${g ? `<div class="row" style="margin-top:12px"><button class="btn sm" type="button" id="saveDef">Save as group default</button><button class="btn sm ghost" type="button" id="restore">Restore default settings</button></div>` : ''}</section>
        <div class="row between" style="margin-top:16px"><button class="btn ghost" type="button" id="back3">← Back</button>
          <div class="row"><span class="small muted">Apply for this lesson only →</span><button class="btn primary lg" type="button" id="start">${TA.icon('play')} Start Lesson</button></div></div>`;
      $('#stepBody').querySelectorAll('#preset [data-p]').forEach(b => b.onclick = () => { st.preset = b.dataset.p; if (b.dataset.p !== 'custom') st.mult = { ...Core.PRESETS[b.dataset.p] }; step3(); });
      $('#stepBody').querySelectorAll('.stepper button').forEach(b => b.onclick = () => { st.mult[b.dataset.s] = Math.max(0, Math.min(6, (st.mult[b.dataset.s] || 0) + +b.dataset.d)); st.preset = Core.matchPreset(st.mult, sections); step3(); });
      $('#eval').onchange = e => { st.evaluation = e.target.checked; };
      $('#back3').onclick = () => step2();
      const saveDefault = async () => Core.saveGroupSettings(g.id, { teacher_setup: Object.assign({}, saved, { preset: st.preset, mult: st.mult, order: st.roster.filter(x => !x.guest).map(x => x.id) }), classroom_evaluation: st.evaluation, remember_setup: $('#remember').checked });
      if ($('#saveDef')) $('#saveDef').onclick = async () => { try { await saveDefault(); TA.toast('Saved as group default', 'ok'); } catch (e) { TA.fail(e); } };
      if ($('#restore')) $('#restore').onclick = () => { st.mult = { ...Core.PRESETS.compact }; st.preset = 'compact'; step3(); };
      $('#start').onclick = async () => {
        if (!lesson || !lesson.page_url) return TA.toast('This lesson page is not published on the site yet', 'bad');
        const btn = $('#start'); btn.disabled = true; btn.textContent = 'Starting…';
        try {
          if (g && $('#remember').checked) await saveDefault();   // запам'ятати для групи
          const settings = { preset: st.preset, mult: st.mult, evaluation: st.evaluation, sections };
          const s = await Core.createLessonSession({ groupId: g ? g.id : null, lessonId: lesson.id, roster: st.roster, settings, restartedFrom: st.restartFrom || null });
          await Core.updateAttendance(s.id, st.roster.filter(x => !x.guest).map(x => ({ student_id: x.id, status: x.status })), null);
          TA.setPresent($('#pres').checked);
          TA.invalidate();
          openLesson({ v: 1, sessionId: s.id, groupId: g && g.id, groupNumber: g ? g.number : null, groupColor: g ? g.color : '#FFC94A', lessonId: lesson.id, lessonNo: lesson.number,
            lessonTitle: lesson.title, mode: 'new', rev: s.rev, startedAt: s.started_at, roster: st.roster, settings, present: $('#pres').checked, quick: !g, attendanceDate: TA.today() }, lesson);
        } catch (e) { btn.disabled = false; btn.textContent = 'Start Lesson'; TA.fail(e, 'Could not start'); }
      };
    };

    if (r.q.get('choose') === '1' || !st.groupId && !st.quick) return step1();
    if (st.groupId && !groupOf()) return step1();
    if (r.q.get('lesson') || st.restartFrom) { await loadRoster(); return step2(); }
    return step1();
  };

  const packStudent = x => ({ student_id: x.guest ? null : x.id, guest_id: x.guest ? x.id : null, name: x.name, present: !!x.present, status: x.status, guest: !!x.guest, avatar: x.avatar });

  /* ───────── список учасників (чекбокс, статус, ім'я, порядок перетягуванням) ───────── */
  function drawRoster(el, st, g, onChange) {
    el.innerHTML = `<div class="roster">${st.roster.map((x, i) => `<div class="rrow ${x.present ? '' : 'off'}" draggable="true" data-i="${i}">
      <span class="drag" title="Drag to reorder" aria-hidden="true">⋮⋮</span>
      <input type="checkbox" data-c="${i}" ${x.present ? 'checked' : ''} aria-label="${esc(x.name)} present">
      <span class="av">${esc(x.avatar || '🙂')}</span>
      <input class="nm" data-n="${i}" value="${esc(x.name)}" maxlength="24" aria-label="Display name">
      <span class="row" style="gap:6px; flex-wrap:nowrap">${x.guest ? '<span class="pill warn">Guest</span>' : ''}
        <select class="in" data-st="${i}" aria-label="Attendance status">${STATUS.map(([k, l]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></span></div>`).join('') || '<p class="muted">No students in this group yet — add students or guests.</p>'}</div>`;
    if (onChange) onChange();
    el.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { const x = st.roster[+c.dataset.c]; x.present = c.checked; x.status = c.checked ? (x.status === 'late' ? 'late' : 'present') : 'absent'; drawRoster(el, st, g, onChange); });
    el.querySelectorAll('[data-st]').forEach(s => s.onchange = () => { const x = st.roster[+s.dataset.st]; x.status = s.value; x.present = s.value === 'present' || s.value === 'late'; drawRoster(el, st, g, onChange); });
    el.querySelectorAll('[data-n]').forEach(inp => inp.onchange = async () => {
      const x = st.roster[+inp.dataset.n], v = inp.value.trim(); if (!v || v === x.name) { inp.value = x.name; return; }
      if (x.guest) { x.name = v; return; }
      const choice = await TA.dialog({ title: 'Edit student name', body: `<p>“${esc(x.name)}” → “${esc(v)}”</p>`,
        actions: [{ label: 'Change for this session only', kind: '', value: 'session' }, { label: 'Update student profile', kind: 'primary', value: 'profile' }] });
      if (!choice) { inp.value = x.name; return; }
      x.name = v;                                  // student_id не змінюється
      if (choice === 'profile') { try { await DB.update('students', { display_name: v }, { id: x.id }); TA.toast('Profile updated', 'ok'); TA.invalidate(); } catch (e) { TA.fail(e); } }
    });
    let from = null;
    el.querySelectorAll('.rrow').forEach(row => {
      row.ondragstart = e => { from = +row.dataset.i; e.dataTransfer.effectAllowed = 'move'; };
      row.ondragover = e => { e.preventDefault(); row.classList.add('dragover'); };
      row.ondragleave = () => row.classList.remove('dragover');
      row.ondrop = e => { e.preventDefault(); const to = +row.dataset.i; if (from == null || from === to) return; const [m] = st.roster.splice(from, 1); st.roster.splice(to, 0, m); drawRoster(el, st, g, onChange); };
    });
  }
  TA.drawRoster = drawRoster;
})();
