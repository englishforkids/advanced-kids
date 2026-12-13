# Lesson 38 · The Photo Challenge — One Picture, Many Stories

Advanced Kids 2.0 · Unit 4 · граматичний урок: **Reduced Relative Clauses** (-ING / V3) + повторення лексики уроку 37 (Flow & Fun).
Core lesson ≈ 28 хв (Compact, 5 учнів) + Game Zone 10–15 хв. Окремого Listening немає — відео лише дають контекст.

Відкривається: `lessons/lesson-38/lesson-38.html` (картка «Lesson 38» на головній, Unit 4).
З Teacher Dashboard (Start Lesson) урок отримує групу, присутніх учнів, множники й хмарне автозбереження через `core/ak-bridge.js`.

## Файли

| Файл | Що всередині |
|---|---|
| `lesson-38.html` | урок для вчителя (екран у Zoom) |
| `mission.html` | сторінка місії для Zoom Breakout Rooms: лише фото, інструкції, мовні вимоги, підказки, таймер (без історій і нотаток) |
| `js/config.js` | **маніфест медіа** (картинки, відео), фокусні точки зуму, позначки для Guess My Person, посилання Kahoot / Alias |
| `js/mission-data.js` | дані місії + 10 виразів уроку 37 (спільні для уроку й `mission.html`) |
| `js/content.js` | сюжет: чати, сайт конкурсу, текст для читання + переклади, граматика, офіційні історії фото, квіз, колесо |
| `js/banks.js` | банки завдань: Warm-up 40, Vocabulary 40, Reading 41, Grammar 47 (13 + 12 скорочень, 11 + 11 «Fix the caption»), Speaking 40 |
| `js/notes.js` | Teacher Notes для кожного екрана (панель вчителя → Notes) |
| `js/task-engine.js` | Smart Task Distribution 2.0 — `AK2TaskEngine`, редакція уроку 38 (сумісна з мостом платформи) |
| `js/app.js` | стан, збереження, навігація, Focus Mode, клавіші, Photo Explorer, відеоплеєр, таймер, звуки, відвідуваність |
| `js/screens.js` | Teacher Setup і екрани 1–7 |
| `js/breakout.js` | екрани 8–9: команди, місії (посилання / PNG / друк / QR), презентації, голосування, справжня історія, фінал |
| `js/games.js` | Game Zone: Kahoot / вбудований квіз, Alias + Vocabulary Cheat Sheet, Random Wheel, Guess My Person, Wrong Answers Only |
| `js/mission.js` | логіка `mission.html` |
| `css/lesson-38.css` | стиль «Creative Photography Studio» |

## Медіа

| Файл | Стан |
|---|---|
| `videos/01-mia-message.mp4` … `05-pool-party.mp4` | ваші відео (перекодовано H.264 + faststart: 28 МБ → 8 МБ, якість та сама) |
| `img/photos/mia-room.webp`, `supermarket.webp`, `cat-model.webp`, `wedding-dinosaur.webp`, `pool-party.webp` | кадри з ваших відео (1280×720) |
| `img/photos/photo-challenge.webp` | банер конкурсу з чотирьох розмитих кадрів (нічого не спойлерить) |
| `img/photos/mia-leo-ending.webp` | фінальна картинка з фото Мії та Лео (ті самі, що в уроці 37) |
| `img/cast/mia.webp`, `leo.webp` | аватари з уроку 37 |
| `img/cover.webp` | обкладинка картки на головній |
| `img/photos/cardboard-castle.webp`, `bicycle-art.webp`, `guess-who.webp`, `leo-phone.webp`, `breakout-*.webp` (5) | ваші згенеровані фото (13.12.2026); `leo-phone` — ліва половина фону чату на Screen 1; для `guess-who` розставлено 14 номерів (`MARKERS`) |

Заміна: покладіть свій файл із **тією самою назвою** в `img/photos/` (або `videos/`). Код міняти не треба.
Інша назва чи формат — змініть шлях у `js/config.js` → `MEDIA`.
Якщо змінився кадр, підправте фокусні точки (`FOCAL`: x, y від 0 до 1, z — збільшення) і позначки людей (`MARKERS`).
Немає файлу → урок не ламається: відео → фото, фото → картка з описом і назвою очікуваного файлу (назву бачить лише вчитель; у Focus Mode вона прихована).
Альтернативні breakout-фото (5) уже є — режими Different photos і Random використовують їх автоматично.
Якщо якогось файлу немає, урок показує картку з описом сцени (промпти — `img/PROMPTS.md`).

## Smart Task Distribution 2.0

| Пресет | Warm-up | Vocabulary | Reading | Grammar | Speaking | На учня |
|---|---|---|---|---|---|---|
| Compact (типово) | ×1 | ×1 | ×1 | ×2 | ×1 | 6 |
| Balanced | ×1 | ×2 | ×1 | ×3 | ×1 | 8 |
| Intensive | ×2 | ×3 | ×2 | ×4 | ×2 | 13 |

Custom: ×0…×4 для кожного етапу; 1–10 учнів. У Compact кожен учень отримує одне активне й одне пасивне граматичне завдання
(Student 1: active → passive, Student 2: passive → active …). Читання: для 5 учнів — по абзацу, для інших — рівні частини тексту без пропусків.
Зміна складу під час уроку: виконане зберігається, перераховуються лише майбутні ходи; показаний зараз хід не зникає.
Під час запуску з Dashboard назва пресету групи (Compact / Balanced / Intensive) перетворюється на пресет цього уроку.

## Режими
* **Teacher-Led** — увесь урок працює з одного екрана в Zoom.
* **Live Classroom** — у цьому уроці **не підключено** (позначено як недоступний у Teacher Setup). Голосування — вручну.
* **Breakout** — Solo / Pairs / Teams; Same photo (типово, учні не знають, що фото однакове) / Different / Random.
  Кожна команда отримує посилання на `mission.html` (без імен, лише фото й літера команди), PNG-картку або друк.
  Якщо урок відкрито локально, посилання для віддалених учнів не працює — урок підкаже використати PNG.

## Клавіші
→ Next · ← Previous · F — Focus Mode · H — Hint · A — Answer · T — український переклад · Esc — закрити вікно.
У полях введення гарячі клавіші не працюють.

## Скидання
Панель вчителя → Session: Restart current stage · Start new session · Reset lesson progress (з підтвердженням).
Очищує лише `lesson38-v1`; інші уроки, групи та словник не зачіпає.

## Анімації
Тихі, без постійного руху; вимикаються, якщо в системі ввімкнено «зменшити рух»:
спалах затвора й «клацання» рамок видошукача при кожному етапі розкриття фото (зум тепер плавний, без перемальовування),
«Leo is typing…» перед кожним повідомленням чату, повільне наближення фону на титулі, спалах при правильно «обрізаному» підписі,
поява переможців голосування.
