# Результати тестів

Середовище: **ізольоване локальне** — PostgreSQL 16 з тими самими міграціями й RLS, що для Supabase
(`tests/sql/00_supabase_shim.sql` імітує ролі `anon`/`authenticated` і `auth.uid()`), Chromium (Playwright),
справжній `@supabase/supabase-js@2.45.4`. Запити браузера до `*.supabase.co` перенаправлялися на тестовий шлюз
(`tests/e2e/gateway.cjs` — мінімальна імітація PostgREST/GoTrue). Реальний прогрес груп не змінювався.

Запуск: `PGHOST=… PGPORT=… NODE_PATH=… tests/run-all.sh` · Дата прогону: 12.12.2026.

**Разом: 118 перевірок бази + 124 перевірки в браузері + тест співіснування — 243 пройдено, 0 провалено.**
Версія з префіксом `ak_` (спільний проєкт Supabase).

**Співіснування з іншими застосунками** (`tests/sql/10_other_apps_before.sql` → міграції двічі → `11_other_apps_after.sql`):
у тестовій базі заздалегідь створено чужі таблиці `grammar_progress`, `lesson_access`, `teacher_notes`, `students`, `groups`
з власними політиками RLS, тригер і функцію `teacher_notes_touch`. Після міграцій: політики, права anon, дані, колонки, тригер
і права на функцію — без змін; створено рівно 28 таблиць `ak_…`. ✅

⚠ Не перевірено на «живому» Supabase (з цього середовища він недоступний): реальний вхід через Supabase Auth
(пароль / Magic Link / відновлення пароля), заголовки IP для rate limit, поведінка справжнього PostgREST.
Після виконання міграцій раджу пройти короткий чек-лист з `docs/IMPLEMENTATION-STATUS.md` → «Перша перевірка».

## Відповідність сценаріям ТЗ (розділ 28)

| Тест ТЗ | Де перевірено | Результат |
|---|---|---|
| 1 Group Creation | DB «TEST 1» (11) + E2E test_01 | ✅ |
| 2 Student Management | DB «TEST 2» (7) + E2E test_01 | ✅ |
| 3 Independent Group Progress | DB «TEST 3» (16) + E2E test_01 | ✅ |
| 4 Bulk Progress Editing + Undo | DB «TEST 4» (6) + E2E test_01 | ✅ |
| 5 Automatic Student Loading | E2E test_02 | ✅ |
| 6 Attendance & Task Distribution (5 учнів, 1 відсутній, Vocabulary ×3 → 12) | E2E test_02 (у лаунчері й у рушії уроку 36) | ✅ |
| 7 Resume Lesson (закрити, очистити локальний стан, відновити з хмари) | E2E test_02 + DB | ✅ |
| 8 Finish Lesson | E2E test_02 + DB | ✅ |
| 9 Student Login (посилання, повторний вхід, одноразовість, відкликання) | DB «TEST 9» (15) + E2E test_03 | ✅ |
| 10 Student Privacy (backend) | DB «TEST 10» (15) + E2E test_03 | ✅ |
| 11 Practice Progress | DB «TEST 11» (16+3) + E2E test_03 | ✅ |
| 12 Cross-Device Sync | E2E test_03 (другий пристрій бачить ті самі XP і помилки), test_02 (Resume) | ✅ |
| 13 Responsive Design (1920/1366/1280/1024/390/360) + Presentation Mode | E2E test_06 | ✅ (Focus Mode — без змін у коді уроків) |
| 14 Backward Compatibility (33 уроки напряму) | E2E test_04 | ✅ немає нових JS-помилок |

## Вивід прогону

### База даних (tests/db/acceptance.test.cjs)

**TEST 1 — Group creation**
- ✅ Group 633 і 645 створені для викладача
- ✅ Кольори: purple / blue
- ✅ Розклад: 633 Пн/Ср 19:00, 645 Сб 13:00
- ✅ Повторний запуск seed не дублює групи
- ✅ Повторний seed не перезаписує зміни викладача
- ✅ Нова група з різним часом для різних днів
- ✅ Група без учнів і без розкладу створюється
- ✅ Інший викладач бачить лише свої групи
- ✅ Не-викладач не може викликати teacher API
- ✅ Користувач не може сам призначити собі роль teacher
- ✅ Викладач не може змінити власну роль

**TEST 2 — Student management**
- ✅ Масове додавання: 4 рядки → 4 учні (однакові імена не об’єднуються)
- ✅ Group 633: 5 учнів
- ✅ Group 645: 1 учень — списки незалежні
- ✅ Зміна імені зберігається, ID той самий
- ✅ Порожнє ім’я відхиляється
- ✅ Інший викладач не бачить учнів
- ✅ Не можна додати чужого учня до групи

**TEST 3 — Independent group progress**
- ✅ Прогрес різний: 36 і 17
- ✅ Усього опублікованих уроків курсу — 51
- ✅ 36 / 51 × 100 = 70.6%
- ✅ Наступний урок 633 — 37
- ✅ Наступний урок 645 — 18
- ✅ Bulk import не ставить сьогоднішню дату
- ✅ Bulk import не створює відвідуваність
- ✅ Bulk import не створює фіктивних занять
- ✅ Зняття галочки в 633 не змінює 645
- ✅ Показується пропуск: Lesson 25
- ✅ Автоматичний наступний — перший незавершений (25)
- ✅ Ручний вибір викладача має пріоритет
- ✅ Skipped не рахується як завершений і не є пропуском
- ✅ Completed + Needs Revision одночасно
- ✅ Пройдений урок відкритий для повторення (auto-unlock)
- ✅ Майбутній урок заблокований

**TEST 4 — Bulk progress + undo**
- ✅ Mark all up to Lesson 36 (включно) → 36 змін
- ✅ Остання масова дія знайдена для Undo
- ✅ Undo відновив 36 уроків
- ✅ Попередні стани відновлено
- ✅ Mark Entire Unit 4 → 10 уроків
- ✅ Історія змін зберігає джерело bulk_import

**TEST 7/8 — Lesson session, resume, finish**
- ✅ Повторне надсилання створення сесії не дублює її (client_id)
- ✅ Запуск уроку → In Progress
- ✅ Автозбереження: rev 0 → 1
- ✅ Застаріла версія → конфлікт, не перезаписує
- ✅ Resume: відновлюється розділ, завдання, прогрес і стан уроку
- ✅ Група показує незавершену сесію (Continue Lesson)
- ✅ Оцінка не дублюється при повторі
- ✅ Undo останньої оцінки
- ✅ Save & Continue Later → paused
- ✅ Урок лишається In Progress
- ✅ Після паузи сесію можна продовжити
- ✅ Finish → урок отримує галочку Completed
- ✅ Наступний урок оновився → 38
- ✅ Дата проведення = фактична дата заняття, джерело lesson_completion
- ✅ Після уроку відкрито повторення для учнів
- ✅ Відвідуваність збережена (5 записів)
- ✅ Нотатка до уроку збережена
- ✅ Дії з 633 не торкнулись 645

**Transfer student**
- ✅ Учня переведено
- ✅ Історія належності до груп збережена
- ✅ Попередня відвідуваність лишилась за групою 633
- ✅ Прогрес нової групи не змінився автоматично

**TEST 9 — Student login**
- ✅ Токен криптографічно випадковий (192 біти)
- ✅ У базі немає токена у відкритому вигляді
- ✅ У базі лише sha256-хеш
- ✅ Учень бачить своє ім’я та групу
- ✅ Активація створює захищену сесію пристрою
- ✅ Аватар обрано
- ✅ Повторний вхід (Continue as Anna) працює
- ✅ Використане посилання не активується повторно
- ✅ Preview показує «used»
- ✅ Shared Device: сесія коротка (12 год)
- ✅ Regenerate відкликає попереднє посилання
- ✅ Нове посилання дійсне
- ✅ Прострочене посилання не працює
- ✅ Log Out All Devices: сесія учня більше не працює
- ✅ Rate limiting для активації (30 спроб / 10 хв з одного IP)

**TEST 10 — Student privacy**
- ✅ anon: таблиця students закрита
- ✅ anon: таблиця teacher_notes закрита
- ✅ anon: таблиця groups закрита
- ✅ anon: таблиця attendance закрита
- ✅ anon: таблиця vocabulary_progress закрита
- ✅ anon: таблиця student_access закрита
- ✅ anon: таблиця teachers закрита
- ✅ anon: таблиця lesson_sessions закрита
- ✅ Кабінет учня не містить даних інших учнів і нотаток
- ✅ Учень не має доступу до Teacher API
- ✅ Майбутній урок заблокований для учня
- ✅ Заблокований урок не віддає матеріали
- ✅ Граматика приходить без ключів відповідей
- ✅ У практиці лише доступні уроки
- ✅ Backend відхиляє відповідь на заблокований урок

**TEST 11 — Practice progress, XP, mistakes, SRS**
- ✅ Слова уроку 34 (реальна лексика курсу)
- ✅ Правильна відповідь → +10 XP (рахує сервер)
- ✅ Повторне надсилання того самого результату не дає XP
- ✅ Те саме слово в тій самій сесії не дає XP вдруге
- ✅ Регістр, пробіли і частина перекладу через «;» приймаються
- ✅ Неправильна відповідь + правильний варіант
- ✅ Помилка потрапила в My Mistakes
- ✅ Збережено відповідь учня
- ✅ Слово НЕ Mastered після правильних відповідей в один день
- ✅ Після однієї правильної відповіді помилка не зникає (improving)
- ✅ Флешкарта = самооцінка, позначена окремо, мало XP
- ✅ Підсумок: 6 відповідей, 5 правильних, бонус за сесію
- ✅ Досягнення First Steps
- ✅ Повторне завершення не дає бонус удруге
- ✅ Граматика: правильна відповідь перевірена сервером
- ✅ XP і статистика в кабінеті — з реальних даних
- ✅ Revision 34–35 (L36) відкриває лексику уроку 34
- ✅ … і граматику уроку 35
- ✅ Інші уроки лишаються закритими

**TEST — Analytics**
- ✅ Проведено 1 заняття (не плутати з 36 завершеними уроками)
- ✅ Середня відвідуваність 4/5 = 80%
- ✅ Індивідуальна аналітика учня
- ✅ Немає даних → null («Not enough data yet»), а не 0%
- ✅ Dashboard: групи й лічильники

**Data deletion**
- ✅ Видалення лише з підтвердженням імені
- ✅ Персональні дані видалено після підтвердження

### Браузер (tests/e2e/*.py)

```
── test_00_login.py
PASS Teacher login (email + password) → Dashboard: Welcome back, Taras!
── test_01_groups_students_progress.py
PASS My Groups shows Group 633 and Group 645
PASS TEST-1 persisted after reload with 5 students: ['Anna K.', 'Maksym', 'Sofia', 'Artem', 'Danylo']
PASS New group appears in My Groups
PASS Bulk preview: 5 rows, empty line ignored, duplicate flagged
PASS Group 633 has 5 students
PASS Group 645 has only its own student (lists independent)
PASS Rename saved, same student id
PASS Preview shows 36 lessons for 633: 36 lessons will be changed (0 already in this state)
PASS 633: 36 of 51 completed
PASS Progress persists after reload
PASS Unticking L30 → 35 of 51
PASS Gap warning shows Lesson 30
PASS 645 unchanged: 17 of 51
PASS Compare table checkbox updated 645 → 18
PASS TEST-1 bulk applied 36
PASS Undo restored previous state (0 of 51)
── test_02_lesson_session.py
PASS Launch loads group students automatically: 633=['Anna', 'Maksym', 'Sofia', 'Anna', 'Danylo'] 645=['Olezhka']
PASS Unchecked one: 4 of 5 present
PASS Vocabulary ×3 with 4 present students → 12 tasks
PASS Lesson engine got 4 present students, absent excluded: ['Anna K.', 'Maksym', 'Sofia', 'Artem']
PASS Engine vocab multiplier = 3 (got 3)
PASS Engine: 12 vocabulary tasks for 4 students (got 12)
PASS Bridge panel shown in lesson
PASS Autosave indicator: All changes saved (server confirmed)
PASS Group shows Continue Lesson for the unfinished session
PASS CONTINUE WHERE YOU LEFT OFF card shown
PASS Resume restored screen c3-gist step 0 from the cloud
PASS Resume kept the same participants
PASS Finish: lesson marked completed; next lesson recomputed (L1 — first unfinished for TEST-1)
PASS L36 checkbox ticked in Progress
PASS Practice for L36 unlocked for students
PASS Attendance journal: 4 present, 1 absent
── test_03_student_accounts_practice.py
PASS Access link generated
PASS QR code generated
PASS Student sees own name and group
PASS Token removed from the address bar
PASS Home: HEY, ANNA K.!
PASS Used link does not activate again
PASS Only completed L36 is open (open=1)
PASS Summary: 4/5 correct
PASS My Mistakes shows the wrong answer
PASS No word is Mastered after one correct answer
PASS Grammar practice runs (answers checked on the server)
PASS Exit and Save → Continue Practice on Home
PASS Next login: Welcome back + Continue as
PASS Student cannot read the students table directly (HTTP 403)
PASS Second device shows the same XP (85) and open mistakes (2)
PASS Teacher dashboard shows latest practice results
PASS After Log Out All Devices the student session no longer works
── test_04_backward_compat.py
PASS Lesson 1: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 5: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 6: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 7: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 8: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 9: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 10: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 11: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 12: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 13: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 14: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 15: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 16: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 17: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 18: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 19: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 20: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 21: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 22: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 23: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 24: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 25: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 26: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 27: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 28: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 29: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 30: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 31: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 32: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 33: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 34: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 35: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
PASS Lesson 36: opens directly, no new JS errors (pre-existing: 0), "Start with a group" chip=True
── test_05_lesson_integration.py
PASS Lesson 1 [config]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 11 [config]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 11: lesson state autosaved to the cloud
PASS Lesson 14 [seed]: present names passed into the lesson; panel shown
PASS Lesson 14: lesson state autosaved to the cloud
PASS Lesson 16 [seed]: present names passed into the lesson; panel shown
PASS Lesson 16: lesson state autosaved to the cloud
PASS Lesson 23 [config]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 23: lesson state autosaved to the cloud
PASS Lesson 29 [config]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 29: lesson state autosaved to the cloud
PASS Lesson 31 [config]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 33 [config]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 35 [engine]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 35: lesson state autosaved to the cloud
PASS Lesson 17 [engine]: present names passed into the lesson, absent excluded; panel shown
PASS Lesson 17: lesson state autosaved to the cloud
PASS Lesson 13 [compatible]: panel shown, lesson works as before
PASS Lesson 13: lesson state autosaved to the cloud
PASS Lesson 20 [compatible]: panel shown, lesson works as before
PASS Lesson 20: lesson state autosaved to the cloud
PASS Lesson 34 [compatible]: panel shown, lesson works as before
PASS Lesson 34: lesson state autosaved to the cloud
── test_06_responsive_presentation.py
PASS Teacher Dashboard 1920×1080: no horizontal overflow on 12 pages []
PASS Teacher Dashboard 1366×768: no horizontal overflow on 12 pages []
PASS Teacher Dashboard 1280×720: no horizontal overflow on 12 pages []
PASS Teacher Dashboard 1024×768: no horizontal overflow on 12 pages []
PASS Teacher Dashboard 390×844: no horizontal overflow on 12 pages []
PASS Teacher Dashboard 360×800: no horizontal overflow on 12 pages []
PASS Hub + Student welcome 1920×1080: no horizontal overflow []
PASS Hub + Student welcome 1366×768: no horizontal overflow []
PASS Hub + Student welcome 1280×720: no horizontal overflow []
PASS Hub + Student welcome 1024×768: no horizontal overflow []
PASS Hub + Student welcome 390×844: no horizontal overflow []
PASS Hub + Student welcome 360×800: no horizontal overflow []
PASS Presentation Mode (P) hides private statistics columns
PASS Presentation Mode hides personal statistics and access links on the student page
PASS Config lesson 29: late student added (lesson reloaded with its saved state) ['Anna K.', 'Maksym', 'Sofia', 'Artem']
PASS Attendance updated with Late: ['absent', 'late', 'present', 'present', 'present']
PASS Engine lesson: late student added live without restart ['Anna K.', 'Maksym', 'Sofia', 'Artem']
PASS Attendance updated with Late: ['absent', 'late', 'present', 'present', 'present']
```
