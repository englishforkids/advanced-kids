# Lesson 19 · Two Timelines: One Saturday (Advanced Kids 2.0)

Повторення уроків 17–18: 16 виразів про екранний час + reported speech. Одне сповіщення — і застосунок Saturday Replay показує Лео дві можливі суботи. Учні досліджують обидві, слухають голосові щоденники Лео та Мії, переказують почуте, обирають сторону в дилемах і в breakout rooms рятують суботу — Timeline C. 9 сцен ≈ 26 хв (Compact, 5 учнів) + Game Zone 20–25 хв.

Відкривається: `lessons/lesson-19/lesson-19.html` (картка «Lesson 19» на головній) або Teacher Dashboard → Start Lesson.
Модель інтеграції **engine**, ключ стану `lesson19-v2`. SQL і зміни бази не потрібні.
Попередня версія без змін: `lesson-19-v1.html` (з телефонною live-кімнатою; її стан зберігався під `lesson19-timelines-v1`).

## Як провести

1. Teacher Setup: група, присутні, пресет → **Start Lesson**. У Zoom — Share screen + **Share sound**, клавіша **F** (Focus Mode).
2. **Next** або → . Репліки, повідомлення й таймлайни відкриваються по одному.
3. Індивідуальні завдання: ім'я учня на картці, **Done** — наступний. Після останнього урок сам іде далі. Change student · Later · Other task · Skip task — на картці.
4. Голосування (прогноз, «What should Leo do first?», «Would this solution work?») — натискайте варіант за кожну руку.
5. Scene 7: скопіюйте картки в чат Zoom **до** відкриття кімнат. Кімнати відкриваєте ви — урок не керує Zoom.
6. Останній екран → **Finish Lesson**.

Клавіші: → / ← · F Focus · H Hint · A Answer · Esc. Час уроку — кнопка з годинником угорі (минуло, лишилося, поради, як зекономити час).

## Сцени

| # | Сцена | хв | Практика |
|---|---|---|---|
| 1 | Just Five Minutes | 2 | Warm-up (12 питань) + прогноз |
| 2 | Digital Habits | 3 | 25 карток: Complete · Guess · Choose · Explain · Give Advice · Find the Mistake |
| 3 | The Timeline Split | 2 | дві лінії, 12:00 закрито |
| 4 | Two Future Diaries | 4 | 2 аудіо + 24 питання, Timeline Reveal |
| 5 | What Did They Say? | 5 | Discovery + CCQ, Report It! (25), Reporting Verbs (необов'язково), Bonus Bank |
| 6 | Your Screen, Your Rules | 3 | Choose Your Side (24 дилеми) |
| 7 | Save the Saturday! | 4 | 8 карток місій, Solo / Pairs / Teams 2–4 |
| 8 | Share Your Timeline | 2 | презентації + голосування без рейтингу |
| 9 | Back to Saturday | 1 | перемотування, вибір Лео, перевірка прогнозу, досягнення |
| — | Game Zone | 20–25 | Kahoot-банк (15), Alias (32 слова), Telephone (12) |

## Пресети (завдань на учня)

| | Warm-up | Vocabulary | Listening | Grammar | Speaking |
|---|---|---|---|---|---|
| Compact (типово) | 1 | 1 | 1 | 1 | 1 |
| Balanced | 1 | 1 | 1 | 2 | 1 |
| Intensive | 1 | 2 | 2 | 2 | 2 |

Custom — ×0–3, 1–12 учнів. ×0 прибирає лише практику — сюжетний перехід лишається. Бракує унікальних завдань → урок пропонує зменшити множник, дозволити повтори або додати власні завдання; мовчки нічого не повторюється. Пресет групи з Dashboard замінюється однойменним пресетом уроку.

## Файли

| Файл | Що всередині |
|---|---|
| `lesson-19.html` | урок для вчителя |
| `mission.html` | сторінка команди для Breakout Rooms (без імен і зразків) |
| `js/config.js` | маніфест медіа, групи, Kahoot, Alias |
| `js/content.js` | історія, 16 виразів, таймлайни, щоденники, граматика, місії, ігри |
| `js/banks.js` | 12 + 25 + 24 + 25 (+6 bonus) + 24 завдання зі сталими id |
| `js/notes.js` | Teacher Notes (EN + UA) |
| `js/task-engine.js` | AK2TaskEngine, редакція уроку 41 (без змін) |
| `js/app.js`, `screens.js`, `breakout.js`, `games.js`, `fx.js`, `mission.js` | інтерфейс (на основі уроку 41) |

## Медіа

* Фото — ті самі, що й у версії 1 (`img/*.webp`, назви не змінено). `img/bg/` — розмиті фони, зроблені з цих фото.
* `audio/lesson19-diary-a.mp3`, `lesson19-diary-b.mp3` — по ≈ 21 с, синтезовані голоси (Kokoro: Leo — am_puck, Mia — af_bella) за точними текстами брифу. Свій запис: та сама назва; секунди речень — `cues` у `js/config.js`. Немає файлу → Teacher Read-Aloud (текст для читання вголос), фальшивого плеєра немає.
* `videos/` — два необов'язкові слоти (див. `videos/README.md`). Немає файлу → сцена відео пропускається, урок показує фото.
* Перевірка: Teacher → Session → Media check.

## Live Student Mode

У версії 2 не підключено — урок працює в Teacher-Led режимі (демонстрація екрана, голоси вводить учитель). Версія 1 мала live-кімнату на Supabase Broadcast без серверної перевірки ролей. Для безпечного підключення потрібні: серверна перевірка ролей, таблиці сесії / голосів з RLS (один голос на учня), RPC `join / vote` за кодом сесії, приватні Realtime-канали. Готові модулі для перенесення: `lessons/lesson-18/js/live-*.js`.

## Тест

`CHROME=/шлях/до/chrome python3 tests/e2e/test_lesson_19.py` — 134 перевірки.
