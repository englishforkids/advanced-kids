/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · A DAY IN MY FUTURE · НАЛАШТУВАННЯ
   • MEDIA — маніфест усіх файлів. Щоб замінити фото чи відео, покладіть файл
     з ТІЄЮ САМОЮ назвою в ту саму папку — код міняти не треба.
   • Файлу немає → урок не ламається: замість фото — спокійна картка з описом,
     замість відео — кадр і опис сцени.
   • KAHOOT_URL — ваш Kahoot (порожньо → кнопка «Add Kahoot link»).
   ═══════════════════════════════════════════════════════════════ */
window.L42_CONFIG = {
  STORAGE_KEY: 'lesson42-v1',
  KAHOOT_URL: '',
  ALIAS_URL: 'https://odissey1505.github.io/alias-game/',
  PLATFORM_HOME: '../../',
  DASHBOARD_LAUNCH: '../../teacher/#/launch?lesson=42',
  GROUPS: [
    { id: '633', label: 'Group 633', when: 'Monday & Wednesday · 19:00' },
    { id: '645', label: 'Group 645', when: 'Saturday · 13:00' }
  ],
  MEDIA: {
    images: {
      'leo':    { src: 'img/cast/leo.webp',    alt: 'Leo looks closely at a robot' },
      'mia':    { src: 'img/cast/mia.webp',    alt: 'Mia smiles and draws on a screen' },
      'sophie': { src: 'img/cast/sophie.webp', alt: 'Sophie stands under the trees by a lake' },
      'leo-face':    { src: 'img/cast/leo-face.webp',    alt: 'Leo' },
      'mia-face':    { src: 'img/cast/mia-face.webp',    alt: 'Mia' },
      'sophie-face': { src: 'img/cast/sophie-face.webp', alt: 'Sophie' },
      /* ── кадри історії ── */
      'invitation':           { src: 'img/story/invitation.webp',           alt: 'Mia reads a message on her phone in the morning' },
      'leo-arrival':          { src: 'img/story/leo-arrival.webp',          alt: 'Leo meets his mentor in a robotics laboratory' },
      'leo-robot-failed':     { src: 'img/story/leo-robot-failed.webp',     alt: 'Leo tries to repair a robot that doesn’t move' },
      'leo-robot-success':    { src: 'img/story/leo-robot-success.webp',    alt: 'Leo smiles at his robot on the table' },
      'mia-arrival':          { src: 'img/story/mia-arrival.webp',          alt: 'Mia works at a big screen next to her mentor' },
      'mia-feedback':         { src: 'img/story/mia-feedback.webp',         alt: 'Mia’s mentor explains something about her design' },
      'mia-new-design':       { src: 'img/story/mia-new-design.webp',       alt: 'Mia smiles and draws a new design' },
      'sophie-arrival':       { src: 'img/story/sophie-arrival.webp',       alt: 'Sophie and her mentor arrive at a lake' },
      'sophie-water-samples': { src: 'img/story/sophie-water-samples.webp', alt: 'Sophie collects a water sample from the lake' },
      'sophie-discovery':     { src: 'img/story/sophie-discovery.webp',     alt: 'Sophie looks at her water sample and smiles' },
      'friends-cafe':         { src: 'img/story/friends-cafe.webp',         alt: 'Mia, Leo and Sophie together in the evening' },
      'ending':               { src: 'img/story/ending.webp',               alt: 'A road divides in two under a wide evening sky' },
      /* ── місія ── */
      'breakout-game-developer': { src: 'img/breakout/breakout-game-developer.webp', alt: 'A video game on a big screen' },
      'breakout-photographer':   { src: 'img/breakout/breakout-photographer.webp',   alt: 'A photo studio with a ring light' },
      'breakout-architect':      { src: 'img/breakout/breakout-architect.webp',      alt: 'A model of a small street' },
      'breakout-sports-coach':   { src: 'img/breakout/breakout-sports-coach.webp',   alt: 'A basketball court in the evening sun' },
      'breakout-chef':           { src: 'img/breakout/breakout-chef.webp',           alt: 'A kitchen table with fresh ingredients' },
      'breakout-vet':            { src: 'img/breakout/breakout-vet.webp',            alt: 'A ginger cat waits on a chair' }
    },
    backgrounds: { morning: 'img/bg/morning.webp', lab: 'img/bg/lab.webp', studio: 'img/bg/studio.webp', lake: 'img/bg/lake.webp', cafe: 'img/bg/cafe.webp', road: 'img/bg/road.webp' },
    videos: {
      v1: { src: 'videos/video-01-two-new-worlds.mp4', poster: 'leo-arrival', desc: 'Leo enters a modern robotics laboratory and meets his mentor. Mia explores a professional design studio and starts her first creative task.',
        who: [{ a: 0, b: 3.95, t: 'Leo' }, { a: 3.95, b: 99, t: 'Mia' }] },
      v2: { src: 'videos/video-02-into-the-unknown.mp4', poster: 'sophie-arrival', desc: 'Sophie arrives at a lake with her mentor. The mentor gives her a container, and Sophie collects her first water sample.',
        who: [{ a: 0, b: 99, t: 'Sophie' }] }
    }
  }
};
