# Lesson 40 · The Ultimate Teen Hangout — Unit 4 Revision (31–39)

Advanced Kids 2.0 · Leo й Mia знаходять порожній лофт, а клас перетворює його на молодіжний центр: 9 етапів ≈ 31 хв (Compact, 5 учнів) + Game Zone 10–15 хв.
36 виразів Unit 4 + Nominalisation, Advanced Conditionals, Reduced Relative Clauses.

Відкривається: `lessons/lesson-40/lesson-40.html` (картка «Lesson 40» на головній) або з Teacher Dashboard → Start Lesson.
Модель інтеграції **engine**, ключ стану `lesson40-v1`. Окремий SQL не потрібен: після входу Dashboard сам додає урок у базу.

## Файли

| Файл | Що всередині |
|---|---|
| `lesson-40.html` | урок для вчителя (екран у Zoom) |
| `mission.html` | Student Workspace для Zoom Breakout Rooms: зона, 5 питань, слова, граматика, таймер, нотатки (без імен і зразка) |
| `js/config.js` | **маніфест медіа**, бюджет, групи 633 / 645, Kahoot, Alias, субтитри відео |
| `js/vocabulary.js` | Vocabulary Bank — 36 виразів |
| `js/zones.js` | 8 зон (ціни, слова) і текст breakout-місії |
| `js/content.js` | сюжет, репліки, правила граматики, Reading, квіз на 15 питань |
| `js/banks.js` | банки завдань: main + extra (розширений) |
| `js/notes.js` | Teacher Notes (EN + UA) |
| `js/loft.js` | ізометрична модель лофта і 8 зон (SVG) |
| `js/task-engine.js` | Smart Task Distribution 2.0 (AK2TaskEngine, редакція уроку 40) |
| `js/app.js`, `screens.js`, `builder.js`, `breakout.js`, `games.js` | інтерфейс |
| `js/fx.js`, `css/fx.css` | фони етапів і анімації (лише оформлення; без цих файлів урок працює так само) |
| `img/bg/` | 10 розмитих фонів — свій для кожного етапу |
| `fonts/` | Big Shoulders Display, Onest (SIL OFL) — без зовнішніх запитів |

## Пресети (завдань на учня)

| | Warm-up | Vocabulary | Reading | Nominalisation | Conditionals | Relative | Speaking |
|---|---|---|---|---|---|---|---|
| Compact (типово) | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Balanced | 1 | 2 | 1 | 1 | 1 | 1 | 2 |
| Intensive | 2 | 3 | 2 | 2 | 2 | 2 | 2 |

Custom — ×0–5 для кожного етапу, 1–12 учнів. Якщо унікальних завдань бракує, Teacher Setup попереджає і пропонує зменшити множник або ввімкнути розширений банк; повторів немає.

## Медіа

* `videos/hangout-intro.mp4` — ваше відео (10 с), без перекодування.
* `videos/hangout-finale.mp4` — ваше відео **від 10,17 с**: перші 10 секунд надісланого файлу повторювали інтро. Без перекодування.
* Фото зон ще немає: замість них намальовані кімнати. Покладіть фото з потрібною назвою в `img/zones/` — код міняти не треба. Промпти — `img/PROMPTS.md`.
* Перелік відсутніх файлів: Teacher → Session → Media check.

## Фони й анімації

Фон етапу — готове розмите й приглушене фото; під час завдань воно нерухоме. Щоб замінити, покладіть у `img/bg/` файл із тією самою назвою (вже розмитий і темний).
Анімації вимикаються в Teacher Setup → Lesson options → Animations; фони лишаються. Системне «зменшити рух» теж враховується.

## Клавіші
→ Next · ← Back · F Focus Mode · H Hint · A Answer · T Translation · Esc закрити.

## Live Student Mode
Недоступний. На платформі є Supabase, але немає серверної перевірки ролей для кімнат реального часу. Для нього потрібні: таблиці сесії, голосів і нотаток з RLS, RPC `join / vote / submit_note` за кодом сесії, один голос на учня на рівні бази та приватні Realtime-канали.

## Тест
`CHROME=/шлях/до/chrome python3 tests/e2e/test_lesson_40.py`
