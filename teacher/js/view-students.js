/* TEACHER · учні: список, додавання, масове додавання, редагування, переведення,
   архів, посилання доступу (QR), профіль учня (індивідуальна аналітика, нотатки) */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, Core = window.AKCore, esc = TA.esc, $ = TA.$;

  const siteRoot = () => location.href.split('#')[0].replace(/teacher\/(index\.html)?(\?.*)?$/, '');
  TA.studentLink = token => siteRoot() + 'student/#activate=' + encodeURIComponent(token);

  /* ───────── таблиця учнів ───────── */
  function table(rows, opts = {}) {
    if (!rows.length) return `<div class="ghost"><h3>${opts.empty || 'No students yet'}</h3><p>Додайте учнів кнопкою «Add Student» або «Bulk Add». Ім'я та аватар — усе, що потрібно; e-mail і телефон не потрібні.</p></div>`;
    return `<div class="tbl-wrap"><table class="tbl" aria-label="Students"><thead><tr><th>Student</th>${opts.group ? '<th>Group</th>' : ''}
      <th class="num private">Attendance</th><th class="num">Lessons attended</th><th class="num private">Vocabulary</th><th class="num private">Grammar</th>
      <th class="num private">Practice · 30 d</th><th class="private">Last active</th><th>Profile</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
      ${rows.map(s => `<tr data-id="${s.id}">
        <td><div class="row" style="flex-wrap:nowrap"><span class="av">${esc(s.avatar)}</span><div><a href="#/student/${s.id}/overview"><b>${esc(s.display_name || s.name)}</b></a>
          ${s.display_name ? `<div class="tiny dim">${esc(s.name)}</div>` : ''}</div></div></td>
        ${opts.group ? `<td>${s.group ? `<span class="dot" style="background:${s.group.color}"></span> ${esc(s.group.number)}` : '<span class="dim">—</span>'}</td>` : ''}
        <td class="num private">${TA.pct(s.attendance)}</td><td class="num">${s.attended}</td>
        <td class="num private">${TA.pct(s.vocab_accuracy)}</td><td class="num private">${TA.pct(s.grammar_accuracy)}</td>
        <td class="num private">${s.practice_30d}</td><td class="private">${s.last_active ? TA.ago(s.last_active) : '<span class="dim">never</span>'}</td>
        <td>${s.status === 'archived' ? '<span class="pill">Archived</span>' : s.devices ? `<span class="pill ok">✓ Active · ${s.devices} device${s.devices > 1 ? 's' : ''}</span>`
          : s.link_pending ? '<span class="pill warn">Link sent</span>' : '<span class="pill">Not activated</span>'}</td>
        <td><span><button class="ib" type="button" data-sm="${s.id}" aria-label="Actions for ${esc(s.display_name || s.name)}">${TA.icon('more')}</button></span></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  function bindTable(el, rows) {
    el.querySelectorAll('[data-sm]').forEach(b => b.onclick = e => { e.stopPropagation(); studentMenu(b, rows.find(r => r.id === b.dataset.sm)); });
  }
  function studentMenu(btn, s) {
    const go = tab => () => { location.hash = `#/student/${s.id}/${tab}`; };
    TA.menu(btn, [
      { label: 'View Profile', icon: 'students', fn: go('overview') },
      { label: 'Edit Student', icon: 'edit', fn: () => TA.studentForm(s) },
      { label: 'Change Avatar', icon: 'students', fn: () => TA.studentForm(s, 'avatar') },
      { label: 'View Progress', icon: 'progress', private: true, fn: go('vocabulary') },
      { label: 'View Attendance', icon: 'attendance', private: true, fn: go('attendance') },
      { label: 'View Practice History', icon: 'analytics', private: true, fn: go('practice') },
      { label: 'Add Teacher Note', icon: 'note', private: true, fn: () => TA.noteForm(s.id) },
      '-',
      { label: 'Generate Access Link', icon: 'link', private: true, fn: () => TA.accessDialog(s) },
      { label: 'Transfer to Another Group', icon: 'groups', fn: () => TA.transferForm(s) },
      s.status === 'archived' ? { label: 'Restore Student', icon: 'undo', fn: () => archive(s, false) } : { label: 'Archive Student', icon: 'archive', fn: () => archive(s, true) }
    ]);
  }
  async function archive(s, on) {
    if (on && !(await TA.confirm(`Archive ${esc(s.display_name || s.name)}?`, 'Учень зникне зі списків і не зможе увійти. Уся статистика збережеться, учня можна відновити.', 'Archive'))) return;
    try { await DB.rpc('teacher_set_student_status', { p_student: s.id, p_archived: on }); TA.invalidate(); TA.toast(on ? 'Student archived' : 'Student restored', 'ok'); TA.rerender(); } catch (e) { TA.fail(e); }
  }

  TA.groupTabs.students = async (el, g) => {
    const rows = await DB.rpc('teacher_students_overview', { p_group: g.id, p_include_archived: false });
    el.innerHTML = `<div class="row between" style="margin-bottom:12px"><span class="muted small">${rows.length} active student${rows.length === 1 ? '' : 's'}</span>
      <div class="row"><button class="btn sm" type="button" id="bulk">${TA.icon('plus')} Bulk Add Students</button>
      <button class="btn sm primary" type="button" id="add">${TA.icon('plus')} Add Student</button></div></div>${table(rows)}`;
    bindTable(el, rows);
    $('#add').onclick = () => TA.studentForm(null, null, g.id);
    $('#bulk').onclick = () => TA.bulkAdd(g);
  };

  TA.views.students = async (main, r) => {
    TA.crumbs([['All Students']]);
    const arch = r.q.get('archived') === '1';
    const [rows, d] = await Promise.all([DB.rpc('teacher_students_overview', { p_group: null, p_include_archived: arch }), TA.dash()]);
    main.innerHTML = `<div class="vhead"><h1 class="dsp">All Students</h1><span class="sub">${rows.filter(s => s.status === 'active').length} active</span>
      <div class="tools"><input class="in" type="search" id="sq" placeholder="Search students…" aria-label="Search students" style="width:220px">
        <select class="in" id="sg" aria-label="Filter by group" style="width:auto"><option value="">All groups</option>${d.groups.map(g => `<option value="${g.id}">Group ${esc(g.number)}</option>`).join('')}<option value="none">No group</option></select>
        <a class="btn sm ghost" href="#/students${arch ? '' : '?archived=1'}">${arch ? 'Hide archived' : 'Show archived'}</a>
        <button class="btn sm primary" type="button" id="add">${TA.icon('plus')} Add Student</button></div></div><div id="st"></div>`;
    const draw = () => {
      const q = $('#sq').value.toLowerCase(), gsel = $('#sg').value;
      const list = rows.filter(s => (!q || (s.name + ' ' + (s.display_name || '')).toLowerCase().includes(q))
        && (!gsel || (gsel === 'none' ? !s.group : s.group && s.group.id === gsel)));
      $('#st').innerHTML = table(list, { group: true, empty: 'No students found' }); bindTable($('#st'), list);
    };
    $('#sq').oninput = draw; $('#sg').onchange = draw; draw();
    $('#add').onclick = () => TA.studentForm(null, null, null);
  };

  /* ───────── додати / редагувати ───────── */
  TA.studentForm = async (s, focus, groupId) => {
    const d = await TA.dash();
    let avatar = s ? s.avatar : TA.AVATARS[Math.floor(Math.random() * 12)];
    const full = s ? (await DB.select('students', 'id, name, display_name, avatar, join_date, notes', { id: s.id }))[0] : null;
    const body = `<form id="sf" class="stack" novalidate>
      <div class="grid g2"><label class="f">Student name *<input class="in" name="name" required maxlength="40" value="${esc(full ? full.name : '')}" placeholder="Anna K."></label>
        <label class="f">Display name<input class="in" name="display" maxlength="40" value="${esc(full && full.display_name || '')}" placeholder="Anna"></label></div>
      ${s ? '' : `<div class="grid g2"><label class="f">Group<select class="in" name="group"><option value="">— No group —</option>${d.groups.filter(g => g.status === 'active').map(g => `<option value="${g.id}" ${g.id === groupId ? 'selected' : ''}>Group ${esc(g.number)}</option>`).join('')}</select></label>
        <label class="f">Join date<input class="in" type="date" name="join" value="${TA.today()}"></label></div>`}
      <div class="f"><span>Avatar</span><div class="avatars" id="avs">${TA.AVATARS.map(a => `<button type="button" data-a="${a}" aria-pressed="${a === avatar}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div></div>
      <label class="f private">Notes (private)<textarea class="in" name="notes" rows="2" maxlength="4000">${esc(full && full.notes || '')}</textarea></label>
      <p class="help">Не потрібні: e-mail, телефон, адреса чи дата народження. Однакові імена дозволені — учні розрізняються за ID.</p>
      <p class="err" id="sfErr" role="alert"></p></form>`;
    await TA.dialog({ title: s ? 'Edit Student' : 'Add Student', body,
      onOpen: root => {
        root.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { avatar = b.dataset.a; root.querySelectorAll('[data-a]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
        if (focus === 'avatar') root.querySelector('[data-a]').focus();
      },
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: s ? 'Save' : 'Add Student', kind: 'primary', fn: async root => {
        const f = root.querySelector('#sf'), err = root.querySelector('#sfErr');
        const name = f.name.value.replace(/\s+/g, ' ').trim();
        if (!name) { err.textContent = 'Student name is required.'; return false; }
        try {
          if (s) await DB.update('students', { name, display_name: f.display.value.trim() || null, avatar, notes: f.notes.value || null }, { id: s.id });
          else await DB.rpc('teacher_add_student', { p_group: f.group.value || null, p_name: name, p_display_name: f.display.value.trim() || null, p_avatar: avatar, p_join: f.join.value || null, p_notes: f.notes.value || null });
          TA.invalidate(); TA.toast(s ? 'Student saved' : `${name} added`, 'ok'); TA.rerender(); return true;
        } catch (e) { err.textContent = e.message; return false; }
      } }] });
  };

  /* ───────── масове додавання з Preview ───────── */
  TA.bulkAdd = async (g) => {
    const existing = (await DB.rpc('teacher_students_overview', { p_group: null, p_include_archived: false })).map(s => (s.display_name || s.name).toLowerCase());
    let rows = [];
    const preview = root => {
      const text = root.querySelector('#bl').value;
      rows = text.split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).map(name => ({ name }));
      const seen = {};
      rows.forEach(r => { const k = r.name.toLowerCase(); r.dupList = seen[k]; seen[k] = true; r.dupDb = existing.includes(k); });
      root.querySelector('#bp').innerHTML = rows.length ? `<p class="small muted">Preview · ${rows.length} student${rows.length > 1 ? 's' : ''} will be created. Імена можна виправити перед збереженням.</p>
        ${rows.map((r, i) => `<div class="r"><span class="no mono dim">${i + 1}</span><input class="in" data-i="${i}" value="${esc(r.name)}" maxlength="40" style="max-width:280px">
          ${r.dupList ? '<span class="pill warn">same name in this list</span>' : ''}${r.dupDb ? '<span class="pill warn">name already exists</span>' : ''}
          <button class="ib" type="button" data-del="${i}" aria-label="Remove">${TA.icon('x')}</button></div>`).join('')}
        <p class="help">Однакові імена НЕ об'єднуються — буде створено окремих учнів. Додайте ініціал (Anna K. / Anna M.), щоб їх розрізняти.</p>` : '';
      root.querySelectorAll('[data-i]').forEach(inp => inp.oninput = () => { rows[+inp.dataset.i].name = inp.value; });
      root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const lines = rows.map(r => r.name); lines.splice(+b.dataset.del, 1); root.querySelector('#bl').value = lines.join('\n'); preview(root); });
    };
    await TA.dialog({ title: `Bulk Add Students · Group ${esc(g.number)}`, wide: true,
      body: `<label class="f">Paste names — one per line<textarea class="in" id="bl" rows="6" placeholder="Anna&#10;Maksym&#10;Sofia&#10;Artem&#10;Danylo"></textarea></label>
        <div class="bulk-prev" id="bp" style="margin-top:12px"></div>`,
      onOpen: root => { root.querySelector('#bl').oninput = () => preview(root); },
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Create students', kind: 'primary', fn: async root => {
        const list = rows.map(r => ({ name: r.name.replace(/\s+/g, ' ').trim() })).filter(r => r.name);
        if (!list.length) { TA.toast('Paste at least one name'); return false; }
        const res = await DB.rpc('teacher_bulk_add_students', { p_group: g.id, p_rows: list });
        TA.invalidate(); TA.toast(`${res.created} students added`, 'ok'); TA.rerender(); return true;
      } }] });
  };

  /* ───────── переведення ───────── */
  TA.transferForm = async (s) => {
    const d = await TA.dash();
    const opts = d.groups.filter(g => g.status === 'active' && (!s.group || g.id !== s.group.id));
    if (!opts.length) return TA.toast('No other active groups');
    await TA.dialog({ title: `Transfer ${esc(s.display_name || s.name)}`,
      body: `<label class="f">New group<select class="in" id="tg">${opts.map(g => `<option value="${g.id}">Group ${esc(g.number)}</option>`).join('')}</select></label>
        <label class="f" style="margin-top:10px">Transfer date<input class="in" type="date" id="td" value="${TA.today()}"></label>
        <p class="help" style="margin-top:10px">Збережуться профіль, слова, практика, попередня відвідуваність та історія груп. Попередні заняття лишаються за групою, в якій відбулися. Прогрес груп не змінюється.</p>`,
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Transfer', kind: 'primary', fn: async root => {
        await DB.rpc('teacher_transfer_student', { p_student: s.id, p_to_group: root.querySelector('#tg').value, p_date: root.querySelector('#td').value || null });
        TA.invalidate(); TA.toast('Student transferred', 'ok'); TA.rerender(); return true; } }] });
  };

  /* ───────── нотатка ───────── */
  TA.NOTE_CATS = { general: 'General Notes', strengths: 'Strengths', improvement: 'Areas for Improvement', speaking: 'Speaking Skills', vocabulary: 'Vocabulary',
    grammar: 'Grammar', participation: 'Participation', homework: 'Homework or Practice', comments: 'Additional Comments' };
  TA.noteForm = async (studentId, cat) => {
    await TA.dialog({ title: 'Add Teacher Note', body: `<p class="help">Нотатки бачить лише викладач. У Presentation Mode вони приховані.</p>
      <label class="f">Category<select class="in" id="nc">${Object.entries(TA.NOTE_CATS).map(([k, v]) => `<option value="${k}" ${k === cat ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f" style="margin-top:10px">Note<textarea class="in" id="nb" rows="5" maxlength="8000"></textarea></label>`,
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Save note', kind: 'primary', fn: async root => {
        const body = root.querySelector('#nb').value.trim(); if (!body) { TA.toast('Write the note first'); return false; }
        await DB.insert('teacher_notes', [{ teacher_id: TA.me.teacher_id, student_id: studentId, category: root.querySelector('#nc').value, body }]);
        TA.toast('Note saved', 'ok'); TA.rerender(); return true; } }] });
  };

  /* ───────── посилання доступу ───────── */
  async function qrSvg(text) {
    if (!window.qrcode) await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2 });
  }
  TA.accessDialog = async (s) => {
    if (document.body.classList.contains('present')) {
      if (!(await TA.confirm('Presentation Mode is on', 'Персональні посилання приховані під час демонстрації екрана. Вимкнути Presentation Mode?', 'Turn off'))) return;
      TA.setPresent(false);
    }
    const name = esc(s.display_name || s.name);
    let link = null;
    const draw = (root) => {
      root.querySelector('#lk').innerHTML = link ? `<div class="linkbox"><span class="grow" id="lkText">${esc(link.url)}</span></div>
          <p class="help">Одноразове · діє до ${esc(new Date(link.expires_at).toLocaleString('en-GB', { timeZone: TA.tz }))}. Після активації посилання більше не працює.</p>
          <div class="row"><button class="btn sm primary" type="button" id="cp">${TA.icon('copy')} Copy Access Link</button><button class="btn sm" type="button" id="qrb">${TA.icon('qr')} Generate QR Code</button>
          <button class="btn sm ghost" type="button" id="regen">Regenerate Link</button></div><div id="qrBox" style="margin-top:12px"></div>`
        : `<p>Створіть персональне посилання та надішліть його учневі. Учень відкриє його на своєму пристрої, обере аватар і далі входитиме однією кнопкою «Continue as ${name}».</p>
           <button class="btn primary" type="button" id="gen">${TA.icon('link')} Generate Access Link</button>`;
      const gen = async () => { try { const r = await DB.rpc('teacher_create_access_link', { p_student: s.id, p_valid_hours: window.AK_CONFIG.ACCESS_LINK_HOURS || 168 });
        link = { url: TA.studentLink(r.token), expires_at: r.expires_at }; draw(root); TA.invalidate(); } catch (e) { TA.fail(e); } };
      if (root.querySelector('#gen')) root.querySelector('#gen').onclick = gen;
      if (root.querySelector('#regen')) root.querySelector('#regen').onclick = gen;
      if (root.querySelector('#cp')) root.querySelector('#cp').onclick = () => TA.copy(link.url, 'Access link copied');
      if (root.querySelector('#qrb')) root.querySelector('#qrb').onclick = async () => { try { root.querySelector('#qrBox').innerHTML = `<div class="qr">${await qrSvg(link.url)}</div>`; } catch (e) { TA.toast('QR library could not load — copy the link instead', 'bad'); } };
    };
    await TA.dialog({ title: `Access · ${name}`, body: `<div id="lk"></div><div class="divider"></div>
        <div class="row"><button class="btn sm warn" type="button" id="logoutAll">${TA.icon('logout')} Log Out All Devices</button>
        <button class="btn sm warn" type="button" id="revoke">Revoke Access</button></div>
        <p class="help" style="margin-top:8px">Log Out All Devices — завершує всі сесії учня. Revoke Access — також скасовує невикористане посилання.</p>`,
      onOpen: root => {
        draw(root);
        root.querySelector('#logoutAll').onclick = async () => { try { const n = await DB.rpc('teacher_revoke_access', { p_student: s.id, p_scope: 'devices' }); TA.toast(`${n} device session(s) closed`, 'ok'); TA.invalidate(); } catch (e) { TA.fail(e); } };
        root.querySelector('#revoke').onclick = async () => { try { await DB.rpc('teacher_revoke_access', { p_student: s.id, p_scope: 'all' }); link = null; draw(root); TA.toast('Access revoked', 'ok'); TA.invalidate(); } catch (e) { TA.fail(e); } };
      }, actions: [{ label: 'Done', kind: 'ghost', fn: () => { TA.rerender(); } }] });
  };

  /* ───────── профіль учня = Individual Analytics ───────── */
  const STABS = [['overview', 'Overview'], ['attendance', 'Attendance'], ['classroom', 'Classroom Performance'], ['vocabulary', 'Vocabulary'], ['grammar', 'Grammar'],
    ['practice', 'Independent Practice'], ['mistakes', 'Mistakes'], ['achievements', 'Achievements'], ['notes', 'Teacher Notes'], ['history', 'Progress History'], ['access', 'Access']];
  const NOT_ENOUGH = '<p class="muted">Not enough data yet.</p>';
  TA.ACH = { first_steps: '👣 First Steps', first_10_words: '🔟 First 10 Words', vocabulary_explorer: '🧭 Vocabulary Explorer', grammar_hero: '🦸 Grammar Hero',
    perfect_score: '💯 Perfect Score', streak_3: '🔥 Three-Day Streak', streak_7: '🔥 Seven-Day Streak', mistake_master: '🛠 Mistake Master',
    words_100_mastered: '🏆 100 Words Mastered', revision_champion: '🏅 Revision Champion' };

  TA.views.student = async (main, r) => {
    const sid = r.parts[1], tab = r.parts[2] || 'overview';
    const from = r.q.get('from'), to = r.q.get('to');
    const a = await Core.getStudentProgress(sid, from, to);
    const st = a.student;
    TA.crumbs([['All Students', '#/students'], [st.display_name || st.name]]);
    const g = st.group;
    main.innerHTML = `<div class="vhead"><span class="av lg">${esc(st.avatar)}</span><div><h1>${esc(st.display_name || st.name)}</h1>
      <span class="sub">${esc(st.name)} · ${g ? `<span class="dot" style="background:${g.color}"></span> Group ${esc(g.number)}` : 'No group'} · joined ${TA.date(st.join_date)}${st.status === 'archived' ? ' · archived' : ''}</span></div>
      <div class="tools private"><a class="btn sm" href="#/reports?student=${sid}">${TA.icon('reports')} Generate Progress Report</a>
        <button class="btn sm" type="button" id="note">${TA.icon('note')} Add note</button><button class="btn sm" type="button" id="acc">${TA.icon('link')} Access</button>
        <span><button class="btn sm ghost" type="button" id="more" aria-label="More">${TA.icon('more')}</button></span></div></div>
      <div class="private">
      <nav class="tabs">${STABS.map(([id, l]) => `<a href="#/student/${sid}/${id}" class="${tab === id ? 'on' : ''}">${l}</a>`).join('')}</nav>
      <div id="stab"></div></div>
      <div class="ghost present-flag">Особиста статистика прихована в Presentation Mode.</div>`;
    const row = { id: sid, name: st.name, display_name: st.display_name, avatar: st.avatar, status: st.status, group: g };
    $('#note').onclick = () => TA.noteForm(sid);
    $('#acc').onclick = () => TA.accessDialog(row);
    $('#more').onclick = e => { e.stopPropagation(); studentMenu($('#more'), row); };
    const el = $('#stab');
    const P = a.practice, A = a.attendance;
    const stat = (v, l) => `<div class="card stat"><b>${v == null ? '—' : v}</b><span>${l}</span></div>`;
    if (tab === 'overview') {
      el.innerHTML = `<div class="grid g4">${stat(A.attended, 'Lessons attended')}${stat(A.rate == null ? null : TA.pct(A.rate), 'Attendance')}${stat(P.sessions, 'Practice sessions')}
        ${stat(P.minutes + ' min', 'Practice time')}${stat(TA.pct(P.vocab_accuracy), 'Vocabulary accuracy')}${stat(TA.pct(P.grammar_accuracy), 'Grammar accuracy')}
        ${stat((a.vocabulary.by_status.mastered || 0), 'Words mastered')}${stat(((a.vocabulary.by_status.needs_practice || 0) + (a.vocabulary.by_status.difficult || 0)), 'Words needing practice')}</div>
        <div class="grid g2" style="margin-top:14px"><section class="card"><h3>Personal progress over time</h3>${a.timeline.length > 1 ? chart(a.timeline.map(t => ({ l: t.week.slice(5), v: t.accuracy }))) + '<p class="help" style="margin-top:24px">Accuracy per week (%)</p>' : NOT_ENOUGH}</section>
        <section class="card"><h3>Most frequent mistakes</h3>${a.mistakes.length ? `<div class="mini-list" style="margin-top:10px">${a.mistakes.slice(0, 5).map(m => `<div class="it"><div class="t"><b>${esc(m.correct_answer)}</b><span>${esc(m.question)} · ${m.wrong_count}×</span></div></div>`).join('')}</div>` : NOT_ENOUGH}
          <p class="small muted" style="margin-top:10px">Last active: ${P.last_active ? TA.ago(P.last_active) : 'never'}</p></section></div>`;
    } else if (tab === 'attendance') {
      el.innerHTML = A.records ? `<p>${A.attended} attended · ${A.missed} missed · <b>${TA.pct(A.rate)}</b></p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Lesson</th><th>Status</th></tr></thead><tbody>
        ${A.list.map(x => `<tr><td>${TA.date(x.date)}</td><td>L${x.lesson} ${esc(x.title)}</td><td><span class="pill ${x.status === 'present' ? 'ok' : x.status === 'late' ? 'warn' : x.status === 'absent' ? 'bad' : ''}">${x.status}</span></td></tr>`).join('')}</tbody></table></div>` : NOT_ENOUGH;
    } else if (tab === 'classroom') {
      const b = a.classroom.by_result; const tot = a.classroom.total;
      el.innerHTML = tot ? `<div class="grid g4">${['correct', 'with_help', 'incorrect', 'skipped'].map(k => stat(b[k] || 0, k.replace('_', ' '))).join('')}</div><p class="help" style="margin-top:10px">Усні відповіді під час уроків (окремо від самостійної практики й від прогресу групи).</p>` : NOT_ENOUGH;
    } else if (tab === 'vocabulary') {
      const bs = a.vocabulary.by_status;
      el.innerHTML = Object.keys(bs).length ? `<div class="grid g4">${['learning', 'needs_practice', 'difficult', 'mastered'].map(k => stat(bs[k] || 0, k.replace('_', ' '))).join('')}</div>
        <section class="card" style="margin-top:14px"><h3>Words needing practice</h3>${a.vocabulary.need_practice.length ? `<div class="row" style="margin-top:10px">${a.vocabulary.need_practice.map(w => `<span class="pill ${w.status === 'difficult' ? 'bad' : 'warn'}">${esc(w.word)} · ${TA.pct(w.current_accuracy)}</span>`).join('')}</div>` : NOT_ENOUGH}</section>` : NOT_ENOUGH;
    } else if (tab === 'grammar') {
      el.innerHTML = a.grammar.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Topic</th><th class="num">Answers</th><th class="num">Accuracy</th></tr></thead><tbody>
        ${a.grammar.map(x => `<tr><td>${esc(x.topic_code)}</td><td class="num">${x.attempts}</td><td class="num">${TA.pct(x.accuracy)}</td></tr>`).join('')}</tbody></table></div>` : NOT_ENOUGH;
    } else if (tab === 'practice') {
      const ps = await DB.select('practice_sessions', 'id, kind, exercise, answered, correct, xp_awarded, status, started_at, duration_sec', { student_id: sid }, { order: 'started_at desc', limit: 60 });
      el.innerHTML = ps.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Practice</th><th class="num">Score</th><th class="num">Time</th><th class="num">XP</th><th>Status</th></tr></thead><tbody>
        ${ps.map(p => `<tr><td>${TA.date(p.started_at, { hour: '2-digit', minute: '2-digit' })}</td><td>${esc(p.kind)}${p.exercise ? ' · ' + esc(p.exercise) : ''}</td><td class="num">${p.correct}/${p.answered}</td>
          <td class="num">${p.duration_sec ? Math.round(p.duration_sec / 60) + ' min' : '—'}</td><td class="num">${p.xp_awarded}</td><td>${p.status}</td></tr>`).join('')}</tbody></table></div>` : NOT_ENOUGH;
    } else if (tab === 'mistakes') {
      el.innerHTML = a.mistakes.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Question</th><th>Student answer</th><th>Correct answer</th><th class="num">Times</th><th>Status</th></tr></thead><tbody>
        ${a.mistakes.map(m => `<tr><td>${esc(m.question)}</td><td>${esc(m.student_answer || '—')}</td><td>${esc(m.correct_answer)}</td><td class="num">${m.wrong_count}</td><td>${m.status}</td></tr>`).join('')}</tbody></table></div>` : NOT_ENOUGH;
    } else if (tab === 'achievements') {
      el.innerHTML = `<p>Total XP: <b>${a.xp}</b></p>` + (a.achievements.length ? `<div class="row">${a.achievements.map(x => `<span class="pill ok">${esc(TA.ACH[x.code] || x.code)} · ${TA.date(x.earned_at)}</span>`).join('')}</div>` : NOT_ENOUGH);
    } else if (tab === 'notes') {
      el.innerHTML = `<div class="row" style="margin-bottom:10px">${Object.entries(TA.NOTE_CATS).map(([k, v]) => `<button class="btn xs" type="button" data-nc="${k}">${TA.icon('plus')} ${v}</button>`).join('')}</div>
        ${a.notes.length ? `<div class="stack">${a.notes.map(n => `<div class="card flat"><div class="row between"><span class="pill">${esc(TA.NOTE_CATS[n.category] || n.category)}</span><span class="tiny dim">${TA.date(n.created_at)}</span></div>
          <p style="margin-top:8px; white-space:pre-wrap">${esc(n.body)}</p><div class="row end"><button class="btn xs ghost" type="button" data-del="${n.id}">Delete</button></div></div>`).join('')}</div>` : '<p class="muted">No notes yet.</p>'}`;
      el.querySelectorAll('[data-nc]').forEach(b => b.onclick = () => TA.noteForm(sid, b.dataset.nc));
      el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (await TA.confirm('Delete note?', 'This cannot be undone.', 'Delete', true)) { await DB.remove('teacher_notes', { id: b.dataset.del }); TA.rerender(); } });
    } else if (tab === 'history') {
      el.innerHTML = `<section class="card"><h3>Group membership</h3><div class="mini-list" style="margin-top:10px">${st.history.map(h => `<div class="it"><div class="t"><b>Group ${esc(h.group)}</b><span>${TA.date(h.joined_on)} → ${h.left_on ? TA.date(h.left_on) : 'now'}</span></div></div>`).join('')}</div></section>
        <section class="card" style="margin-top:14px"><h3>Weekly practice</h3>${a.timeline.length ? `<div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>Week</th><th class="num">Answers</th><th class="num">Accuracy</th></tr></thead><tbody>${a.timeline.map(t => `<tr><td>${t.week}</td><td class="num">${t.answers}</td><td class="num">${TA.pct(t.accuracy)}</td></tr>`).join('')}</tbody></table></div>` : NOT_ENOUGH}</section>`;
    } else if (tab === 'access') {
      el.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn sm primary" type="button" id="acc2">${TA.icon('link')} Generate Access Link</button></div>
        ${a.devices.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Type</th><th>Created</th><th>Status</th><th>Last seen</th></tr></thead><tbody>${a.devices.map(dv => `<tr><td>${dv.kind === 'device' ? (dv.shared ? 'Shared device' : 'Device') + (dv.label ? ' · ' + esc(dv.label) : '') : 'Activation link'}</td>
          <td>${TA.date(dv.created_at)}</td><td>${dv.revoked_at ? 'revoked' : dv.kind === 'activation' ? (dv.used_at ? 'used' : new Date(dv.expires_at) < new Date() ? 'expired' : 'waiting') : new Date(dv.expires_at) < new Date() ? 'expired' : '<span class="pill ok">active</span>'}</td><td>${dv.last_seen_at ? TA.ago(dv.last_seen_at) : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No links or devices yet.</p>'}
        <div class="divider"></div><h3>Delete personal data</h3><p class="small muted">Повністю видаляє учня та всі його результати. Дію неможливо скасувати.</p><button class="btn sm warn" type="button" id="erase">Delete student data…</button>`;
      $('#acc2').onclick = () => TA.accessDialog(row);
      $('#erase').onclick = async () => {
        const ok = await TA.dialog({ title: 'Delete personal data', body: `<p>Щоб підтвердити, введіть повне ім'я учня: <b>${esc(st.name)}</b></p><input class="in" id="cn" autocomplete="off">`,
          actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Delete permanently', kind: 'warn', fn: async root => { await DB.rpc('teacher_delete_student_data', { p_student: sid, p_confirm_name: root.querySelector('#cn').value }); return true; } }] });
        if (ok) { TA.invalidate(); TA.toast('Student data deleted', 'ok'); location.hash = '#/students'; }
      };
    }
  };

  /* простий стовпчиковий графік */
  function chart(points) {
    const max = Math.max(1, ...points.map(p => +p.v || 0));
    return `<div class="chart" role="img" aria-label="Chart">${points.map(p => `<div class="b" style="height:${Math.max(4, Math.round(100 * (+p.v || 0) / max))}%" title="${esc(p.l)}: ${p.v}"><span>${esc(p.l)}</span></div>`).join('')}</div>`;
  }
  TA.chart = chart;
})();
