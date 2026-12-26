# Сумісність уроків з платформою (аналіз 33 опублікованих уроків)

Згенеровано з коду уроків (`tools/scan-lessons.mjs`) і перевірено автоматичними тестами
(`tests/e2e/test_04_backward_compat.py`, `test_05_lesson_integration.py`).

**Підсумок**

* **Fully Compatible — 3 уроки (17, 35, 36).** AK2TaskEngine: імена, присутність, множники всіх етапів,
  зміна складу без перезапуску, автозбереження, Resume, Finish, прогрес.
* **Requires Small Adapter — адаптер зроблено, 16 уроків:** 1, 11, 12, 23–33 (через `LESSON_CONFIG.STUDENTS` / `ROUNDS`),
  14 і 16 (через збережений стан `S.students`). Імена присутніх підставляються, відсутні виключаються;
  зміна складу під час уроку — перезавантаження сторінки зі збереженим станом.
* **Requires Manual Integration — 13 уроків:** 5, 6, 7, 8, 9, 10, 13, 15, 18, 20, 21, 22, 34. (Урок 19 з грудня 2026 — engine, Advanced Kids 2.0.)
  У цих уроках немає списку учнів (або, як у 34, гравці мають особливі поля). Працює **безпечний сумісний режим**:
  вибір групи, відвідуваність, оцінювання, автозбереження/Resume (крім 7 і 33 — урок 7 не має ключа стану,
  урок 33 зберігає кілька власних сесій), Finish Lesson, оновлення прогресу. Розподіл завдань — власний механізм уроку.
* **Missing Structured Practice Data:** уроки без структурованих слів/граматики в `study/data` (2, 3 ще не опубліковані;
  у revision-уроках практика бере слова й граматику з уроків, які вони повторюють). **Listening** — немає даних
  для жодного уроку (аудіо без завдань з відповідями) → у Practice Zone чесний стан «Practice materials are coming soon».
* Lesson 37 «The Boring Saturday Challenge» опубліковано (Fully Compatible, engine).
* Lesson 38 «The Photo Challenge» опубліковано (Fully Compatible, engine; власна редакція AK2TaskEngine, пресети уроку
  Compact/Balanced/Intensive підставляються замість однойменних пресетів групи).
* Уроки **41–51** ще не опубліковані на сайті: вони вже є в Course Progress (галочки працюють), а кнопка
  Start Lesson з'явиться, щойно урок завантажать і додадуть його картку в `LESSONS` (index.html).
  SQL для нового уроку **не потрібен** — див. «Новий урок без SQL» у LESSON-INTEGRATION-STANDARD.md.

Усі 34 уроки відкриваються напряму без нових JS-помилок (порівняння «з мостом / без мосту»).

| # | Урок | Інтеграція | Імена / відсутні | Множники групи | Хмарне автозбереження | Дані для практики |
|---|---|---|---|---|---|---|
| 1 | Wearing a Mask? — The First Impression | **Requires Small Adapter — done (config)** | ✓ | — | ✓ lesson01-state-v1 | vocab; listening — missing |
| 2 | Perfect Tenses | page not published yet | — | — | — | grammar |
| 3 | Revision | page not published yet | — | — | — | vocab + grammar |
| 4 | Labels and Boxes | page not published yet | — | — | — | vocab |
| 5 | The Night Everything Went Wrong | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson5-inversion-v1 | grammar; listening — missing |
| 6 | The Unlabelled Room | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ ak-l6-v1 | vocab + grammar; listening — missing |
| 7 | Voices in My Head | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | browser only (no single state key) | vocab; listening — missing |
| 8 | The Message That Was Never Sent | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson08-message-v1 | grammar; listening — missing |
| 9 | The Unsent Message | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson09-unsent-v1 | vocab + grammar; listening — missing |
| 10 | The Identity Files | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson10-identity-files-v1 | vocab + grammar; listening — missing |
| 11 | The Perfect Post | **Requires Small Adapter — done (config)** | ✓ | ✓ vocab, reading, speaking | ✓ lesson11-state-v1 | vocab; listening — missing |
| 12 | Behind the Perfect Post | **Requires Small Adapter — done (config)** | ✓ | ✓ vocab (recall), reading, grammar, speaking | ✓ lesson12-state-v1 | grammar; listening — missing |
| 13 | The Post That Disappeared | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ ak-lesson13-v1 | vocab + grammar; listening — missing |
| 14 | Likes Don’t Equal Love | **Requires Small Adapter — done (seed)** | ✓ | — | ✓ lesson14-v2 | vocab; listening — missing |
| 15 | If Only I Had Known… | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson15-mixed-v2 | grammar; listening — missing |
| 16 | The Hype Detector: Before You Hit Send | **Requires Small Adapter — done (seed)** | ✓ | — | ✓ lesson16-v2-state | vocab + grammar; listening — missing |
| 17 | Who’s Controlling the Scroll? | **Fully Compatible** | ✓ | ✓ vocab, listening, speaking | ✓ lesson17-v2 | vocab; listening — missing |
| 18 | Who Actually Said That? | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson18-rumour-v1 | grammar; listening — missing |
| 19 | Two Timelines: One Saturday | **Full (engine, Advanced Kids 2.0)** | ✓ AK2TaskEngine | ✓ warmup · vocab · listening · grammar · speaking | ✓ lesson19-v2 | audio diaries A/B (Kokoro TTS) |
| 20 | Escape the Algorithm | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson20-escape-v1 | vocab + grammar; listening — missing |
| 21 | Real Ones Only | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson21-squad-v1 | vocab; listening — missing |
| 22 | The Confidence Show | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson22-state-v1 | grammar; listening — missing |
| 23 | The Last Hangout | **Requires Small Adapter — done (config)** | ✓ | — | ✓ lesson23-state-v1 | vocab + grammar; listening — missing |
| 24 | The New Kid | **Requires Small Adapter — done (config)** | ✓ | ✓ vocab, fa | ✓ lesson24-state-v1 | vocab; listening — missing |
| 25 | The Invitation Problem | **Requires Small Adapter — done (config)** | ✓ | ✓ vocab, listening, fix, speaking | ✓ lesson25-state-v1 | grammar; listening — missing |
| 26 | Backstage Pass — Save the Show | **Requires Small Adapter — done (config)** | ✓ | ✓ warmup, word, reading, grammar, speaking | ✓ lesson26-state-v1 | vocab + grammar; listening — missing |
| 27 | The Group Project Disaster | **Requires Small Adapter — done (config)** | ✓ | ✓ hook, vocab, listening, speaking | ✓ lesson27-state-v1 | vocab; listening — missing |
| 28 | Real Talk — The Friendship Podcast | **Requires Small Adapter — done (config)** | ✓ | ✓ vocab, reading, speaking | ✓ lesson28-state-v1 | grammar; listening — missing |
| 29 | The Message at Midnight | **Requires Small Adapter — done (config)** | ✓ | ✓ listening, grammar, speaking | ✓ lesson29-state-v1 | vocab + grammar; listening — missing |
| 30 | What If...? The Friendship Multiverse | **Requires Small Adapter — done (config)** | ✓ | — | ✓ lesson30-state-v1 | vocab + grammar; listening — missing |
| 31 | My Hobby Went Viral! | **Requires Small Adapter — done (config)** | ✓ | — | ✓ lesson31-state-v1 | vocab; listening — missing |
| 32 | The Most Pointless Talent Show | **Requires Small Adapter — done (config)** | ✓ | — | ✓ lesson32-state-v1 | grammar; listening — missing |
| 33 | The Ultimate Passion Show | **Requires Small Adapter — done (config)** | ✓ | — | browser only (no single state key) | vocab + grammar; listening — missing |
| 34 | Game On — The Ultimate Game Night | **Requires Manual Integration (compatible mode works)** | — (lesson has no student list) | — | ✓ lesson34-v1 | vocab; listening — missing |
| 35 | The Glitch in Reality: What If...? | **Fully Compatible** | ✓ | ✓ warmup, vocab, reading, grammar, speaking, listening | ✓ ak2-lesson35-v1 | grammar; listening — missing |
| 36 | The Game That Became Real | **Fully Compatible** | ✓ | ✓ warmup, vocab, listening, grammar, speaking | ✓ lesson36-v1 | vocab + grammar; listening — missing |
| 37 | The Boring Saturday Challenge | **Fully Compatible** | ✓ | ✓ warmup, vocab, listening, speaking | ✓ lesson37-v1 | vocab; listening — missing |
| 38 | The Photo Challenge | **Fully Compatible** | ✓ | ✓ warmup, vocab, reading, grammar, speaking | ✓ lesson38-v1 | vocab (revision of 37) + grammar (reduced-relatives) |
| 39 | The Flow Magazine | **Fully Compatible** | ✓ | ✓ warmup, vocab, grammar, listening, speaking | ✓ lesson39-v1 | vocab + grammar (revision of 37–38) |
| 40 | The Ultimate Teen Hangout | **Fully Compatible** | ✓ | ✓ warmup, vocab, reading, grammar (×3), speaking | ✓ lesson40-v1 | vocab + grammar (revision of 31–39) |
| 41 | What’s the Plan? / Finding Your Path | page not published yet | — | — | — | vocab |
| 42 | Participle Clauses | page not published yet | — | — | — | grammar |
| 43 | Revision | page not published yet | — | — | — | vocab + grammar |
| 44 | Personality & Strengths | page not published yet | — | — | — | vocab |
| 45 | Third Conditional with “But for” | page not published yet | — | — | — | grammar |
| 46 | Revision | page not published yet | — | — | — | vocab + grammar |
| 47 | Grit & Growth / Overcoming Setbacks | page not published yet | — | — | — | vocab |
| 48 | Concessive Clauses | page not published yet | — | — | — | grammar |
| 49 | Revision | page not published yet | — | — | — | vocab + grammar |
| 50 | Unit 5 Revision | page not published yet | — | — | — | vocab + grammar |
| 51 | Final Course Review | page not published yet | — | — | — | vocab + grammar |
