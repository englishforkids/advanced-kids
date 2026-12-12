# Lesson 37 · Flow & Fun — The Boring Saturday Challenge

Advanced Kids 2.0 · Unit 4 (Obsessions, Gaming & Flow State) · вокабулярний урок, без граматики.
Core lesson ≈ 29 хв (Balanced, 5 учнів) + Game Zone 10–15 хв.

Відкривається: `lessons/lesson-37/lesson-37.html` (картка «Lesson 37» на головній сторінці платформи, Unit 4).

## Файли

| Файл | Що всередині |
|---|---|
| `lesson-37.html` | урок для вчителя (екран у Zoom) |
| `planner.html` | окремий Saturday Planner для Zoom Breakout Rooms (без навігації, відповідей і нотаток) |
| `join.html` | сторінка учня для Live Student Mode (не містить відповідей) |
| `js/config.js` | **маніфест медіа** + Supabase + посилання Kahoot / Alias — єдине місце для налаштувань |
| `js/content.js` | сюжет, чати, 10 виразів, сюжетні гілки, транскрипти + переклади, планувальник, ігри |
| `js/banks.js` | банки завдань: Warm-up 20, Vocabulary 42, Listening 46 (з гілками), Speaking 20 |
| `js/notes.js` | Teacher Notes для кожного екрана (EN + UA) |
| `js/task-engine.js` | Smart Task Distribution 2.0 (рушій з уроків 35–36 + фільтр сюжетних гілок) |
| `js/app.js` | стан, збереження, навігація, Focus Mode, Boredom Meter, Saturday Clock, таймер, колесо |
| `js/screens.js`, `media.js`, `tasks.js`, `planner.js`, `breakout.js`, `games.js` | екрани уроку |
| `js/live-common.js`, `live-teacher.js`, `live-student.js` | Live Student Mode (Supabase Realtime) |
| `css/lesson-37.css` | стиль «Cinematic Saturday» |

## Медіа

| Папка | Файли | Стан |
|---|---|---|
| `videos/` | `01-mia-scrolling.mp4` … `05-saturday-saved.mp4` | ваші відео (додано) |
| `audio/` | 8 голосових: `mia-painting.mp3`, `mia-tshirt.mp3`, `leo-pizza.mp3`, `leo-guitar.mp3`, `maya-photography.mp3`, `maya-movie.mp3`, `ethan-skateboarding.mp3`, `ethan-basketball.mp3` | згенеровано нейромережевим TTS (Kokoro) за транскриптами — можна замінити записами |
| `img/cast/` | `mia`, `leo`, `maya`, `ethan` `.webp` | ті самі фото, що в уроках 30 і 36 |
| `img/scenes/` | кадри з ваших відео (спальня, геймінг-кімната, кухня, подвір’я, тераса) | готово |
| `img/activities/` | 8 картинок активностей | **тимчасові ілюстрації** — замініть фото (див. `img/PROMPTS.md`) |
| `img/cover.webp` | обкладинка з 4 кадрів відео | готово |

Заміна: покладіть свій файл з **тією самою назвою** у ту саму папку. Нічого в коді міняти не треба.
Немає файлу → урок не ламається: відео → кадр + репліка, аудіо → голос браузера (з підписом), картинка → градієнт.

## Teacher Only Mode (за замовчуванням)
Усе працює з одного екрана в Zoom: голоси вчитель додає кліком по картці, відповіді — кнопками.
Для breakout: кожна кімната відкриває `planner.html` (посилання / QR на екрані Team Setup), учень демонструє екран,
наприкінці «Copy plan» → вставляє текст у чат Zoom → вчитель у уроці натискає **Import a plan**.

## Live Student Mode (необов’язково)
Той самий Supabase-проєкт, що й в інших уроках (`js/config.js`), потрібні лише Realtime broadcast + presence,
таблиці не потрібні. Тільки публічний ключ; service-role ключ у фронтенд не додавати.
Вчитель: 📡 → Create session → код / QR / посилання. Учні: голосування, свої завдання (Vocabulary, Listening,
Speaking-картка), спільний план команди (синхронізація в межах команди), фінальне голосування, Kahoot / Would You Rather.
Повідомлення вчителя підписані, дії учнів зашифровані; правильні відповіді й Teacher Notes учням не надсилаються.

## Клавіші
→ Next · ← Previous · Space — Play/Pause або Reveal · F — Fullscreen · T — панель вчителя · Esc — закрити вікно.
У полях введення гарячі клавіші не працюють.

## Перезапуск
🧑‍🏫 → Session → Restart lesson. Очищує лише `lesson37-*` у localStorage; інші уроки й словник не зачіпає.
