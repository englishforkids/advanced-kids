/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · THE PHOTO CHALLENGE — НАЛАШТУВАННЯ (єдине місце)
   • MEDIA — маніфест усіх картинок і відео. Щоб замінити файл, покладіть
     свій із ТІЄЮ САМОЮ назвою в ту саму папку — код міняти не треба.
     Немає файлу → урок не ламається: відео → кадр, фото → оформлена
     картка з описом сцени й назвою очікуваного файлу.
   • focal — фокусні точки для зуму (x, y від 0 до 1; z — збільшення).
   • KAHOOT_URL — посилання на ваш Kahoot (порожньо → вбудований квіз).
   ═══════════════════════════════════════════════════════════════ */
window.L38_CONFIG = {
  STORAGE_KEY: 'lesson38-v1',
  KAHOOT_URL: '',                                   // напр. 'https://kahoot.it/challenge/…' — не вигадуйте, вставте свій
  ALIAS_URL: 'https://odissey1505.github.io/alias-game/',
  PLATFORM_HOME: '../../',
  DASHBOARD_LAUNCH: '../../teacher/#/launch?lesson=38',
  /* Live Classroom Mode у цьому уроці ще не підключено — урок повністю працює в Teacher-Led Mode */
  LIVE_AVAILABLE: false,

  MEDIA: {
    images: {
      'mia-room':          { src: 'img/photos/mia-room.webp',          alt: 'Mia painting at her desk in her cosy bedroom', scene: 'Mia’s creative bedroom: Mia is painting at her desk, paints and brushes everywhere.' },
      'leo-phone':         { src: 'img/photos/leo-phone.webp',         alt: 'Leo on his bed, smiling and typing a message on his phone', scene: 'Leo in his room, grinning and typing a message on his phone.' },
      'photo-challenge':   { src: 'img/photos/photo-challenge.webp',   alt: 'The Photo Challenge — four mystery photos', scene: 'A competition banner with four blurred mystery photos and focus brackets.' },
      'supermarket':       { src: 'img/photos/supermarket.webp',       alt: 'A teenage boy playing guitar in a supermarket while an elderly worker dances and a girl films', scene: 'A 16-year-old boy plays an acoustic guitar in a supermarket. An elderly worker dances by the fruit. A girl records on her phone. Customers smile.' },
      'cat-model':         { src: 'img/photos/cat-model.webp',         alt: 'A teenage girl painting a portrait of a ginger cat wearing a red bow tie', scene: 'A teenage girl paints a portrait of a serious ginger cat wearing a small red bow tie.' },
      'cardboard-castle':  { src: 'img/photos/cardboard-castle.webp',  alt: 'Teenagers building a huge cardboard castle in a living room', scene: 'Teenagers build a huge medieval castle from cardboard boxes in a living room. One of them wears a cardboard crown.' },
      'bicycle-art':       { src: 'img/photos/bicycle-art.webp',       alt: 'A teenage girl riding a bicycle across a big white canvas, leaving colourful paint marks', scene: 'A teenage girl rides a bicycle across a large white canvas. The wheels leave colourful paint lines.' },
      'wedding-dinosaur':  { src: 'img/photos/wedding-dinosaur.webp',  alt: 'A bride and groom posing while a photographer in an inflatable T-Rex costume takes their photo', scene: 'An outdoor wedding. The bride and groom pose. The photographer wears a giant inflatable T-Rex costume.' },
      'pool-party':        { src: 'img/photos/pool-party.webp',        alt: 'A birthday pool party: a boy in a suit standing in the pool, a girl holding a cake, a boy with a guitar on a pink flamingo, a golden retriever swimming', scene: 'A sunny backyard birthday party. A boy in a suit stands in the pool, a girl in sunglasses holds a big cake, a boy with a guitar sits on a pink flamingo, a golden retriever swims, presents float. Grandma reads a newspaper.' },
      'mia-leo-ending':    { src: 'img/photos/mia-leo-ending.webp',    alt: 'Mia and Leo — two instant photos', scene: 'Mia and Leo smiling — the end of the episode.' },
      'guess-who':         { src: 'img/photos/guess-who.webp',         alt: 'A busy creative festival with many people', scene: 'A busy creative festival with 12–15 different people: different clothes, positions, objects and activities.' },
      'breakout-supermarket':  { src: 'img/photos/breakout-supermarket.webp',  alt: 'People in animal costumes with shopping carts at a starting line', scene: 'People wearing animal costumes stand behind a starting line with shopping carts in a closed supermarket.' },
      'breakout-dog-birthday': { src: 'img/photos/breakout-dog-birthday.webp', alt: 'Dogs in party hats around a birthday table', scene: 'Several dogs wearing colourful party hats sit around a birthday table.' },
      'breakout-pizza':        { src: 'img/photos/breakout-pizza.webp',        alt: 'People in formal clothes carrying an enormous pizza down a street', scene: 'People wearing elegant formal clothes carry an enormous pizza through a city street.' },
      'breakout-graduation':   { src: 'img/photos/breakout-graduation.webp',   alt: 'Graduates holding inflatable yellow ducks', scene: 'Graduating students stand together holding inflatable yellow ducks.' },
      'breakout-beach-office': { src: 'img/photos/breakout-beach-office.webp', alt: 'People in suits working at office desks on a beach', scene: 'People in business suits work at office desks on a sandy beach.' },
      'cast-mia':          { src: 'img/cast/mia.webp', alt: 'Mia', scene: 'Mia' },
      'cast-leo':          { src: 'img/cast/leo.webp', alt: 'Leo', scene: 'Leo' },
      /* Lesson 37 media reused in vocabulary revision */
      'l37-mia-painting':  { src: '../lesson-37/img/activities/mia-painting.webp',     alt: 'An easel with a colourful painting by a sunny window', scene: 'Mia’s painting corner.' },
      'l37-leo-guitar':    { src: '../lesson-37/img/activities/leo-guitar.webp',       alt: 'A guitar and an amp in Leo’s room', scene: 'Leo’s guitar corner.' },
      'l37-photography':   { src: '../lesson-37/img/activities/maya-photography.webp', alt: 'A creative street photo with a cat and a bicycle', scene: 'A street-photography moment.' },
      'l37-leo-gaming':    { src: '../lesson-37/img/scenes/leo-gaming.webp',           alt: 'Leo gaming in his room', scene: 'Leo playing a video game.' },
      'l37-flow':          { src: '../lesson-37/img/scenes/flow.webp',                 alt: 'A moment of deep focus', scene: 'A cinematic moment of deep focus.' }
    },
    videos: {
      '01-mia-message':         { src: 'videos/01-mia-message.mp4',         poster: 'mia-room',         primary: true,  desc: 'Mia is painting. Her phone vibrates. She picks it up and smiles.' },
      '02-supermarket-concert': { src: 'videos/02-supermarket-concert.mp4', poster: 'supermarket',      primary: false, desc: 'The supermarket concert: Daniel plays, Grandpa dances, Lucy films.' },
      '03-wedding-dinosaur':    { src: 'videos/03-wedding-dinosaur.mp4',    poster: 'wedding-dinosaur', primary: true,  desc: 'A beautiful wedding… and the photographer is a T-Rex.' },
      '04-cat-portrait':        { src: 'videos/04-cat-portrait.mp4',        poster: 'cat-model',        primary: false, desc: 'A girl paints a portrait of a very serious cat.' },
      '05-pool-party':          { src: 'videos/05-pool-party.mp4',          poster: 'pool-party',       primary: true,  desc: 'Friends pose for a funny photo — until the dog jumps in.' }
    }
  },

  /* Фокусні точки: x, y — центр кадру (0…1), z — збільшення. Змінюйте сміливо. */
  FOCAL: {
    supermarket: [
      { z: 6,   x: 0.17, y: 0.55, q: 'What do you think this is?',     ua: 'Як ви думаєте, що це?' },
      { z: 3,   x: 0.20, y: 0.38, q: 'Where do you think he is?',      ua: 'Як ви думаєте, де він?' },
      { z: 2.2, x: 0.24, y: 0.62, q: 'Does anything look strange?',    ua: 'Щось виглядає дивно?' },
      { z: 1,   x: 0.5,  y: 0.5,  q: 'What on earth is happening here?', ua: 'Що тут, у біса, відбувається?' }
    ],
    wedding: [
      { z: 3.0, x: 0.22, y: 0.42, q: 'A beautiful wedding…',           ua: 'Гарне весілля…' },
      { z: 2.6, x: 0.30, y: 0.25, q: 'Look at the decorations.',       ua: 'Погляньте на прикраси.' },
      { z: 3.2, x: 0.66, y: 0.58, q: 'Wait… what is THAT?',            ua: 'Стривайте… а ЦЕ що?' },
      { z: 1,   x: 0.5,  y: 0.5,  q: 'WAIT… WHAT?!',                   ua: 'СТРИВАЙТЕ… ЩО?!' }
    ],
    weddingTeaser: { z: 3.0, x: 0.22, y: 0.42 },
    goldenActive:  { z: 1.9, x: 0.22, y: 0.5 },
    goldenPassive: { z: 2.3, x: 0.30, y: 0.30 }
  },

  /* Позначки людей для гри Guess My Person (x, y від 0 до 1) */
  MARKERS: {
    'guess-who': [[0.11, 0.165], [0.206, 0.128], [0.293, 0.18], [0.38, 0.135], [0.484, 0.095], [0.565, 0.155], [0.685, 0.12], [0.742, 0.19], [0.634, 0.255], [0.837, 0.212], [0.921, 0.17], [0.514, 0.34], [0.359, 0.31], [0.108, 0.468]],
    supermarket: [[0.18, 0.25], [0.53, 0.28], [0.93, 0.32], [0.69, 0.40], [0.75, 0.33], [0.83, 0.36], [0.05, 0.40], [0.47, 0.40]],
    'wedding-dinosaur': [[0.17, 0.40], [0.25, 0.34], [0.72, 0.30], [0.03, 0.56], [0.07, 0.55], [0.42, 0.58], [0.45, 0.55], [0.51, 0.58], [0.85, 0.55], [0.91, 0.50]],
    'pool-party': [[0.09, 0.37], [0.23, 0.33], [0.44, 0.30], [0.75, 0.40], [0.55, 0.72]]
  }
};
