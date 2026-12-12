# Advanced Kids 2.0 — налаштування платформи

Цей файл — покрокова інструкція: база даних, обліковий запис викладача, групи, учні,
історичний прогрес, посилання для учнів, підключення уроків і публікація на GitHub Pages.

---

## 0. Що змінилося на сайті

```
advanced-kids/
├── index.html                ← головна (додано лише посилання Teacher / Student)
├── teacher/                  ← НОВЕ: Teacher Dashboard  (…/advanced-kids/teacher/)
├── student/                  ← НОВЕ: кабінет учня       (…/advanced-kids/student/)
├── core/                     ← НОВЕ: ADVANCED KIDS CORE (спільний код платформи та уроків)
│   ├── ak-config.js          ← URL і ПУБЛІЧНИЙ ключ Supabase (єдине місце з налаштуваннями)
│   ├── ak-db.js  ak-core.js  ← доступ до бази, офлайн-черга, API для уроків
│   ├── ak-bridge.js          ← міст «урок ↔ платформа» (1 рядок у кожному уроці)
│   ├── lesson-registry.js    ← як кожен урок підключено (згенеровано)
│   └── ak-ui.css
├── supabase/migrations/      ← НОВЕ: SQL (виконати в Supabase)
├── docs/                     ← НОВЕ: інструкції
├── tools/                    ← НОВЕ: скрипти для оновлення seed і реєстру уроків
├── tests/                    ← НОВЕ: автоматичні тести (локально)
└── lessons/lesson-NN/lesson-NN.html  ← у кожен додано ОДИН рядок на початку <head>
```

Уроки, їхній контент, анімації, Focus Mode, Hybrid Workspace, Teacher Setup,
Smart Task Distribution 2.0, Random Wheel, Game Zone, таймери й зовнішні посилання
не змінювалися. Якщо урок відкрити напряму (як раніше) — він працює як раніше.

---

## 1. Резервна копія перед змінами

Міграції лише **додають** нові таблиці та функції (`create … if not exists`), наявну
таблицю `lesson_answers` (live-режим уроків) не чіпають. Але перед першим запуском
все одно зробіть копію:

* Supabase → **Database → Backups** (на платному плані), або
* Supabase → **Project Settings → Database → Connection string** і локально:
  `pg_dump "<connection string>" > backup-before-advanced-kids-2.sql`

Відновлення: `psql "<connection string>" < backup-before-advanced-kids-2.sql`.

---

## 2. Підключення бази даних (Supabase)

Проєкт уже є: `yhekszqxheljbxoucalt` (той самий, що для live-режиму уроків). Він **спільний** з
«Журналом викладача», Inclusive Insight та Physics Hub, тому всі об'єкти платформи мають префікс:
таблиці й функції `ak_…` (наприклад `ak_students`, `ak_teacher_dashboard`), службова схема `ak_private`.
Чужі таблиці (`students`, `groups`, `teacher_notes`…), їхні правила доступу, тригери й функції міграції
не змінюють — це перевірено тестом `tests/sql/10_other_apps_before.sql` / `11_other_apps_after.sql`.

Перевірка перед запуском (має повернути **0 рядків** — тоді імен, зайнятих іншими застосунками, немає):
```sql
select table_name from information_schema.tables where table_schema = 'public' and table_name like 'ak\_%'
union all select 'schema ak_private' from information_schema.schemata where schema_name = 'ak_private'
union all select routine_name from information_schema.routines where routine_schema = 'public' and routine_name like 'ak\_%';
```
(Якщо ви вже запускали міграції Advanced Kids раніше — рядки будуть, і це нормально: повторний запуск безпечний.)

1. Supabase → **SQL Editor** → New query.
2. По черзі вставте й виконайте (Run) файли з `supabase/migrations/`:
   1. `20261212000100_platform_schema.sql` — таблиці
   2. `20261212000200_security_rls.sql` — ролі, RLS, аудит, rate limit
   3. `20261212000300_teacher_api.sql` — функції викладача
   4. `20261212000400_student_api.sql` — функції учня (вхід, практика, XP)
   5. `20261212000500_course_content_seed.sql` — курс, 51 урок, 183 слова, 93 граматичні завдання
3. Кожен файл можна запускати повторно — дублів не буде, дані викладача не перезапишуться.
4. Ключі в `core/ak-config.js` уже вписані (той самий **publishable** ключ, що в уроках).
   **Service Role Key у файли сайту ніколи не вписуйте.**

> Нові слова / граматика / уроки 52+: оновіть `study/data/*.js`, виконайте
> `node tools/build-seed.mjs` і ще раз запустіть файл `…_500_course_content_seed.sql`.
> Нові уроки з `course.js` / `LESSONS` також додаються автоматично під час входу в Teacher Dashboard.

---

## 3. Обліковий запис викладача

Роль `teacher` не можна отримати з браузера — лише через SQL (захист від самопризначення).

1. Supabase → **Authentication → Providers → Email**: увімкнено.
2. **Authentication → URL Configuration** → **Redirect URLs** → додайте
   `https://englishforkids.github.io/advanced-kids/teacher/**` (потрібно для Magic Link і відновлення пароля).
   **Site URL не змінюйте** — проєкт спільний, від нього залежать листи інших застосунків; платформа сама
   передає свою адресу.
3. **Authentication → Users → Add user → Create new user**: ваш e-mail і пароль
   (поставте «Auto Confirm User»).
4. **SQL Editor**:
   ```sql
   select ak_private.grant_teacher('ваш@email.com', 'Taras');
   ```
   Ця ж команда створює **Group 633** (Пн, Ср 19:00, фіолетова) і **Group 645** (Сб 13:00, синя)
   без учнів і без прогресу. Повторний запуск нічого не дублює й не перезаписує.
5. Реєстрацію **не вимикайте**: вона потрібна «Журналу викладача». Платформі це не шкодить —
   користувач без `ak_private.grant_teacher` нічого в ній не бачить. Якщо ваш e-mail уже зареєстрований
   у цьому проєкті (наприклад, через «Журнал викладача»), нового користувача не створюйте — одразу пункт 4.
6. Відкрийте `…/advanced-kids/teacher/`, увійдіть. «Remember me» — лишатися в системі на цьому пристрої.
   Без галочки сесія живе до закриття браузера. «Email me a sign-in link» — Magic Link,
   «Forgot password?» — лист для відновлення.

---

## 4. Групи

* **My Groups → Create New Group**: назва/номер, колір, розклад (кожен день — окремий рядок,
  можна різний час: Пн 18:00, Ср 19:00), тривалість, часовий пояс (Europe/Kyiv за замовчуванням),
  початковий урок, список учнів (можна порожній), нотатки. Можна без розкладу.
* Меню **⋯** картки: Edit Group, Change Schedule, Duplicate Group Settings, Archive/Restore, Export Data.
* Dashboard сам визначає **найближче заняття** за розкладом (Europe/Kyiv з переходом на літній/зимовий час).
  Будь-яку групу можна запустити вручну.

## 5. Учні

* Група → **Students → Add Student**: ім'я (обов'язково), відображуване ім'я, аватар, дата приєднання.
  Пошта, телефон, адреса, дата народження **не потрібні**.
* **Bulk Add Students**: вставте імена стовпчиком → Preview (порожні рядки й зайві пробіли прибираються,
  можливі дублікати підсвічуються, імена можна виправити) → Create students. Однакові імена не об'єднуються.
* Меню учня: профіль, редагування, аватар, прогрес, відвідуваність, історія практики, нотатка,
  посилання доступу, **Transfer to Another Group** (історія, слова, практика й відвідуваність зберігаються),
  архів/відновлення. Повне видалення персональних даних — у профілі учня → Access (з підтвердженням іменем).

## 6. Як відмітити вже пройдені уроки (історичний прогрес)

1. **Course Progress** (або група → Progress) → **Quick Progress Setup**.
2. Група → *Mark all lessons up to* → наприклад **Lesson 36** (☑ Include selected lesson).
3. **Preview Changes** → видно, скільки уроків зміниться → **Apply Changes**.
4. Помилилися — **Undo last change** (на сторінці прогресу) або «Undo» у сповіщенні.

Інші режими: цілий Unit, діапазон, вибрані уроки; дії Completed / Not Started / Skipped / Needs Revision.
Історичне відмічання **не створює** відвідуваність, оцінки, заняття чи «вивчені» слова і не ставить
сьогоднішню дату (дату можна вказати вручну опцією «Set historical completion dates manually»).
Кожна група має свій незалежний прогрес; таблиця **Compare Groups** показує всі групи поруч.

## 7. Персональні посилання для учнів

1. Учень → **⋯ → Generate Access Link** (або профіль → Access).
2. **Copy Access Link** / **Generate QR Code** → надішліть учневі.
3. Учень відкриває посилання на своєму пристрої → бачить своє ім'я та групу → обирає аватар →
   **Start Learning**. Для шкільного/спільного комп'ютера є галочка *shared device* (сесія до закриття браузера).
4. Наступного разу: `…/advanced-kids/student/` → **Welcome back, Anna! → Continue as Anna**.

Посилання: одноразове, діє 7 днів (`ACCESS_LINK_HOURS` у `core/ak-config.js`), у базі — лише sha256-хеш.
**Regenerate Link** скасовує попереднє, **Revoke Access** — скасовує посилання й усі входи,
**Log Out All Devices** — завершує всі сесії учня. Активація має обмеження частоти спроб.

## 8. Проведення уроку

1. Dashboard → **Start Lesson** (або картка групи). Крок 1 — група (з картки обирається сама),
   крок 2 — **TODAY'S PARTICIPANTS** (усі активні учні вже відмічені; зніміть відсутніх,
   статус Present/Late/Absent/Excused, + Add Guest, + Add Student, ім'я «лише для заняття»
   або «оновити профіль», порядок перетягуванням), крок 3 — **Smart Task Distribution**
   (TOTAL TASKS = N × R, Compact/Balanced/Intensive/Custom, Remember settings for this group).
2. **Start Lesson** відкриває сторінку уроку вже з іменами присутніх. Унизу — компактна панель:
   група · статус збереження · 👥 учасники (запізнення, гості) · ✔ Assess (Correct / With Help /
   Incorrect / Skip, Undo) · 🎬 Presentation · **Finish Lesson** · ⤡ перемістити · — згорнути.
3. **Finish Lesson** → Save & Finish (урок отримує галочку, наступний урок перераховується,
   відкривається практика) або **Save & Continue Later** (лишається In Progress; потім
   **Continue Lesson** на картці групи — і на іншому пристрої теж).

**Presentation Mode** (клавіша **P** у Dashboard, 🎬 в уроці) ховає нотатки, персональну статистику,
посилання входу й адміністративні налаштування під час Zoom Screen Sharing.

---

## 9. Публікація на GitHub Pages

1. На GitHub відкрийте репозиторій `englishforkids/advanced-kids` → **Add file → Upload files**.
2. Перетягніть ВМІСТ архіву (папки `core`, `teacher`, `student`, `supabase`, `docs`, `tools`, `tests`,
   файл `index.html`, файл `.env.example` і папку `lessons` — у ній змінено лише `lesson-NN.html`).
   Завантаження замінює файли з тими самими іменами й нічого не видаляє.
3. **Commit changes** → через 1–2 хв **Ctrl+Shift+R** на сайті.
4. Перевірка: `…/advanced-kids/teacher/` (вхід), `…/advanced-kids/student/` (екран «Welcome»).

> Порядок важливий: спершу SQL (розділ 2–3), потім файли. Якщо файли опублікувати раніше —
> Dashboard покаже помилку бази, а уроки працюватимуть як і раніше.

## 10. Новий урок (37+)

1. Папка `lessons/lesson-37/` + блок у `LESSONS` в `index.html` — як і раніше (UPLOAD.md).
2. Локально: `node tools/integrate-lessons.mjs` (додає рядок підключення) і
   `node tools/scan-lessons.mjs --write` (оновлює `core/lesson-registry.js`). Залийте обидва файли.
3. Стандарт для нових уроків (щоб працювало все: імена, множники, автозбереження) —
   `docs/LESSON-INTEGRATION-STANDARD.md`.

## 11. Резервні копії даних

Settings → **Export Backup** (JSON: групи, учні, прогрес, відвідуваність, результати, нотатки;
без ключів і токенів). **Restore from backup**: перевірка формату й версії → попередній перегляд →
дублікати/конфлікти → перезапис лише після підтвердження. CSV: групи, учні, прогрес, відвідуваність, практика.

## 12. Якщо щось не так

| Симптом | Причина / що робити |
|---|---|
| «This account is not a teacher yet» | Виконайте `select ak_private.grant_teacher('email', 'Ім'я');` |
| Dashboard: «Could not load the database library» | Немає інтернету або заблоковано cdn.jsdelivr.net |
| Помилка `function … does not exist` | Не виконано одну з міграцій (розділ 2) |
| Хочете подивитися дані платформи в Table Editor | Усі таблиці платформи починаються з `ak_` |
| Учень: «Link not valid» | Посилання використане / прострочене / замінене — Regenerate Link |
| Учень: «Too many attempts» | Ліміт активацій з однієї адреси — зачекати 10 хв |
| Панель уроку: «Offline — changes pending» | Немає інтернету; зміни збережені в браузері й відправляться самі |
| Панель уроку: «Opened on another device» | Урок відкрито у двох вкладках/пристроях — оберіть, де продовжувати |
| Безкоштовний Supabase «заснув» | Після 7 днів без активності — відкрийте Dashboard напередодні уроку |
