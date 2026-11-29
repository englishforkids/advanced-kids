# Lesson 33 — промпти для реалістичних зображень

Стиль для всіх: *cinematic photo, modern TV game show, premium lighting, midnight blue #0B1020 + neon violet #7C3AED + gold #EABF54, LED screens, spotlights, shallow depth of field, 16:9, no text, no logos*.
Персонажі — підлітки 13–16, природні пози, реалістичні пропорції, повні фігури. Leo й Mia — **за референсом** `cast/leo.webp` і `cast/mia.webp` (та сама зовнішність, той самий одяг: Leo — синє худі, Mia — бузковий світшот).

Зберігайте з тими самими назвами (формат .webp, 1672×941 для фонів) — урок підхопить їх автоматично. Якщо назва інша — змініть шлях у `SCENES` на початку `lesson-33.html`.

| Файл | Сцена | Промпт |
|---|---|---|
| `scenes/studio.webp` | 1 · Main TV show stage / opening | Grand entrance of a youth TV show, golden marquee lights, red carpet, LED wall with abstract violet waves, audience silhouettes, spotlights sweeping, empty centre for a logo |
| `scenes/stage.webp` | 1 · Hosts on stage | Wide TV stage with circular glowing platform, two host podiums left and right, giant LED screen behind, violet and gold spotlights |
| `scenes/backstage.webp` | 2 · Backstage contestant area | Backstage corridor of a TV show, mirrors with bulb lights, eight contestant doors with gold stars, guitar case, basketball, camera bag, books, travel backpack |
| `scenes/empty.webp` | 3 · Passion Battle Arena | Esports-style battle arena, two glowing podiums facing each other, big “VS” LED screen (no text), blue light on the left, red light on the right |
| `scenes/production.webp` | 3 · Semi-final arena | Tournament arena at night, LED bracket wall (abstract, no text), confetti cannons ready, audience lights |
| `scenes/stage.webp` (final) | 3 · Championship final stage | — можна окремий файл `scenes/final.webp` і вписати його в `SCENES.final` |
| `scenes/judges.webp` | 4 · Luxury Talent Auction room | Luxury auction house on a TV set, dark wood and gold, auctioneer podium with a golden gavel, two bidding desks (blue and red light), coin piles on velvet |
| `scenes/prep.webp` | 5 · Champion creation studio | Futuristic character-creator studio, holographic body scan ring, workstation screens, violet neon, gold details |
| `scenes/awards.webp` | 6 · Grand Finale award ceremony | Award ceremony stage, golden trophy on a podium, gold confetti, spotlights, audience standing |
| `scenes/game.webp` | Game Zone lounge | Entertainment lounge after a TV show, neon prize wheel, bean bags, arcade lights, relaxed atmosphere |

## Персонажі (повні фігури, прозорий або студійний фон)

- `cast/leo-full.webp` — Leo (за референсом), host pose, microphone in hand, smiling, full body, standing on stage.
- `cast/mia-full.webp` — Mia (за референсом), host pose, holding a gold card, full body.
- Учасники (квадратні портрети 640×640, з атрибутом хобі): Jack 15 (gaming headset), Ava 14 (guitar), Ethan 16 (laptop), Zoe 15 (camera), Oliver 13 (graphics tablet), Daniel 15 (basketball), Emma 14 (fantasy book), Liam 16 (backpack, map). Імена файлів — як у `cast/`.

> Щоб показати повні фігури ведучих замість портретів — напишіть, і я підключу `leo-full` / `mia-full` у сцени.

## Хобі та здібності (за бажанням замість SVG)

- `hobbies/<id>.webp` 3:2 — gaming, sports, music, art, coding, photography, reading, travelling: *a teenager enjoying the hobby, cinematic, violet-gold rim light*.
- `talents/<id>.webp` 1:1 — creativity (lightbulb), concentration (target), dedication (flame), communication (speech bubbles), confidence (shield), imagination (sparkles), patience (hourglass), adaptability (puzzle), innovation (rocket), persistence (mountain flag): *golden glowing 3D icon on deep violet velvet*.
- Після заміни змініть розширення в `HOBBY_IMG` / `TALENT_IMG` на початку `lesson-33.html` (`.svg` → `.webp`).
