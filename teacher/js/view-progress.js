/* TEACHER · COURSE PROGRESS MANAGER: одна група, порівняння груп, Quick Progress Setup, Undo */
(function () {
  'use strict';
  const TA = window.TA, DB = window.AKDB, Core = window.AKCore, esc = TA.esc, $ = TA.$;
  const ACCESS = { locked: ['🔒', 'Locked'], practice: ['✎', 'Practice only'], full: ['✓', 'Full student access'], teacher: ['⛔', 'Teacher only'] };
  const accessPill = a => `<span class="pill ${a === 'full' ? 'ok' : a === 'practice' ? 'warn' : ''}" title="Student access: ${ACCESS[a][1]}">${ACCESS[a][0]} <span class="hide-sm">${ACCESS[a][1]}</span></span>`;

  /* дія зі статусом + тост з Undo */
  TA.setStatus = async (gid, ids, status, opts = {}) => {
    const res = await Core.updateLessonProgress(gid, ids, status, opts);
    delete TA.cache.summary[gid]; TA.cache.dash = null;
    if (res.changed && !opts.silent) TA.toast(`${res.changed} lesson${res.changed > 1 ? 's' : ''} updated`, 'ok', { label: 'Undo', fn: async () => { await Core.undoProgress(res.batch_id); delete TA.cache.summary[gid]; TA.toast('Change undone', 'ok'); TA.rerender(); } });
    return res;
  };

  /* ═════════ SINGLE GROUP VIEW ═════════ */
  TA.groupTabs.progress = async (el, g, r) => {
    const s = await TA.summary(g.id, true);
    const last = await DB.rpc('teacher_last_batch', { p_group: g.id });
    const units = [...new Map(s.lessons.map(l => [l.unit, l.unit_title])).entries()];
    const open = TA.cache.openUnits = TA.cache.openUnits || {};
    const nx = s.next || {};
    const filt = (r && r.q.get('show')) || 'all';
    el.innerHTML = `
      <section class="card" style="margin-bottom:14px; --accent:${g.color}">
        <div class="prog-head"><div><span class="kicker">Group ${esc(g.number)} · ${esc(window.AK_CONFIG.COURSE_TITLE)}</span>
          <div class="big">${s.completed} of ${s.total} lessons completed</div>
          <div class="muted">${(+s.percent).toFixed(s.percent % 1 ? 1 : 0)}% Course Progress</div></div>
          <div class="row"><button class="btn primary" type="button" id="qps">Quick Progress Setup</button>
          ${last ? `<button class="btn" type="button" id="undoLast" title="Undo: ${last.count} lesson(s), ${esc(last.source)}">${TA.icon('undo')} Undo last change</button>` : ''}</div></div>
        <div class="bar" style="margin:12px 0" role="progressbar" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${s.percent}%"></i></div>
        <div class="counts"><span class="pill st-completed">✓ Completed ${s.completed}</span><span class="pill st-in_progress">◐ In progress ${s.in_progress}</span>
          <span class="pill st-not_started">○ Not started ${s.not_started}</span><span class="pill st-skipped">⤼ Skipped ${s.skipped}</span><span class="pill st-revision">↻ Needs revision ${s.needs_revision}</span></div>
      </section>
      ${nx.reason === 'course_completed' ? `<div class="card" style="margin-bottom:14px; text-align:center"><h2 class="dsp" style="font-size:40px; color:var(--mint)">Course Completed!</h2></div>` :
        `<div class="row" style="margin-bottom:12px"><span>Next lesson: <b>L${nx.number} — ${esc(nx.title)}</b></span>
          <span class="pill st-next">${{ manual: 'chosen by you', session: 'unfinished session', auto: 'automatic' }[nx.reason] || ''}</span>
          ${nx.manual_ignored ? '<span class="pill warn" title="Ручно обраний урок уже завершено, тому рекомендація повернулась до автоматичної">manual choice completed → auto</span>' : ''}
          <button class="btn sm ghost" type="button" id="chgNext">Change</button></div>`}
      ${s.gaps.length ? `<div class="gap-warn" role="alert"><b>Gap in the course:</b> ${s.gaps.map(x => `Lesson ${x.number}`).join(', ')} ${s.gaps.length > 1 ? 'are' : 'is'} not marked, but later lessons are completed.
        <div class="row" style="margin-top:8px">${s.gaps.slice(0, 3).map(x => `<button class="btn xs" type="button" data-goto="${x.id}">Go to Lesson ${x.number}</button><button class="btn xs" type="button" data-skip="${x.id}">Mark ${x.number} as Skipped</button>`).join('')}
          ${nx.lesson_id && nx.reason === 'auto' ? `<button class="btn xs" type="button" id="keepNext">Set next lesson manually…</button>` : ''}</div></div>` : ''}
      <div class="row" style="margin-bottom:12px"><input class="in" type="search" id="pq" placeholder="Search lessons…" aria-label="Search lessons" style="max-width:260px">
        <div class="seg" role="group" aria-label="Filter">${[['all', 'All'], ['done', 'Completed only'], ['todo', 'Incomplete only']].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filt === k}">${l}</button>`).join('')}</div>
        <button class="btn sm ghost" type="button" id="expAll">Expand all</button><button class="btn sm ghost" type="button" id="colAll">Collapse all</button></div>
      <div id="units"></div>`;

    const drawUnits = () => {
      const q = ($('#pq').value || '').toLowerCase(), f = el.querySelector('.seg [aria-pressed="true"]').dataset.f;
      $('#units').innerHTML = units.map(([u, ut]) => {
        const ls = s.lessons.filter(l => l.unit === u && (!q || (l.number + ' ' + l.title).toLowerCase().includes(q))
          && (f === 'all' || (f === 'done' ? l.status === 'completed' : l.status !== 'completed')));
        if (!ls.length) return '';
        const all = s.lessons.filter(l => l.unit === u), done = all.filter(l => l.status === 'completed').length;
        const isOpen = q || f !== 'all' || (open[g.id + ':' + u] ?? all.some(l => l.is_next || l.status === 'in_progress'));
        return `<div class="unit-block"><button class="unit-h" type="button" data-u="${u}" aria-expanded="${!!isOpen}">${TA.icon('chev', 'chev')}<b>${esc(TA.unitLabel(u, ut, all))}</b><span class="pill">${done}/${all.length}</span></button>
          <div ${isOpen ? '' : 'hidden'}>${ls.map(l => `<div class="lrow ${l.is_next ? 'is-next' : ''}" id="lr-${l.id}">
            <input type="checkbox" data-chk="${l.id}" ${l.status === 'completed' ? 'checked' : ''} aria-label="Lesson ${l.number} completed">
            <span class="no">L${String(l.number).padStart(2, '0')}</span>
            <div class="ti"><b>${esc(l.title)}</b><span>${esc(TA.lessonNote(l))}${l.completed_on ? ' · ' + TA.date(l.completed_on) : l.status === 'completed' ? ' · date unknown' : ''}${l.source === 'bulk_import' ? ' · imported' : ''}</span></div>
            <span class="row" style="gap:4px">${TA.statusPill(l.status)}${l.needs_revision ? '<span class="pill st-revision">↻ Needs revision</span>' : ''}${l.is_next ? '<span class="pill st-next">→ Next</span>' : ''}</span>
            <span class="hide-sm">${accessPill(l.access)}</span>
            <span class="row" style="gap:2px; flex-wrap:nowrap">${l.page_url ? `<a class="ib hide-sm" href="../${esc(l.page_url)}" target="_blank" rel="noopener" title="Open lesson" aria-label="Open lesson ${l.number}">${TA.icon('play')}</a>` : ''}
              <span><button class="ib" type="button" data-lm="${l.id}" aria-label="Options for lesson ${l.number}">${TA.icon('more')}</button></span></span></div>`).join('')}</div></div>`;
      }).join('') || '<div class="ghost"><h3>No lessons match</h3></div>';
      el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const k = g.id + ':' + b.dataset.u; open[k] = b.getAttribute('aria-expanded') !== 'true'; drawUnits(); });
      el.querySelectorAll('[data-chk]').forEach(c => c.onchange = async () => {
        c.disabled = true;
        try { await TA.setStatus(g.id, [c.dataset.chk], c.checked ? 'completed' : 'not_started'); TA.groupTabs.progress(el, g, r); }
        catch (e) { c.checked = !c.checked; c.disabled = false; TA.fail(e, 'Not saved'); }
      });
      el.querySelectorAll('[data-lm]').forEach(b => b.onclick = e => { e.stopPropagation(); lessonMenu(b, g, s.lessons.find(l => l.id === b.dataset.lm), () => TA.groupTabs.progress(el, g, r)); });
    };
    drawUnits();
    $('#pq').oninput = drawUnits;
    el.querySelectorAll('.seg [data-f]').forEach(b => b.onclick = () => { el.querySelectorAll('.seg [data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawUnits(); });
    $('#expAll').onclick = () => { units.forEach(([u]) => { open[g.id + ':' + u] = true; }); drawUnits(); };
    $('#colAll').onclick = () => { units.forEach(([u]) => { open[g.id + ':' + u] = false; }); drawUnits(); };
    $('#qps').onclick = () => TA.quickSetup(g.id, () => TA.groupTabs.progress(el, g, r));
    if ($('#undoLast')) $('#undoLast').onclick = async () => { try { const u = await Core.undoProgress(last.batch_id); delete TA.cache.summary[g.id]; TA.toast(`${u.restored} lesson(s) restored`, 'ok'); TA.groupTabs.progress(el, g, r); } catch (e) { TA.fail(e); } };
    if ($('#chgNext')) $('#chgNext').onclick = () => TA.changeNextLesson(g.id);
    if ($('#keepNext')) $('#keepNext').onclick = () => TA.changeNextLesson(g.id);
    el.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => { const l = s.lessons.find(x => x.id === b.dataset.goto); open[g.id + ':' + l.unit] = true; drawUnits();
      const row = $('#lr-' + l.id); row.scrollIntoView({ block: 'center', behavior: 'smooth' }); row.querySelector('input').focus(); });
    el.querySelectorAll('[data-skip]').forEach(b => b.onclick = async () => { try { await TA.setStatus(g.id, [b.dataset.skip], 'skipped'); TA.groupTabs.progress(el, g, r); } catch (e) { TA.fail(e); } });
  };

  function lessonMenu(btn, g, l, redraw) {
    const set = (st, o) => async () => { try { await TA.setStatus(g.id, [l.id], st, o || {}); redraw(); } catch (e) { TA.fail(e); } };
    const acc = a => async () => {
      try {
        if (a) await DB.upsert('lesson_access', [{ group_id: g.id, lesson_id: l.id, access: a }], 'group_id,lesson_id');
        else await DB.remove('lesson_access', { group_id: g.id, lesson_id: l.id });
        delete TA.cache.summary[g.id]; TA.toast('Student access updated', 'ok'); redraw();
      } catch (e) { TA.fail(e); }
    };
    TA.menu(btn, [
      { label: 'Mark as Completed', icon: 'check', fn: set('completed') },
      { label: 'Mark as In Progress', fn: set('in_progress') },
      { label: 'Mark as Not Started', fn: set('not_started') },
      { label: 'Mark as Skipped', fn: set('skipped') },
      { label: l.needs_revision ? 'Clear Needs Revision' : 'Mark as Needs Revision', fn: set(null, { needsRevision: !l.needs_revision }) },
      { label: 'Set completion date…', fn: async () => {
        const d = await TA.dialog({ title: `Lesson ${l.number} · completion date`, body: `<input class="in" type="date" id="cd" value="${l.completed_on || ''}"><p class="help" style="margin-top:8px">Дата фактичного проведення, якщо відома. Відвідуваність не створюється.</p>`,
          actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Save', kind: 'primary', fn: root => root.querySelector('#cd').value || false }] });
        if (d) set('completed', { completedOn: d })();
      } },
      { label: 'Set as next lesson', fn: async () => { await DB.rpc('teacher_set_next_lesson', { p_group: g.id, p_lesson: l.id }); delete TA.cache.summary[g.id]; TA.cache.dash = null; TA.toast('Next lesson set', 'ok'); redraw(); } },
      '-',
      { label: 'Access: default (by progress)', fn: acc(null) }, { label: 'Access: Locked', fn: acc('locked') }, { label: 'Access: Practice only', fn: acc('practice') },
      { label: 'Access: Full student access', fn: acc('full') }, { label: 'Access: Teacher only', fn: acc('teacher') },
      ...(l.page_url ? ['-', { label: 'Start this lesson', icon: 'play', fn: () => { location.hash = `#/launch?group=${g.id}&lesson=${l.number}`; } }] : [])
    ]);
  }

  /* ═════════ QUICK PROGRESS SETUP ═════════ */
  TA.quickSetup = async (gid, after) => {
    const d = await TA.dash();
    let s = await TA.summary(gid, true);
    const units = [...new Map(s.lessons.map(l => [l.unit, l.unit_title])).entries()];
    const body = `<div class="stack">
      <label class="f">Group<select class="in" id="qg">${d.groups.filter(g => g.status === 'active').map(g => `<option value="${g.id}" ${g.id === gid ? 'selected' : ''}>Group ${esc(g.number)}</option>`).join('')}</select></label>
      <div class="seg" id="qmode" role="group" aria-label="Selection">${[['upto', 'Mark all up to'], ['unit', 'Entire unit'], ['range', 'Range'], ['pick', 'Selected lessons']].map(([k, l], i) => `<button type="button" data-m="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>
      <div id="qsel"></div>
      <label class="f">Action<select class="in" id="qact"><option value="completed">Mark as Completed</option><option value="not_started">Mark as Not Started</option>
        <option value="skipped">Mark as Skipped</option><option value="rev_on">Mark as Needs Revision</option><option value="rev_off">Clear Needs Revision</option></select></label>
      <div id="qopts" class="stack" style="gap:6px">
        <label class="chk"><input type="checkbox" id="qinc" checked> Include selected lesson</label>
        <label class="chk"><input type="checkbox" id="qunlock" checked> Unlock available practice materials</label>
        <label class="chk"><input type="checkbox" id="qdate"> Set historical completion dates manually</label>
        <input class="in" type="date" id="qdv" hidden style="max-width:200px" aria-label="Completion date">
      </div>
      <div class="ghost" id="qprev" style="padding:14px"><span class="muted">Press <b>Preview Changes</b> to see how many lessons will change.</span></div>
      <p class="help">Історичне відмічання НЕ створює відвідуваність, оцінки, проведені заняття чи вивчені слова, і не ставить сьогоднішню дату.</p></div>`;
    let mode = 'upto', picked = new Set(), plan = null;
    const selHtml = () => {
      const opt = l => `<option value="${l.number}">${l.number}. ${esc(l.title)}</option>`;
      if (mode === 'upto') return `<label class="f">Mark all lessons up to<select class="in" id="qto">${s.lessons.map(opt).join('')}</select></label>`;
      if (mode === 'unit') return `<label class="f">Unit<select class="in" id="qunit">${units.map(([u, t]) => `<option value="${u}">${esc(TA.unitLabel(u, t, s.lessons.filter(l => l.unit === u)))}</option>`).join('')}</select></label>`;
      if (mode === 'range') return `<div class="grid g2"><label class="f">From<select class="in" id="qfrom">${s.lessons.map(opt).join('')}</select></label><label class="f">To<select class="in" id="qto">${s.lessons.map(opt).join('')}</select></label></div>`;
      return `<div class="row"><button class="btn xs" type="button" id="qall">Select All</button><button class="btn xs" type="button" id="qclr">Clear Selection</button><span class="small muted" id="qcnt">${picked.size} selected</span></div>
        <div class="tbl-wrap" style="max-height:240px; margin-top:8px; padding:6px 10px">${s.lessons.map(l => `<label class="chk" style="display:flex; padding:3px 0"><input type="checkbox" data-pk="${l.id}" ${picked.has(l.id) ? 'checked' : ''}> L${l.number} ${esc(l.title)} <span class="tiny dim">${TA.STATUS[l.status]}</span></label>`).join('')}</div>`;
    };
    const targets = root => {
      const n = id => +root.querySelector(id).value;
      if (mode === 'upto') { const to = n('#qto'), inc = root.querySelector('#qinc').checked; return s.lessons.filter(l => inc ? l.number <= to : l.number < to); }
      if (mode === 'unit') return s.lessons.filter(l => String(l.unit) === root.querySelector('#qunit').value);
      if (mode === 'range') { const a = n('#qfrom'), b = n('#qto'); return s.lessons.filter(l => l.number >= Math.min(a, b) && l.number <= Math.max(a, b)); }
      return s.lessons.filter(l => picked.has(l.id));
    };
    const compute = root => {
      const act = root.querySelector('#qact').value, list = targets(root);
      const changes = list.filter(l => act === 'rev_on' ? !l.needs_revision : act === 'rev_off' ? l.needs_revision : l.status !== act || (act === 'completed' && root.querySelector('#qdate').checked && root.querySelector('#qdv').value && l.completed_on !== root.querySelector('#qdv').value));
      plan = { act, ids: changes.map(l => l.id), list: changes };
      root.querySelector('#qprev').innerHTML = changes.length ? `<b>${changes.length} lesson${changes.length > 1 ? 's' : ''} will be changed</b> <span class="muted">(${list.length - changes.length} already in this state)</span>
        <div class="tiny dim" style="margin-top:6px">${changes.slice(0, 60).map(l => 'L' + l.number).join(', ')}${changes.length > 60 ? '…' : ''}</div>` : '<span class="muted">Nothing to change — these lessons are already in this state.</span>';
      return plan;
    };
    const bind = root => {
      root.querySelector('#qsel').innerHTML = selHtml();
      if (mode === 'upto') { const nx = s.next && s.next.number; const last = s.lessons.filter(l => l.status === 'completed').pop();
        root.querySelector('#qto').value = String((last && last.number) || (nx ? Math.max(1, nx - 1) : 1)); }
      root.querySelector('#qinc').closest('label').hidden = mode !== 'upto';
      root.querySelectorAll('[data-pk]').forEach(c => c.onchange = () => { c.checked ? picked.add(c.dataset.pk) : picked.delete(c.dataset.pk); root.querySelector('#qcnt').textContent = picked.size + ' selected'; plan = null; });
      if (root.querySelector('#qall')) root.querySelector('#qall').onclick = () => { s.lessons.forEach(l => picked.add(l.id)); bind(root); };
      if (root.querySelector('#qclr')) root.querySelector('#qclr').onclick = () => { picked.clear(); bind(root); };
      root.querySelectorAll('#qsel select').forEach(x => x.onchange = () => { plan = null; });
      plan = null;
    };
    const done = await TA.dialog({ title: 'Mark Lessons as Completed · Quick Progress Setup', wide: true, body,
      onOpen: root => {
        bind(root);
        root.querySelectorAll('#qmode [data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; root.querySelectorAll('#qmode [data-m]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); bind(root); });
        root.querySelector('#qdate').onchange = e => { root.querySelector('#qdv').hidden = !e.target.checked; plan = null; };
        root.querySelector('#qact').onchange = () => { plan = null; root.querySelector('#qopts').hidden = root.querySelector('#qact').value !== 'completed'; };
        root.querySelector('#qg').onchange = async e => { gid = e.target.value; s = await TA.summary(gid, true); picked.clear(); bind(root); };
      },
      actions: [{ label: 'Cancel', kind: 'ghost' }, { label: 'Preview Changes', kind: '', fn: root => { compute(root); return false; } },
        { label: 'Apply Changes', kind: 'primary', fn: async root => {
          const p = plan || compute(root);
          if (!p.ids.length) { TA.toast('Nothing to change'); return false; }
          if (p.ids.length > 5 && !(await TA.confirm('Apply changes?', `${p.ids.length} lessons will be changed in this group only. You can undo this action.`, 'Apply'))) return false;
          const date = root.querySelector('#qdate').checked ? root.querySelector('#qdv').value || null : null;
          const st = p.act === 'rev_on' || p.act === 'rev_off' ? null : p.act;
          const res = await TA.setStatus(gid, p.ids, st, { source: p.act === 'completed' ? 'bulk_import' : 'teacher_correction', completedOn: date,
            needsRevision: p.act === 'rev_on' ? true : p.act === 'rev_off' ? false : null });
          if (p.act === 'completed' && !root.querySelector('#qunlock').checked) {
            await DB.upsert('lesson_access', p.ids.map(id => ({ group_id: gid, lesson_id: id, access: 'locked' })), 'group_id,lesson_id');
          }
          return res;
        } }] });
    if (done && after) after();
  };

  /* ═════════ COMPARE GROUPS ═════════ */
  async function compare(el, r) {
    const d = await TA.dash(true);
    let groups = d.groups.filter(g => g.status === 'active');
    const sums = await Promise.all(groups.map(g => TA.summary(g.id, true)));
    const by = Object.fromEntries(groups.map((g, i) => [g.id, sums[i]]));
    const lessons = sums[0] ? sums[0].lessons : [];
    const units = [...new Map(lessons.map(l => [l.unit, l.unit_title])).entries()];
    const st = TA.cache.cmp = TA.cache.cmp || { q: '', unit: '', groups: [], show: 'all', dates: false, closed: {} };
    el.innerHTML = `<div class="row" style="margin-bottom:12px">
      <input class="in" type="search" id="cq" placeholder="Search lessons…" aria-label="Search lessons" style="max-width:220px" value="${esc(st.q)}">
      <select class="in" id="cu" aria-label="Filter by unit" style="width:auto"><option value="">All units</option>${units.map(([u, t]) => `<option value="${u}" ${String(st.unit) === String(u) ? 'selected' : ''}>${u == null ? esc(TA.unitLabel(u, t, lessons.filter(l => l.unit === u))) : 'Unit ' + u}</option>`).join('')}</select>
      <select class="in" id="cg" aria-label="Filter by group" style="width:auto"><option value="">All groups</option>${groups.map(g => `<option value="${g.id}" ${st.groups[0] === g.id ? 'selected' : ''}>Group ${esc(g.number)}</option>`).join('')}</select>
      <div class="seg" role="group" aria-label="Show">${[['all', 'All'], ['done', 'Completed only'], ['todo', 'Incomplete only']].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${st.show === k}">${l}</button>`).join('')}</div>
      <label class="chk small"><input type="checkbox" id="cd" ${st.dates ? 'checked' : ''}> Show completion dates</label>
      <button class="btn sm ghost" type="button" id="cexp">Expand all</button><button class="btn sm ghost" type="button" id="ccol">Collapse all</button></div>
      <div class="tbl-wrap" style="max-height:calc(100vh - 260px)"><table class="tbl cmp" id="ct"></table></div>
      <p class="help" style="margin-top:8px">Кожна галочка змінює прогрес лише своєї групи. Нові групи з'являються в таблиці автоматично.</p>`;
    const draw = () => {
      const gs = st.groups.length ? groups.filter(g => st.groups.includes(g.id)) : groups;
      const q = st.q.toLowerCase();
      const visible = lessons.filter(l => (!q || (l.number + ' ' + l.title).toLowerCase().includes(q)) && (!st.unit || String(l.unit) === String(st.unit)));
      const stateOf = (g, l) => by[g.id].lessons.find(x => x.id === l.id);
      const rowOk = l => st.show === 'all' || gs.some(g => { const x = stateOf(g, l); return st.show === 'done' ? x.status === 'completed' : x.status !== 'completed'; });
      let html = `<thead><tr><th class="lesson">Lesson</th>${gs.map(g => `<th class="c" style="border-bottom:3px solid ${g.color}">Group ${esc(g.number)}<br><span class="tiny dim">${by[g.id].completed}/${by[g.id].total} · ${Math.round(by[g.id].percent)}%</span></th>`).join('')}</tr></thead><tbody>`;
      units.forEach(([u, t]) => {
        const ls = visible.filter(l => l.unit === u && rowOk(l)); if (!ls.length) return;
        const closed = st.closed[u];
        html += `<tr class="unit"><td class="lesson" data-cu="${u}" colspan="${gs.length + 1}" tabindex="0" role="button" aria-expanded="${!closed}">${closed ? '▸' : '▾'} ${esc(TA.unitLabel(u, t, lessons.filter(l => l.unit === u)))}</td></tr>`;
        if (closed) return;
        ls.forEach(l => {
          const anyNext = gs.some(g => stateOf(g, l).is_next);
          html += `<tr class="${anyNext ? 'next-any' : ''}"><td class="lesson">${l.number}. ${esc(l.title)}</td>${gs.map(g => { const x = stateOf(g, l);
            return `<td class="c"><input type="checkbox" data-g="${g.id}" data-l="${l.id}" ${x.status === 'completed' ? 'checked' : ''} aria-label="Group ${esc(g.number)}, lesson ${l.number}">
              ${x.status === 'skipped' ? '<span class="cdate">skipped</span>' : x.status === 'in_progress' ? '<span class="cdate">in progress</span>' : ''}
              ${x.is_next ? '<span class="nx">NEXT</span>' : ''}${st.dates && x.completed_on ? `<span class="cdate">${TA.date(x.completed_on, { weekday: undefined })}</span>` : ''}</td>`; }).join('')}</tr>`;
        });
      });
      $('#ct').innerHTML = html + '</tbody>';
      el.querySelectorAll('[data-cu]').forEach(c => { const t = () => { st.closed[c.dataset.cu] = !st.closed[c.dataset.cu]; draw(); }; c.onclick = t; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } }; });
      el.querySelectorAll('input[data-g]').forEach(c => c.onchange = async () => {
        c.disabled = true;
        try { await TA.setStatus(c.dataset.g, [c.dataset.l], c.checked ? 'completed' : 'not_started'); by[c.dataset.g] = await TA.summary(c.dataset.g, true); draw(); }
        catch (e) { c.checked = !c.checked; c.disabled = false; TA.fail(e, 'Not saved'); }
      });
    };
    $('#cq').oninput = e => { st.q = e.target.value; draw(); };
    $('#cu').onchange = e => { st.unit = e.target.value; draw(); };
    $('#cg').onchange = e => { st.groups = e.target.value ? [e.target.value] : []; draw(); };
    $('#cd').onchange = e => { st.dates = e.target.checked; draw(); };
    el.querySelectorAll('.seg [data-f]').forEach(b => b.onclick = () => { st.show = b.dataset.f; el.querySelectorAll('.seg [data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
    $('#cexp').onclick = () => { st.closed = {}; draw(); };
    $('#ccol').onclick = () => { units.forEach(([u]) => { st.closed[u] = true; }); draw(); };
    if (!groups.length) el.innerHTML = '<div class="ghost"><h3>No active groups</h3></div>'; else draw();
  }

  TA.views.progress = async (main, r) => {
    TA.crumbs([['Course Progress']]);
    const d = await TA.dash();
    const groups = d.groups.filter(g => g.status === 'active');
    const mode = r.q.get('mode') || 'single';
    const gid = r.q.get('group') || (TA.upcoming(groups) || {}).g?.id || (groups[0] && groups[0].id);
    main.innerHTML = `<div class="vhead"><h1 class="dsp">Course Progress</h1>
      <div class="tools"><div class="seg" role="group" aria-label="View"><a class="btn sm ${mode === 'single' ? '' : 'ghost'}" href="#/progress?mode=single${gid ? '&group=' + gid : ''}" aria-pressed="${mode === 'single'}">Single Group</a>
        <a class="btn sm ${mode === 'compare' ? '' : 'ghost'}" href="#/progress?mode=compare" aria-pressed="${mode === 'compare'}">Compare Groups</a></div>
      <button class="btn primary sm" type="button" id="qps2">Quick Progress Setup</button></div></div>
      ${mode === 'single' ? `<div class="gpick" style="margin-bottom:16px">${groups.map(g => `<button type="button" data-pg="${g.id}" class="${g.id === gid ? 'on' : ''}" style="--gc:${g.color}; min-height:auto; padding:12px 16px"><b style="font-size:22px">Group ${esc(g.number)}</b><span class="small muted">${g.completed}/${g.total} lessons</span></button>`).join('')}</div>` : ''}
      <div id="pv"></div>`;
    main.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { location.hash = '#/progress?mode=single&group=' + b.dataset.pg; });
    $('#qps2').onclick = () => TA.quickSetup(gid, () => TA.rerender());
    if (!groups.length) { $('#pv').innerHTML = '<div class="ghost"><h3>No active groups</h3><p>Створіть групу в «My Groups».</p></div>'; return; }
    if (mode === 'compare') return compare($('#pv'), r);
    const g = groups.find(x => x.id === gid) || groups[0];
    return TA.groupTabs.progress($('#pv'), g, r);
  };
})();
