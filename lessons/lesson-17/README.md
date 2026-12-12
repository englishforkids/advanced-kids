# Lesson 17 — Who’s Controlling the Scroll? 📱

**Unit 2 · Digital Life · Vocabulary (без граматики)** · концепція **Advanced Kids 2.0 — Student-Led · Story-Driven · Practice-First**.
Основний урок **≈ 30 хв (Compact, 5 учнів)** + окрема **Game Zone** 10–15 хв (Kahoot + Alias).

Мія каже «ще одне відео» об 11:47 — і зникає 54 хвилини. Учні допомагають їй з’ясувати, **хто насправді керує стрічкою**.
П’ять стадій історії: **Trigger → Notification Attack → Scroll Trap → Social Pressure → Take Back Control**.
Головна думка: **Control doesn’t mean never scrolling. It means choosing when to scroll.** (Урок не каже, що телефони — це погано.)

```
lessons/lesson-17/
├── lesson-17.html      сторінка вчителя + window.LESSON_CONFIG (картинки, аудіо, Supabase, Kahoot)
├── join.html           сторінка учня (код кімнати / посилання; НЕ містить змісту й відповідей)
├── css/lesson-17.css   візуальна система: темний «смартфон / соцмережі / сповіщення»
├── js/
│   ├── content.js      сюжет, 15 виразів + 5 для повторення, Discovery, аудіоскрипт, місія, фінал, Game Zone
│   ├── banks.js        банки завдань: Recall 15 · Vocab 1–3 по 20 · Listening 12 · Speaking 14
│   ├── notes.js        Teacher Notes до кожного екрана (EN + UA)
│   ├── task-engine.js  Smart Task Distribution 2.0 (рушій уроку 36, без змін)
│   ├── app.js          стан, навігація, Focus Mode, Teacher Tools, словник із «замком», шкала Who’s in control?
│   ├── screens.js      екрани 1–17 (Setup, Opening, Recall, епізоди, Discovery, Practice, Choice, Extra, Listening, Speaking)
│   ├── mission.js      екрани 18–20 (Breakout, презентації, фінал, Quick Exit)
│   ├── games.js        Game Zone: Kahoot (8 питань, CSV) · Alias (10 виразів, таймер, бали команд)
│   ├── live-common.js  транспорт + криптографія
│   ├── live-teacher.js режим пристроїв учнів — вчитель
│   └── live-student.js режим пристроїв учнів — учень
├── img/cover.webp  img/cast/ (mia, leo)  img/pics/mia-post.webp  img/feed/ (3 дописи + аватар @rise.grind)
├── img/scenes/ (10 фонів)  img/PROMPTS.md
└── audio/              покладіть сюди leo-experiment.mp3 (необов’язково)
```

Збірки немає: звичайні `<script>`, працює з GitHub Pages. Стара версія уроку (v1) лишилася в історії git.

## Як провести

1. **Teacher Setup** (екран 1): скільки учнів присутні (типово 5, кнопки − / ＋), імена (необов’язково), пресет **COMPACT** (за замовчуванням) / BALANCED / INTENSIVE / CUSTOM, режим breakout (Teams за замовчуванням). Оцінка часу попереджає, якщо налаштування не вкладаються в 30 хв. **▶ START LESSON**.
2. У Zoom показуйте **📺 Focus** (F): ховає меню, Teacher Notes і кнопки вчителя. Один екран — один фокус.
3. **Next** (→ / пробіл) відкриває наступний крок; **Back** (←) нічого не стирає. Ліве меню (☰) — перехід до будь-якого екрана. Setup можна відкрити будь-коли (⚙ або клавіша **S**).
4. Картка завдання: **💡 Hint · 👁 Reveal / Hide Answer · ✓ Correct / Done · ✓ Accept · ↷ Skip · ⟳ Other · ⏭ Later · Give to…** Варіанти відповіді: **Correct ✅ / Try again**.
5. Клавіші: **H** hint · **A** answer · **D** done · **F** Focus · **T** Teacher Tools · **V** слова · **S** Setup · **G** Game Zone · **M** звук · **Esc**.
6. **🧑‍🏫 Teacher**: Notes (+ ключ відповіді поточного завдання й прихований банк), Turns (хто що виконав, Leave / Return, пізній учень, Undo), Tools (пресети, таймер, «пропустити EXTRA», ручна корекція шкали, Skip screen), Words (усі вирази, 🔓 / 🔒), Session (експорт, нова сесія, повне скидання).

## Маршрут (≈ 30 хв для 5 учнів, Compact)

| # | Екран | Що відбувається |
|---|---|---|
| 1 | Teacher Setup | кількість учнів, пресет, breakout |
| 2 | One More Video | 11:47 PM → 12:03 → 12:18 → 12:41 · SCREEN TIME 54 хв · *What happened to Mia?* (один учень) · *Has this ever happened to you?* (1–2) · місія |
| 3 | Quick Recall · Old Posts | кожен учень читає один «старий допис» і пояснює підсвічену фразу (check out · be into · live up to the hype · get over it · back off) |
| 4–6 | Notification Attack | епізод → **Discovery 1** (go off · get pinged · pop up · stay plugged in) → Practice: обрати фразу + пояснити |
| 7–10 | Scroll Trap | 1 → 4 → 12 відео → **Discovery 2** (zone out · get sucked in · binge-watch · scroll guilt) → Practice: пояснити ситуацію → голосування *Keep scrolling / Mute / Switch off* |
| 11–13 | Social Pressure | 17 → 18 → 18 лайків, «все на контент» → **Discovery 3** (freak out over likes · get inside your head · turn it into content · tune it out) → *Who said it? Mia чи Leo?* |
| 14 | EXTRA (можна пропустити) | switch off / switch it off · mute ads · (необов’язково) plug something |
| 15–16 | The One-Day Experiment | прогноз → аудіо Лео → True / False + виправити → *What did Leo learn?* |
| 17 | You vs the Feed | картка на учня + одне уточнювальне питання однокласнику |
| 18 | Save Mia’s Afternoon | breakout 3 хв (Solo / Pairs / Teams), 4 рішення, ≥ 3 вирази → 30 с «Our plan for Mia is…» |
| 19 | Who Won? | табло → PING! → CHECK NOW / LEAVE IT → CONTROL RESTORED ✅ |
| 20 | Quick Exit | *Who controls your scroll?* → CORE LESSON COMPLETE ✅ → ENTER GAME ZONE |

## Лексика: спершу контекст, потім значення

Нові вирази **ніколи** не подаються як «WORD = DEFINITION». Порядок: історія (вираз лише підсвічений жовтим пунктиром 🔒, без підказки) → **Discovery**: клас зіставляє речення 1–4 зі значеннями A–D → **✔ Check** (*Correct ✅ / Try again*) → **👁 Reveal Answer** (значення + переклад + CCQ; *Next* на Discovery теж робить Reveal) → одразу індивідуальна практика. Після Reveal підсвічені вирази в усьому уроці відкривають підказку зі значенням і перекладом. Фрази з EXTRA відкриваються на екрані аудіювання, якщо EXTRA пропущено.

## Smart Task Distribution 2.0

- Завдань у кожному етапі = **N × R** (N — присутні учні, R — множник ×1…×4). У Setup словникові етапи — один рядок **Vocabulary** (діє на всі три Practice).
- Пресети: **Compact** — усе ×1 · **Balanced** — Speaking ×2 · **Intensive** — Vocabulary ×2, Listening ×2, Speaking ×2 · ручна зміна → **Custom**. Множник не перевищує розмір банку (для 10 учнів Listening і Speaking — ×1).
- Змінили кількість учнів посеред уроку → перерозподіляються **лише невиконані** завдання; виконане ніколи не стирається й не повторюється.
- Перші завдання кожного етапу — головні приклади з брифу; далі баланс складності, часу й виразів.

## Шкала «Who’s in control?»

Угорі — 5 стадій історії й шкала **FEED ↔ MIA**: виконані завдання, розкриті Discovery, рішення команд і фінальне *LEAVE IT* переводять контроль від стрічки до Мії. Ручна корекція — Teacher → Tools.

## Аудіо

Покладіть запис Лео як `audio/leo-experiment.mp3` (≈ 35–40 с; текст — у `js/content.js`, `L.listening.paras`, з часовими мітками `at`). Поки файлу немає, текст читає голос браузера по реченнях; транскрипт відкривається кнопкою **📄 Show transcript**. Можна також **📂 Load audio file** просто під час уроку.

## Пристрої учнів (необов’язково)

Увесь урок працює через показ екрана. Якщо хочете, щоб учні голосували й відповідали зі своїх пристроїв: **📡** → **Start live room** → посилання / код у чат Zoom. Учні обирають своє ім’я — без акаунтів. Вони бачать лише своє завдання, свої голосування, свою групу в breakout і питання «чия черга». Відповіді до Reveal і Teacher Notes на пристрої не надсилаються.
Налаштування Supabase — у `window.LESSON_CONFIG` у `lesson-17.html` **і** `join.html` (той самий проєкт, лише **publishable** ключ, потрібні тільки Realtime broadcast + presence). Service-role ключ сюди ніколи не вписуйте.

## Game Zone

- **Kahoot**: 8 швидких питань (значення, контекст, обрати фразу, доповнити речення). Вбудована гра з таймером 20 с, або **⬇ CSV** для імпорту у ваш Kahoot; посилання на свій Kahoot — `KAHOOT_URL`.
- **Alias**: 10 виразів, **🃏 NEXT WORD**, таймер 60 с, бали команд (1–4 команди). Пояснювати, не називаючи вираз і без перекладу. Слово видно лише вчителю: 👁 на екрані, 📋 копія для приватного повідомлення або 🪟 приватне вікно.

## Картинки

Замінити будь-яку картинку — покласти свій файл із **тією самою назвою** (список у `LESSON_CONFIG.IMAGES`, промпти — `img/PROMPTS.md`). Телефон, сповіщення, стрічка, лайки й «Still watching?» намальовані кодом; фото дописів — `img/feed/`, допис Мії — `img/pics/mia-post.webp`.
