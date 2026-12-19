# Lesson 18 — Who Actually Said That? · Advanced Kids 2.0

**Reported Speech · backshift · reporting verbs** (said, admitted, claimed, warned, confessed, insisted, denied)
Student-Led • Story-Driven • Practice-First

Мія нарешті приборкала телефон (урок 17) — а зранку в класному чаті **17 нових повідомлень** і чутка про неї.
Учні — слідчі: знаходять, що Мія сказала насправді, самі відкривають правило з доказу, виправляють неправильні звіти,
відновлюють ланцюжок «оригінал → чутка» і в breakout rooms працюють як **Rumour Control Unit**. Фінал — **CASE CLOSED ✅**.

## Маршрут (Core ≈ 28 хв для 5 учнів · Balanced)

| Стадія (HUD) | Екран | Що відбувається | хв |
|---|---|---|---|
| 🚨 Rumour Detected | 1 | Спокійний телефон → «17 NEW MESSAGES» → 5 повідомлень (читають учні) → «What is the rumour?» → RUMOUR DETECTED + місія | 2 |
| 🔎 Clues | 2 | **Vocabulary Flashback** — по одній ситуації кожному (N × 1, закріплені go off / binge-watch / zone out / pop up / freak out over likes) + Flash Review решти виразів (клік → значення) | 2–3 |
| 🔎 Clues | 2 | **First Clue** — оригінал Мії → що переказав Лео → WHAT CHANGED? (4 питання) → REVEAL RULE → ONE STEP BACK → 4 приклади (want / will / deleted / can) | 3–4 |
| 🧠 Decode | 3 | **Fix the Report 🔧** — по одному неправильному звіту кожному (банк 12), Reveal → WHY? · 💡 Quick Hint (pronouns / time / place) · «＋ Extra practice» за бажанням | 3 |
| 🧠 Decode | 3 | **Reporting verbs** — 7 карток (клік → значення) → **What did they do?** N × 1 (банк 12) з Reveal + WHY? | 3 |
| 🗂️ Evidence | 4 | **Evidence Chain** — 5 доказів по одному, кожен на дошку; ORIGINAL → SMALL CHANGE → MISUNDERSTANDING → EXAGGERATION → RUMOUR · **What they said later** (свідчення + 4 питання, необов’язково) | 4 |
| 🗣️ Report | 5 | **Would You Trust It?** — одна змістовна відповідь кожному; приховані follow-ups WHY? / GIVE AN EXAMPLE / WHAT WOULD YOU DO? / TELL US MORE / DO YOU AGREE? + peer-питання | 3–4 |
| 👥 Investigation | 6 | **Rumour Control Unit** — місія (6 кроків + ICQ) → групи й кейси A–D → таймер 5:00 → **Official Reports** (≈ 30 с на команду, чекліст, TEAM ✓) | 6–7 |
| ✅ Case Closed | 7 | Короткий чат Мії й Лео → CASE CLOSED ✅ → **Today You Unlocked** → CORE MISSION COMPLETE ✅ | 1–2 |
| 🎮 Game Zone | — | Окремо, необов’язково: Kahoot (10 питань, CSV), Alias (14 слів, визначення приховані), Extra Challenge «Rumour Telephone» | +10–15 |

## Teacher Setup

- **Students present** `[−] 5 [+]` (1–10), імена необов’язкові; змінювати можна будь-коли (👥 у верхній панелі).
  Виконане зберігається, перерозподіляються лише незавершені завдання.
- **Пресети:** Compact (усе × 1, без Flash Review і свідчень, breakout 4 хв) · **Balanced** (типово, усе × 1) ·
  Intensive (Fix the Report × 2) · Custom (вмикається сам, коли змінюєте множник).
- Оцінка часу на екрані: «CORE LESSON ≈ N min · GAME ZONE optional». Для 5 учнів: Compact ≈ 26, Balanced ≈ 28–29, Intensive ≈ 31.
- **Breakout:** Teams (типово) / Pairs / Solo. Кейси A–D роздаються по колу, кожен копіюється для чату Zoom.
- Teacher Tools (🧑‍🏫): Notes EN + UA для кожного екрана, хто що робить, ключ відповідей, «Shorten the lesson», таймер breakout 4/5/6 хв.

## Учні та пристрої

Урок повністю працює через показ екрана в Zoom. **Student Live Mode** (📡) — необов’язковий: учні відкривають `join.html`
(посилання / код + ключ вчителя), обирають ім’я, відповідають на своє завдання, бачать свій кейс у breakout і реагують.
Відповіді до Reveal і Teacher Notes на пристрої учнів не надсилаються.

## Клавіші

`→ / Space` Next · `←` Back · `A` Reveal · `W` Why? · `Q` Quick Hint · `D` Correct · `H` Hint · `F` Focus Mode ·
`V` слова · `T` Teacher Tools · `S` Setup · `G` Game Zone · `M` звук.

## Файли

```
lessons/lesson-18/
├── lesson-18.html      оболонка + window.LESSON_CONFIG (Supabase publishable key, фото, картинки, Kahoot URL)
├── join.html           сторінка учня (без змісту й відповідей)
├── css/lesson-18.css
├── js/content.js       сюжет, словник, дієслова, Discovery, Evidence, кейси, фінал, Game Zone
├── js/banks.js         банки N × R: vocab 16 · grammar 12 · verbs 12 · speaking 12 (без повторів)
├── js/notes.js         Teacher Notes EN + UA
├── js/task-engine.js   AK2TaskEngine (Smart Task Distribution 2.0, спільний з уроком 17)
├── js/app.js · screens.js · mission.js · games.js
├── js/live-common.js · live-teacher.js · live-student.js
└── img/                mia, leo, max, nora · cast/* (герої кейсів) · scenes/* · cover.webp
```

Інтеграція з платформою — модель **engine** (`core/lesson-registry.js`, ключ `lesson18-v2`): склад групи, присутні,
множники й Resume передає `core/ak-bridge.js` (перший рядок `<head>`). Нових таблиць чи SQL не потрібно.
Попередня версія уроку (v1, один файл) лишається в історії git.

⚠ У `LESSON_CONFIG` — лише **publishable** ключ Supabase. Service-role ключ туди ніколи не вписуйте.
