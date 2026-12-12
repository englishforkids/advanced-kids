/* TEACHER · ATTENDANCE MANAGER — електронний журнал (лише фактично проведені заняття) */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, esc = TA.esc, $ = TA.$;
  const MARK = { present: ['P', 'Present'], absent: ['A', 'Absent'], late: ['L', 'Late'], excused: ['E', 'Excused'] };

  TA.views.attendance = async (main, r) => {
    TA.crumbs([['Attendance']]);
    const d = await TA.dash();
    const groups = d.groups;
    const gid = r.q.get('group') || (groups.find(g => g.status === 'active') || groups[0] || {}).id;
    if (!gid) { main.innerHTML = '<div class="ghost"><h3>No groups yet</h3></div>'; return; }
    const g = groups.find(x => x.id === gid);
    const [sessions, att, members, lessons] = await Promise.all([
      DB.select('lesson_sessions', 'id, lesson_id, class_dates, status', { group_id: gid }),
      DB.select('attendance', 'id, session_id, student_id, class_date, status', { group_id: gid }),
      DB.select('group_members', 'student_id, joined_on, left_on, sort_order', { group_id: gid }, { order: 'sort_order' }),
      DB.select('lessons', 'id, number, title')]);
    const studs = members.length ? await DB.select('students', 'id, name, display_name, avatar, status', { id: [...new Set(members.map(m => m.student_id))] }) : [];
    const lessonOf = new Map(lessons.map(l => [l.id, l]));
    const sById = new Map(studs.map(s => [s.id, s]));
    // стовпці = фактичні дати занять (сесія × дата)
    let cols = [];
    sessions.filter(s => s.status !== 'abandoned' || att.some(a => a.session_id === s.id)).forEach(s => (s.class_dates || []).forEach(dt => cols.push({ session: s.id, date: String(dt).slice(0, 10), lesson: lessonOf.get(s.lesson_id) })));
    att.forEach(a => { a.class_date = String(a.class_date).slice(0, 10); });
    cols.sort((a, b) => a.date.localeCompare(b.date));
    const f = { month: r.q.get('month') || '', from: r.q.get('from') || '', to: r.q.get('to') || '', student: r.q.get('student') || '' };
    cols = cols.filter(c => (!f.month || c.date.startsWith(f.month)) && (!f.from || c.date >= f.from) && (!f.to || c.date <= f.to));
    const months = [...new Set(sessions.flatMap(s => s.class_dates || []).map(x => String(x).slice(0, 7)))].sort().reverse();
    const rows = members.filter(m => !f.student || m.student_id === f.student).map(m => ({ m, s: sById.get(m.student_id) })).filter(x => x.s);
    const recOf = (sid, c) => att.find(a => a.student_id === sid && a.session_id === c.session && a.class_date === c.date);
    const inRange = (m, c) => c.date >= m.joined_on && (!m.left_on || c.date <= m.left_on);

    const statsFor = (m) => { const recs = cols.filter(c => inRange(m, c)).map(c => recOf(m.student_id, c)).filter(Boolean);
      const att2 = recs.filter(x => x.status === 'present' || x.status === 'late').length;
      return { att: att2, miss: recs.filter(x => x.status === 'absent' || x.status === 'excused').length, rate: recs.length ? Math.round(100 * att2 / recs.length) : null }; };

    main.innerHTML = `<div class="vhead"><h1 class="dsp">Attendance</h1><span class="sub">Group ${esc(g.number)} · ${cols.length} class${cols.length === 1 ? '' : 'es'} conducted</span>
      <div class="tools"><button class="btn sm" type="button" id="csv">${TA.icon('download')} Export CSV</button></div></div>
      <div class="row" style="margin-bottom:14px">
        <select class="in" id="fg" aria-label="Group" style="width:auto">${groups.map(x => `<option value="${x.id}" ${x.id === gid ? 'selected' : ''}>Group ${esc(x.number)}${x.status === 'archived' ? ' (archived)' : ''}</option>`).join('')}</select>
        <select class="in" id="fm" aria-label="Month" style="width:auto"><option value="">All months</option>${months.map(m => `<option ${m === f.month ? 'selected' : ''}>${m}</option>`).join('')}</select>
        <label class="small muted">From <input class="in" type="date" id="ff" value="${f.from}" style="width:auto"></label>
        <label class="small muted">To <input class="in" type="date" id="ft" value="${f.to}" style="width:auto"></label>
        <select class="in" id="fs" aria-label="Student" style="width:auto"><option value="">All students</option>${members.map(m => sById.get(m.student_id)).filter(Boolean).map(s => `<option value="${s.id}" ${s.id === f.student ? 'selected' : ''}>${esc(s.display_name || s.name)}</option>`).join('')}</select></div>
      ${!cols.length ? `<div class="ghost"><h3>No classes yet</h3><p>Журнал заповнюється автоматично, коли ви проводите уроки через Start Lesson. Відмічені галочками історичні уроки не створюють записів відвідуваності.</p></div>` :
      `<div class="tbl-wrap"><table class="tbl att"><thead><tr><th class="student">Student</th>
        ${cols.map(c => `<th class="c" title="${c.lesson ? 'Lesson ' + c.lesson.number + ' — ' + esc(c.lesson.title) : ''}">${esc(c.date.slice(5).replace('-', '.'))}<br><span class="tiny dim">L${c.lesson ? c.lesson.number : '?'}</span></th>`).join('')}
        <th class="num">Attended</th><th class="num">Missed</th><th class="num">%</th></tr></thead><tbody>
        ${rows.map(({ m, s }) => { const st = statsFor(m); return `<tr><td class="student"><span class="av">${esc(s.avatar)}</span> ${esc(s.display_name || s.name)}${m.left_on ? ' <span class="tiny dim">(left)</span>' : ''}</td>
          ${cols.map(c => { if (!inRange(m, c)) return '<td class="c"><span class="dim" title="Not in the group on this date">·</span></td>';
            const rec = recOf(m.student_id, c), k = rec ? rec.status : 'none';
            return `<td class="c"><button type="button" class="mark m-${k}" data-s="${s.id}" data-sess="${c.session}" data-d="${c.date}" title="${rec ? MARK[k][1] : 'No Record'} — click to edit" aria-label="${esc(s.display_name || s.name)}, ${c.date}: ${rec ? MARK[k][1] : 'No record'}">${rec ? MARK[k][0] : '–'}</button></td>`; }).join('')}
          <td class="num">${st.att}</td><td class="num">${st.miss}</td><td class="num"><b>${st.rate == null ? '—' : st.rate + '%'}</b></td></tr>`; }).join('')}
      </tbody></table></div><p class="help" style="margin-top:8px">P — Present · A — Absent · L — Late · E — Excused · – No Record · «·» — учень ще/вже не в групі (враховується дата приєднання).</p>`}`;

    const nav = (k, v) => { const q = new URLSearchParams({ group: $('#fg').value, month: $('#fm').value, from: $('#ff').value, to: $('#ft').value, student: $('#fs').value });
      if (k) q.set(k, v); [...q.keys()].forEach(x => { if (!q.get(x)) q.delete(x); }); location.hash = '#/attendance?' + q.toString(); };
    $('#fg').onchange = () => { location.hash = '#/attendance?group=' + $('#fg').value; };
    ['#fm', '#ff', '#ft', '#fs'].forEach(id => $(id).onchange = () => nav());
    main.querySelectorAll('.mark').forEach(b => b.onclick = async () => {
      const v = await TA.dialog({ title: 'Edit attendance', body: `<div class="seg" style="display:flex">${Object.entries(MARK).map(([k, [, l]]) => `<button type="button" data-v="${k}">${l}</button>`).join('')}</div>`,
        onOpen: (root, close) => root.querySelectorAll('[data-v]').forEach(x => x.onclick = () => close(x.dataset.v)) });
      if (!v) return;
      try { await DB.write('teacher_set_attendance', { p_session: b.dataset.sess, p_rows: [{ student_id: b.dataset.s, status: v }], p_class_date: b.dataset.d }); TA.rerender(); } catch (e) { TA.fail(e); }
    });
    if ($('#csv')) $('#csv').onclick = () => {
      const head = ['Student', ...cols.map(c => c.date + (c.lesson ? ' L' + c.lesson.number : '')), 'Attended', 'Missed', 'Attendance %'];
      const body = rows.map(({ m, s }) => { const st = statsFor(m); return [s.display_name || s.name, ...cols.map(c => !inRange(m, c) ? '' : (recOf(m.student_id, c) || {}).status || 'no record'), st.att, st.miss, st.rate == null ? '' : st.rate]; });
      TA.download(`attendance-group-${g.number}.csv`, TA.csv([head, ...body]), 'text/csv;charset=utf-8');
    };
  };
})();
