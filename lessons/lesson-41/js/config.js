/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · WHAT'S THE PLAN? — CHOOSE YOUR FUTURE · НАЛАШТУВАННЯ
   • MEDIA — маніфест усіх файлів. Щоб замінити фото, відео чи аудіо,
     покладіть файл з ТІЄЮ САМОЮ назвою в ту саму папку — код міняти не треба.
   • Файлу немає → урок не ламається: замість фото — спокійна картка з описом,
     замість відео — кадр і опис сцени, замість аудіо — текст для вчителя.
   • KAHOOT_URL — ваш Kahoot (порожньо → кнопка «Add link»).
   ═══════════════════════════════════════════════════════════════ */
window.L41_CONFIG = {
  STORAGE_KEY: 'lesson41-v1',
  KAHOOT_URL: '',
  ALIAS_URL: 'https://odissey1505.github.io/alias-game/',
  PLATFORM_HOME: '../../',
  DASHBOARD_LAUNCH: '../../teacher/#/launch?lesson=41',
  GROUPS: [
    { id: '633', label: 'Group 633', when: 'Monday & Wednesday · 19:00' },
    { id: '645', label: 'Group 645', when: 'Saturday · 13:00' }
  ],
  MEDIA: {
    images: {
      /* ── герої (портрет 4:5 і кругла аватарка) ── */
      'leo':  { src: 'img/cast/leo.webp',  alt: 'Leo smiles at his computer screen' },
      'mia':  { src: 'img/cast/mia.webp',  alt: 'Mia looks proudly at her painting' },
      'maya': { src: 'img/cast/maya.webp', alt: 'Maya looks out of the window' },
      'sam':  { src: 'img/cast/sam.webp',  alt: 'Sam in a green park with a backpack and a camera' },
      'leo-face':  { src: 'img/cast/leo-face.webp',  alt: 'Leo' },
      'mia-face':  { src: 'img/cast/mia-face.webp',  alt: 'Mia' },
      'maya-face': { src: 'img/cast/maya-face.webp', alt: 'Maya' },
      'sam-face':  { src: 'img/cast/sam-face.webp',  alt: 'Sam' },
      /* ── кадри історії ── */
      'leo-game':     { src: 'img/story/leo-game.webp',     alt: 'Leo smiles: the level of his own video game is complete' },
      'leo-smile':    { src: 'img/story/leo-smile.webp',    alt: 'Leo smiles at his computer' },
      'mia-paints':   { src: 'img/story/mia-paints.webp',   alt: 'Mia paints a colourful picture in her studio' },
      'mia-proud':    { src: 'img/story/mia-proud.webp',    alt: 'Mia smiles at her finished painting' },
      'maya-window':  { src: 'img/story/maya-window.webp',  alt: 'Maya stops writing and looks out of the window' },
      'maya-writes':  { src: 'img/story/maya-writes.webp',  alt: 'Maya writes in her planner' },
      'sam-park':     { src: 'img/story/sam-park.webp',     alt: 'Sam walks in a park with his camera' },
      'sam-camera':   { src: 'img/story/sam-camera.webp',   alt: 'Sam looks at a photo on his camera' },
      'sam-smile':    { src: 'img/story/sam-smile.webp',    alt: 'Sam smiles in the park' },
      'leo-mia':      { src: 'img/story/leo-mia.webp',      alt: 'Leo and Mia talk to each other' },
      'friends-talk': { src: 'img/story/friends-talk.webp', alt: 'Four friends talk on a terrace in the evening' },
      'friends-rooftop': { src: 'img/story/friends-rooftop.webp', alt: 'Four friends laugh together' },
      'team-table':   { src: 'img/story/team-table.webp',   alt: 'Four friends work on a project at one table' },
      'alex-podcast': { src: 'img/story/alex-podcast.webp', alt: 'Alex, 24, a young designer, in a podcast studio', fb: 'podcast-studio' },
      'podcast-studio': { src: 'img/story/podcast-studio.webp', alt: 'A sound desk in a recording studio' },
      'game-studio':  { src: 'img/story/game-studio.webp',  alt: 'A video game in development on a big screen' },
      'photo-studio': { src: 'img/story/photo-studio.webp', alt: 'A photo studio with a ring light and a laptop' },
      'tech-lab':     { src: 'img/story/tech-lab.webp',     alt: 'A robot on a workbench in a tech lab' },
      'leo-final-presentation': { src: 'img/story/leo-final-presentation.webp', alt: 'Leo gives a presentation in the classroom' },
      'friends-ending': { src: 'img/story/friends-ending.webp', alt: 'Four friends together outside the school at sunset' },
      /* ── слова ── */
      'vocab-map-out':        { src: 'img/vocab/vocab-map-out.webp',        alt: 'A hand writes future goals in a planner' },
      'vocab-discovery-mode': { src: 'img/vocab/vocab-discovery-mode.webp', alt: 'A teenager plays the guitar, takes photos and builds a robot' },
      'vocab-keep-options-open': { src: 'img/vocab/vocab-keep-options-open.webp', alt: 'Friends at a place where one path becomes two' },
      'vocab-aim':            { src: 'img/vocab/vocab-aim.webp',            alt: 'Mia practises drawing at her desk in the evening' },
      'vocab-gap-year':       { src: 'img/vocab/vocab-gap-year.webp',       alt: 'A young man explores with a backpack and a camera' },
      'vocab-reset':          { src: 'img/vocab/vocab-reset.webp',          alt: 'A teenager takes a break in the garden' },
      'vocab-light-up':       { src: 'img/vocab/vocab-light-up.webp',       alt: 'Mia is happy next to her painting' },
      'vocab-job-shadowing':  { src: 'img/vocab/vocab-job-shadowing.webp',  alt: 'Looking over the shoulder of a designer at work' },
      'vocab-values':         { src: 'img/vocab/vocab-values.webp',         alt: 'Four friends enjoy their time together' },
      'vocab-align-with':     { src: 'img/vocab/vocab-align-with.webp',     alt: 'Mia enjoys her creative work' },
      'vocab-true-vocation':  { src: 'img/vocab/vocab-true-vocation.webp',  alt: 'An artist happily paints a huge mural' },
      /* ── несподівані події ── */
      'event-new-passion':     { src: 'img/events/event-new-passion.webp',     alt: 'A teenager plays the guitar' },
      'event-something-wrong': { src: 'img/events/event-something-wrong.webp', alt: 'A teenager at his gaming computer looks unhappy' },
      'event-expectations':    { src: 'img/events/event-expectations.webp',    alt: 'A girl sits on her bed and thinks' },
      'event-exciting-offer':  { src: 'img/events/event-exciting-offer.webp',  alt: 'Leo reads a good message on his phone' },
      'event-too-many-interests': { src: 'img/events/event-too-many-interests.webp', alt: 'Building a robot, painting and skateboarding' },
      'event-talent':          { src: 'img/events/event-talent.webp',          alt: 'A teenager decorates a galaxy cake' }
    },
    /* розмиті фони розділів: вже приглушені для читабельності */
    backgrounds: { friends: 'img/bg/friends.webp', toolkit: 'img/bg/toolkit.webp', decisions: 'img/bg/decisions.webp', alex: 'img/bg/alex.webp', twist: 'img/bg/twist.webp', mission: 'img/bg/mission.webp', next: 'img/bg/next.webp', games: 'img/bg/games.webp' },
    videos: {
      'intro1': { src: 'videos/intro-leo-mia.mp4',  poster: 'leo-smile', desc: 'Leo is working on his own small video game. He smiles when it works. Mia adds the last brushstroke to her painting and looks at it proudly.',
        who: [{ a: 0, b: 4, t: 'Leo' }, { a: 4, b: 99, t: 'Mia' }] },
      'intro2': { src: 'videos/intro-maya-sam.mp4', poster: 'maya-window', desc: 'Maya writes her future goals in a planner and looks out of the window. Sam explores a green park and takes a photo.',
        who: [{ a: 0, b: 4.12, t: 'Maya' }, { a: 4.12, b: 99, t: 'Sam' }] }
    },
    audio: { 'alex': { src: 'audio/alex-interview.mp3', sec: 71.4 } }
  }
};
