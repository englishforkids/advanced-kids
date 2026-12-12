/* TEACHER · Settings: акаунт, Presentation Mode, експорт (CSV/JSON), резервна копія та відновлення */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, esc = TA.esc, $ = TA.$;
  const SCHEMA = 'advanced-kids-backup';
  const VERSION = 1;
  const TABLES = ['groups', 'group_schedules', 'group_settings', 'students', 'group_members', 'group_lesson_progress', 'lesson_sessions',
    'attendance', 'classroom_results', 'teacher_notes', 'lesson_access'];

  async function collect(groupId) {
    const data = {};
    for (const t of TABLES) data[t] = await DB.select(t, '*');
    if (groupId) {   // експорт однієї групи
      const keep = new Set(data.group_members.filter(m => m.group_id === groupId).map(m => m.student_id));
      data.groups = data.groups.filter(g => g.id === groupId);
      ['group_schedules', 'group_settings', 'group_lesson_progress', 'lesson_access', 'group_members'].forEach(t => { data[t] = data[t].filter(r => r.group_id === groupId); });
      data.lesson_sessions = data.lesson_sessions.filter(s => s.group_id === groupId);
      const ses = new Set(data.lesson_sessions.map(s => s.id));
      data.attendance = data.attendance.filter(a => ses.has(a.session_id)); data.classroom_results = data.classroom_results.filter(a => ses.has(a.session_id));
      data.students = data.students.filter(s => keep.has(s.id)); data.teacher_notes = data.teacher_notes.filter(n => n.group_id === groupId || keep.has(n.student_id));
    }
    const lessons = await DB.select('lessons', 'id, number');
    return { schema: SCHEMA, version: VERSION, exported_at: new Date().toISOString(), course: window.AK_CONFIG.COURSE_CODE,
      lesson_numbers: Object.fromEntries(lessons.map(l => [l.id, l.number])), data };
  }
  const stamp = () => TA.today();

  TA.exportGroup = async (gid) => {
    try { const g = await TA.group(gid); const b = await collect(gid);
      TA.download(`advanced-kids-group-${g.number}-${stamp()}.json`, JSON.stringify(b, null, 1), 'application/json'); TA.toast('Group data exported', 'ok'); } catch (e) { TA.fail(e); }
  };

  async function exportCsv(kind) {
    const d = await TA.dash(true);
    const gname = new Map(d.groups.map(g => [g.id, g.number]));
    if (kind === 'groups') return TA.download('groups.csv', TA.csv([['Group', 'Course', 'Status', 'Schedule', 'Students', 'Completed lessons', 'Total lessons', 'Next lesson'],
      ...d.groups.map(g => [g.number, g.course, g.status, TA.schedText(g.schedule), g.students, g.completed, g.total, g.next && g.next.number ? 'L' + g.next.number : ''])]), 'text/csv');
    if (kind === 'students') { const rows = await DB.rpc('teacher_students_overview', { p_group: null, p_include_archived: true });
      return TA.download('students.csv', TA.csv([['Name', 'Display name', 'Group', 'Status', 'Join date', 'Attendance %', 'Vocabulary %', 'Grammar %'],
        ...rows.map(s => [s.name, s.display_name || '', s.group ? s.group.number : '', s.status, s.join_date, s.attendance ?? '', s.vocab_accuracy ?? '', s.grammar_accuracy ?? ''])]), 'text/csv'); }
    if (kind === 'progress') { const out = [['Group', 'Lesson', 'Title', 'Status', 'Needs revision', 'Completed on', 'Source']];
      for (const g of d.groups) { const s = await TA.summary(g.id, true); s.lessons.forEach(l => out.push([g.number, l.number, l.title, l.status, l.needs_revision ? 'yes' : '', l.completed_on || '', l.source || ''])); }
      return TA.download('course-progress.csv', TA.csv(out), 'text/csv'); }
    if (kind === 'attendance') { const [att, st, ses, les] = await Promise.all([DB.select('attendance', '*'), DB.select('students', 'id, name, display_name'), DB.select('lesson_sessions', 'id, lesson_id'), DB.select('lessons', 'id, number')]);
      const sn = new Map(st.map(s => [s.id, s.display_name || s.name])), ln = new Map(les.map(l => [l.id, l.number])), sl = new Map(ses.map(s => [s.id, s.lesson_id]));
      return TA.download('attendance.csv', TA.csv([['Date', 'Group', 'Lesson', 'Student', 'Status'], ...att.sort((a, b) => a.class_date.localeCompare(b.class_date)).map(a => [a.class_date, gname.get(a.group_id) || '', ln.get(sl.get(a.session_id)) || '', sn.get(a.student_id) || '', a.status])]), 'text/csv'); }
    if (kind === 'practice') { const [ps, st] = await Promise.all([DB.select('practice_sessions', 'student_id, kind, exercise, answered, correct, xp_awarded, started_at, duration_sec, status'), DB.select('students', 'id, name, display_name')]);
      const sn = new Map(st.map(s => [s.id, s.display_name || s.name]));
      return TA.download('practice-results.csv', TA.csv([['Date', 'Student', 'Practice', 'Exercise', 'Answered', 'Correct', 'XP', 'Minutes', 'Status'],
        ...ps.map(p => [p.started_at, sn.get(p.student_id) || '', p.kind, p.exercise || '', p.answered, p.correct, p.xp_awarded, p.duration_sec ? Math.round(p.duration_sec / 60) : '', p.status])]), 'text/csv'); }
  }

  /* ───────── відновлення з резервної копії ───────── */
  async function importBackup(file) {
    let b;
    try { b = JSON.parse(await file.text()); } catch (e) { return TA.toast('This is not a valid JSON file', 'bad'); }
    if (!b || b.schema !== SCHEMA || !b.data) return TA.toast('Unknown format: expected an Advanced Kids backup', 'bad');
    if (b.version > VERSION) return TA.toast(`Backup version ${b.version} is newer than this platform (${VERSION})`, 'bad');
    const lessons = await DB.select('lessons', 'id, number');
    const byNum = new Map(lessons.map(l => [l.number, l.id]));
    const mapLesson = id => id ? byNum.get((b.lesson_numbers || {})[id]) || null : null;
    const current = {}; for (const t of TABLES) current[t] = new Set((await DB.select(t, 'id')).map(r => r.id));
    const existingGroups = await DB.select('groups', 'id, number');
    const report = TABLES.map(t => { const rows = b.data[t] || []; const over = rows.filter(r => current[t].has(r.id)).length; return { t, n: rows.length, over, add: rows.length - over }; });
    const dupGroups = (b.data.groups || []).filter(g => !current.groups.has(g.id) && existingGroups.some(x => x.number === g.number)).map(g => g.number);
    const ok = await TA.dialog({ title: 'Restore from backup', wide: true,
      body: `<p>Backup from <b>${esc(new Date(b.exported_at).toLocaleString('en-GB'))}</b> · format v${b.version}</p>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th class="num">In file</th><th class="num">New</th><th class="num">Will overwrite</th></tr></thead><tbody>
          ${report.map(x => `<tr><td>${x.t}</td><td class="num">${x.n}</td><td class="num">${x.add}</td><td class="num">${x.over ? `<b style="color:var(--amber)">${x.over}</b>` : 0}</td></tr>`).join('')}</tbody></table></div>
        ${dupGroups.length ? `<p class="pill warn" style="margin-top:10px">Conflicts: groups ${dupGroups.map(esc).join(', ')} already exist with other IDs — these groups and their data will be skipped.</p>` : ''}
        <label class="chk" style="margin-top:12px"><input type="checkbox" id="ow"> I understand that existing records with the same ID will be overwritten</label>
        <p class="help" style="margin-top:6px">Токени доступу та сесії учнів у резервну копію не входять — після відновлення згенеруйте нові посилання.</p>`,
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Restore', kind: 'primary', fn: root => { if (!root.querySelector('#ow').checked && report.some(x => x.over)) { TA.toast('Confirm overwriting first'); return false; } return true; } }] });
    if (!ok) return;
    const skipG = new Set((b.data.groups || []).filter(g => dupGroups.includes(g.number)).map(g => g.id));
    const me = TA.me.teacher_id;
    const fix = (t, r) => {
      const x = { ...r };
      if ('teacher_id' in x) x.teacher_id = me;
      if ('lesson_id' in x) x.lesson_id = mapLesson(x.lesson_id);
      ['starting_lesson_id', 'manual_next_lesson_id'].forEach(k => { if (k in x) x[k] = mapLesson(x[k]); });
      if (t === 'lesson_sessions') { delete x.restarted_from; }
      delete x.created_at; delete x.updated_at;
      return x;
    };
    try {
      let n = 0;
      for (const t of TABLES) {
        const rows = (b.data[t] || []).filter(r => !(r.group_id && skipG.has(r.group_id)) && !(t === 'groups' && skipG.has(r.id))).map(r => fix(t, r))
          .filter(r => !('lesson_id' in r) || r.lesson_id);
        for (let i = 0; i < rows.length; i += 200) { await DB.upsert(t, rows.slice(i, i + 200), 'id'); n += Math.min(200, rows.length - i); }
      }
      TA.invalidate(); TA.toast(`Restored ${n} records`, 'ok'); TA.rerender();
    } catch (e) { TA.fail(e, 'Restore stopped'); }
  }

  TA.views.settings = async (main) => {
    TA.crumbs([['Settings']]);
    const failed = JSON.parse(localStorage.getItem('ak_outbox_failed') || '[]');
    main.innerHTML = `<div class="vhead"><h1 class="dsp">Settings</h1></div>
      <div class="grid g2">
        <section class="card"><h3>Account</h3>
          <form id="acc" class="stack" style="margin-top:10px"><label class="f">Display name<input class="in" name="dn" maxlength="60" value="${esc(TA.me.display_name)}"></label>
            <button class="btn sm primary" type="submit" style="align-self:flex-start">Save</button></form>
          <div class="divider"></div>
          <form id="pw" class="stack"><label class="f">New password<input class="in" type="password" name="pw" minlength="8" autocomplete="new-password"></label>
            <button class="btn sm" type="submit" style="align-self:flex-start">Change password</button></form>
          <div class="divider"></div><button class="btn sm warn" type="button" id="out">${TA.icon('logout')} Log out</button></section>
        <section class="card"><h3>Presentation Mode</h3><p class="small muted">Під час Zoom Screen Sharing приховує приватні нотатки, персональну статистику, негативні оцінки, посилання для входу та адміністративні налаштування. Гаряча клавіша — <b>P</b>.</p>
          <button class="btn" type="button" id="pm">${document.body.classList.contains('present') ? 'Turn off' : 'Turn on'} Presentation Mode</button>
          <div class="divider"></div><h3>Sync</h3>
          <p class="small muted">Офлайн-зміни в черзі: <b>${DB.pending()}</b>${failed.length ? ` · не вдалося надіслати: <b>${failed.length}</b>` : ''}</p>
          <div class="row"><button class="btn sm" type="button" id="sync">Retry sync now</button>${failed.length ? '<button class="btn sm ghost" type="button" id="clrf">Clear failed list</button>' : ''}</div></section>
        <section class="card private"><h3>Export</h3><p class="small muted">CSV відкривається в Excel / Google Sheets.</p>
          <div class="row" style="margin-top:8px">${[['groups', 'Groups'], ['students', 'Students'], ['progress', 'Course progress'], ['attendance', 'Attendance'], ['practice', 'Practice results']].map(([k, l]) => `<button class="btn sm" type="button" data-csv="${k}">${TA.icon('download')} ${l}</button>`).join('')}</div>
          <p class="small muted" style="margin-top:10px">Персональні звіти — у розділі <a href="#/reports">Reports</a>.</p></section>
        <section class="card private"><h3>Backup & restore</h3><p class="small muted">JSON-копія ваших груп, учнів, прогресу, відвідуваності, результатів і нотаток. Ключі й активні токени не включаються.</p>
          <div class="row" style="margin-top:8px"><button class="btn sm primary" type="button" id="bk">${TA.icon('download')} Export Backup</button>
            <label class="btn sm">${TA.icon('upload')} Restore from backup<input type="file" accept="application/json,.json" id="rs" hidden></label></div>
          <p class="help" style="margin-top:8px">Перед відновленням показується попередній перегляд, дублікати й конфлікти; перезапис — лише після підтвердження.</p></section>
      </div>`;
    $('#acc').onsubmit = async e => { e.preventDefault(); try { await DB.update('teachers', { display_name: e.target.dn.value.trim() || TA.me.display_name }, { id: TA.me.teacher_id }); TA.me.display_name = e.target.dn.value.trim(); TA.toast('Saved', 'ok'); } catch (x) { TA.fail(x); } };
    $('#pw').onsubmit = async e => { e.preventDefault(); if ((e.target.pw.value || '').length < 8) return TA.toast('At least 8 characters'); try { await DB.auth.updatePassword(e.target.pw.value); e.target.reset(); TA.toast('Password changed', 'ok'); } catch (x) { TA.fail(x); } };
    $('#out').onclick = () => $('#logout').click();
    $('#pm').onclick = () => { TA.setPresent(!document.body.classList.contains('present')); TA.rerender(); };
    $('#sync').onclick = async () => { await DB.flush(); TA.rerender(); };
    if ($('#clrf')) $('#clrf').onclick = () => { localStorage.removeItem('ak_outbox_failed'); TA.rerender(); };
    main.querySelectorAll('[data-csv]').forEach(b => b.onclick = async () => { try { await exportCsv(b.dataset.csv); } catch (e) { TA.fail(e); } });
    $('#bk').onclick = async () => { try { TA.download(`advanced-kids-backup-${stamp()}.json`, JSON.stringify(await collect(null), null, 1), 'application/json'); TA.toast('Backup exported', 'ok'); } catch (e) { TA.fail(e); } };
    $('#rs').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); };
  };
})();
