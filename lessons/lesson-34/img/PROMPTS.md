# Lesson 34 — усі картинки й промпти для реалістичних замін

**Як замінити:** зробіть свою версію і покладіть її в ту саму папку **з тією самою назвою** (`.webp`).
Код уроку міняти не треба. Якщо файлу немає — урок показує намальовану заглушку (нічого не ламається).
Без тексту на картинках — увесь текст уроку живе в HTML.

**Персонажі (однакові в усіх сценах):** референс — `cast/leo.webp`, `cast/mia.webp`.
- **Leo** — хлопець ≈15 років, темно-каштанове кучеряве волосся, синій худі; енергійний, азартний.
- **Mia** — дівчина ≈15 років, темне волосся зібране в гульку, лавандовий светр; спокійна, підтримує інших.

## 1. Фони сцен — `scenes/` · 16:9, 1920×1080

Зараз `lobby, room, glitch, voice, table, studio, zone` — це відрендерені CSS-фони (неон і градієнти) того самого розміру.
`relax` — фото з уроку 23, `party` — з уроку 30. На уроці фон показується трохи затемненим.

| Файл | Де в уроці | Промпт |
|---|---|---|
| `lobby.webp` | Game Lobby, перехід «Game Started» | Futuristic video game main-menu lobby, dark navy room with glowing purple and blue neon lines, perspective neon grid floor, empty gaming chairs facing a large blank screen, cinematic lighting, photorealistic, 16:9, no text |
| `room.webp` | Scene 1 · Game Night | Cosy teenage gaming room at night, purple/blue LED strip on the wall, sofa with cushions, snacks bowl, game controllers and board-game boxes on a low table, warm lamp, photorealistic, 16:9, no people, no text |
| `glitch.webp` | Scene 2 · Something Went Wrong | Dark gaming setup, monitor with a broken game screen full of digital glitch artefacts, red warning light reflections on the desk, subtle scanlines, photorealistic, 16:9, no readable text |
| `voice.webp` | Scene 3 · voice chat, Listening | Night gaming desk with two headsets and a glowing voice-chat screen (no readable text), blue and purple monitor light, empty chair, photorealistic, 16:9 |
| `table.webp` | Scene 4 · board game | Warm wooden table seen from slightly above, colourful board game, dice and cards, snacks, warm pendant lamp, cosy evening, photorealistic, 16:9, no people |
| `relax.webp` | Scene 5 · Gamer Talk | Leo, Mia and three friends relaxing on a sofa after a board game, talking and laughing, snacks, warm evening light, photorealistic, 16:9 |
| `studio.webp` | Scene 6 · Game Creator Studio | Creative game-development studio for teenagers: whiteboard with sketches (no readable words), sticky notes, laptops, tablet with stylus, cardboard board-game prototype, blue and purple lighting, photorealistic, 16:9 |
| `party.webp` | Story Ending, Level Complete, Game of the Night | Leo, Mia and friends celebrating with arms up, small trophies and confetti, gaming room with purple and gold lights, photorealistic, 16:9 |
| `zone.webp` | Game Zone | Modern arcade corner with neon pink and cyan lights, arcade machines, prize shelf, photorealistic, 16:9, no text |

## 2. Картинки на екранах — `pics/` · 16:10, 1600×1000

Цих файлів **ще немає**: на уроці зараз намальовані композиції (див. `_reference/`). Покладіть файл — і він з’явиться.

| Файл | Де в уроці | Промпт |
|---|---|---|
| `before.webp` | 3.1 Before Listening («Look at Leo. What do you think happened?») | Leo (15, curly dark-brown hair, blue hoodie) at a gaming desk with headphones around his neck, frustrated after losing, hands on his head, the monitor glows red; Mia (15, dark hair in a bun, lavender sweater) beside him, calm and supportive, hand on his shoulder; photorealistic, natural anatomy, 16:10, no readable text |
| `gamebox.webp` | 4.1 A New Game («Mia takes out a mysterious game box») | Mia’s hands opening a mysterious colourful board-game box on a wooden table, dice and cards visible inside, warm lamp light, photorealistic close-up, 16:10, no text on the box |

## 3. Картинки слів — `words/` · 16:10, 1200×750

Зараз — емодзі на фіолетовому градієнті. На картці слова картинка обрізається до квадрата по центру, тож головне тримайте в центрі кадру.

| Файл | Слово | Ідея для реалістичної картинки |
|---|---|---|
| `gamer-tag.webp` | gamer tag | Teen’s hands holding a game controller, screen shows a player name badge above a game character (no readable text) |
| `lag.webp` | lag | Gamer staring at a frozen game screen with a loading spinner, slow-connection feeling |
| `glitch.webp` | glitch | Game character half inside a wall on a monitor, pixel distortion |
| `revive.webp` | revive | Game screen: one hero helping a fallen teammate up, glowing healing light |
| `noob.webp` | noob | Confused beginner holding a controller upside down, friend smiling and helping |
| `rage-quit.webp` | rage quit | Angry teen pushing back from a gaming desk, headset thrown on the desk |
| `perseverance.webp` | perseverance | Teen practising chess or a game late at night, focused, trying again |
| `mayhem.webp` | mayhem | Chaotic game night: cards flying, people shouting and laughing, total chaos |
| `sore-loser.webp` | sore loser | Teen sulking with arms crossed after losing a board game, others celebrating |
| `team-up.webp` | team up | Two teens doing a high five in front of a game screen |
| `bluff.webp` | bluff | Teen holding cards close to the chest with a poker face, friends suspicious |
| `take-turns.webp` | take turns | Friends around a table passing the dice to the next player |
| `draw-a-card.webp` | draw a card | Close-up of a hand taking a card from a deck on a table |
| `roleplay.webp` | roleplay | Teens pretending to be game characters with simple costumes, acting |
| `deck.webp` | deck | Close-up of a neat deck of playing cards being shuffled |
| `roll-the-dice.webp` | roll the dice | Two dice in the air above a board game, motion blur, hand behind |

## 4. Інше

- `cover.webp` — обкладинка картки уроку на платформі (1280×720).
- `cast/leo.webp`, `cast/mia.webp` — фото героїв (ті самі, що в уроках 31–33); якщо оновите — оновляться в усьому уроці.
