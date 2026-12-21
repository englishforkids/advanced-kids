# Lesson 39 · The Flow Magazine — Revision (37–38)

Advanced Kids 2.0 · Unit 4 · revision-урок: 10 виразів уроку 37 (Flow & Fun) + **Reduced Relative Clauses** уроку 38 (-ING / V3).
Mia, Leo, Maya та Ethan запускають FLOW Magazine; учні — редакція, яка виконує 5 місій і публікує Issue #01.
Core lesson ≈ 28 хв (Compact, 5 учнів) + Game Zone 10–15 хв.

Відкривається: `lessons/lesson-39/lesson-39.html` (картка «Lesson 39» на головній, Unit 4).
З Teacher Dashboard (Start Lesson) урок отримує групу, присутніх учнів, пресет і хмарне автозбереження через `core/ak-bridge.js`
(модель інтеграції **engine**, ключ стану `lesson39-v1`, етапи warmup / vocab / grammar / listening / speaking). Окремий SQL не потрібен.

## Файли

| Файл | Що всередині |
|---|---|
| `lesson-39.html` | урок для вчителя (екран у Zoom) |
| `mission.html` | сторінка місії для Zoom Breakout Rooms: фото, вимоги, підказки, таймер, нотатки (без імен, відповідей і зразків) |
| `practice.html` | Self-Practice Mode: словник, статті, підписи, інтерв’ю, Speaking, самооцінка (окремий ключ `lesson39-practice-v1`) |
| `js/config.js` | **маніфест медіа** (картинки, відео, аудіо + позначки часу транскрипту), групи 633 / 645, Kahoot, Alias |
| `js/mission-data.js` | публічні дані місії + 10 виразів (спільні для уроку, `mission.html`, `practice.html`) |
| `js/content.js` | сюжет: повідомлення героїв, правило, інтерв’ю, Speaking, breakout (ICQ, чекліст, зразки), підсумок, 12 питань Kahoot |
| `js/banks.js` | банки завдань: main → reserve → extra (Warm-up 14, Vocabulary 16, Grammar 16, Listening 14, Speaking 13) |
| `js/notes.js` | Teacher Notes для кожного екрана (EN + UA) |
| `js/task-engine.js` | Smart Task Distribution 2.0 — `AK2TaskEngine`, редакція уроку 39 (+ «Add optional task») |
| `js/app.js` | стан (окремо для кожної групи), навігація, Hybrid Workspace / Focus Mode, панель вчителя, медіа, таймер, відвідуваність |
| `js/screens.js` | Teacher Setup і Stages 1–5 |
| `js/breakout.js` | Stage 6 (команди, місії, презентації, Featured Story), Stage 7 (публікація), Stage 8 (Summary) |
| `js/games.js` | Game Zone: Kahoot + вбудований квіз, Alias + Vocabulary Help, Random Wheel |
| `css/lesson-39.css` | стиль «FLOW Magazine» (Forest Green / Lime / Cream / Amber, Fraunces + Manrope) |

## Медіа

| Файл | Стан |
|---|---|
| `videos/flow-magazine-intro.mp4`, `videos/flow-magazine-finale.mp4` | **ваші відео** (без перекодування, лише `faststart` для швидкого старту) |
| `audio/sophie-interview.mp3` | згенеровано нейромережевим TTS (Kokoro, 2 голоси, ≈ 41 с) точно за сценарієм. Можна замінити записом з тією самою назвою |
| `img/story/*.webp`, `img/cover.webp` | кадри з ваших відео (обкладинка, офіс, портрети героїв, Issue 01, святкування) |
| `img/cast/*.webp` | аватари Mia, Leo, Maya, Ethan — ті самі, що в уроках 36–38 |
| `img/photos/*.webp` | 9 фото взято з уроків 37–38; **9 ще немає** — див. `img/PROMPTS.md` |

Заміна / додавання: покладіть файл із **тією самою назвою** в ту саму папку — код міняти не треба. Інша назва → `js/config.js` → `MEDIA`.
Немає файлу → урок не ламається: фото → картка «FLOW · PHOTO DESK» з описом сцени; відео → кадр і опис; аудіо → повідомлення для вчителя
+ кнопка «Browser voice (fallback)» (з чесною позначкою, що це не запис) або читання вчителем. Перелік відсутніх файлів: панель вчителя → Session → Media check.

## Smart Task Distribution 2.0

| Пресет | Warm-up | Vocabulary | Grammar | Listening | Speaking |
|---|---|---|---|---|---|
| Compact (типово) | ×1 | ×1 | ×1 | ×1 | ×1 |
| Balanced | ×1 | ×2 | ×2 | ×1 | ×1 |
| Intensive | ×2 | ×2 | ×2 | ×2 | ×2 |

Required tasks = N × R. Custom — окремий множник для кожного етапу; 1–10 учнів. Завдання беруться з основного банку,
далі — з резерву, далі — з додаткових оригінальних. Повторів немає: якщо унікальних завдань не вистачає, множник обмежується, і урок про це пише.
Вчитель: Done · Skip · Later · Reassign · Other task · Previous · Add optional task (панель вчителя → Tasks).
Зміна присутніх під час уроку: виконане зберігається, перерозподіляються лише невиконані завдання.

## Групи й прогрес
* **З Dashboard** — група, учні й автозбереження з платформи (Resume на будь-якому пристрої).
* **Напряму** — у Teacher Setup оберіть Group 633 / Group 645 (або «+ Group»). Кожна група має окремий прогрес уроку 39
  в цьому браузері (`lesson39-v1@g633`, `lesson39-v1@g645`); це **не** синхронізується між пристроями.
* Після оновлення сторінки урок відкривається на тому ж екрані; у Teacher Setup є «Resume lesson».
* Lesson 39 позначається завершеним окремо для кожної групи (Summary або Session).

## Режими
* **Teacher Mode** — увесь урок працює з одного екрана в Zoom. Hybrid Workspace (бічна навігація, місії, поточний учень) ↔ **Focus Mode** (клавіша F).
* **Live Student Mode** — у цьому уроці **не підключено** (потрібна сесія реального часу на бекенді). Teacher Mode від цього не залежить.
* **Breakout** — Solo / Pairs / Teams (5 учнів → 2 + 3). «Copy mission link» / «Copy instructions» вставте в чат Zoom до відкриття кімнат.
  Сайт не створює Zoom Breakout Rooms — їх відкривають у Zoom.
* **Self-practice** — `practice.html` (посилання: Summary → Copy self-practice link).

## Клавіші
→ Next · ← Previous · F Focus Mode · H Hint · A Answer · T Translation · Esc закрити вікно / панель. У полях введення клавіші не працюють.

## Скидання
Панель вчителя → Session: Restart current stage · Restart lesson (з підтвердженням). Очищує лише урок 39 поточної групи.
