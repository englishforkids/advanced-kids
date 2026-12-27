/* ═══════════════════════════════════════════════════════════════════════════
   STUDENT MODE · вхід без пароля, кабінет учня, уроки, словник, помилки, досягнення
   Учень бачить лише себе: усі дані — з RPC student_* (сервер перевіряє device-токен).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const DB = window.AKDB, Core = window.AKCore, CFG = window.AK_CONFIG;
  const SA = window.SA = { views: {} };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = DB.esc; SA.$ = $; SA.esc = esc;
  SA.AVATARS = ['🙂','😎','🦊','🐼','🐯','🦁','🐨','🐸','🐙','🦄','🐲','🐺','🦉','🐬','🚀','⚡','🎧','🎮','🎨','⚽','🏀','🎸','📚','🌟','🔥','🍀','🌈','🛹','🎯','👾'];
  SA.ACH = [
    ['first_steps', '👣', 'First Steps', 'Finish your first practice'], ['first_10_words', '🔟', 'First 10 Words', 'Answer 10 different words correctly'],
    ['vocabulary_explorer', '🧭', 'Vocabulary Explorer', 'Practise words from 3 lessons'], ['grammar_hero', '🦸', 'Grammar Hero', '30 correct grammar answers'],
    ['perfect_score', '💯', 'Perfect Score', 'No mistakes in a practice (5+ questions)'], ['streak_3', '🔥', 'Three-Day Streak', 'Practise 3 days in a row'],
    ['streak_7', '🔥', 'Seven-Day Streak', 'Practise 7 days in a row'], ['mistake_master', '🛠', 'Mistake Master', 'Fix 10 of your mistakes'],
    ['words_100_mastered', '🏆', '100 Words Mastered', 'Master 100 words'], ['revision_champion', '🏅', 'Revision Champion', 'Finish 5 review challenges']];

  SA.toast = (msg, kind) => { const t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3500); };
  SA.fail = e => {
    if (e && e.auth) { SA.signOutLocal(); return; }
    SA.toast(e && e.offline ? 'You are offline. Connect to the internet and try again.' : (e && e.message) || 'Something went wrong', 'bad');
  };

  /* ───────── профілі, активовані на цьому пристрої ───────── */
  SA.cur = null;          // {token, student_id, name, avatar, group, shared}
  const CUR = 'ak_student_current';
  function pickCurrent(d) { SA.cur = d; Core.student.token = d.token; try { (d.shared ? sessionStorage : localStorage).setItem(CUR, d.student_id); } catch (e) { /* */ } }
  SA.signOutLocal = (msg) => {
    if (SA.cur) DB.devices.remove(SA.cur.student_id);
    SA.cur = null; Core.student.token = null;
    try { localStorage.removeItem(CUR); sessionStorage.removeItem(CUR); } catch (e) { /* */ }
    $('#top').hidden = true; welcome(msg || 'Please sign in again with your personal link.');
  };

  /* ───────── навігація ───────── */
  const NAV = [['home', 'Home'], ['lessons', 'My Lessons'], ['vocabulary', 'Vocabulary'], ['grammar', 'Grammar'], ['practice', 'Practice Zone'],
    ['mistakes', 'My Mistakes'], ['achievements', 'Achievements'], ['progress', 'My Progress'], ['profile', 'Profile']];
  SA.parse = () => { const h = location.hash.replace(/^#\/?/, ''); const [p, q] = h.split('?'); const parts = p.split('/').filter(Boolean); return { name: parts[0] || 'home', parts, q: new URLSearchParams(q || '') }; };
  SA.go = h => { if (location.hash === h) render(); else location.hash = h; };
  SA.gami = () => !SA.me || !SA.me.settings || SA.me.settings.gamification !== false;

  SA.refresh = async () => { SA.me = await Core.student.session(); drawTop(); return SA.me; };
  function drawTop() {
    const m = SA.me; if (!m) return;
    $('#top').hidden = false;
    $('#meBtn').textContent = m.student.avatar; $('#meBtn').onclick = () => SA.go('#/profile');
    $('#hud').innerHTML = SA.gami() ? `<span title="Streak">🔥 ${m.streak}</span><span title="XP">⭐ ${m.xp.toLocaleString('en')}</span><span class="lv" title="Level">🏆 ${m.level}</span>` : '';
    const cur = SA.parse().name;
    $('#nav').innerHTML = NAV.filter(([id]) => SA.gami() || id !== 'achievements').map(([id, l]) => `<a href="#/${id}" class="${cur === id ? 'on' : ''}" ${cur === id ? 'aria-current="page"' : ''}>${l}</a>`).join('');
    const on = $('#nav .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  let seq = 0;
  async function render() {
    if (!SA.cur) return;
    const r = SA.parse(), my = ++seq;
    if (SA.practice && SA.practice.active && r.name !== 'run') SA.practice.leave();
    drawTop();
    const main = $('#main');
    main.innerHTML = '<div class="loading"><span class="spin"></span> Loading…</div>';
    try { await (SA.views[r.name] || SA.views.home)(main, r); if (my === seq) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
    catch (e) {
      if (my !== seq) return;
      if (e.auth) return SA.signOutLocal('Your session has ended. Ask your teacher for a new link.');
      main.innerHTML = `<div class="ghost"><h3>${e.offline ? 'You are offline' : 'Something went wrong'}</h3><p>${esc(e.offline ? 'Connect to the internet and try again.' : e.message)}</p><button class="btn" type="button" id="rt">Try again</button></div>`;
      $('#rt').onclick = render;
    }
  }
  SA.render = render;

  /* ═════════ АКТИВАЦІЯ ═════════ */
  async function activate(token) {
    history.replaceState(null, '', location.pathname);     // токен не лишається в адресному рядку
    $('#top').hidden = true;
    const main = $('#main');
    let info;
    try { info = await DB.srpc('student_preview_activation', { p_token: token }); }
    catch (e) { main.innerHTML = `<div class="welcome"><div class="card"><h1>Hmm…</h1><p>${esc(e.rate ? 'Too many attempts. Please wait a few minutes.' : e.offline ? 'You are offline. Connect to the internet and open the link again.' : e.message)}</p></div></div>`; return; }
    if (!info.ok) {
      const why = { used: 'This link has already been used. If it was you — just open the platform on the same device. If not, ask your teacher for a new link.',
        expired: 'This link has expired. Ask your teacher for a new one.', revoked: 'This link was replaced by a newer one. Ask your teacher for the new link.' }[info.reason] || 'This link is not valid. Ask your teacher for a new one.';
      main.innerHTML = `<div class="welcome"><div class="card"><div class="confetti">🔗</div><h1>Link not valid</h1><p class="muted">${esc(why)}</p>
        ${DB.devices.list().length ? '<a class="btn" href="./">Continue to my profile</a>' : ''}</div></div>`; return;
    }
    let av = info.avatar && info.avatar !== '🙂' ? info.avatar : SA.AVATARS[1];
    main.innerHTML = `<div class="welcome"><div class="card"><span class="kicker">${esc(info.group ? info.group.course : CFG.COURSE_TITLE)}</span>
      <h1>Hi, ${esc(info.name)}!</h1><p class="sub">${info.group ? `Group ${esc(info.group.number)}` : ''}</p>
      <p class="muted" style="margin-top:14px">Choose your avatar</p>
      <div class="avpick">${SA.AVATARS.slice(0, 24).map(a => `<button type="button" data-a="${a}" aria-pressed="${a === av}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
      <label class="chk" style="justify-content:center"><input type="checkbox" id="shared"> This is a shared / school device</label>
      <p class="help" style="margin:4px 0 16px">On a shared device you stay signed in only until you close the browser.</p>
      <button class="btn primary lg block" type="button" id="startBtn">Start Learning</button><p class="err" id="aerr" role="alert"></p></div></div>`;
    $$('.avpick [data-a]').forEach(b => b.onclick = () => { av = b.dataset.a; $$('.avpick [data-a]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    $('#startBtn').onclick = async () => {
      const b = $('#startBtn'); b.disabled = true; b.textContent = 'Starting…';
      try {
        const shared = $('#shared').checked;
        const r = await DB.srpc('student_activate', { p_token: token, p_avatar: av, p_shared: shared, p_device_label: (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || null });
        const p = r.profile;
        const d = { token: r.device_token, student_id: p.student.id, name: p.student.name, avatar: p.student.avatar, group: p.group && p.group.number, shared };
        DB.devices.save(d); pickCurrent(d); SA.me = p;
        location.hash = '#/home'; render();
      } catch (e) { b.disabled = false; b.textContent = 'Start Learning'; $('#aerr').textContent = e.message; }
    };
  }

  /* ═════════ ВХІД: Welcome back ═════════ */
  function welcome(msg) {
    $('#top').hidden = true;
    const list = DB.devices.list();
    const main = $('#main');
    if (!list.length) {
      main.innerHTML = `<div class="welcome"><div class="card"><div class="confetti">👋</div><h1>Welcome!</h1>
        ${msg ? `<p class="pill warn">${esc(msg)}</p>` : ''}
        <p class="muted">To open your personal space, use the <b>personal link</b> from your teacher. You only need it once on each device — no password.</p>
        <a class="btn" href="../" style="margin-top:10px">Back to the lessons hub</a></div></div>`;
      return;
    }
    if (list.length === 1 && !msg) {
      const d = list[0];
      main.innerHTML = `<div class="welcome"><div class="card"><div class="confetti">${esc(d.avatar)}</div><h1>Welcome back, ${esc(d.name)}!</h1>
        <p class="sub">${d.group ? 'Group ' + esc(d.group) : ''}</p>
        <button class="btn primary lg block" type="button" id="cont" style="margin-top:16px">Continue as ${esc(d.name)}</button>
        <button class="btn ghost sm" type="button" id="notme" style="margin-top:10px">Not ${esc(d.name)}? Remove from this device</button></div></div>`;
      $('#cont').onclick = () => { pickCurrent(d); if (!location.hash || location.hash === '#') location.hash = '#/home'; enter(); };
      $('#notme').onclick = async () => { pickCurrent(d); try { await Core.student.logout(); } catch (e) { /* */ } SA.signOutLocal(); welcome(); };
      return;
    }
    main.innerHTML = `<div class="welcome"><div class="card"><h1>Who's learning?</h1>${msg ? `<p class="pill warn">${esc(msg)}</p>` : ''}
      <p class="muted">Profiles activated on this device</p>
      <div class="stack" style="margin-top:14px">${list.map((d, i) => `<button class="btn lg block" type="button" data-i="${i}"><span style="font-size:26px">${esc(d.avatar)}</span> Continue as ${esc(d.name)}</button>`).join('')}</div></div></div>`;
    $$('[data-i]').forEach(b => b.onclick = () => { pickCurrent(list[+b.dataset.i]); location.hash = '#/home'; enter(); });
  }

  async function enter() {
    try { await SA.refresh(); render(); }
    catch (e) { if (e.auth) return SA.signOutLocal('Your session has ended. Ask your teacher for a new link.'); SA.fail(e); welcome(); }
  }

  /* ═════════ HOME ═════════ */
  SA.views.home = async (main) => {
    const m = await SA.refresh();
    const c = m.continue, u = m.unfinished_practice;
    const due = m.due_words, minutes = Math.max(1, Math.round(Math.min(due || m.new_words, 10) * 0.5));
    main.innerHTML = `<div class="hey dsp">Hey, ${esc(m.student.name)}!</div>
      <div class="sub">${esc(m.group ? m.group.course : CFG.COURSE_TITLE)}${m.group ? ' · Group ' + esc(m.group.number) : ''}</div>
      ${SA.gami() ? `<div class="chiprow"><span class="pill warn">🔥 ${m.streak}-day streak</span><span class="pill ok">⭐ ${m.xp.toLocaleString('en')} XP</span><span class="pill">🏆 Level ${m.level}</span></div>
        <div class="bar" style="max-width:420px" title="Progress to the next level"><i style="width:${Math.round(100 * (m.xp - m.level_floor) / Math.max(1, m.level_next - m.level_floor))}%"></i></div>` : ''}
      <div class="grid g2" style="margin-top:18px">
        ${u ? `<section class="card big-card resume"><span class="kicker" style="color:var(--amber)">Unfinished practice</span><h2>${esc(u.kind)} · ${u.answered}/${u.planned}</h2>
          <button class="btn primary lg" type="button" id="contRun">Continue Practice</button></section>` : ''}
        <section class="card big-card"><span class="kicker">Continue learning</span>
          ${c ? `<h2>Lesson ${c.number} — ${esc(c.title)}</h2><a class="btn primary lg" href="#/practice?lesson=${c.lesson_id}">Continue Practice</a>`
              : `<h2>No lessons open yet</h2><p class="muted">Your teacher will unlock lessons after class.</p>`}</section>
        <section class="card big-card"><span class="kicker">Today's challenge</span>
          ${due ? `<h2>${due} word${due > 1 ? 's' : ''} to review</h2><p class="muted">Estimated time: ${minutes} minute${minutes > 1 ? 's' : ''}</p>`
            : m.new_words ? `<h2>Learn new words</h2><p class="muted">${m.new_words} new words are waiting · about ${minutes} min</p>` : `<h2>All caught up! 🎉</h2><p class="muted">No words to review today.</p>`}
          ${m.daily_done ? '<span class="pill ok">✓ Done today</span>' : (due || m.new_words) ? `<button class="btn primary lg" type="button" id="challenge">Start Challenge</button>` : ''}</section>
      </div>
      <h3 style="margin:22px 0 10px">My progress</h3>
      <div class="grid g3">${stat(m.stats.lessons_practised, 'Lessons practised')}${stat(m.stats.words_mastered, 'Words mastered')}${stat(pct(m.stats.vocab_accuracy), 'Vocabulary accuracy')}
        ${stat(pct(m.stats.grammar_accuracy), 'Grammar accuracy')}${stat(m.stats.practice_minutes + ' min', 'Practice time')}${SA.gami() ? stat(m.achievements.length + '/10', 'Achievements') : stat(m.stats.sessions, 'Practices')}</div>`;
    if ($('#challenge')) $('#challenge').onclick = () => SA.practice.start({ kind: 'review', exercise: 'mixed', scope: due ? { due: true } : {}, planned: Math.min(due || 8, 10), title: "Today's Challenge" });
    if ($('#contRun')) $('#contRun').onclick = () => SA.practice.resume(u);
  };
  const stat = (v, l) => `<div class="card stat"><b>${v == null ? '—' : v}</b><span>${l}</span></div>`;
  const pct = v => v == null ? '—' : Math.round(v) + '%';
  SA.stat = stat; SA.pct = pct;

  /* ═════════ MY LESSONS ═════════ */
  SA.views.lessons = async (main) => {
    const ls = await Core.student.getAvailableLessons();
    if (!ls.length) { main.innerHTML = '<h1>My Lessons</h1><div class="ghost" style="margin-top:14px"><h3>No lessons yet</h3><p>Your teacher will add you to a group soon.</p></div>'; return; }
    /* уроки, теми яких ще немає, — одним рядком, а не десятками порожніх карток */
    const soon = ls.filter(l => l.unit == null && l.title === window.AK_COURSE.PLACEHOLDER);
    const units = [...new Map(ls.filter(l => !soon.includes(l)).map(l => [l.unit, l.unit_title])).entries()];
    main.innerHTML = `<h1>My Lessons</h1><p class="sub" style="margin-bottom:14px">${ls.filter(l => l.access !== 'locked' && l.access !== 'teacher').length} open for practice</p>` +
      units.map(([u, t]) => `<h3 style="margin:20px 0 10px">${u == null ? 'More lessons' : `Unit ${u} · ${esc(t || '')}`}</h3>` + ls.filter(l => l.unit === u && !soon.includes(l)).map(l => {
        const open = l.access === 'practice' || l.access === 'full';
        const has = open && (l.words || l.grammar);
        return `<div class="lesson ${open ? '' : 'locked'}"><span class="no">${l.number}</span>
          <div><b>${esc(l.title)}</b><span class="small muted">${open ? `${l.words ? l.words + ' words' : ''}${l.words && l.grammar ? ' · ' : ''}${l.grammar_topic ? esc(l.grammar_topic) : ''}${!has ? 'Practice materials are coming soon.' : ''}${l.my && l.my.best != null ? ' · best ' + Math.round(l.my.best) + '%' : ''}` : '🔒 Locked'}</span></div>
          <div class="row" style="justify-content:flex-end">${has ? `<a class="btn sm primary" href="#/practice?lesson=${l.id}">Practise</a>` : ''}
            ${l.access === 'full' && l.words ? `<a class="btn sm ghost" href="../#words?lesson=${l.number}" title="Words of this lesson">Words</a>` : ''}</div></div>`; }).join('')).join('') +
      (soon.length ? `<h3 style="margin:20px 0 10px">Lessons ${soon[0].number}–${soon[soon.length - 1].number}</h3>
        <div class="lesson locked" id="soonLessons"><span class="no">…</span><div><b>${esc(window.AK_COURSE.PLACEHOLDER)}</b><span class="small muted">${soon.length} more lessons are on the way.</span></div><div></div></div>` : '');
  };

  /* ═════════ VOCABULARY ═════════ */
  SA.views.vocabulary = async (main, r) => {
    const words = await Core.student.getVocabularyProgress();
    const f = r.q.get('f') || 'all';
    const FILTERS = [['all', 'All Words'], ['new', 'New'], ['learning', 'Learning'], ['difficult', 'Difficult'], ['mastered', 'Mastered'], ['due', 'Due Today']];
    const lessons = [...new Set(words.map(w => w.lesson))], units = [...new Set(words.map(w => w.unit))].filter(u => u != null);
    const lf = r.q.get('lesson'), uf = r.q.get('unit');
    const list = words.filter(w => (f === 'all' || (f === 'due' ? w.due : f === 'learning' ? (w.status === 'learning' || w.status === 'needs_practice') : w.status === f))
      && (!lf || String(w.lesson) === lf) && (!uf || String(w.unit) === uf));
    const due = words.filter(w => w.due).length;
    main.innerHTML = `<h1>Vocabulary</h1>
      ${due ? `<section class="card big-card" style="margin:14px 0"><span class="kicker">Words to review today</span><h2>You have ${due} word${due > 1 ? 's' : ''} to review today!</h2>
        <button class="btn primary" type="button" id="rev">Start Review</button></section>` : ''}
      <div class="chiprow">${FILTERS.map(([k, l]) => `<a class="pill ${f === k ? 'ok' : ''}" href="#/vocabulary?f=${k}" style="text-decoration:none">${l} · ${k === 'all' ? words.length : words.filter(w => k === 'due' ? w.due : k === 'learning' ? (w.status === 'learning' || w.status === 'needs_practice') : w.status === k).length}</a>`).join('')}</div>
      <div class="row" style="margin-bottom:12px"><select class="in" id="byL" style="width:auto" aria-label="By lesson"><option value="">By Lesson</option>${lessons.map(n => `<option ${String(n) === lf ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <select class="in" id="byU" style="width:auto" aria-label="By unit"><option value="">By Unit</option>${units.map(n => `<option ${String(n) === uf ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      ${list.length ? `<div class="words">${list.map(w => `<div class="wcard"><div class="row between"><b>${esc(w.word)}</b><span class="pill ${w.status === 'mastered' ? 'ok' : w.status === 'difficult' ? 'bad' : w.status === 'new' ? '' : 'warn'}">${w.status.replace('_', ' ')}</span></div>
        <div class="tr">${esc(w.translation)}</div><p>${esc(w.definition)}</p><p><i>${esc(w.example)}</i></p><p class="tiny dim">Lesson ${w.lesson}${w.attempts ? ' · ' + w.attempts + ' answers' : ''}</p></div>`).join('')}</div>`
        : `<div class="ghost"><h3>${words.length ? 'No words here' : 'No words yet'}</h3><p>${words.length ? 'Try another filter.' : 'Words appear when your teacher opens lessons for practice.'}</p></div>`}`;
    const nav = () => { const q = new URLSearchParams({ f }); if ($('#byL').value) q.set('lesson', $('#byL').value); if ($('#byU').value) q.set('unit', $('#byU').value); location.hash = '#/vocabulary?' + q; };
    $('#byL').onchange = nav; $('#byU').onchange = nav;
    if ($('#rev')) $('#rev').onclick = () => SA.practice.start({ kind: 'review', exercise: 'mixed', scope: { due: true }, planned: Math.min(due, 20), title: 'Word review' });
  };

  /* ═════════ GRAMMAR ═════════ */
  SA.views.grammar = async (main) => {
    const ls = (await Core.student.getAvailableLessons()).filter(l => (l.access === 'practice' || l.access === 'full') && l.grammar);
    main.innerHTML = `<h1>Grammar</h1><p class="sub" style="margin-bottom:14px">Practise the grammar of your open lessons</p>
      ${ls.length ? `<div class="tiles">${ls.map(l => `<a class="tile" href="#/practice?lesson=${l.id}&kind=grammar"><span class="em">✏️</span><b>${esc(l.grammar_topic)}</b><span>Lesson ${l.number} · ${l.grammar} questions</span></a>`).join('')}
        <button class="tile" type="button" id="mixG"><span class="em">🔀</span><b>Mixed Grammar Revision</b><span>All your open topics</span></button></div>`
        : '<div class="ghost"><h3>No grammar yet</h3><p>Practice materials are coming soon.</p></div>'}`;
    if ($('#mixG')) $('#mixG').onclick = () => SA.practice.start({ kind: 'grammar', exercise: 'mixed', scope: {}, planned: 10, title: 'Mixed Grammar Revision' });
  };

  /* ═════════ MY MISTAKES ═════════ */
  SA.views.mistakes = async (main) => {
    const ms = await Core.student.mistakes();
    const open = ms.filter(m => m.status !== 'resolved');
    main.innerHTML = `<h1>My Mistakes</h1><p class="sub">Mistakes are how we learn. Fix them twice in a row to clear them.</p>
      ${open.length ? `<button class="btn primary lg" type="button" id="pm" style="margin:14px 0">Practise My Mistakes (${open.length})</button>` : ''}
      ${ms.length ? `<div class="stack" style="margin-top:10px">${ms.map(m => `<div class="wcard"><div class="row between"><span class="tiny dim">${m.lesson ? 'Lesson ' + m.lesson + ' · ' : ''}${esc(m.topic || '')} · ${new Date(m.date).toLocaleDateString('en-GB')}</span>
          <span class="pill ${m.status === 'resolved' ? 'ok' : m.status === 'improving' ? 'warn' : 'bad'}">${m.status === 'resolved' ? '✓ fixed' : m.status === 'improving' ? '◐ improving' : '✗ to fix'} · ${m.attempts}×</span></div>
        <p style="color:var(--text); font-weight:700; margin-top:8px">${esc(m.question)}</p>
        <p>Your answer: <s>${esc(m.student_answer || '—')}</s> → <b style="color:var(--mint)">${esc(m.correct_answer)}</b></p>${m.explanation ? `<p>${esc(m.explanation)}</p>` : ''}</div>`).join('')}</div>`
        : '<div class="ghost" style="margin-top:14px"><h3>No mistakes yet 🎉</h3><p>Do some practice — any mistakes will appear here so you can fix them.</p></div>'}`;
    if ($('#pm')) $('#pm').onclick = () => SA.practice.start({ kind: 'mistakes', exercise: 'mistakes', scope: { mistakes: true }, planned: Math.min(open.length, 20), title: 'My Mistakes', mistakes: open });
  };

  /* ═════════ ACHIEVEMENTS ═════════ */
  SA.views.achievements = async (main) => {
    const m = await SA.refresh();
    const got = new Map(m.achievements.map(a => [a.code, a.earned_at]));
    main.innerHTML = `<h1>Achievements</h1><p class="sub" style="margin-bottom:14px">${got.size} of ${SA.ACH.length} unlocked · ⭐ ${m.xp} XP · Level ${m.level}</p>
      <div class="ach">${SA.ACH.map(([k, em, t, d]) => `<div class="a ${got.has(k) ? '' : 'no'}"><span class="em">${em}</span><b>${t}</b><div class="small muted">${d}</div>
        ${got.has(k) ? `<div class="tiny" style="color:var(--mint); margin-top:4px">✓ ${new Date(got.get(k)).toLocaleDateString('en-GB')}</div>` : ''}</div>`).join('')}</div>`;
  };

  /* ═════════ MY PROGRESS ═════════ */
  SA.views.progress = async (main) => {
    const [m, words] = await Promise.all([SA.refresh(), Core.student.getVocabularyProgress()]);
    const c = k => words.filter(w => w.status === k).length;
    main.innerHTML = `<h1>My Progress</h1>
      <div class="grid g3" style="margin-top:14px">${stat(m.stats.lessons_practised, 'Lessons practised')}${stat(m.stats.sessions, 'Practices finished')}${stat(m.stats.practice_minutes + ' min', 'Practice time')}
        ${stat(pct(m.stats.vocab_accuracy), 'Vocabulary accuracy')}${stat(pct(m.stats.grammar_accuracy), 'Grammar accuracy')}${stat(m.stats.open_mistakes, 'Mistakes to fix')}</div>
      <section class="card" style="margin-top:14px"><h3>My words</h3>
        ${words.length ? `<div class="chiprow"><span class="pill">New ${c('new')}</span><span class="pill warn">Learning ${c('learning') + c('needs_practice')}</span><span class="pill bad">Difficult ${c('difficult')}</span><span class="pill ok">Mastered ${c('mastered')}</span></div>
          <div class="bar"><i style="width:${Math.round(100 * c('mastered') / words.length)}%"></i></div><p class="help" style="margin-top:6px">A word is “mastered” after several correct answers on different days.</p>` : '<p class="muted">Not enough data yet.</p>'}</section>`;
  };

  /* ═════════ PROFILE ═════════ */
  SA.views.profile = async (main) => {
    const m = await SA.refresh();
    main.innerHTML = `<h1>Profile</h1><section class="card" style="margin-top:14px"><div class="row"><span class="av lg" style="font-size:40px">${esc(m.student.avatar)}</span>
      <div><h2>${esc(m.student.name)}</h2><span class="sub">${m.group ? 'Group ' + esc(m.group.number) + ' · ' + esc(m.group.course) : ''}</span></div></div>
      <p class="muted" style="margin-top:14px">Change avatar</p><div class="avpick">${SA.AVATARS.map(a => `<button type="button" data-a="${a}" aria-pressed="${a === m.student.avatar}">${a}</button>`).join('')}</div>
      <div class="divider"></div>
      <p class="small muted">${SA.cur.shared ? 'Shared device: you will be signed out when the browser closes.' : 'This device remembers you. On a school computer, use “Log out”.'}</p>
      <div class="row"><button class="btn" type="button" id="switch">Switch profile</button><button class="btn warn" type="button" id="logout">Log out from this device</button></div></section>`;
    $$('.avpick [data-a]').forEach(b => b.onclick = async () => { try { await Core.student.setAvatar(b.dataset.a); SA.cur.avatar = b.dataset.a; DB.devices.save(SA.cur); SA.toast('Avatar updated', 'ok'); SA.render(); } catch (e) { SA.fail(e); } });
    $('#switch').onclick = () => { SA.cur = null; $('#top').hidden = true; welcome(); };
    $('#logout').onclick = async () => { try { await Core.student.logout(); } catch (e) { /* */ } SA.signOutLocal(); welcome(); };
  };

  /* ═════════ СТАРТ ═════════ */
  SA.boot = () => {
    if (!DB.configured()) { $('#main').innerHTML = '<div class="welcome"><div class="card"><h1>Coming soon</h1><p class="muted">Platform requires configuration.</p></div></div>'; return; }
    window.addEventListener('hashchange', () => {
      const t = location.hash.match(/^#activate=([^&]+)/); if (t) return activate(decodeURIComponent(t[1]));
      if (SA.cur) render();
    });
    const t = location.hash.match(/^#activate=([^&]+)/);
    if (t) return activate(decodeURIComponent(t[1]));
    const list = DB.devices.list();
    let id = null; try { id = sessionStorage.getItem(CUR) || localStorage.getItem(CUR); } catch (e) { /* */ }
    const cur = list.find(d => d.student_id === id);
    if (cur && list.length === 1 && location.hash.length > 2) { pickCurrent(cur); return enter(); }
    welcome();
  };
})();
