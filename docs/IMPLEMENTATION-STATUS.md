# Advanced Kids 2.0 — Platform Update: що зроблено

Детальні інструкції: [PLATFORM-SETUP.md](PLATFORM-SETUP.md) · База й доступ: [DATABASE.md](DATABASE.md) ·
Уроки: [LESSON-COMPATIBILITY.md](LESSON-COMPATIBILITY.md), [LESSON-INTEGRATION-STANDARD.md](LESSON-INTEGRATION-STANDARD.md) ·
Тести: [TEST-RESULTS.md](TEST-RESULTS.md)

## Аналіз наявної платформи (розділ 0)

* Статичний сайт на GitHub Pages, ванільний JS без збірки. `index.html` — хаб уроків + розділи Vocabulary/Grammar
  (`study/`, прогрес у localStorage). 33 опубліковані уроки (1, 5–36) — окремі HTML-сторінки з власним станом
  у localStorage (свій ключ у кожного) і live-режимом через Supabase Realtime (той самий проєкт).
* Teacher Setup і Smart Task Distribution 2.0 живуть усередині уроків: 3 уроки на AK2TaskEngine (`window.APP.eng`),
  14 — з `LESSON_CONFIG.STUDENTS`/`ROUNDS`, 2 — зі списком у збереженому стані, 14 — без списку учнів.
* Найбезпечніша інтеграція: **не переписувати уроки**, а додати один рядок-міст, який перед стартом уроку
  підставляє дані групи через механізми, що вже є в уроках, і зберігає власний стан уроку в хмару.

## Файли

**Створено (50):** `core/` (6), `teacher/` (11), `student/` (4), `supabase/migrations/` (5), `docs/` (6),
`tools/` (3), `tests/` (14), `.env.example`.
**Змінено (35):** `index.html` (+2 посилання Teacher/Student у шапці та футері), `UPLOAD.md` (+ розділ про 2.0), `lessons/lesson-NN/lesson-NN.html`
× 33 — у кожному лише один рядок `<script src="../../core/ak-bridge.js">` на початку `<head>`.
Контент уроків, `study/`, зображення, аудіо, PDF не змінювались.

## Статус функцій

### ✅ Fully Implemented · Tested Successfully (у локальному ізольованому середовищі)
* Спільний проєкт Supabase: усі об'єкти з префіксом `ak_` / схема `ak_private`; тест підтверджує, що таблиці, правила, тригери й функції інших застосунків не змінюються.
* SQL-міграції: 25 сутностей + допоміжні, RLS для SELECT/INSERT/UPDATE/DELETE, аудит, rate limit, ідемпотентний seed груп 633/645 і курсу (51 урок, 183 слова, 93 граматичні завдання).
* Teacher Dashboard: Dashboard (дата, привітання, UPCOMING CLASS за розкладом Europe/Kyiv, лічильники, незавершені уроки, останні результати), My Groups (картки, Continue Lesson лише за наявності сесії, меню, архів/відновлення, експорт), Create/Edit Group (різний час для різних днів, без учнів, без розкладу), Course Library.
* Учні: таблиця з усіма полями, Add / Bulk Add з Preview і пошуком дублікатів, редагування, аватар, Transfer (історія зберігається), архів, видалення персональних даних з підтвердженням.
* Course Progress Manager: Single Group (юніти, галочки, статуси Completed / In Progress / Not Started / Skipped / Needs Revision / Next, дата, доступ учнів, меню уроку), Compare Groups (sticky, пошук, фільтри, згортання юнітів, NEXT, дати), Quick Progress Setup (до уроку, юніт, діапазон, вибрані; Preview; Undo), прогалини, автоматичний наступний урок з пріоритетом ручного вибору, Course Completed.
* Оновлений Teacher Setup (запуск з платформи): вибір групи (автоматично з картки / за розкладом / вручну / Quick Session), TODAY'S PARTICIPANTS (статуси, гості, + Add Student, ім'я «на заняття» або «в профіль», порядок), Smart Task Distribution (N × R, пресети, лише етапи уроку, налаштування групи).
* Сесія уроку: автозбереження в хмару (повний стан уроку) з індикатором (Saving… / All changes saved / Offline / Syncing / Save failed — Retry), захист від дублів і конфліктів, Resume (з іншого пристрою), Restart без втрати історії, новий день — новий запис відвідуваності, Finish Lesson з усіма опціями, Save & Continue Later, гості після уроку (Keep / Add to Group).
* Оцінювання в класі: ANNA'S TURN, Correct / With Help / Incorrect / Skip, Undo, справедливий випадковий вибір, вимикається для групи; окремо від прогресу групи й самостійної практики.
* Attendance Manager: журнал «учні × дати», фільтри (група, місяць, діапазон, учень), редагування, %, відвідано/пропущено, CSV, лише фактично проведені заняття, дата приєднання.
* Student Mode: активація за одноразовим посиланням (хеш, термін дії, відкликання, повторна генерація, QR), Welcome back / Continue as, кілька профілів на пристрої, Shared Device, Log Out All Devices.
* Student Dashboard, My Lessons (доступ за прогресом групи, revision-уроки відкривають матеріали повторюваних уроків), Vocabulary (фільтри, Words to Review Today), Grammar, My Mistakes, Achievements, My Progress, Profile.
* Practice Zone: 12 типів лексичних вправ, 4 типи граматичних + Mixed, Quick/Standard/Intensive/Custom, таймер, Exit and Save, підсумок (Score, Accuracy, Mistakes, Time, XP, Words to Review), Try Again / Review Mistakes.
* Серверна логіка: перевірка відповідей, XP без «фарму», рівні, серії, 10 досягнень, Smart Vocabulary Progress з інтервальним повторенням.
* Аналітика: Group / Individual, періоди, складні слова й теми, тижнева й місячна активність, Students Needing Support, «Not enough data yet».
* Reports: Progress Report (англ.) і Parent Feedback (укр.) за шаблонами лише з реальних даних і ваших нотаток; редагування, копіювання, експорт .txt, друк/PDF; без автоматичного надсилання.
* Presentation Mode (клавіша P у Dashboard, 🎬 в уроці).
* Експорт CSV / JSON-backup, відновлення з перевіркою версії, Preview, дублікатами й підтвердженням.
* Сумісність: 33 уроки відкриваються напряму без нових помилок; адаптивність 1920 … 360 px без горизонтального переповнення.

### ⚙ Implemented but Requires Configuration
* **Виконати SQL-міграції** і `select ak_private.grant_teacher(...)` (PLATFORM-SETUP.md, розділи 2–3).
* **Magic Link і відновлення пароля** — потрібен Redirect URL у Supabase Auth (Site URL спільного проєкту не змінювати).
* **Rate limiting** активації — за IP із заголовків запиту (cf-connecting-ip / x-forwarded-for); якщо Supabase їх не передає, ліміт стає спільним і м'якшим (×6).

### ◐ Partially Implemented
* **Уроки без списку учнів** (14 шт.) — сумісний режим: група, відвідуваність, оцінювання, автозбереження, Finish; імена в урок не підставляються (там їх немає). Уроки 7 і 33 — Resume лише в межах браузера (немає єдиного ключа стану).
* **Зміна складу під час уроку** в config/seed-уроках — через перезавантаження сторінки з усім збереженим станом (таймери можуть почати відлік заново). В engine-уроках — без перезапуску.
* **Group-specific settings**: зберігаються пресет, множники, порядок учнів, оцінювання. Окремі налаштування таймерів і Random Wheel лишаються всередині уроків (як і були).
* **TOTAL TASKS** у лаунчері для уроку 17 рахує Vocabulary один раз, хоча в уроці три лексичні етапи (сам урок розподіляє правильно).
* **Офлайн-черга** реалізована (ідемпотентні записи), але сценарій «вимкнений інтернет під час уроку» автоматично не тестувався.

### ✗ Not Implemented
* **Listening Practice** для самостійної роботи — у курсі немає структурованих аудіозавдань з відповідями; показано «Practice materials are coming soon» (формат даних — у стандарті інтеграції).
* **Sentence Ordering** (граматика) — немає даних з правильним порядком; інші граматичні типи працюють.
* **Google Sign-In** і **Unlockable Avatars** (обидва «якщо налаштовано / якщо відповідає дизайну»).
* **Supabase Edge Functions** — не знадобились: захищена логіка виконується у функціях PostgreSQL на сервері.
* **AI-генерація відгуків** — не підключено AI API; працює генерація за шаблонами з фактичної статистики (як і передбачає ТЗ).

### ⚠ Not Yet Verified
* Робота з **реальним** проєктом Supabase (з цього середовища недоступний): вхід, RLS через справжній PostgREST, заголовки IP.

## Важливе обмеження безпеки (було й до оновлення)
GitHub Pages — **публічний** хостинг: сторінки уроків (з нотатками й відповідями для викладача) і розділи
Vocabulary/Grammar на головній відкриваються будь-ким, хто знає адресу. Платформа не віддає учням захищені
дані через свій інтерфейс і базу, але повністю закрити статичні файли на GitHub Pages неможливо.
Персональні дані учнів **не** лежать у файлах сайту — лише в базі під RLS.

## Перша перевірка після встановлення (5 хв)
1. Teacher Dashboard → видно Group 633 і 645.
2. Створіть тестову групу «TEST» з 2 учнями → Start Lesson (будь-який урок 35/36) → Finish.
3. Згенеруйте посилання тестовому учню → відкрийте на телефоні → потренуйтесь 5 питань.
4. Перевірте профіль учня в Dashboard → архівуйте групу «TEST».
