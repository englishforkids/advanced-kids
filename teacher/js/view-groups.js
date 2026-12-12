/* TEACHER · My Groups, створення/редагування групи, сторінка групи */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, Core = window.AKCore, esc = TA.esc, $ = TA.$;
  TA.groupTabs = {};

  function card(g) {
    const pct = g.total ? Math.round(100 * g.completed / g.total) : 0;
    const nxc = g.status === 'active' ? DB.nextClass(g.schedule, g.timezone) : null;
    const ses = g.active_session, nx = g.next || {};
    return `<article class="card gcard ${g.status === 'archived' ? 'archived' : ''}" style="--gc:${g.color}; --accent:${g.color}">
      <div class="top"><div class="grow"><span class="kicker">${esc(g.course)}</span><div class="gn">Group ${esc(g.number)}</div>
        <div class="small muted">${esc(TA.schedText(g.schedule))}</div></div>
        ${g.status === 'archived' ? '<span class="pill">Archived</span>' : ''}${ses ? '<span class="pill warn" title="Unfinished session">◐ Unfinished</span>' : ''}
        <div><button class="ib" type="button" data-menu="${g.id}" aria-label="More actions for Group ${esc(g.number)}">${TA.icon('more')}</button></div></div>
      <div><div class="row between small"><span>${g.completed} of ${g.total} lessons completed</span><b>${pct}%</b></div>
        <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress"><i style="width:${pct}%"></i></div></div>
      <div class="meta">
        <div><span>Students</span>${g.students}</div>
        <div><span>Current lesson</span>${g.current ? `L${g.current.number} ${esc(g.current.title)}` : '—'}</div>
        <div><span>Next lesson</span>${nx.lesson_id ? `L${nx.number} ${esc(nx.title)}` : nx.reason === 'course_completed' ? 'Course completed!' : '—'}</div>
        <div><span>Last class</span>${TA.date(g.last_class_date)}</div>
        <div><span>Next class</span>${nxc ? esc(DB.fmtDate(nxc.date, g.timezone) + ' · ' + DB.fmtTime(nxc.date, g.timezone)) : '—'}</div>
      </div>
      <div class="acts">
        ${g.status === 'active' ? (ses ? `<a class="btn sm primary" href="#/launch?group=${g.id}&session=${ses.id}">${TA.icon('play')} Continue Lesson</a>
          <a class="btn sm" href="#/launch?group=${g.id}&lesson=${ses.lesson_number}&restart=1">Start Lesson</a>`
          : `<a class="btn sm primary" href="#/launch?group=${g.id}${nx.number ? '&lesson=' + nx.number : ''}">${TA.icon('play')} Start Lesson</a>`) : ''}
        <a class="btn sm" href="#/group/${g.id}/students">Students</a>
        <a class="btn sm" href="#/group/${g.id}/progress">Progress</a>
        <a class="btn sm private" href="#/group/${g.id}/stats">Statistics</a>
        <a class="btn sm ghost private" href="#/group/${g.id}/settings">Settings</a></div></article>`;
  }

  TA.groupMenu = (btn, g) => TA.menu(btn, [
    { label: 'Edit Group', icon: 'edit', fn: () => TA.groupForm(g) },
    { label: 'Change Schedule', icon: 'attendance', fn: () => TA.groupForm(g, true) },
    { label: 'Duplicate Group Settings', icon: 'copy', fn: () => duplicateSettings(g) },
    '-',
    g.status === 'archived' ? { label: 'Restore Group', icon: 'undo', fn: () => setArchived(g, false) } : { label: 'Archive Group', icon: 'archive', fn: () => setArchived(g, true) },
    { label: 'Export Data', icon: 'download', private: true, fn: () => TA.exportGroup(g.id) }
  ]);

  async function setArchived(g, on) {
    if (on && !(await TA.confirm(`Archive Group ${esc(g.number)}?`, 'Група зникне зі списку активних. Учні, прогрес і статистика збережуться — групу можна відновити.', 'Archive'))) return;
    try { await DB.update('groups', { status: on ? 'archived' : 'active', archived_at: on ? new Date().toISOString() : null }, { id: g.id });
      TA.invalidate(); TA.toast(on ? 'Group archived' : 'Group restored', 'ok'); TA.rerender(); } catch (e) { TA.fail(e); }
  }

  async function duplicateSettings(g) {
    const d = await TA.dash(); const others = d.groups.filter(x => x.id !== g.id);
    if (!others.length) return TA.toast('No other groups');
    const to = await TA.dialog({ title: 'Duplicate Group Settings', body: `<p>Скопіювати налаштування Teacher Setup, доступу та гейміфікації з Group ${esc(g.number)} до:</p>
      <label class="f">Target group<select class="in" id="to">${others.map(o => `<option value="${o.id}">Group ${esc(o.number)}</option>`).join('')}</select></label>`,
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Copy settings', kind: 'primary', fn: b => b.querySelector('#to').value }] });
    if (!to) return;
    try {
      const s = await Core.getGroupSettings(g.id);
      const copy = s ? (({ teacher_setup, remember_setup, access_mode, auto_unlock_completed, allow_current_practice, show_listening_transcript, classroom_evaluation, gamification_enabled }) =>
        ({ teacher_setup, remember_setup, access_mode, auto_unlock_completed, allow_current_practice, show_listening_transcript, classroom_evaluation, gamification_enabled }))(s) : {};
      await Core.saveGroupSettings(to, copy); TA.toast('Settings copied', 'ok');
    } catch (e) { TA.fail(e); }
  }

  TA.views.groups = async (main, r) => {
    TA.crumbs([['My Groups']]);
    const d = await TA.dash(true);
    const showArch = r.q.get('archived') === '1';
    const list = d.groups.filter(g => showArch ? g.status === 'archived' : g.status === 'active');
    main.innerHTML = `<div class="vhead"><h1 class="dsp">My Groups</h1><span class="sub">${d.groups.filter(g => g.status === 'active').length} active · ${d.groups.filter(g => g.status === 'archived').length} archived</span>
      <div class="tools"><a class="btn sm ghost" href="#/groups${showArch ? '' : '?archived=1'}">${showArch ? 'Show active' : 'Show archived'}</a>
      <button class="btn primary" type="button" id="newGroup">${TA.icon('plus')} Create New Group</button></div></div>
      ${list.length ? `<div class="auto-grid">${list.map(card).join('')}</div>` : `<div class="ghost"><h3>${showArch ? 'No archived groups' : 'No groups yet'}</h3><p>Створіть першу групу кнопкою «Create New Group».</p></div>`}`;
    $('#newGroup').onclick = () => TA.groupForm(null);
    main.querySelectorAll('[data-menu]').forEach(b => b.onclick = e => { e.stopPropagation(); TA.groupMenu(b, d.groups.find(g => g.id === b.dataset.menu)); });
  };

  /* ───────── форма групи ───────── */
  TA.groupForm = async (g, scheduleOnly) => {
    const lessons = await DB.select('lessons', 'id, number, title', {}, { order: 'number' });
    const slots = g ? g.schedule.map(s => ({ ...s })) : [];
    const tzs = ['Europe/Kyiv', 'Europe/Warsaw', 'Europe/Berlin', 'Europe/London', 'America/New_York', 'Asia/Dubai'];
    const slotRow = (s, i) => `<div class="row" data-slot="${i}" style="margin-bottom:6px">
      <select class="in" data-k="weekday" style="width:150px" aria-label="Day">${DB.WEEKDAYS.slice(1).map((w, j) => `<option value="${j + 1}" ${+s.weekday === j + 1 ? 'selected' : ''}>${w}</option>`).join('')}</select>
      <input class="in" type="time" data-k="start_time" value="${esc(s.start_time || '19:00')}" style="width:130px" aria-label="Start time">
      <button class="ib" type="button" data-rm="${i}" aria-label="Remove day">${TA.icon('x')}</button></div>`;
    const body = `<form id="gf" class="stack" novalidate>
      ${scheduleOnly ? '' : `<div class="grid g2">
        <label class="f">Group name or number *<input class="in" name="number" required maxlength="40" value="${esc(g ? g.number : '')}" placeholder="e.g. 701"></label>
        <label class="f">Course<select class="in" name="course"><option>${esc(window.AK_CONFIG.COURSE_TITLE)}</option></select></label></div>
      <div class="f"><span>Group colour</span><div class="row" id="colors">${TA.GROUP_COLORS.map(c => `<button type="button" class="ib" data-c="${c}" aria-label="Colour ${c}" aria-pressed="${(g ? g.color : TA.GROUP_COLORS[0]).toUpperCase() === c.toUpperCase()}" style="background:${c}; width:32px; height:32px; border-radius:50%; ${(g ? g.color : TA.GROUP_COLORS[0]).toUpperCase() === c.toUpperCase() ? 'box-shadow:0 0 0 3px #fff' : ''}"></button>`).join('')}
        <input type="color" name="color" value="${esc(g ? g.color : TA.GROUP_COLORS[0])}" aria-label="Custom colour" style="width:44px; height:34px; border:0; background:none"></div></div>`}
      <div class="f"><span>Schedule (різний час для різних днів — окремими рядками)</span><div id="slots">${slots.map(slotRow).join('')}</div>
        <div class="row"><button class="btn sm" type="button" id="addSlot">${TA.icon('plus')} Add day</button><span class="help">Без рядків — група без фіксованого розкладу.</span></div></div>
      <div class="grid g2">
        <label class="f">Lesson duration (min)<input class="in" type="number" name="dur" min="10" max="240" value="${g ? g.lesson_duration_min : 60}"></label>
        <label class="f">Timezone<select class="in" name="tz">${tzs.map(t => `<option ${(g ? g.timezone : 'Europe/Kyiv') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      ${scheduleOnly || g ? '' : `<label class="f">Starting lesson<select class="in" name="start"><option value="">From the beginning (Lesson 1)</option>
          ${lessons.map(l => `<option value="${l.id}">${l.number}. ${esc(l.title)}</option>`).join('')}</select>
          <span class="help">Лише позначає наступний урок. Попередні уроки не відмічаються автоматично — для цього є Quick Progress Setup.</span></label>
        <label class="f">Students (одне ім'я в рядку, можна залишити порожнім)<textarea class="in" name="students" rows="4" placeholder="Anna&#10;Maksym"></textarea></label>`}
      ${scheduleOnly ? '' : `<label class="f">Notes<textarea class="in private" name="notes" rows="2" maxlength="4000">${esc(g && g.notes || '')}</textarea></label>`}
      <p class="err" id="gfErr" role="alert"></p></form>`;
    const ok = await TA.dialog({ title: g ? (scheduleOnly ? `Schedule · Group ${esc(g.number)}` : `Edit Group ${esc(g.number)}`) : 'Create New Group', body, wide: true,
      onOpen: (root) => {
        const redraw = () => { root.querySelector('#slots').innerHTML = slots.map(slotRow).join(''); bind(); };
        const bind = () => {
          root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { slots.splice(+b.dataset.rm, 1); redraw(); });
          root.querySelectorAll('[data-slot]').forEach(row => row.querySelectorAll('[data-k]').forEach(inp => inp.onchange = () => { slots[+row.dataset.slot][inp.dataset.k] = inp.value; }));
        };
        bind();
        root.querySelector('#addSlot').onclick = () => { slots.push({ weekday: slots.length ? Math.min(7, +slots[slots.length - 1].weekday + 2) : 1, start_time: '19:00' }); redraw(); };
        root.querySelectorAll('#colors [data-c]').forEach(b => b.onclick = () => { root.querySelector('[name=color]').value = b.dataset.c;
          root.querySelectorAll('#colors [data-c]').forEach(x => { x.setAttribute('aria-pressed', String(x === b)); x.style.boxShadow = x === b ? '0 0 0 3px #fff' : ''; }); });
      },
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: g ? 'Save' : 'Create Group', kind: 'primary', fn: async (root) => {
        const f = root.querySelector('#gf'), err = root.querySelector('#gfErr'); err.textContent = '';
        const sched = slots.map(s => ({ weekday: +s.weekday, start_time: s.start_time || '19:00', duration_min: +(f.dur ? f.dur.value : 60) }));
        const dup = new Set(); if (sched.some(s => { const k = s.weekday + s.start_time; if (dup.has(k)) return true; dup.add(k); return false; })) { err.textContent = 'Same day and time listed twice.'; return false; }
        try {
          if (!g) {
            if (!f.number.value.trim()) { err.textContent = 'Group name or number is required.'; return false; }
            const students = (f.students.value || '').split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).map(name => ({ name }));
            const id = await DB.rpc('teacher_create_group', { p: { number: f.number.value.trim(), color: f.color.value, timezone: f.tz.value, lesson_duration_min: +f.dur.value,
              notes: f.notes.value, starting_lesson_id: f.start.value || null, schedule: sched, students } });
            TA.toast(`Group ${f.number.value.trim()} created`, 'ok'); TA.invalidate(); location.hash = '#/group/' + id + '/students'; return true;
          }
          if (!scheduleOnly) {
            if (!f.number.value.trim()) { err.textContent = 'Group name or number is required.'; return false; }
            await DB.update('groups', { number: f.number.value.trim(), color: f.color.value, timezone: f.tz.value, lesson_duration_min: +f.dur.value, notes: f.notes.value || null }, { id: g.id });
          } else await DB.update('groups', { timezone: f.tz.value, lesson_duration_min: +f.dur.value }, { id: g.id });
          await DB.rpc('teacher_set_schedule', { p_group: g.id, p_slots: sched });
          TA.invalidate(); TA.toast('Group saved', 'ok'); TA.rerender(); return true;
        } catch (e) { err.textContent = /duplicate|unique/i.test(e.message) ? 'A group with this name already exists.' : e.message; return false; }
      } }] });
    return ok;
  };

  /* ───────── сторінка групи ───────── */
  TA.views.group = async (main, r) => {
    const gid = r.parts[1], tab = r.parts[2] || 'students';
    const g = await TA.group(gid) || (await TA.dash(true)).groups.find(x => x.id === gid);
    if (!g) { main.innerHTML = '<div class="ghost"><h3>Group not found</h3></div>'; return; }
    TA.crumbs([['My Groups', '#/groups'], ['Group ' + g.number]]);
    document.documentElement.style.setProperty('--accent', g.color);
    const tabs = [['students', 'Students'], ['progress', 'Progress'], ['stats', 'Statistics'], ['settings', 'Settings']];
    main.innerHTML = `<div class="vhead" style="--accent:${g.color}"><span class="dot" style="background:${g.color}; width:16px; height:16px"></span>
      <h1 class="dsp">Group ${esc(g.number)}</h1><span class="sub">${esc(g.course)} · ${esc(TA.schedText(g.schedule))}${g.status === 'archived' ? ' · archived' : ''}</span>
      <div class="tools">${g.status === 'active' ? (g.active_session ? `<a class="btn primary" href="#/launch?group=${g.id}&session=${g.active_session.id}">${TA.icon('play')} Continue Lesson</a>`
        : `<a class="btn primary" href="#/launch?group=${g.id}${g.next && g.next.number ? '&lesson=' + g.next.number : ''}">${TA.icon('play')} Start Lesson</a>`) : ''}
        <span><button class="btn ghost" type="button" id="gMenu" aria-label="More">${TA.icon('more')}</button></span></div></div>
      <nav class="tabs" aria-label="Group sections">${tabs.map(([id, l]) => `<a href="#/group/${gid}/${id}" class="${tab === id ? 'on' : ''} ${id === 'stats' || id === 'settings' ? 'private' : ''}">${l}</a>`).join('')}</nav>
      <div id="gtab"></div>`;
    $('#gMenu').onclick = e => { e.stopPropagation(); TA.groupMenu($('#gMenu'), g); };
    const fn = TA.groupTabs[tab] || TA.groupTabs.students;
    await fn($('#gtab'), g, r);
  };

  /* ───────── вкладка Settings групи ───────── */
  TA.groupTabs.settings = async (el, g) => {
    const s = await Core.getGroupSettings(g.id) || {};
    const setup = s.teacher_setup || {};
    const mult = Object.assign({}, Core.PRESETS[setup.preset] || Core.PRESETS.compact, setup.mult || {});
    el.innerHTML = `<div class="grid g2">
      <section class="card"><h3>Teacher Setup defaults</h3><p class="small muted">Завантажуються автоматично на старті кожного уроку цієї групи. Налаштування інших груп не змінюються.</p>
        <div class="seg" id="preset" role="group" aria-label="Preset">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button type="button" data-p="${p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
        <div id="mults" style="margin-top:10px"></div>
        <label class="chk" style="margin-top:10px"><input type="checkbox" id="evalOn" ${s.classroom_evaluation !== false ? 'checked' : ''}> Classroom evaluation (Correct / With help / Incorrect)</label>
        <label class="chk" style="margin-top:6px"><input type="checkbox" id="remember" ${s.remember_setup !== false ? 'checked' : ''}> Remember settings for this group</label>
        <div class="row" style="margin-top:14px"><button class="btn primary sm" type="button" id="saveSetup">Save as group default</button>
          <button class="btn sm ghost" type="button" id="resetSetup">Restore default settings</button></div></section>
      <section class="card"><h3>Student access</h3>
        <div class="stack" style="margin-top:8px">
          <label class="chk"><input type="radio" name="am" value="auto" ${(s.access_mode || 'auto') === 'auto' ? 'checked' : ''}> Auto — за прогресом групи</label>
          <label class="chk" style="margin-left:28px"><input type="checkbox" id="autoUnlock" ${s.auto_unlock_completed !== false ? 'checked' : ''}> Auto-unlock completed lessons</label>
          <label class="chk" style="margin-left:28px"><input type="checkbox" id="curPractice" ${s.allow_current_practice ? 'checked' : ''}> Allow current lesson practice</label>
          <label class="chk"><input type="radio" name="am" value="unlock_all" ${s.access_mode === 'unlock_all' ? 'checked' : ''}> Unlock all published lessons</label>
          <label class="chk"><input type="radio" name="am" value="custom" ${s.access_mode === 'custom' ? 'checked' : ''}> Custom access (винятки — у меню уроку в Progress)</label>
          <div class="divider"></div>
          <label class="chk"><input type="checkbox" id="gami" ${s.gamification_enabled !== false ? 'checked' : ''}> Gamification (XP, levels, achievements)</label>
          <label class="chk"><input type="checkbox" id="transcript" ${s.show_listening_transcript !== false ? 'checked' : ''}> Show listening transcript after tasks</label>
        </div>
        <div class="row" style="margin-top:14px"><button class="btn primary sm" type="button" id="saveAccess">Save</button></div>
        <p class="help" style="margin-top:10px">Teacher notes, Teacher Setup, ключі відповідей і сторінки уроків для викладача учням не відкриваються ніколи.</p></section></div>`;
    let cur = { ...mult }, preset = Core.matchPreset(cur);
    const drawM = () => {
      el.querySelectorAll('#preset [data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === preset)));
      el.querySelector('#mults').innerHTML = Core.SECTIONS.map(sec => `<div class="mult"><span>${sec.name}</span>
        <span class="stepper"><button type="button" data-d="-1" data-s="${sec.id}" aria-label="Less ${sec.name}">−</button><output>×${cur[sec.id] || 0}</output><button type="button" data-d="1" data-s="${sec.id}" aria-label="More ${sec.name}">+</button></span><span></span></div>`).join('');
      el.querySelectorAll('.stepper button').forEach(b => b.onclick = () => { cur[b.dataset.s] = Math.max(0, Math.min(6, (cur[b.dataset.s] || 0) + +b.dataset.d)); preset = Core.matchPreset(cur); drawM(); });
    };
    el.querySelectorAll('#preset [data-p]').forEach(b => b.onclick = () => { if (b.dataset.p !== 'custom') { cur = { ...Core.PRESETS[b.dataset.p] }; } preset = b.dataset.p; drawM(); });
    drawM();
    el.querySelector('#saveSetup').onclick = async () => {
      try { await Core.saveGroupSettings(g.id, { teacher_setup: Object.assign({}, setup, { preset, mult: cur }), classroom_evaluation: el.querySelector('#evalOn').checked, remember_setup: el.querySelector('#remember').checked });
        TA.toast('Saved as group default', 'ok'); } catch (e) { TA.fail(e); } };
    el.querySelector('#resetSetup').onclick = () => { cur = { ...Core.PRESETS.compact }; preset = 'compact'; drawM(); TA.toast('Default (Compact) restored — press Save to keep it'); };
    el.querySelector('#saveAccess').onclick = async () => {
      try { await Core.saveGroupSettings(g.id, { access_mode: el.querySelector('[name=am]:checked').value, auto_unlock_completed: el.querySelector('#autoUnlock').checked,
          allow_current_practice: el.querySelector('#curPractice').checked, gamification_enabled: el.querySelector('#gami').checked, show_listening_transcript: el.querySelector('#transcript').checked });
        TA.invalidate(); TA.toast('Access settings saved', 'ok'); } catch (e) { TA.fail(e); } };
  };
})();
