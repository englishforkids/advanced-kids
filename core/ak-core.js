/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS CORE — спільний API для платформи й уроків (window.AKCore)
   Уроки НЕ дублюють логіку бази: усе йде через ці функції.
   Потрібні: core/ak-config.js, core/ak-db.js
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const DB = window.AKDB;
  const CFG = window.AK_CONFIG || {};
  const Core = window.AKCore = window.AKCore || {};

  /* ───────── Smart Task Distribution 2.0: TOTAL TASKS = N × R ───────── */
  Core.SECTIONS = [
    { id: 'warmup', name: 'Warm-up' }, { id: 'vocab', name: 'Vocabulary' }, { id: 'reading', name: 'Reading' },
    { id: 'listening', name: 'Listening' }, { id: 'grammar', name: 'Grammar' }, { id: 'speaking', name: 'Speaking' }
  ];
  Core.PRESETS = {
    compact:   { warmup: 1, vocab: 2, reading: 1, listening: 1, grammar: 1, speaking: 1 },
    balanced:  { warmup: 2, vocab: 3, reading: 1, listening: 2, grammar: 2, speaking: 2 },
    intensive: { warmup: 3, vocab: 4, reading: 2, listening: 3, grammar: 3, speaking: 3 }
  };
  Core.SEC_PER_TASK = { warmup: 45, vocab: 40, reading: 90, listening: 60, grammar: 50, speaking: 75 };
  /* sections — етапи, що є в уроці; mult — множники; n — активні учасники */
  Core.computeTasks = (n, mult, sections) => {
    const ids = (sections && sections.length ? sections : Core.SECTIONS.map(s => s.id));
    const rows = Core.SECTIONS.filter(s => ids.includes(s.id)).map(s => {
      const r = Math.max(0, +((mult || {})[s.id] ?? 0) | 0);
      return { id: s.id, name: s.name, r, tasks: n * r, sec: n * r * (Core.SEC_PER_TASK[s.id] || 45) };
    });
    const total = rows.reduce((a, x) => a + x.tasks, 0);
    return { n, rows, total, minutes: Math.round(rows.reduce((a, x) => a + x.sec, 0) / 60) };
  };
  Core.matchPreset = (mult, sections) => {
    for (const [k, p] of Object.entries(Core.PRESETS))
      if ((sections || Object.keys(p)).every(id => (p[id] || 0) === ((mult || {})[id] || 0))) return k;
    return 'custom';
  };

  /* ───────── контекст запуску уроку (launch packet) ───────── */
  const PKT = id => 'ak_launch:' + id;
  Core.savePacket = (p) => { try { localStorage.setItem(PKT(p.sessionId), JSON.stringify(p)); } catch (e) { console.warn('launch packet not saved', e); } return p; };
  Core.loadPacket = (id) => { try { return JSON.parse(localStorage.getItem(PKT(id)) || 'null'); } catch (e) { return null; } };
  Core.dropPacket = (id) => { try { localStorage.removeItem(PKT(id)); } catch (e) { /* */ } };
  Core.ctx = null;                         // заповнює ak-bridge.js усередині уроку
  Core.getCurrentGroup = () => Core.ctx && Core.ctx.groupId ? { id: Core.ctx.groupId, number: Core.ctx.groupNumber, color: Core.ctx.groupColor } : null;
  Core.getActiveParticipants = () => (Core.ctx ? Core.ctx.roster : []).filter(s => s.present);

  /* ───────── групи та учні ───────── */
  Core.getGroupStudents = async (groupId) => {
    const mem = await DB.select('group_members', 'student_id, sort_order, joined_on', { group_id: groupId, left_on: null }, { order: 'sort_order' });
    if (!mem.length) return [];
    const st = await DB.select('students', 'id, name, display_name, avatar, status', { id: mem.map(m => m.student_id) });
    const byId = new Map(st.map(s => [s.id, s]));
    return mem.map(m => ({ m, s: byId.get(m.student_id) })).filter(x => x.s && x.s.status === 'active')
      .map(({ m, s }) => ({ id: s.id, name: s.display_name || s.name, fullName: s.name, avatar: s.avatar, joined_on: m.joined_on, sort: m.sort_order }));
  };
  Core.getGroupSettings = async (groupId) => {
    const rows = await DB.select('group_settings', '*', { group_id: groupId });
    return rows[0] || null;
  };
  /* setup: {preset, mult:{…}, timers, wheel, evaluation, order:[student_id…]} */
  Core.saveGroupSettings = async (groupId, patch) => {
    const cur = await Core.getGroupSettings(groupId);
    if (cur) return (await DB.update('group_settings', patch, { group_id: groupId }))[0];
    return (await DB.insert('group_settings', [Object.assign({ group_id: groupId }, patch)]))[0];
  };

  /* ───────── прогрес курсу ───────── */
  Core.getLessonProgress = (groupId) => DB.rpc('teacher_course_summary', { p_group: groupId });
  Core.updateLessonProgress = (groupId, lessonIds, status, opts = {}) => DB.rpc('teacher_set_lesson_status', {
    p_group: groupId, p_lessons: lessonIds, p_status: status ?? null, p_needs_revision: opts.needsRevision ?? null,
    p_source: opts.source || 'manual', p_completed_on: opts.completedOn || null, p_batch: opts.batch || null });
  Core.markLessonCompleted = (groupId, lessonId, date) => Core.updateLessonProgress(groupId, [lessonId], 'completed', { completedOn: date || null });
  Core.markLessonIncomplete = (groupId, lessonId) => Core.updateLessonProgress(groupId, [lessonId], 'not_started');
  Core.getNextLesson = async (groupId) => (await Core.getLessonProgress(groupId)).next;
  Core.undoProgress = (batchId) => DB.rpc('teacher_undo_batch', { p_batch: batchId });

  /* ───────── сесія уроку ───────── */
  Core.createLessonSession = ({ groupId, lessonId, roster, settings, restartedFrom, clientId }) => DB.rpc('teacher_start_session', {
    p_client_id: clientId || DB.uuid(), p_group: groupId || null, p_lesson: lessonId,
    p_active_students: (roster || []).map(s => ({ student_id: s.guest ? null : s.id, guest_id: s.guest ? s.id : null, name: s.name, present: !!s.present, status: s.status || (s.present ? 'present' : 'absent'), guest: !!s.guest })),
    p_settings: settings || {}, p_restarted_from: restartedFrom || null });
  Core.resumeLessonSession = (sessionId) => DB.rpc('teacher_get_session', { p_session: sessionId });
  /* автозбереження: черга з одним ключем на сесію (лише останній стан) */
  Core.saveLessonState = (sessionId, patch, rev, force) => DB.write('teacher_save_session',
    { p_session: sessionId, p_rev: rev ?? null, p_patch: patch, p_force: !!force }, { key: 'session:' + sessionId });
  Core.updateAttendance = (sessionId, rows, date) => DB.write('teacher_set_attendance',
    { p_session: sessionId, p_rows: rows.filter(r => r.student_id), p_class_date: date || null }, { key: 'att:' + sessionId + ':' + (date || 'today') });
  Core.recordClassroomResult = (sessionId, studentId, taskId, taskType, result) => {
    const clientId = DB.uuid();
    const p = DB.write('teacher_record_result', { p_client_id: clientId, p_session: sessionId, p_student: studentId, p_task_id: taskId, p_task_type: taskType || 'other', p_result: result });
    return { clientId, done: p };
  };
  Core.undoClassroomResult = (clientId) => DB.write('teacher_delete_result', { p_client_id: clientId });
  Core.finishLessonSession = (sessionId, opts) => DB.rpc('teacher_finish_session', { p_session: sessionId, p_opts: opts || {} });

  /* ───────── учні: аналітика (викладач) ───────── */
  Core.getStudentProgress = (studentId, from, to) => DB.rpc('teacher_student_analytics', { p_student: studentId, p_from: from || null, p_to: to || null });

  /* ───────── учень: практика (device-токен) ───────── */
  Core.student = {
    token: null,
    session: () => DB.srpc('student_session', { p_device: Core.student.token }),
    getAvailableLessons: () => DB.srpc('student_lessons', { p_device: Core.student.token }),
    items: (kind, scope, limit) => DB.srpc('student_practice_items', { p_device: Core.student.token, p_kind: kind, p_scope: scope || {}, p_limit: limit || 20 }),
    start: (kind, exercise, scope, planned, clientId) => DB.srpc('student_start_practice', { p_device: Core.student.token, p_client_id: clientId || DB.uuid(), p_kind: kind, p_exercise: exercise, p_scope: scope || {}, p_planned: planned }),
    savePracticeAttempt: (a) => DB.srpc('student_submit_answer', { p_device: Core.student.token, p_client_id: a.clientId || DB.uuid(), p_session: a.session,
      p_item_type: a.itemType, p_item: a.itemId, p_exercise: a.exercise, p_answer: a.answer == null ? null : String(a.answer), p_self_correct: a.selfCorrect ?? null }),
    finish: (sessionId) => DB.srpc('student_finish_practice', { p_device: Core.student.token, p_session: sessionId }),
    getVocabularyProgress: () => DB.srpc('student_vocabulary', { p_device: Core.student.token }),
    getDueVocabulary: (limit) => DB.srpc('student_practice_items', { p_device: Core.student.token, p_kind: 'vocabulary', p_scope: { due: true }, p_limit: limit || 20 }),
    mistakes: () => DB.srpc('student_mistakes', { p_device: Core.student.token }),
    setAvatar: (a) => DB.srpc('student_set_avatar', { p_device: Core.student.token, p_avatar: a }),
    logout: () => DB.srpc('student_logout', { p_device: Core.student.token })
  };
  /* оновлення прогресу слова рахує сервер у student_submit_answer — окремого запису не потрібно */
  Core.updateVocabularyProgress = (a) => Core.student.savePracticeAttempt(a);
  Core.savePracticeAttempt = (a) => Core.student.savePracticeAttempt(a);
  Core.getAvailableLessons = () => Core.student.getAvailableLessons();
  Core.getVocabularyProgress = () => Core.student.getVocabularyProgress();
  Core.getDueVocabulary = (n) => Core.student.getDueVocabulary(n);

  /* ───────── карта курсу з сайту (study/data/course.js + LESSONS) ───────── */
  Core.courseMapPayload = () => {
    const C = window.AK_COURSE; if (!C) return null;
    const pages = new Map((window.AK_LESSON_PAGES || []).map(l => [+l.n, l]));
    return {
      p_course_code: CFG.COURSE_CODE,
      p_units: C.units.map(u => ({ number: u.n, title: u.title })),
      /* усі уроки 1…totalLessons; без теми → unit null і назва «Coming Soon» */
      p_lessons: C.list.map(l => { const pg = pages.get(l.n);
        return { number: l.n, unit: l.unit, title: pg ? pg.title : l.title, type: l.kind, page_url: pg ? pg.dir + pg.home : null, reviews: l.reviews || null }; })
    };
  };

  /* ───────── лексика з сайту (study/data/vocabulary-data.js) — та сама логіка, що в tools/build-seed.mjs ───────── */
  Core.vocabPayload = () => {
    const V = window.AK_VOCAB; if (!Array.isArray(V)) return null;
    const slug = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const seen = new Set(), out = [];
    for (const block of V) for (const w of block.words || []) {
      if (w.repeat) continue;
      const code = w.id || `u${block.unit}-l${block.lesson}-${slug(w.word)}`;
      if (seen.has(code)) continue; seen.add(code);
      const alt = new Set();
      const plain = w.word.replace(/\b(sb|sth|someone|something)\b/gi, '').replace(/\s+/g, ' ').trim();
      if (plain && plain !== w.word) alt.add(plain);
      if (/[’']/.test(w.word)) { alt.add(w.word.replace(/’/g, "'")); alt.add(w.word.replace(/'/g, '’')); }
      (w.accept || []).forEach(a => alt.add(a));
      out.push({ code, lesson: +block.lesson, word: w.word, word_type: w.type || (w.word.trim().includes(' ') ? 'phrase' : 'word'),
        translation: w.translation || '', definition: w.meaning || '', example: w.example || '', pronunciation: w.pron || null, accepted_answers: [...alt] });
    }
    return out;
  };
})();
