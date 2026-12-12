/* TEACHER · Practice Analytics (Group / Individual), статистика групи, Reports + Parent Feedback */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, Core = window.AKCore, esc = TA.esc, $ = TA.$;
  const NOT_ENOUGH = '<p class="muted">Not enough data yet.</p>';

  /* період: last7 | last28 | month | all | custom */
  TA.period = (key, from, to) => {
    const today = TA.today(); const d = n => { const x = new Date(today + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - n); return x.toISOString().slice(0, 10); };
    if (key === 'last7') return { from: d(6), to: today };
    if (key === 'last28') return { from: d(27), to: today };
    if (key === 'month') return { from: today.slice(0, 8) + '01', to: today };
    if (key === 'custom') return { from: from || null, to: to || null };
    return { from: null, to: null };
  };
  const PERIODS = [['last7', 'Last 7 Days'], ['last28', 'Last 4 Weeks'], ['month', 'Current Month'], ['all', 'All Time'], ['custom', 'Custom']];
  function periodBar(cur, from, to) {
    return `<div class="row" style="margin-bottom:14px"><div class="seg" role="group" aria-label="Period">${PERIODS.map(([k, l]) => `<button type="button" data-per="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>
      <span id="customBox" ${cur === 'custom' ? '' : 'hidden'}><input class="in" type="date" id="pf" value="${from || ''}" style="width:auto" aria-label="From"> – <input class="in" type="date" id="pt" value="${to || ''}" style="width:auto" aria-label="To"> <button class="btn sm" type="button" id="papply">Apply</button></span></div>`;
  }
  function bindPeriod(root, onChange) {
    root.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { if (b.dataset.per === 'custom') { root.querySelector('#customBox').hidden = false; root.querySelectorAll('[data-per]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); return; } onChange(b.dataset.per); });
    const ap = root.querySelector('#papply'); if (ap) ap.onclick = () => onChange('custom', root.querySelector('#pf').value, root.querySelector('#pt').value);
  }

  async function groupAnalytics(el, g, per, from, to) {
    const p = TA.period(per, from, to);
    const a = await DB.rpc('teacher_group_analytics', { p_group: g.id, p_from: p.from, p_to: p.to });
    const s = a.summary;
    const stat = (v, l, h) => `<div class="card stat"><b>${v == null ? '—' : v}</b><span>${l}</span>${h ? `<div class="help">${h}</div>` : ''}</div>`;
    const months = {}; a.weekly.forEach(w => { const m = w.week.slice(0, 7); months[m] = months[m] || { attempts: 0, classes: 0 }; months[m].attempts += +w.attempts; months[m].classes += +w.classes; });
    el.innerHTML = periodBar(per, from, to) + `
      <div class="grid g4">${stat(Math.round(s.percent) + '%', 'Course completion')}${stat(s.completed, 'Completed lessons', 'уроки курсу')}${stat(a.classes_conducted, 'Classes conducted', 'фактичні заняття за період')}
        ${stat(TA.pct(a.attendance_rate), 'Average attendance')}${stat(TA.pct(a.vocab_accuracy), 'Vocabulary accuracy')}${stat(TA.pct(a.grammar_accuracy), 'Grammar accuracy')}
        ${stat(a.practice_sessions + ' · ' + a.practice_students + '/' + a.members, 'Practice sessions · students')}${stat(a.practice_minutes + ' min', 'Total practice time')}</div>
      <div class="grid g2" style="margin-top:14px">
        <section class="card"><h3>Weekly activity</h3>${a.weekly.length ? TA.chart(a.weekly.map(w => ({ l: w.week.slice(5), v: +w.attempts + 10 * +w.classes }))) + '<p class="help" style="margin-top:26px">Practice answers + classes (×10) per week</p>' : NOT_ENOUGH}</section>
        <section class="card"><h3>Monthly progress</h3>${Object.keys(months).length ? `<div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>Month</th><th class="num">Classes</th><th class="num">Practice answers</th></tr></thead><tbody>
          ${Object.entries(months).map(([m, v]) => `<tr><td>${m}</td><td class="num">${v.classes}</td><td class="num">${v.attempts}</td></tr>`).join('')}</tbody></table></div>` : NOT_ENOUGH}</section>
        <section class="card"><h3>Most difficult words</h3>${a.difficult_words.length ? `<div class="mini-list" style="margin-top:10px">${a.difficult_words.map(w => `<div class="it"><div class="t"><b>${esc(w.word)}</b><span>${w.wrong} wrong of ${w.attempts}</span></div><span class="pill bad">${w.accuracy}%</span></div>`).join('')}</div>` : NOT_ENOUGH}</section>
        <section class="card"><h3>Most difficult grammar topics</h3>${a.difficult_grammar.length ? `<div class="mini-list" style="margin-top:10px">${a.difficult_grammar.map(w => `<div class="it"><div class="t"><b>${esc(w.topic)}</b><span>${w.attempts} answers</span></div><span class="pill warn">${w.accuracy}%</span></div>`).join('')}</div>` : NOT_ENOUGH}</section>
      </div>
      <section class="card" style="margin-top:14px"><h3>Students needing support</h3><p class="help">Відвідуваність нижче 70% або точність практики нижче 60% (від 10 відповідей). Відсутність даних не вважається низьким результатом.</p>
        ${a.support.length ? `<div class="mini-list" style="margin-top:10px">${a.support.map(x => `<a class="it" href="#/student/${x.id}/overview"><span class="av">${esc(x.avatar)}</span><div class="t"><b>${esc(x.name)}</b>
          <span>${x.attendance != null && x.attendance < 70 ? 'attendance ' + x.attendance + '% ' : ''}${x.answers >= 10 && x.accuracy < 60 ? '· accuracy ' + x.accuracy + '%' : ''}</span></div></a>`).join('')}</div>` : '<p class="muted" style="margin-top:8px">Nobody flagged for this period.</p>'}</section>`;
    bindPeriod(el, (k, f, t) => groupAnalytics(el, g, k, f, t));
  }
  TA.groupTabs.stats = async (el, g) => groupAnalytics(el, g, 'last28');

  TA.views.analytics = async (main, r) => {
    TA.crumbs([['Practice Analytics']]);
    const d = await TA.dash(); const groups = d.groups;
    const mode = r.q.get('mode') || 'group';
    const gid = r.q.get('group') || (groups.find(g => g.status === 'active') || groups[0] || {}).id;
    main.innerHTML = `<div class="vhead"><h1 class="dsp">Practice Analytics</h1>
      <div class="tools"><div class="seg" role="group"><a class="btn sm ${mode === 'group' ? '' : 'ghost'}" href="#/analytics?mode=group${gid ? '&group=' + gid : ''}" aria-pressed="${mode === 'group'}">Group Analytics</a>
        <a class="btn sm ${mode === 'individual' ? '' : 'ghost'}" href="#/analytics?mode=individual" aria-pressed="${mode === 'individual'}">Individual Analytics</a></div></div></div>
      <div class="ghost present-flag">Аналітика прихована в Presentation Mode.</div><div class="private" id="an"></div>`;
    const el = $('#an');
    if (!groups.length) { el.innerHTML = '<div class="ghost"><h3>No groups yet</h3></div>'; return; }
    if (mode === 'individual') {
      const rows = await DB.rpc('teacher_students_overview', { p_group: null, p_include_archived: false });
      el.innerHTML = rows.length ? `<div class="auto-grid">${rows.map(s => `<a class="card flat row" style="text-decoration:none" href="#/student/${s.id}/overview"><span class="av">${esc(s.avatar)}</span>
        <div class="grow"><b>${esc(s.display_name || s.name)}</b><div class="small muted">${s.group ? 'Group ' + esc(s.group.number) : 'No group'} · vocab ${TA.pct(s.vocab_accuracy)} · grammar ${TA.pct(s.grammar_accuracy)}</div></div>${TA.icon('chev')}</a>`).join('')}</div>` : '<div class="ghost"><h3>No students yet</h3></div>';
      return;
    }
    el.innerHTML = `<div class="row" style="margin-bottom:12px"><select class="in" id="ag" style="width:auto" aria-label="Group">${groups.map(g => `<option value="${g.id}" ${g.id === gid ? 'selected' : ''}>Group ${esc(g.number)}</option>`).join('')}</select></div><div id="ga"></div>`;
    $('#ag').onchange = e => { location.hash = '#/analytics?mode=group&group=' + e.target.value; };
    await groupAnalytics($('#ga'), groups.find(g => g.id === gid), 'last28');
  };

  /* ═════════ REPORTS + PARENT FEEDBACK (шаблони + реальні дані, без вигадок) ═════════ */
  function buildReport(a, notes, period, lang) {
    const st = a.student, name = st.display_name || st.name, P = a.practice, A = a.attendance, V = a.vocabulary.by_status;
    const topics = [...new Map(A.list.filter(x => x.status === 'present' || x.status === 'late').map(x => [x.lesson, x.title])).entries()].sort((x, y) => x[0] - y[0]);
    const byCat = c => notes.filter(n => n.category === c).map(n => n.body.trim());
    const per = `${period.from ? TA.date(period.from, { weekday: undefined }) : 'start'} – ${period.to ? TA.date(period.to, { weekday: undefined }) : 'today'}`;
    const mastered = V.mastered || 0, learning = (V.learning || 0) + (V.needs_practice || 0) + (V.difficult || 0);
    if (lang === 'en') {
      const L = [];
      L.push(`PROGRESS REPORT — ${name}`, `Group: ${st.group ? st.group.number : '—'} · Course: ${window.AK_CONFIG.COURSE_TITLE}`, `Reporting period: ${per}`, '');
      L.push(`Lessons attended: ${A.records ? `${A.attended} of ${A.records} recorded classes` : 'no attendance records in this period'}`);
      L.push(`Attendance: ${A.rate == null ? 'not enough data yet' : Math.round(A.rate) + '%'}`);
      L.push(`Topics covered: ${topics.length ? topics.map(([n, t]) => `L${n} ${t}`).join('; ') : 'not enough data yet'}`);
      L.push(`Vocabulary progress: ${mastered + learning ? `${mastered} words mastered, ${learning} words in progress; accuracy ${P.vocab_accuracy == null ? '—' : Math.round(P.vocab_accuracy) + '%'}` : 'not enough data yet'}`);
      L.push(`Grammar progress: ${a.grammar.length ? a.grammar.map(g => `${g.topic_code} ${g.accuracy}%`).join(', ') : 'not enough data yet'}`);
      L.push(`Independent practice: ${P.sessions ? `${P.sessions} sessions, ${P.minutes} min` : 'no independent practice yet'}`);
      if (byCat('strengths').length) L.push('', 'Strengths:', ...byCat('strengths').map(x => '• ' + x));
      if (byCat('improvement').length) L.push('', 'Areas for improvement:', ...byCat('improvement').map(x => '• ' + x));
      const rec = [];
      if (a.vocabulary.need_practice.length) rec.push(`Review these words: ${a.vocabulary.need_practice.slice(0, 6).map(w => w.word).join(', ')}.`);
      if (A.rate != null && A.rate < 80) rec.push('Try to attend every class — regular attendance makes a big difference.');
      if (!P.sessions) rec.push('Try 5–10 minutes of independent practice in the Practice Zone twice a week.');
      L.push('', 'Recommendations:', ...(rec.length ? rec.map(x => '• ' + x) : ['• Keep up the good work!']));
      const com = [...byCat('general'), ...byCat('comments'), ...byCat('speaking'), ...byCat('participation')];
      if (com.length) L.push('', 'Teacher comments:', ...com.map(x => '• ' + x));
      return L.join('\n');
    }
    // українська — повідомлення для батьків
    const L = [];
    L.push(`Доброго дня! Короткий підсумок навчання ${name} у курсі ${window.AK_CONFIG.COURSE_TITLE} (група ${st.group ? st.group.number : '—'}) за період ${per}.`, '');
    if (A.records) L.push(`📅 Відвідуваність: ${A.attended} з ${A.records} занять${A.rate != null ? ` (${Math.round(A.rate)}%)` : ''}.`);
    if (topics.length) L.push(`📚 Теми, які ми пройшли: ${topics.map(([n, t]) => `урок ${n} «${t}»`).join(', ')}.`);
    if (mastered + learning) L.push(`🔤 Лексика: ${mastered ? `${mastered} слів уже добре засвоєно` : 'слова ще в процесі вивчення'}${learning ? `, ${learning} — у процесі вивчення` : ''}${P.vocab_accuracy != null ? `; точність відповідей — ${Math.round(P.vocab_accuracy)}%` : ''}.`);
    if (a.grammar.length) L.push(`✏️ Граматика: ${a.grammar.map(g => `${g.topic_code} — ${g.accuracy}%`).join(', ')}.`);
    L.push(P.sessions ? `💪 Самостійна практика: ${P.sessions} тренувань, разом ${P.minutes} хв.` : `💪 Самостійна практика: поки не було тренувань у Practice Zone.`);
    if (byCat('strengths').length) L.push('', '🌟 Сильні сторони:', ...byCat('strengths').map(x => '• ' + x));
    if (byCat('improvement').length) L.push('', '🎯 Над чим попрацювати:', ...byCat('improvement').map(x => '• ' + x));
    const rec = [];
    if (a.vocabulary.need_practice.length) rec.push(`повторити слова: ${a.vocabulary.need_practice.slice(0, 6).map(w => w.word).join(', ')}`);
    if (!P.sessions) rec.push('2–3 рази на тиждень виділяти 5–10 хвилин на тренування в Practice Zone');
    if (A.rate != null && A.rate < 80) rec.push('за можливості не пропускати заняття');
    if (rec.length) L.push('', '📝 Рекомендації: ' + rec.join('; ') + '.');
    const com = [...byCat('general'), ...byCat('comments')];
    if (com.length) L.push('', ...com);
    if (!A.records && !P.sessions && !mastered && !learning) L.push('', 'Даних за цей період поки недостатньо для детального звіту.');
    L.push('', 'Дякую за підтримку! Якщо є запитання — звертайтеся.');
    return L.join('\n');
  }

  TA.views.reports = async (main, r) => {
    TA.crumbs([['Reports']]);
    const rows = await DB.rpc('teacher_students_overview', { p_group: null, p_include_archived: false });
    const sid = r.q.get('student') || (rows[0] && rows[0].id);
    const per = r.q.get('per') || 'last28';
    main.innerHTML = `<div class="vhead"><h1 class="dsp">Reports</h1><span class="sub">Progress reports & parent feedback · only real data</span>
      <div class="tools"><button class="btn sm" type="button" id="expAll">${TA.icon('download')} Export all students (CSV)</button></div></div>
      <div class="ghost present-flag">Звіти приховані в Presentation Mode.</div>
      <div class="private">${rows.length ? `<div class="row" style="margin-bottom:12px"><select class="in" id="rs" style="width:auto" aria-label="Student">${rows.map(s => `<option value="${s.id}" ${s.id === sid ? 'selected' : ''}>${esc(s.display_name || s.name)}${s.group ? ' · Group ' + esc(s.group.number) : ''}</option>`).join('')}</select></div>
      <div id="rp"></div>` : '<div class="ghost"><h3>No students yet</h3></div>'}</div>`;
    $('#expAll').onclick = () => TA.download('students-progress.csv', TA.csv([['Student', 'Group', 'Attendance %', 'Lessons attended', 'Vocabulary %', 'Grammar %', 'Practice sessions (30d)', 'Last active'],
      ...rows.map(s => [s.display_name || s.name, s.group ? s.group.number : '', s.attendance ?? '', s.attended, s.vocab_accuracy ?? '', s.grammar_accuracy ?? '', s.practice_30d, s.last_active || ''])]), 'text/csv;charset=utf-8');
    if (!rows.length) return;
    $('#rs').onchange = e => { location.hash = '#/reports?student=' + e.target.value; };
    const el = $('#rp');
    const render = async (k, f, t) => {
      const period = TA.period(k, f, t);
      const [a, notes] = await Promise.all([Core.getStudentProgress(sid, period.from, period.to), DB.select('teacher_notes', 'category, body, created_at', { student_id: sid }, { order: 'created_at desc' })]);
      const inPeriod = notes.filter(n => (!period.from || n.created_at.slice(0, 10) >= period.from) && (!period.to || n.created_at.slice(0, 10) <= period.to));
      el.innerHTML = periodBar(k, f, t) + `<div class="grid g2">
        <section class="card"><div class="row between"><h3>Progress Report</h3><span class="tiny dim">English</span></div>
          <textarea class="in report" id="rep" rows="18" style="margin-top:10px" aria-label="Progress report">${esc(buildReport(a, inPeriod, period, 'en'))}</textarea>
          <div class="row" style="margin-top:10px"><button class="btn sm" type="button" data-copy="rep">${TA.icon('copy')} Copy</button><button class="btn sm" type="button" data-exp="rep">${TA.icon('download')} Export Report</button><button class="btn sm ghost" type="button" data-print="rep">Print / PDF</button></div></section>
        <section class="card"><div class="row between"><h3>Parent Feedback</h3><span class="tiny dim">Українська</span></div>
          <textarea class="in report" id="fb" rows="18" style="margin-top:10px" aria-label="Parent feedback">${esc(buildReport(a, inPeriod, period, 'uk'))}</textarea>
          <div class="row" style="margin-top:10px"><button class="btn sm" type="button" id="regen">Generate Parent Feedback</button><button class="btn sm primary" type="button" data-copy="fb">${TA.icon('copy')} Copy Feedback</button>
            <button class="btn sm" type="button" data-exp="fb">${TA.icon('download')} Export</button><button class="btn sm ghost" type="button" id="saveNote">Save as note</button></div>
          <p class="help" style="margin-top:8px">Edit Feedback — просто редагуйте текст вище. Повідомлення ніколи не надсилається батькам автоматично. Шаблон використовує лише фактичну статистику та ваші нотатки (Strengths, Areas for Improvement, General, Comments).</p></section></div>`;
      bindPeriod(el, render);
      const nm = (a.student.display_name || a.student.name).replace(/[^\p{L}\p{N} _-]/gu, '');
      el.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => TA.copy($('#' + b.dataset.copy).value, 'Copied — paste it into your messenger'));
      el.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => TA.download(`${b.dataset.exp === 'rep' ? 'Progress report' : 'Parent feedback'} ${nm}.txt`, $('#' + b.dataset.exp).value));
      el.querySelectorAll('[data-print]').forEach(b => b.onclick = () => { const w = window.open('', '_blank'); if (!w) return TA.toast('Allow pop-ups to print', 'bad');
        w.document.write(`<!doctype html><meta charset="utf-8"><title>Progress report — ${esc(nm)}</title><style>body{font:15px/1.55 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;white-space:pre-wrap}</style>${esc($('#rep').value)}`);
        w.document.close(); w.focus(); w.print(); });
      $('#regen').onclick = () => { $('#fb').value = buildReport(a, inPeriod, period, 'uk'); TA.toast('Regenerated from current data'); };
      $('#saveNote').onclick = async () => { await DB.insert('teacher_notes', [{ teacher_id: TA.me.teacher_id, student_id: sid, category: 'report', body: $('#fb').value }]); TA.toast('Saved to teacher notes', 'ok'); };
    };
    await render(per);
  };
})();
