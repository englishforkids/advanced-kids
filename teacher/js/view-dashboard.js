/* TEACHER · Dashboard + Course Library */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, esc = TA.esc, $ = TA.$;
  const REG = window.AK_LESSON_REGISTRY || {};

  /* найближче заняття серед активних груп */
  TA.upcoming = (groups) => {
    let best = null;
    groups.filter(g => g.status === 'active').forEach(g => {
      const n = DB.nextClass(g.schedule, g.timezone);
      if (n && (!best || n.date < best.at)) best = { g, at: n.date, slot: n.slot };
    });
    return best;
  };
  TA.lessonUrl = (pageUrl, extra) => pageUrl ? '../' + pageUrl + (extra ? (pageUrl.includes('?') ? '&' : '?') + extra : '') : null;
  TA.integration = (n) => ({ engine: 'Full integration', config: 'Auto names', seed: 'Auto names', compatible: 'Compatible mode' }[(REG[n] || {}).model] || 'Not on site yet');

  TA.views.dashboard = async (main) => {
    TA.crumbs([['Dashboard']]);
    const d = await TA.dash(true);
    const name = (d.teacher.display_name || '').split(' ')[0];
    const today = new Intl.DateTimeFormat('en-GB', { timeZone: TA.tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    const groups = d.groups;
    const up = TA.upcoming(groups);
    const active = groups.filter(g => g.status === 'active');

    const upHtml = up ? (() => {
      const g = up.g, nx = g.next || {}, ses = g.active_session;
      const day = DB.fmtDate(up.at, g.timezone, { weekday: 'long' }), time = DB.fmtTime(up.at, g.timezone);
      const soon = (up.at - Date.now()) / 60000;
      return `<section class="card upcoming" style="--accent:${g.color}" aria-label="Upcoming class">
        <div><span class="kicker">${soon < 60 && soon > -45 ? 'Starting now' : 'Your next class'}</span>
          <div class="gnum" style="color:${g.color}">Group ${esc(g.number)}</div>
          <div class="when">${esc(day)} · ${esc(time)}</div>
          <div class="muted small">${esc(g.course)} · ${g.students} student${g.students === 1 ? '' : 's'}</div></div>
        <div class="next"><span class="kicker">${ses ? 'Unfinished lesson' : 'Next lesson'}</span>
          <h3>${ses ? `Lesson ${ses.lesson_number} — ${esc(ses.lesson_title)}` : nx.lesson_id ? `Lesson ${nx.number} — ${esc(nx.title)}` : 'Course completed!'}</h3>
          ${nx.reason === 'manual' && !ses ? '<p class="small muted">Chosen manually by you.</p>' : ''}
          <div class="row">
            ${ses ? `<a class="btn primary" href="#/launch?group=${g.id}&session=${ses.id}">${TA.icon('play')} Continue Lesson</a>`
                  : nx.lesson_id ? `<a class="btn primary" href="#/launch?group=${g.id}&lesson=${nx.number}">${TA.icon('play')} Start Lesson</a>` : ''}
            <a class="btn" href="#/group/${g.id}/students">View Group</a>
            <button class="btn ghost" type="button" data-change="${g.id}">Change Lesson</button>
          </div></div></section>`;
    })() : `<div class="ghost"><h3>No scheduled classes</h3><p>Додайте розклад групі або запустіть урок для будь-якої групи нижче.</p></div>`;

    main.innerHTML = `
      <div class="hello"><h1>Welcome back, ${esc(name)}!</h1><span class="muted">${esc(today)}</span></div>
      ${upHtml}
      <div class="grid g4" style="margin:18px 0">
        <div class="card stat"><b>${d.counts.active_groups}</b><span>Active groups</span></div>
        <div class="card stat"><b>${d.counts.active_students}</b><span>Active students</span></div>
        <div class="card stat"><b>${d.counts.classes_conducted}</b><span>Classes conducted</span></div>
        <div class="card stat"><b>${d.counts.active_learners_7d}</b><span>Students practised · 7 days <span class="dim">(${d.counts.practice_7d} answers)</span></span></div>
      </div>
      <div class="grid g2">
        <section class="card"><div class="row between"><h3>Start a lesson for any group</h3><a class="btn sm ghost" href="#/groups">All groups</a></div>
          <div class="mini-list" style="margin-top:12px">${active.length ? active.slice().sort((a, b) => new Date(b.opened_at || 0) - new Date(a.opened_at || 0)).map(g => `
            <div class="it" style="border-left:4px solid ${g.color}"><div class="t"><b>Group ${esc(g.number)}</b>
              <span>${esc(TA.schedText(g.schedule))} · ${g.completed}/${g.total} lessons${g.opened_at ? ' · opened ' + TA.ago(g.opened_at) : ''}</span></div>
              ${g.active_session ? `<a class="btn sm" href="#/launch?group=${g.id}&session=${g.active_session.id}">Continue</a>` : ''}
              <a class="btn sm primary" href="#/launch?group=${g.id}${g.next && g.next.number ? '&lesson=' + g.next.number : ''}">${TA.icon('play')} Start</a></div>`).join('')
            : '<p class="muted">No active groups yet. <a href="#/groups">Create a group</a>.</p>'}</div></section>
        <section class="card"><h3>Unfinished lessons</h3>
          <div class="mini-list" style="margin-top:12px">${d.unfinished.length ? d.unfinished.map(u => `
            <div class="it"><div class="t"><b>${u.group ? 'Group ' + esc(u.group) : 'Quick Session'} · Lesson ${u.lesson_number}</b>
              <span>${esc(u.lesson_title)} · ${u.status === 'paused' ? 'saved for later' : 'in progress'} · ${TA.ago(u.updated_at)}</span></div>
              <a class="btn sm" href="#/launch?${u.group_id ? 'group=' + u.group_id + '&' : ''}session=${u.id}">Continue</a></div>`).join('')
            : '<p class="muted">Немає незавершених уроків.</p>'}</div></section>
      </div>
      <section class="card private" style="margin-top:14px"><div class="row between"><h3>Latest practice results</h3><a class="btn sm ghost" href="#/analytics">Practice Analytics</a></div>
        ${d.recent_practice.length ? `<div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Student</th><th>Practice</th><th class="num">Score</th><th>When</th></tr></thead><tbody>
          ${d.recent_practice.map(p => `<tr><td><span class="av">${esc(p.avatar)}</span> <a href="#/student/${p.student_id}/overview">${esc(p.student)}</a></td>
            <td>${esc(p.kind)}</td><td class="num">${p.correct}/${p.answered}</td><td>${TA.ago(p.finished_at)}</td></tr>`).join('')}</tbody></table></div>`
          : '<p class="muted" style="margin-top:8px">Учні ще не виконували самостійних тренувань.</p>'}</section>`;

    main.querySelectorAll('[data-change]').forEach(b => b.onclick = () => TA.changeNextLesson(b.dataset.change));
  };

  /* Change Lesson — ручний вибір наступного уроку */
  TA.changeNextLesson = async (gid) => {
    const s = await TA.summary(gid, true);
    const val = await TA.dialog({ title: `Next lesson · Group ${esc(s.group.number)}`,
      body: `<label class="f">Lesson<select class="in" id="nl">
          <option value="">Automatic (first unfinished lesson)</option>
          ${s.lessons.map(l => `<option value="${l.id}" ${s.group.manual_next_lesson_id === l.id ? 'selected' : ''}>${l.number}. ${esc(l.title)} — ${TA.STATUS[l.status]}</option>`).join('')}
        </select></label><p class="help" style="margin-top:8px">Ручний вибір має пріоритет над автоматичною рекомендацією, доки урок не завершено.</p>`,
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Save', kind: 'primary', fn: b => b.querySelector('#nl').value || 'auto' }] });
    if (!val) return;
    try { await DB.rpc('teacher_set_next_lesson', { p_group: gid, p_lesson: val === 'auto' ? null : val }); TA.invalidate(); TA.toast('Next lesson updated', 'ok'); TA.rerender(); }
    catch (e) { TA.fail(e); }
  };

  /* ───────── Course Library ───────── */
  TA.views.library = async (main) => {
    TA.crumbs([['Course Library']]);
    const [lessons, units, d] = await Promise.all([
      DB.select('lessons', 'id, number, code, title, lesson_type, page_url, is_published, unit_id', {}, { order: 'number' }),
      DB.select('units', 'id, number, title', {}, { order: 'number' }), TA.dash()]);
    const groups = d.groups.filter(g => g.status === 'active');
    const draw = (q) => {
      const ql = (q || '').toLowerCase();
      const list = lessons.filter(l => !ql || (l.number + ' ' + l.title + ' ' + l.lesson_type).toLowerCase().includes(ql));
      /* останній блок (id: null) — уроки, які ще не розподілені по юнітах */
      $('#libList').innerHTML = [...units, { id: null, number: null }].map(u => {
        const ls = list.filter(l => l.unit_id === u.id); if (!ls.length) return '';
        return `<div class="unit-block"><div class="unit-h"><b>${esc(TA.unitLabel(u.number, u.title, lessons.filter(l => l.unit_id === u.id)))}</b><span class="pill">${ls.length} lessons</span></div>
          ${ls.map(l => `<div class="lrow" style="grid-template-columns:52px minmax(0,1fr) auto auto">
            <span class="no">L${String(l.number).padStart(2, '0')}</span>
            <div class="ti"><b>${esc(l.title)}</b><span>${l.page_url ? esc(l.lesson_type) + ' · ' + TA.integration(l.number) : esc(TA.lessonNote(l))}</span></div>
            ${l.page_url ? `<a class="btn sm ghost hide-sm" href="../${esc(l.page_url)}" target="_blank" rel="noopener">Open</a>` : `<span class="pill hide-sm">${TA.lessonStatus(l)}</span>`}
            ${l.page_url && groups.length ? `<a class="btn sm" href="#/launch?lesson=${l.number}">${TA.icon('play')} Start</a>` : '<span></span>'}</div>`).join('')}</div>`;
      }).join('') || '<div class="ghost"><h3>No lessons found</h3></div>';
    };
    main.innerHTML = `<div class="vhead"><h1 class="dsp">Course Library</h1><span class="sub">Advanced Kids 2.0 · ${lessons.length} lessons · ${lessons.filter(l => l.page_url).length} published on the site</span>
      <div class="tools"><input class="in" type="search" id="libQ" placeholder="Search lessons…" aria-label="Search lessons" style="width:240px"></div></div>
      <p class="help" style="margin:-8px 0 16px">Нові уроки з <code>study/data/course.js</code> і списку <code>LESSONS</code> на головній додаються сюди автоматично після входу.</p>
      <div id="libList"></div>`;
    draw('');
    $('#libQ').oninput = e => draw(e.target.value);
  };
})();
