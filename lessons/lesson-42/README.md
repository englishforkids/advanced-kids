# Lesson 42 · A Day in My Future — Participle Clauses

Advanced Kids 2.0 · Unit 5 · Grammar + повторення 11 виразів уроку 41. Leo, Mia і Sophie проводять один день у професії. 8 розділів ≈ 30 хв (Balanced, 5 учнів) + Game Zone 10–15 хв.

Відкривається: `lessons/lesson-42/lesson-42.html` (картка «Lesson 42» на головній) або Teacher Dashboard → Start Lesson.
Модель інтеграції **engine**, ключ стану `lesson42-v1`. SQL і зміни бази не потрібні.

## Як провести

1. Teacher Setup: група, присутні, пресет → **Start Lesson**. У Zoom — Share screen + **Share sound**, клавіша **F** (Focus Mode).
2. Далі — кнопка справа внизу або →. Повідомлення, правила й тексти відкриваються по кроках.
3. Кнопка **Done, next** у розділах 3 і 4 означає «учень відповів». Якщо ні — **Skip**.
4. Голосування: дотик = один голос, **Confirm** — рішення групи.
5. Breakout: на екрані Teams and Career Cards скопіюйте посилання в чат Zoom **до** відкриття кімнат. Кімнати в Zoom створюєте ви.
6. Останній екран → **Finish Lesson**.

Клавіші: → / ← · Space (відео) · F Focus · H Hint · A Answer · G Grammar · V Vocabulary · Esc.

## Пресети (завдань на учня)

| | Warm-up | Vocabulary | Discovery | Reading | Practice | Speaking | Разом × 5 |
|---|---|---|---|---|---|---|---|
| Compact | 0 | 1 | 1 | 1 | 1 | 1 | 25 |
| Balanced (типово) | 1 | 1 | 1 | 1 | 2 | 1 | 35 |
| Intensive | 2 | 2 | 2 | 2 | 3 | 2 | 65 |

Custom — ×0–3, 1–12 учнів. Банків вистачає на Intensive для 12 учнів без повторів. Якщо завдань бракує (×3 для великої групи), урок попереджає й пропонує варіанти, сам нічого не змінює. Пресет групи з Dashboard замінюється однойменним пресетом уроку.

**Automatic feedback** у Teacher Setup: вимкніть, щоб правильна відповідь не показувалася до Reveal Answer.
**Optional screens in the route**: Cheat Sheet, Grammar Hunt, Who Did It?, Timeline Challenge. Без цього вони доступні з меню ліворуч.

## Файли

| Файл | Що всередині |
|---|---|
| `lesson-42.html` | урок для вчителя |
| `mission.html` | сторінка команди для Breakout Rooms (без імен і зразків) |
| `js/config.js` | маніфест медіа, групи, Kahoot, Alias |
| `js/content.js` | слова, історія, граматика, тексти, Career Cards, квіз |
| `js/banks.js` | 24 + 24 + 24 + 24 + 36 + 24 завдань зі сталими id |
| `js/notes.js` | Teacher Notes (EN + UA) |
| `js/task-engine.js` | AK2TaskEngine, редакція уроку 42 |
| `js/app.js`, `screens.js`, `breakout.js`, `games.js`, `fx.js` | інтерфейс |
| `docs/kahoot-lesson-42.xlsx` | 15 питань у розкладці шаблону Kahoot |

## Медіа

* `videos/` — ваші два відео без перекодування. Кожне триває 10 с (у брифі — 8 с).
* Кадри Leo, Mia і Sophie — з ваших відео. Решта — фото з уроків 31–41, список і промпти: `img/PROMPTS.md`.
* Щоб замінити фото, покладіть файл із тією самою назвою. Перевірка: Teacher → Session → Media check.

## Live Student Mode

Не підключено, як і в уроках 38–41: на платформі немає серверної перевірки ролей для кімнат реального часу. Потрібні таблиці сесії, відповідей і нотаток команд з RLS, RPC `join / answer / vote / team_note` за device-токеном учня, унікальність відповіді (session, student, task) на рівні бази, приватні Realtime-канали й спільний `deadline` таймера. Урок повністю працює через демонстрацію екрана.

## Тест

`CHROME=/шлях/до/chrome python3 tests/e2e/test_lesson_42.py`
