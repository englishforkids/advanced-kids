# Структура бази даних, правила доступу, серверні функції

PostgreSQL у Supabase (проєкт спільний з іншими застосунками). **Усі таблиці й функції платформи мають
префікс `ak_`**, службові функції — у схемі `ak_private`, індекси — теж з `ak_`. Нижче для стислості
імена подано без префікса: `students` = `public.ak_students`, `teacher_dashboard` = `public.ak_teacher_dashboard`.
Код сайту додає префікс автоматично (`core/ak-db.js`, `DB_PREFIX` у `core/ak-config.js`).

Усі ID — UUID. У кожній таблиці: `id`, `created_at`, `updated_at` (тригер),
перевірки значень (CHECK), унікальні ключі проти дублювання, індекси для частих запитів.
Номер групи та ім'я учня — лише відображувані значення; зв'язки йдуть через UUID.

## Таблиці (25 з ТЗ + 4 допоміжні)

| Таблиця | Призначення | Ключові обмеження |
|---|---|---|
| `teachers` | викладач ↔ `auth.users` | `auth_user_id` unique; роль/статус не можна змінити з браузера |
| `courses`, `units`, `lessons` | спільна бібліотека курсу | `lessons(course_id, number)`, `(course_id, code 'L37')` unique; стабільний UUID — зміна назви/номера не губить прогрес |
| `groups` | навчальні групи | `(teacher_id, number)` unique (ідемпотентний seed 633/645), колір, пояс, статус, `manual_next_lesson_id` |
| `group_schedules` | розклад: день + час (різний час для різних днів) | `(group_id, weekday, start_time)` unique |
| `group_settings` | Teacher Setup групи, доступ, гейміфікація, оцінювання | одна на групу |
| `students` | профіль: ім'я, відображуване ім'я, аватар, дата приєднання, приватні нотатки | без e-mail/телефону/адреси/дати народження |
| `group_members` | належність + історія | частковий unique: **одна активна група** на учня; `left_on` зберігає історію |
| `group_lesson_progress` | статус уроку в групі | `(group_id, lesson_id)` unique; `needs_revision` — окрема ознака; `source` = manual / bulk_import / lesson_completion / lesson_session / teacher_correction |
| `progress_history` | журнал змін прогресу з `batch_id` | для Undo масових дій |
| `lesson_sessions` | проведення уроку (усі поля з розділу 10 ТЗ) + повний стан сторінки уроку | `client_id` unique (без дублів), `rev` (оптимістичне блокування), `class_dates[]` |
| `attendance` | відвідуваність на конкретну дату | `(session_id, student_id, class_date)` unique |
| `classroom_results` | усні відповіді в класі | `client_id` unique; Correct / With help / Incorrect / Skipped / Not assessed |
| `vocabulary_items`, `grammar_items` | контент для практики з `study/data` | `code` unique |
| `student_lesson_progress` | самостійна практика за уроком | `(student_id, lesson_id)` unique |
| `practice_sessions`, `practice_attempts` | тренування та відповіді | `client_id` unique — повторне надсилання не дублює |
| `vocabulary_progress` | знання кожного слова (спроби, серії, дні, інтервал, рівень, статус) | `(student_id, vocabulary_item_id)` unique |
| `grammar_progress` | точність за граматичними темами | `(student_id, topic_code)` unique |
| `student_mistakes` | My Mistakes | `(student, item, exercise)` unique; статус active → improving → resolved (2 правильні поспіль) |
| `student_achievements` | досягнення | `(student_id, code)` unique |
| `xp_events` | журнал XP | `(student_id, source_type, source_id)` unique → XP нараховується один раз |
| `teacher_notes` | приватні нотатки (категорії з розділу 21) | лише викладач |
| `student_access` | посилання активації та пристрої учня | **лише sha256 токена**, термін дії, used/revoked, shared device |
| `lesson_access` | ручні винятки доступу групи до уроку | Locked / Practice only / Full / Teacher only |
| `audit_logs` | журнал дій | пишуть лише тригери/серверні функції |
| `ak_private.rate_limits` | ліміти спроб активації | недоступна через API |

## Ролі та RLS

* **teacher** — користувач Supabase Auth з рядком у `teachers`. Створюється лише функцією
  `ak_private.grant_teacher(email, name)` у SQL Editor. Самопризначення неможливе: INSERT у `teachers`
  заборонено, UPDATE дозволено лише для `display_name`, `settings`.
* **student** — без облікового запису Auth. Після активації має device-токен; **жодна таблиця учневі напряму
  не доступна** — лише функції `student_*` (security definer), які перевіряють токен.
* **anon** — `revoke all` на всіх таблицях.

Політики (SELECT / INSERT / UPDATE / DELETE):

| Таблиці | Викладач |
|---|---|
| `groups`, `students`, `lesson_sessions`, `teacher_notes` | усе, лише `teacher_id = мій` |
| `group_schedules`, `group_settings`, `group_lesson_progress`, `progress_history`, `lesson_access` | усе, лише для моїх груп |
| `group_members` | і група, і учень мають бути мої (не можна «вкрасти» чужого учня) |
| `attendance`, `classroom_results` | лише в моїх сесіях і для моїх учнів |
| практика учнів, XP, досягнення, слова, помилки | лише **читання** для моїх учнів (пише сервер) |
| `student_access` | лише читання (створення/відкликання — функціями) |
| `courses`, `units`, `lessons`, `vocabulary_items`, `grammar_items` | читання/додавання/оновлення; видалення заборонено |
| `audit_logs` | лише читання власного журналу |

Перевірено тестами (`tests/db/acceptance.test.cjs`): інший викладач не бачить груп/учнів; не-викладач не може
викликати teacher API; anon не читає жодну таблицю; учень не отримує даних інших учнів, нотаток, ключів відповідей
граматики; відповідь на заблокований урок відхиляється на сервері.

## Серверні функції (RPC)

Edge Functions не знадобились: уся захищена логіка — у функціях PostgreSQL, які виконуються на сервері Supabase.

**Викладач** (security invoker — RLS діє і всередині): `teacher_dashboard`, `teacher_course_summary`,
`teacher_set_lesson_status`, `teacher_undo_batch`, `teacher_last_batch`, `teacher_set_next_lesson`, `teacher_create_group`,
`teacher_set_schedule`, `teacher_add_student`, `teacher_bulk_add_students`, `teacher_transfer_student`,
`teacher_set_student_status`, `teacher_delete_student_data`, `teacher_students_overview`, `teacher_create_access_link`,
`teacher_revoke_access`, `teacher_start_session`, `teacher_save_session`, `teacher_get_session`, `teacher_set_attendance`,
`teacher_record_result`, `teacher_delete_result`, `teacher_finish_session`, `teacher_group_analytics`,
`teacher_student_analytics`, `teacher_sync_course`, `whoami`.

**Учень** (security definer + перевірка device-токена): `student_preview_activation`, `student_activate`,
`student_logout`, `student_session`, `student_set_avatar`, `student_lessons`, `student_practice_items`,
`student_start_practice`, `student_submit_answer`, `student_finish_practice`, `student_vocabulary`, `student_mistakes`.

**Логіка, що рахується лише на сервері:** правильність відповіді (регістр, пробіли, скорочення, варіанти перекладу),
XP (10 за перевірену відповідь, 2 за самооцінку флешкарти; одне слово — не більше 3 разів на день і раз за сесію;
денна межа 800; бонус за сесію раз), рівні, серії, досягнення, інтервальне повторення (1 → 3 → 7 → 14 → 30 днів,
помилка скорочує інтервал), статус Mastered (≥4 перевірені правильні поспіль, ≥3 різні дні, ≥80%).

**Наступний урок:** 1) ручний вибір викладача (доки урок не завершено) → 2) незавершена сесія →
3) перший незавершений і непропущений урок. Пропуски (gaps) показуються окремо.
**Прогрес курсу:** Completed / усі опубліковані уроки курсу × 100; Skipped не рахується.
