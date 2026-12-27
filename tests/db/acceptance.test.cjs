/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · DB ACCEPTANCE TESTS (тести 1–4, 6–11 ТЗ на рівні бази)
   Запуск у ІЗОЛЬОВАНІЙ тестовій базі (НЕ на робочому Supabase):
     PGURL=postgres://postgres@localhost:5432/ak_test node tests/db/acceptance.test.cjs
   Перед запуском: tests/sql/00_supabase_shim.sql + усі supabase/migrations/*.sql
   ═══════════════════════════════════════════════════════════════════════════ */
const { Client } = require('pg');
const assert = require('assert/strict');
const crypto = require('crypto');
const loadCourse = () => { const ctx = { window: {} }; require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, '../../study/data/course.js'), 'utf8'), ctx); return ctx.window.AK_COURSE; };

const db = new Client({ connectionString: process.env.PGURL });
const results = [];
let current = '';
function test(name) { current = name; }
function ok(cond, msg) { assert.ok(cond, msg); results.push({ test: current, check: msg, pass: true }); }
function eq(a, b, msg) { assert.deepEqual(a, b, msg + ` (got ${JSON.stringify(a)}, expected ${JSON.stringify(b)})`); results.push({ test: current, check: msg, pass: true }); }
async function throwsLike(fn, re, msg) {
  try { await fn(); } catch (e) { assert.match(String(e.message), re, msg); results.push({ test: current, check: msg, pass: true }); return; }
  assert.fail(msg + ' — expected an error');
}

/* виконати під роллю, як це робить PostgREST */
async function as(role, claims, sql, params = []) {
  await db.query('begin');
  try {
    await db.query(`select set_config('request.jwt.claims', $1, true), set_config('request.headers', $2, true)`,
      [JSON.stringify(claims || {}), JSON.stringify({ 'x-forwarded-for': claims && claims.ip || '10.0.0.1' })]);
    await db.query(`set local role ${role}`);
    const r = await db.query(sql, params);
    await db.query('commit');
    return r;
  } catch (e) { await db.query('rollback'); throw e; }
}
const T = (u) => (sql, p) => as('authenticated', { sub: u.id, email: u.email, role: 'authenticated' }, sql, p);
const anon = (sql, p) => as('anon', { role: 'anon' }, sql, p);
const one = async (pr) => { const r = await pr; return r.rows[0] ? Object.values(r.rows[0])[0] : undefined; };

(async () => {
  await db.connect();
  /* ── підготовка: два викладачі в auth.users ── */
  const A = { id: crypto.randomUUID(), email: 'taras.test@example.com' };
  const B = { id: crypto.randomUUID(), email: 'other.test@example.com' };
  const X = { id: crypto.randomUUID(), email: 'random.user@example.com' };   // зареєструвався, але НЕ викладач
  for (const u of [A, B, X]) await db.query('insert into auth.users(id, email) values ($1, $2)', [u.id, u.email]);
  await db.query(`select ak_private.grant_teacher($1, 'Taras')`, [A.email]);
  await db.query(`select ak_private.grant_teacher($1, 'Other')`, [B.email]);
  const ta = T(A), tb = T(B), tx = T(X);

  /* ═══════ TEST 0 — КАРТА КУРСУ: totalLessons із study/data/course.js → база ═══════ */
  test('TEST 0 — Course map');
  const C = loadCourse();
  const payload = pages => [JSON.stringify(C.units.map(u => ({ number: u.n, title: u.title }))),
    JSON.stringify(C.list.map(l => ({ number: l.n, unit: l.unit, title: l.title, type: l.kind, page_url: null, reviews: l.reviews || null, ...(pages && pages[l.n]) })))];
  const sync = pages => one(ta(`select ak_teacher_sync_course('advanced-kids-2', $1::jsonb, $2::jsonb)`, payload(pages)));
  const keep = `select md5(string_agg(id::text || number || code, ',' order by number)) from ak_lessons where number <= 51`;
  const before51 = await one(ta(keep));
  const s1 = await sync();
  eq(s1.added, C.total - 51, `Синхронізація додає відсутні уроки до ${C.total}`);
  eq(await one(ta(keep)), before51, 'ID і коди наявних уроків 1–51 не змінились');
  eq((await sync()).added + (await sync()).updated, 0, 'Повторна синхронізація нічого не змінює');
  eq((await ta(`select code from ak_lessons where number in (9, 99, 100, 109, 110) order by number`)).rows.map(r => r.code), ['L09', 'L99', 'L100', 'L109', 'L110'], 'Коди L99 → L100 → L110 без обрізання');
  const ph = (await ta(`select count(*)::int n, count(unit_id)::int u, count(page_url)::int p, count(*) filter (where title = 'Coming Soon')::int t from ak_lessons where number > 51`)).rows[0];
  eq(ph, { n: C.total - 51, u: 0, p: 0, t: C.total - 51 }, 'Майбутні уроки: без юніту, сторінки й вигаданих назв');
  const upd = await sync({ 54: { title: 'Test revision', type: 'revision', unit: 5, page_url: 'lessons/lesson-54/lesson-54.html', reviews: [52, 53] } });
  eq(upd, { added: 0, updated: 1 }, 'Готовий урок замінює «Coming Soon» у тому самому записі');
  eq((await ta(`select code, title, page_url, meta -> 'reviews' r from ak_lessons where number = 54`)).rows[0],
    { code: 'L54', title: 'Test revision', page_url: 'lessons/lesson-54/lesson-54.html', r: [52, 53] }, 'Назва, сторінка й reviews оновлено');
  await db.query(`update ak_lessons set title = 'Coming Soon', lesson_type = 'other', unit_id = null, page_url = null, meta = '{"reviews":null}' where number = 54`);

  /* ═══════ TEST 1 — GROUP CREATION ═══════ */
  test('TEST 1 — Group creation');
  let groups = (await ta('select number, color, timezone from ak_groups order by number')).rows;
  eq(groups.map(g => g.number), ['633', '645'], 'Group 633 і 645 створені для викладача');
  eq(groups.map(g => g.color), ['#A78BFA', '#4D7CFE'], 'Кольори: purple / blue');
  const sched = (await ta(`select g.number, s.weekday, to_char(s.start_time,'HH24:MI') t from ak_group_schedules s join ak_groups g on g.id = s.group_id order by 1,2`)).rows;
  eq(sched.map(s => `${s.number}:${s.weekday}@${s.t}`), ['633:1@19:00', '633:3@19:00', '645:6@13:00'], 'Розклад: 633 Пн/Ср 19:00, 645 Сб 13:00');
  await db.query(`select ak_private.grant_teacher($1, 'Taras')`, [A.email]);                    // повторно
  await db.query(`select ak_private.seed_initial_groups(id) from ak_teachers`);
  eq(+(await one(ta('select count(*) from ak_groups'))), 2, 'Повторний запуск seed не дублює групи');
  await ta(`update ak_groups set color = '#FF0000' where number = '633'`);
  await db.query(`select ak_private.seed_initial_groups(id) from ak_teachers`);
  eq(await one(ta(`select color from ak_groups where number = '633'`)), '#FF0000', 'Повторний seed не перезаписує зміни викладача');
  await ta(`update ak_groups set color = '#A78BFA' where number = '633'`);
  const g633 = await one(ta(`select id from ak_groups where number = '633'`));
  const g645 = await one(ta(`select id from ak_groups where number = '645'`));
  const gTest = await one(ta(`select ak_teacher_create_group($1::jsonb)`, [JSON.stringify({ number: 'TEST-1', color: '#5FE3B3',
    schedule: [{ weekday: 1, start_time: '18:00' }, { weekday: 3, start_time: '19:00' }], students: [] })]));
  eq(+(await one(ta('select count(*) from ak_group_schedules where group_id = $1', [gTest]))), 2, 'Нова група з різним часом для різних днів');
  const gEmpty = await one(ta(`select ak_teacher_create_group($1::jsonb)`, [JSON.stringify({ number: 'TEST-NOSCHED' })]));
  ok(!!gEmpty, 'Група без учнів і без розкладу створюється');
  eq(+(await one(tb('select count(*) from ak_groups'))), 2, 'Інший викладач бачить лише свої групи');
  await throwsLike(() => tx('select ak_teacher_dashboard()'), /teacher access required/, 'Не-викладач не може викликати teacher API');
  await throwsLike(() => tx(`insert into ak_teachers(auth_user_id, display_name) values ($1,'Hacker')`, [X.id]), /permission denied|row-level security/,
    'Користувач не може сам призначити собі роль teacher');
  await throwsLike(() => ta(`update ak_teachers set role = 'admin'`), /permission denied/, 'Викладач не може змінити власну роль');

  /* ═══════ TEST 2 — STUDENT MANAGEMENT ═══════ */
  test('TEST 2 — Student management');
  const sAnna = await one(ta(`select ak_teacher_add_student($1, 'Anna K.', 'Anna', '🦊', null, null)`, [g633]));
  const sBulk = await one(ta(`select ak_teacher_bulk_add_students($1, $2::jsonb)`, [g633, JSON.stringify([{ name: 'Maksym' }, { name: 'Sofia' }, { name: 'Anna M.' }, { name: 'Anna M.' }])]));
  eq(sBulk.created, 4, 'Масове додавання: 4 рядки → 4 учні (однакові імена не об’єднуються)');
  const sOle = await one(ta(`select ak_teacher_add_student($1, 'Oleh', null, null, null, null)`, [g645]));
  eq(+(await one(ta(`select count(*) from ak_group_members where group_id = $1 and left_on is null`, [g633]))), 5, 'Group 633: 5 учнів');
  eq(+(await one(ta(`select count(*) from ak_group_members where group_id = $1 and left_on is null`, [g645]))), 1, 'Group 645: 1 учень — списки незалежні');
  await ta(`update ak_students set name = 'Anna Koval', display_name = 'Annie' where id = $1`, [sAnna]);
  eq(await one(ta(`select display_name from ak_students where id = $1`, [sAnna])), 'Annie', 'Зміна імені зберігається, ID той самий');
  await throwsLike(() => ta(`select ak_teacher_add_student($1, '   ', null, null, null, null)`, [g633]), /required/, 'Порожнє ім’я відхиляється');
  eq(+(await one(tb(`select count(*) from ak_students`))), 0, 'Інший викладач не бачить учнів');
  await throwsLike(() => tb(`insert into ak_group_members(group_id, student_id) values ($1, $2)`, [g633, sAnna]), /row-level security/,
    'Не можна додати чужого учня до групи');

  /* ═══════ TEST 3 — INDEPENDENT GROUP PROGRESS ═══════ */
  test('TEST 3 — Independent group progress');
  const L = async n => one(ta(`select id from ak_lessons where number = $1`, [n]));
  const ids = async (from, to) => (await ta(`select array_agg(id order by number) a from ak_lessons where number between $1 and $2`, [from, to])).rows[0].a;
  await ta(`select ak_teacher_set_lesson_status($1, $2::uuid[], 'completed', null, 'bulk_import', null, null)`, [g633, await ids(1, 36)]);
  await ta(`select ak_teacher_set_lesson_status($1, $2::uuid[], 'completed', null, 'bulk_import', null, null)`, [g645, await ids(1, 17)]);
  let s633 = await one(ta(`select ak_teacher_course_summary($1)`, [g633]));
  let s645 = await one(ta(`select ak_teacher_course_summary($1)`, [g645]));
  eq([s633.completed, s645.completed], [36, 17], 'Прогрес різний: 36 і 17');
  eq(s633.total, C.total, `Усього уроків курсу — ${C.total}`);
  eq(+s633.percent, Math.round(36 / C.total * 1000) / 10, `36 / ${C.total} × 100 = ${Math.round(36 / C.total * 1000) / 10}%`);
  eq(s633.next.number, 37, 'Наступний урок 633 — 37');
  eq(s645.next.number, 18, 'Наступний урок 645 — 18');
  ok(s633.lessons.filter(l => l.status === 'completed').every(l => l.completed_on === null), 'Bulk import не ставить сьогоднішню дату');
  eq(+(await one(ta(`select count(*) from ak_attendance`))), 0, 'Bulk import не створює відвідуваність');
  eq(+(await one(ta(`select count(*) from ak_lesson_sessions`))), 0, 'Bulk import не створює фіктивних занять');
  await ta(`select ak_teacher_set_lesson_status($1, array[$2]::uuid[], 'not_started', null, 'manual', null, null)`, [g633, await L(25)]);
  s633 = await one(ta(`select ak_teacher_course_summary($1)`, [g633]));
  s645 = await one(ta(`select ak_teacher_course_summary($1)`, [g645]));
  eq([s633.completed, s645.completed], [35, 17], 'Зняття галочки в 633 не змінює 645');
  eq(s633.gaps.map(g => g.number), [25], 'Показується пропуск: Lesson 25');
  eq(s633.next.number, 25, 'Автоматичний наступний — перший незавершений (25)');
  await ta(`select ak_teacher_set_next_lesson($1, $2)`, [g633, await L(37)]);
  s633 = await one(ta(`select ak_teacher_course_summary($1)`, [g633]));
  eq([s633.next.number, s633.next.reason], [37, 'manual'], 'Ручний вибір викладача має пріоритет');
  await ta(`select ak_teacher_set_lesson_status($1, array[$2]::uuid[], 'skipped', null, 'manual', null, null)`, [g633, await L(25)]);
  await ta(`select ak_teacher_set_next_lesson($1, null)`, [g633]);
  s633 = await one(ta(`select ak_teacher_course_summary($1)`, [g633]));
  eq([s633.next.number, s633.gaps.length, s633.skipped, s633.completed], [37, 0, 1, 35], 'Skipped не рахується як завершений і не є пропуском');
  await ta(`select ak_teacher_set_lesson_status($1, array[$2]::uuid[], null, true, 'manual', null, null)`, [g633, await L(36)]);
  s633 = await one(ta(`select ak_teacher_course_summary($1)`, [g633]));
  const l36 = s633.lessons.find(l => l.number === 36);
  eq([l36.status, l36.needs_revision], ['completed', true], 'Completed + Needs Revision одночасно');
  eq(l36.access, 'full', 'Пройдений урок відкритий для повторення (auto-unlock)');
  eq(s633.lessons.find(l => l.number === 40).access, 'locked', 'Майбутній урок заблокований');

  /* ═══════ TEST 4 — BULK PROGRESS EDITING + UNDO ═══════ */
  test('TEST 4 — Bulk progress + undo');
  const before = (await one(ta(`select ak_teacher_course_summary($1)`, [gTest]))).completed;
  const bulk = await one(ta(`select ak_teacher_set_lesson_status($1, $2::uuid[], 'completed', null, 'bulk_import', null, null)`, [gTest, await ids(1, 36)]));
  eq(bulk.changed, 36, 'Mark all up to Lesson 36 (включно) → 36 змін');
  eq((await one(ta(`select ak_teacher_last_batch($1)`, [gTest]))).count, 36, 'Остання масова дія знайдена для Undo');
  const undo = await one(ta(`select ak_teacher_undo_batch($1)`, [bulk.batch_id]));
  eq(undo.restored, 36, 'Undo відновив 36 уроків');
  eq((await one(ta(`select ak_teacher_course_summary($1)`, [gTest]))).completed, before, 'Попередні стани відновлено');
  const unit4 = (await ta(`select array_agg(l.id) a from ak_lessons l join ak_units u on u.id = l.unit_id where u.number = 4`)).rows[0].a;
  eq((await one(ta(`select ak_teacher_set_lesson_status($1, $2::uuid[], 'completed', null, 'bulk_import', null, null)`, [gTest, unit4]))).changed, 10, 'Mark Entire Unit 4 → 10 уроків');
  eq(+(await one(ta(`select count(*) from ak_progress_history where group_id = $1 and source = 'bulk_import'`, [gTest]))), 46, 'Історія змін зберігає джерело bulk_import');

  /* ═══════ TEST 6 / 7 / 8 — SESSION: attendance, autosave, resume, finish ═══════ */
  test('TEST 7/8 — Lesson session, resume, finish');
  const l37 = await L(37);
  const roster = (await ta(`select array_agg(student_id order by sort_order) a from ak_group_members where group_id = $1 and left_on is null`, [g633])).rows[0].a;
  const cid = crypto.randomUUID();
  const sess = await one(ta(`select ak_teacher_start_session($1, $2, $3, $4::jsonb, '{}'::jsonb, null)`, [cid, g633, l37,
    JSON.stringify(roster.map((id, i) => ({ student_id: id, present: i !== 4 })))]));
  const sess2 = await one(ta(`select ak_teacher_start_session($1, $2, $3, '[]'::jsonb, '{}'::jsonb, null)`, [cid, g633, l37]));
  eq(sess2.id, sess.id, 'Повторне надсилання створення сесії не дублює її (client_id)');
  eq((await one(ta(`select ak_teacher_course_summary($1)`, [g633]))).lessons.find(l => l.number === 37).status, 'in_progress', 'Запуск уроку → In Progress');
  await ta(`select ak_teacher_set_attendance($1, $2::jsonb, null)`, [sess.id, JSON.stringify(roster.map((id, i) => ({ student_id: id, status: i === 4 ? 'absent' : 'present' })))]);
  let save = await one(ta(`select ak_teacher_save_session($1, 0, $2::jsonb, false)`, [sess.id, JSON.stringify({ current_section: 'Listening', current_task: '3 of 8', session_progress: 65, lesson_state: { screen: 'c3', step: { c3: 2 } } })]));
  eq([save.ok, save.rev], [true, 1], 'Автозбереження: rev 0 → 1');
  const conflict = await one(ta(`select ak_teacher_save_session($1, 0, '{"current_task":"x"}'::jsonb, false)`, [sess.id]));
  eq(conflict.conflict, true, 'Застаріла версія → конфлікт, не перезаписує');
  const resumed = await one(ta(`select ak_teacher_get_session($1)`, [sess.id]));
  eq([resumed.current_section, resumed.current_task, +resumed.session_progress, resumed.lesson_state.step.c3], ['Listening', '3 of 8', 65, 2], 'Resume: відновлюється розділ, завдання, прогрес і стан уроку');
  eq((await one(ta(`select ak_teacher_course_summary($1)`, [g633]))).active_session.id, sess.id, 'Група показує незавершену сесію (Continue Lesson)');
  // результати в класі
  const rc = crypto.randomUUID();
  await ta(`select ak_teacher_record_result($1, $2, $3, 'vocab-1', 'vocab', 'correct')`, [rc, sess.id, roster[0]]);
  await ta(`select ak_teacher_record_result($1, $2, $3, 'vocab-1', 'vocab', 'correct')`, [rc, sess.id, roster[0]]);
  eq(+(await one(ta(`select count(*) from ak_classroom_results where session_id = $1`, [sess.id]))), 1, 'Оцінка не дублюється при повторі');
  await ta(`select ak_teacher_delete_result($1)`, [rc]);
  eq(+(await one(ta(`select count(*) from ak_classroom_results where session_id = $1`, [sess.id]))), 0, 'Undo останньої оцінки');
  await ta(`select ak_teacher_record_result($1, $2, $3, 'gram-2', 'grammar', 'with_help')`, [crypto.randomUUID(), sess.id, roster[1]]);
  // Save & continue later
  const paused = await one(ta(`select ak_teacher_finish_session($1, '{"pause":true}'::jsonb)`, [sess.id]));
  eq(paused.status, 'paused', 'Save & Continue Later → paused');
  eq((await one(ta(`select ak_teacher_course_summary($1)`, [g633]))).lessons.find(l => l.number === 37).status, 'in_progress', 'Урок лишається In Progress');
  save = await one(ta(`select ak_teacher_save_session($1, 2, '{"current_task":"4 of 8"}'::jsonb, false)`, [sess.id]));
  eq(save.ok, true, 'Після паузи сесію можна продовжити');
  // finish
  const fin = await one(ta(`select ak_teacher_finish_session($1, $2::jsonb)`, [sess.id, JSON.stringify({ mark_completed: true, save_attendance: true, save_results: true, unlock_practice: true, set_next_auto: true, notes: 'Great energy today.' })]));
  eq(fin.lesson_status, 'completed', 'Finish → урок отримує галочку Completed');
  eq(fin.next.number, 38, 'Наступний урок оновився → 38');
  s633 = await one(ta(`select ak_teacher_course_summary($1)`, [g633]));
  const l37row = s633.lessons.find(l => l.number === 37);
  ok(l37row.completed_on !== null && l37row.source === 'lesson_completion', 'Дата проведення = фактична дата заняття, джерело lesson_completion');
  eq(l37row.access, 'full', 'Після уроку відкрито повторення для учнів');
  eq(+(await one(ta(`select count(*) from ak_attendance where session_id = $1`, [sess.id]))), 5, 'Відвідуваність збережена (5 записів)');
  eq(+(await one(ta(`select count(*) from ak_teacher_notes where session_id = $1`, [sess.id]))), 1, 'Нотатка до уроку збережена');
  eq(+(await one(ta(`select count(*) from ak_attendance where group_id = $1`, [g645]))), 0, 'Дії з 633 не торкнулись 645');

  /* ═══════ TRANSFER ═══════ */
  test('Transfer student');
  const tr = await one(ta(`select ak_teacher_transfer_student($1, $2, null)`, [roster[3], g645]));
  eq(tr.moved, true, 'Учня переведено');
  eq(+(await one(ta(`select count(*) from ak_group_members where student_id = $1`, [roster[3]]))), 2, 'Історія належності до груп збережена');
  eq(+(await one(ta(`select count(*) from ak_attendance where student_id = $1 and group_id = $2`, [roster[3], g633]))), 1, 'Попередня відвідуваність лишилась за групою 633');
  eq((await one(ta(`select ak_teacher_course_summary($1)`, [g645]))).completed, 17, 'Прогрес нової групи не змінився автоматично');

  /* ═══════ TEST 9 — STUDENT LOGIN ═══════ */
  test('TEST 9 — Student login');
  const link = await one(ta(`select ak_teacher_create_access_link($1, 168)`, [sAnna]));
  ok(link.token.length >= 30, 'Токен криптографічно випадковий (192 біти)');
  eq(+(await one(db.query(`select count(*) from ak_student_access where token_hash = $1`, [link.token]))), 0, 'У базі немає токена у відкритому вигляді');
  eq(+(await one(db.query(`select count(*) from ak_student_access where token_hash = encode(extensions.digest($1::text, 'sha256'), 'hex')`, [link.token]))), 1, 'У базі лише sha256-хеш');
  const prev = await one(anon(`select ak_student_preview_activation($1)`, [link.token]));
  eq([prev.ok, prev.name, prev.group.number], [true, 'Annie', '633'], 'Учень бачить своє ім’я та групу');
  const act = await one(anon(`select ak_student_activate($1, '🐼', false, 'Anna phone')`, [link.token]));
  ok(!!act.device_token, 'Активація створює захищену сесію пристрою');
  eq(act.profile.student.avatar, '🐼', 'Аватар обрано');
  const dev = act.device_token;
  eq((await one(anon(`select ak_student_session($1)`, [dev]))).student.name, 'Annie', 'Повторний вхід (Continue as Anna) працює');
  await throwsLike(() => anon(`select ak_student_activate($1, null, false, null)`, [link.token]), /not valid/, 'Використане посилання не активується повторно');
  eq((await one(anon(`select ak_student_preview_activation($1)`, [link.token]))).reason, 'used', 'Preview показує «used»');
  // shared device
  const link2 = await one(ta(`select ak_teacher_create_access_link($1, 168)`, [sAnna]));
  const act2 = await one(anon(`select ak_student_activate($1, null, true, 'School PC')`, [link2.token]));
  const exp = await one(db.query(`select expires_at - now() < interval '13 hours' from ak_student_access where token_hash = encode(extensions.digest($1::text,'sha256'),'hex')`, [act2.device_token]));
  eq(exp, true, 'Shared Device: сесія коротка (12 год)');
  // regenerate revokes old unused link
  const l3 = await one(ta(`select ak_teacher_create_access_link($1, 1)`, [sAnna]));
  const l4 = await one(ta(`select ak_teacher_create_access_link($1, 1)`, [sAnna]));
  eq((await one(anon(`select ak_student_preview_activation($1)`, [l3.token]))).reason, 'revoked', 'Regenerate відкликає попереднє посилання');
  ok((await one(anon(`select ak_student_preview_activation($1)`, [l4.token]))).ok, 'Нове посилання дійсне');
  await db.query(`update ak_student_access set expires_at = now() - interval '1 minute' where token_hash = encode(extensions.digest($1::text,'sha256'),'hex')`, [l4.token]);
  eq((await one(anon(`select ak_student_preview_activation($1)`, [l4.token]))).reason, 'expired', 'Прострочене посилання не працює');
  // revoke devices
  await ta(`select ak_teacher_revoke_access($1, 'devices')`, [sAnna]);
  await throwsLike(() => anon(`select ak_student_session($1)`, [dev]), /sign in again/, 'Log Out All Devices: сесія учня більше не працює');
  // rate limit
  let blocked = false;
  for (let i = 0; i < 35; i++) { try { await as('anon', { role: 'anon', ip: '10.9.9.9' }, `select ak_student_preview_activation('guess-${i}')`); } catch (e) { if (/Too many/.test(e.message)) { blocked = true; break; } } }
  eq(blocked, true, 'Rate limiting для активації (30 спроб / 10 хв з одного IP)');

  /* ═══════ TEST 10 — STUDENT PRIVACY ═══════ */
  test('TEST 10 — Student privacy');
  const link5 = await one(ta(`select ak_teacher_create_access_link($1, 168)`, [sAnna]));
  const devA = (await one(anon(`select ak_student_activate($1, null, false, null)`, [link5.token]))).device_token;
  for (const t of ['ak_students', 'ak_teacher_notes', 'ak_groups', 'ak_attendance', 'ak_vocabulary_progress', 'ak_student_access', 'ak_teachers', 'ak_lesson_sessions']) {
    await throwsLike(() => anon(`select * from ${t} limit 1`), /permission denied/, `anon: таблиця ${t} закрита`);
  }
  const sess_view = await one(anon(`select ak_student_session($1)`, [devA]));
  ok(!JSON.stringify(sess_view).includes('Maksym') && !JSON.stringify(sess_view).includes('notes'), 'Кабінет учня не містить даних інших учнів і нотаток');
  await throwsLike(() => anon(`select ak_teacher_dashboard()`), /permission denied/, 'Учень не має доступу до Teacher API');
  const lessonsView = await one(anon(`select ak_student_lessons($1)`, [devA]));
  eq(lessonsView.find(l => l.number === 40).access, 'locked', 'Майбутній урок заблокований для учня');
  eq(lessonsView.find(l => l.number === 40).words, null, 'Заблокований урок не віддає матеріали');
  const gr = await one(anon(`select ak_student_practice_items($1, 'grammar', '{}'::jsonb, 60)`, [devA]));
  ok(gr.items.length > 0 && gr.items.every(i => i.q.a === undefined && i.q.wrong === undefined && i.q.why === undefined), 'Граматика приходить без ключів відповідей');
  ok(gr.items.every(i => i.lesson <= 37), 'У практиці лише доступні уроки');
  const lockedItem = await one(db.query(`select gi.id from ak_grammar_items gi join ak_lessons l on l.id = gi.lesson_id where l.number = 45 limit 1`));
  const psid = await one(anon(`select ak_student_start_practice($1, $2, 'grammar', 'mixed', '{}'::jsonb, 10)`, [devA, crypto.randomUUID()]));
  await throwsLike(() => anon(`select ak_student_submit_answer($1, $2, $3, 'grammar', $4, 'mc', '0', null)`, [devA, crypto.randomUUID(), psid, lockedItem]),
    /locked/, 'Backend відхиляє відповідь на заблокований урок');

  /* ═══════ TEST 11 — PRACTICE PROGRESS ═══════ */
  test('TEST 11 — Practice progress, XP, mistakes, SRS');
  const vocab = await one(anon(`select ak_student_practice_items($1, 'vocabulary', $2::jsonb, 10)`, [devA, JSON.stringify({ lesson_id: await L(34) })]));
  ok(vocab.items.length === 10 && vocab.items.every(i => i.lesson === 34), 'Слова уроку 34 (реальна лексика курсу)');
  const vs = await one(anon(`select ak_student_start_practice($1, $2, 'vocabulary', 'en_ua', $3::jsonb, 10)`, [devA, crypto.randomUUID(), JSON.stringify({ lesson_id: await L(34) })]));
  const w0 = vocab.items[0], w1 = vocab.items[1];
  const c1 = crypto.randomUUID();
  const r1 = await one(anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'en_ua', $5, null)`, [devA, c1, vs, w0.id, w0.translation]));
  eq([r1.correct, r1.xp], [true, 10], 'Правильна відповідь → +10 XP (рахує сервер)');
  const r1dup = await one(anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'en_ua', $5, null)`, [devA, c1, vs, w0.id, w0.translation]));
  eq(r1dup.duplicate, true, 'Повторне надсилання того самого результату не дає XP');
  const r1again = await one(anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'en_ua', $5, null)`, [devA, crypto.randomUUID(), vs, w0.id, w0.translation]));
  eq(r1again.xp, 0, 'Те саме слово в тій самій сесії не дає XP вдруге');
  const part = w0.translation.split(/\s*[;,]\s*/)[0];
  eq((await one(anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'en_ua', $5, null)`, [devA, crypto.randomUUID(), vs, w0.id, '  ' + part.toUpperCase() + ' ']))).correct, true,
    'Регістр, пробіли і частина перекладу через «;» приймаються');
  const r2 = await one(anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'ua_en', 'totally wrong', null)`, [devA, crypto.randomUUID(), vs, w1.id]));
  eq([r2.correct, r2.correct_answer], [false, w1.word], 'Неправильна відповідь + правильний варіант');
  const mistakes = await one(anon(`select ak_student_mistakes($1)`, [devA]));
  eq(mistakes.length, 1, 'Помилка потрапила в My Mistakes');
  eq(mistakes[0].student_answer, 'totally wrong', 'Збережено відповідь учня');
  const vp = await one(db.query(`select status from ak_vocabulary_progress where vocabulary_item_id = $1`, [w0.id]));
  ok(vp !== 'mastered', 'Слово НЕ Mastered після правильних відповідей в один день');
  // виправлення помилки: 1 правильна відповідь → improving, не видаляється
  await anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'ua_en', $5, null)`, [devA, crypto.randomUUID(), vs, w1.id, w1.word]);
  eq((await one(anon(`select ak_student_mistakes($1)`, [devA])))[0].status, 'improving', 'Після однієї правильної відповіді помилка не зникає (improving)');
  const fl = await one(anon(`select ak_student_submit_answer($1, $2, $3, 'vocab', $4, 'flashcard', null, true)`, [devA, crypto.randomUUID(), vs, vocab.items[2].id]));
  eq([fl.self_assessed, fl.xp], [true, 2], 'Флешкарта = самооцінка, позначена окремо, мало XP');
  const fin1 = await one(anon(`select ak_student_finish_practice($1, $2)`, [devA, vs]));
  ok(fin1.answered === 6 && fin1.correct === 5 && fin1.bonus === 20, 'Підсумок: 6 відповідей, 5 правильних, бонус за сесію');
  ok(fin1.new_achievements.includes('first_steps'), 'Досягнення First Steps');
  const fin2 = await one(anon(`select ak_student_finish_practice($1, $2)`, [devA, vs]));
  eq(fin2.bonus, 0, 'Повторне завершення не дає бонус удруге');
  // grammar answer checking
  const gitem = (await one(anon(`select ak_student_practice_items($1, 'grammar', $2::jsonb, 60)`, [devA, JSON.stringify({ lesson_id: await L(35) })]))).items.find(i => i.t === 'gap');
  const gans = await one(db.query(`select item->'a'->>0 from ak_grammar_items where id = $1`, [gitem.id]));
  const gs = await one(anon(`select ak_student_start_practice($1, $2, 'grammar', 'gap', '{}'::jsonb, 5)`, [devA, crypto.randomUUID()]));
  eq((await one(anon(`select ak_student_submit_answer($1, $2, $3, 'grammar', $4, 'gap', $5, null)`, [devA, crypto.randomUUID(), gs, gitem.id, gans]))).correct, true, 'Граматика: правильна відповідь перевірена сервером');
  const prof = await one(anon(`select ak_student_session($1)`, [devA]));
  ok(prof.xp === fin1.total_xp + 10 && prof.stats.words_seen >= 3, 'XP і статистика в кабінеті — з реальних даних');


  // урок повторення відкриває матеріали уроків, які він повторює
  const gRev = await one(ta(`select ak_teacher_create_group($1::jsonb)`, [JSON.stringify({ number: 'TEST-REV' })]));
  const sRev = await one(ta(`select ak_teacher_add_student($1, 'Rev Student', null, null, null, null)`, [gRev]));
  await ta(`select ak_teacher_set_lesson_status($1, array[$2]::uuid[], 'completed', null, 'manual', null, null)`, [gRev, await L(36)]);
  const lRev = await one(ta(`select ak_teacher_create_access_link($1, 24)`, [sRev]));
  const dRev = (await one(anon(`select ak_student_activate($1, null, false, null)`, [lRev.token]))).device_token;
  const revItems = await one(anon(`select ak_student_practice_items($1, 'vocabulary', $2::jsonb, 60)`, [dRev, JSON.stringify({ lesson_id: await L(36) })]));
  eq([...new Set(revItems.items.map(i => i.lesson))], [34], 'Revision 34–35 (L36) відкриває лексику уроку 34');
  const revGr = await one(anon(`select ak_student_practice_items($1, 'grammar', $2::jsonb, 60)`, [dRev, JSON.stringify({ lesson_id: await L(36) })]));
  eq([...new Set(revGr.items.map(i => i.lesson))], [35], '… і граматику уроку 35');
  eq((await one(anon(`select ak_student_practice_items($1, 'vocabulary', '{}'::jsonb, 60)`, [dRev]))).items.every(i => i.lesson === 34), true, 'Інші уроки лишаються закритими');

  /* ═══════ ANALYTICS ═══════ */
  test('TEST — Analytics');
  const ga = await one(ta(`select ak_teacher_group_analytics($1, null, null)`, [g633]));
  eq(ga.classes_conducted, 1, 'Проведено 1 заняття (не плутати з 36 завершеними уроками)');
  eq(+ga.attendance_rate, 80, 'Середня відвідуваність 4/5 = 80%');
  const sa = await one(ta(`select ak_teacher_student_analytics($1, null, null)`, [sAnna]));
  ok(sa.practice.answers > 0 && sa.attendance.records === 1, 'Індивідуальна аналітика учня');
  const empty = await one(ta(`select ak_teacher_student_analytics($1, null, null)`, [sOle]));
  eq(empty.practice.vocab_accuracy, null, 'Немає даних → null («Not enough data yet»), а не 0%');
  const dash = await one(ta(`select ak_teacher_dashboard()`));
  ok(dash.groups.length === 5 && dash.counts.classes_conducted === 1, 'Dashboard: групи й лічильники');

  /* ═══════ PERSONAL DATA ERASURE ═══════ */
  test('Data deletion');
  await throwsLike(() => ta(`select ak_teacher_delete_student_data($1, 'wrong')`, [sOle]), /does not match/, 'Видалення лише з підтвердженням імені');
  eq(await one(ta(`select ak_teacher_delete_student_data($1, 'Oleh')`, [sOle])), true, 'Персональні дані видалено після підтвердження');

  console.log(JSON.stringify({ passed: results.length, results }, null, 1));
  await db.end();
})().catch(async e => {
  console.error('FAIL in', current, '\n', e.message);
  console.log(JSON.stringify({ passed: results.length, failedAt: current, error: e.message }));
  process.exitCode = 1; try { await db.end(); } catch (_) {}
});
