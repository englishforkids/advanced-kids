# Lesson 38 — картинки, яких ще немає (промпти)

Формат: 16:9, мінімум 1600×900 (краще 1920×1080), `.webp`, покласти в `img/photos/` з **точно такою назвою**.
Фотореалізм, натуральне світло, сучасні підлітки 14–16 років, без тексту й логотипів на картинці.
Для Мії й Лео додайте референс з `img/cast/` (Мія — темне волосся в пучку, бузковий світшот; Лео — кучеряве темне волосся, синє худі).

| Файл | Де в уроці | Промпт |
|---|---|---|
| `cardboard-castle.webp` | Screen 6 · Photo 03 | Teenagers building a huge medieval castle from cardboard boxes in a cosy living room, towers and a drawbridge made of boxes, one teenage boy wearing a cardboard crown, tape and markers on the floor, laughing and concentrating, warm daylight, cinematic photo |
| `bicycle-art.webp` | Screen 6 · Photo 04 | A teenage girl riding a bicycle across a very large white canvas laid on the ground in a backyard or studio, the wheels leave bright colourful paint lines, paint cans nearby, motion, joyful focus, cinematic photo |
| `leo-phone.webp` | (запасний кадр для Screen 1) | Leo (curly dark hair, blue hoodie) sitting on his bed and typing a message on his phone with an excited grin, gaming setup softly blurred behind, evening light |
| `guess-who.webp` | Game Zone · Guess My Person | A detailed, busy outdoor creative festival with 12–15 clearly different people: a man in a green jacket, a woman holding a coffee cup, a girl with a bag decorated with stickers, someone painting a mural, a boy on a skateboard, a street musician, people in hats, glasses, colourful clothes, all clearly visible and not overlapping, wide shot, daylight |
| `breakout-supermarket.webp` | Breakout (alt 1) | People wearing funny animal costumes standing behind a painted starting line with shopping carts decorated with balloons in a closed, empty supermarket aisle, ready for a race |
| `breakout-dog-birthday.webp` | Breakout (alt 2) | Several dogs of different breeds wearing colourful party hats sitting around a birthday table with a dog-friendly cake, balloons and decorations |
| `breakout-pizza.webp` | Breakout (alt 3) | People wearing elegant formal clothes (suits, evening dresses) carrying an enormous pizza through a city street, passers-by surprised |
| `breakout-graduation.webp` | Breakout (alt 4) | Graduating students in gowns and caps standing together, each holding a big inflatable yellow rubber duck, smiling for the photo |
| `breakout-beach-office.webp` | Breakout (alt 5) | People in business suits working at real office desks with computers and lamps on a sandy beach, sea and blue sky behind |

Після додавання нового фото для Guess My Person допишіть координати людей у `js/config.js` → `MARKERS['guess-who']`
(масив `[x, y]`, від 0 до 1), щоб працювала кнопка «Show numbers».
