/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · THE FLOW MAGAZINE — НАЛАШТУВАННЯ (єдине місце)
   • MEDIA — маніфест УСІХ картинок, відео й аудіо уроку.
     Щоб замінити файл, покладіть свій із ТІЄЮ САМОЮ назвою в ту саму
     папку — код міняти не треба. Інша назва → змініть src тут.
   • Немає файлу → урок не ламається: відео → кадр, аудіо → повідомлення
     для вчителя + читання вчителем / голос браузера, фото → оформлена
     картка з описом сцени (назву файлу бачить лише вчитель).
   • KAHOOT_URL — посилання на ваш Kahoot (порожньо → кнопка Open Kahoot
     прихована, працює вбудований квіз). Не вигадуйте посилання.
   ═══════════════════════════════════════════════════════════════ */
window.L39_CONFIG = {
  STORAGE_KEY: 'lesson39-v1',
  KAHOOT_URL: '',
  ALIAS_URL: 'https://odissey1505.github.io/alias-game/',
  PLATFORM_HOME: '../../',
  DASHBOARD_LAUNCH: '../../teacher/#/launch?lesson=39',
  /* Live Student Mode потребує бекенду реального часу. У цьому уроці він не
     підключений — Teacher Mode (Zoom screen sharing) працює повністю. */
  LIVE_AVAILABLE: false,

  /* Групи для автономного режиму (без Dashboard). Інші групи додаються
     в Teacher Dashboard платформи або кнопкою «+ Group» у Teacher Setup. */
  GROUPS: [
    { id: '633', label: 'Group 633', when: 'Monday & Wednesday · 19:00' },
    { id: '645', label: 'Group 645', when: 'Saturday · 13:00' }
  ],

  MEDIA: {
    images: {
      /* ── сюжет (кадри з ваших відео) ── */
      'flow-cover':        { src: 'img/story/flow-cover.webp',        alt: 'Mia, Leo, Maya and Ethan working on laptops in a sunny editorial office', scene: 'The FLOW editorial office: four teenagers at one big desk with laptops, photos and sticky notes.' },
      'editorial-office':  { src: 'img/story/editorial-office.webp',  alt: 'The editorial team smiling at a desk covered with photos, notes and a camera', scene: 'The editorial office: Mia, Leo, Maya and Ethan at a desk covered with photos, sticky notes and a camera.' },
      'mia-editor':        { src: 'img/story/mia-editor.webp',        alt: 'Mia smiling at her laptop', scene: 'Mia, the editor-in-chief, smiling at her laptop.' },
      'leo-editor':        { src: 'img/story/leo-editor.webp',        alt: 'Leo at his laptop in the editorial office', scene: 'Leo, the features editor, at his laptop.' },
      'maya-editor':       { src: 'img/story/maya-editor.webp',       alt: 'Maya holding a printed page, headphones around her neck', scene: 'Maya, the photo editor, holding a printed page.' },
      'ethan-editor':      { src: 'img/story/ethan-editor.webp',      alt: 'Ethan in a grey hoodie smiling at the team', scene: 'Ethan, the interviews editor, in a grey hoodie.' },
      'publish-ready':     { src: 'img/story/publish-ready.webp',     alt: 'A laptop screen showing Issue 01 and a Publish button', scene: 'Mia’s laptop: the Issue 01 page with a green PUBLISH button.' },
      'flow-magazine-published': { src: 'img/story/flow-magazine-published.webp', alt: 'A laptop showing the finished Issue 01 of the magazine', scene: 'The finished Issue 01 of FLOW Magazine on a laptop screen.' },
      'team-celebrates':   { src: 'img/story/team-celebrates.webp',   alt: 'The four friends celebrating next to the published magazine', scene: 'Mia, Leo, Maya and Ethan celebrating next to the published magazine.' },

      /* ── статті (Vocabulary) ── */
      'article-gamer':      { src: 'img/photos/article-gamer.webp',      alt: 'A teenage gamer at a glowing gaming setup', scene: 'A teenage gamer at his computer; the clock on the wall shows that hours have passed.', icon: 'gamepad' },
      'article-basketball': { src: 'img/photos/article-basketball.webp', alt: 'A basketball flying towards the hoop at sunset', scene: 'Ethan at basketball practice, completely focused.', icon: 'ball' },
      'article-mia-drawing':{ src: 'img/photos/article-mia-drawing.webp',alt: 'Mia drawing at her desk', scene: 'Mia drawing an original design at her desk.', icon: 'pen' },
      'article-pottery':    { src: 'img/photos/article-pottery.webp',    alt: 'Maya making a bowl out of clay at a pottery wheel', scene: 'Maya at a pottery workshop, shaping wet clay on a pottery wheel, no phone in sight.', icon: 'pot' },
      'article-climbing':   { src: 'img/photos/article-climbing.webp',   alt: 'Leo climbing an indoor climbing wall', scene: 'Leo on an indoor climbing wall, reaching for the next hold, an instructor below.', icon: 'climb' },

      /* ── підписи (Grammar) ── */
      'grammar-girl-painting':   { src: 'img/photos/grammar-girl-painting.webp',   alt: 'A teenage girl painting a picture at an easel', scene: 'A girl painting a picture at an easel.', icon: 'brush' },
      'grammar-picture-painted': { src: 'img/photos/grammar-picture-painted.webp', alt: 'A finished colourful painting on an easel by a sunny window', scene: 'A finished painting on an easel.', icon: 'frame' },
      'caption-guitar':     { src: 'img/photos/caption-guitar.webp',     alt: 'A teenage boy playing the guitar', scene: 'A teenage boy playing the guitar, completely focused.', icon: 'guitar' },
      'caption-mountain':   { src: 'img/photos/caption-mountain.webp',   alt: 'A beautiful mountain landscape at sunrise', scene: 'A beautiful mountain landscape photographed by Maya: peaks, a lake and morning light.', icon: 'mountain' },
      'caption-sculpture':  { src: 'img/photos/caption-sculpture.webp',  alt: 'A teenage girl creating a clay sculpture', scene: 'A teenage girl creating a clay sculpture with her hands.', icon: 'pot' },
      'caption-necklace':   { src: 'img/photos/caption-necklace.webp',   alt: 'A handmade bead necklace on a wooden table', scene: 'A unique handmade necklace made by Mia, on a wooden table.', icon: 'necklace' },
      'caption-robot':      { src: 'img/photos/breakout-inventor.webp',  alt: 'A teenager building a robot', scene: 'A teenager building a robot from old electronic parts.', icon: 'robot' },

      /* ── Listening ── */
      'sophie-mural':       { src: 'img/photos/sophie-mural.webp',       alt: 'Sophie, a young artist, standing beside a colourful mural', scene: 'Sophie, a young artist (about 17), standing beside a huge colourful mural in an art studio, paint on her hands.', icon: 'brush' },

      /* ── Breakout ── */
      'breakout-inventor':      { src: 'img/photos/breakout-inventor.webp',      alt: 'A teenager building his first robot', scene: 'A teenager trying to build his first robot from old electronic parts.', icon: 'robot' },
      'breakout-street-artist': { src: 'img/photos/breakout-street-artist.webp', alt: 'A young artist in front of a huge finished mural', scene: 'A young street artist in front of a huge mural she has just finished.', icon: 'spray' },
      'breakout-musician':      { src: 'img/photos/breakout-musician.webp',      alt: 'A guitar and an amp in a bedroom studio', scene: 'A bedroom studio: a guitar, an amp and string lights — an original song has just been recorded.', icon: 'guitar' },
      'breakout-skateboarder':  { src: 'img/photos/breakout-skateboarder.webp',  alt: 'A skateboard flying through the air in a skate park at sunset', scene: 'A skateboarder learning a difficult trick in a skate park.', icon: 'skate' },
      'breakout-photographer':  { src: 'img/photos/breakout-photographer.webp',  alt: 'A street-photography moment with a cat and a bicycle', scene: 'A photographer has captured a rare moment on the street.', icon: 'camera' },
      'breakout-baker':         { src: 'img/photos/breakout-baker.webp',         alt: 'A teenager decorating an unusual cake', scene: 'A young baker decorating a very unusual cake in a home kitchen.', icon: 'cake' },

      /* ── каст (ті самі фото, що в уроках 30, 36–38) ── */
      'cast-mia':   { src: 'img/cast/mia.webp',   alt: 'Mia',   scene: 'Mia' },
      'cast-leo':   { src: 'img/cast/leo.webp',   alt: 'Leo',   scene: 'Leo' },
      'cast-maya':  { src: 'img/cast/maya.webp',  alt: 'Maya',  scene: 'Maya' },
      'cast-ethan': { src: 'img/cast/ethan.webp', alt: 'Ethan', scene: 'Ethan' }
    },
    videos: {
      'intro':  { src: 'videos/flow-magazine-intro.mp4',  poster: 'editorial-office', desc: 'Mia, Leo, Maya and Ethan work in the editorial office as the deadline gets closer.' },
      'finale': { src: 'videos/flow-magazine-finale.mp4', poster: 'flow-magazine-published', desc: 'Mia presses PUBLISH — Issue 01 is online, and the team celebrates.' }
    },
    audio: {
      /* Згенеровано нейромережевим TTS (Kokoro, два голоси) за сценарієм уроку.
         Замініть власним записом з тією самою назвою — позначки часу (marks)
         тоді просто трохи розійдуться з підсвічуванням транскрипту. */
      'sophie-interview': { src: 'audio/sophie-interview.mp3', title: 'The Story Behind the Photo', generated: 'Kokoro TTS · voices am_michael (interviewer) + af_heart (Sophie)',
        marks: [0.5, 4.9, 13.45, 20.8, 25.9, 33.9, 36.7] }
    }
  }
};
