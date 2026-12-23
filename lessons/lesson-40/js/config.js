/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · THE ULTIMATE TEEN HANGOUT — НАЛАШТУВАННЯ (єдине місце)
   • MEDIA — маніфест усіх картинок і відео. Щоб додати або замінити
     файл, покладіть його з ТІЄЮ САМОЮ назвою в ту саму папку — код
     міняти не треба. Інша назва → змініть src тут.
   • Немає файлу → урок не ламається: замість фото зони показується
     намальована ізометрична кімната (js/loft.js), замість відео — кадр.
   • KAHOOT_URL — посилання на ваш Kahoot (порожньо → «Link not configured»).
   ═══════════════════════════════════════════════════════════════ */
window.L40_CONFIG = {
  STORAGE_KEY: 'lesson40-v1',
  KAHOOT_URL: '',
  ALIAS_URL: 'https://odissey1505.github.io/alias-game/',
  PLATFORM_HOME: '../../',
  DASHBOARD_LAUNCH: '../../teacher/#/launch?lesson=40',
  BUDGET: 10000,
  ZONES_REQUIRED: 3,
  GROUPS: [
    { id: '633', label: 'Group 633', when: 'Monday & Wednesday · 19:00' },
    { id: '645', label: 'Group 645', when: 'Saturday · 13:00' }
  ],
  MEDIA: {
    images: {
      /* ── сюжет ── */
      'empty-hangout':    { src: 'img/story/empty-hangout.webp',    alt: 'Leo and Mia in an empty industrial loft with brick walls and big windows' },
      'loft-entrance':    { src: 'img/story/loft-entrance.webp',    alt: 'Leo and Mia open the big metal doors of the empty loft' },
      'loft-idea':        { src: 'img/story/loft-idea.webp',        alt: 'Leo shows Mia the empty loft and explains his idea' },
      'finished-hangout': { src: 'img/story/finished-hangout.webp', alt: 'The renovated loft: warm lights, plants, sofas and teenagers at a big table' },
      'team-celebrates':  { src: 'img/story/team-celebrates.webp',  alt: 'Leo and Mia laughing in the finished hangout' },
      'community-survey': { src: 'img/story/community-survey.webp', alt: 'Teenagers talking about their interests', art: 'model:lights' },
      'project-proposal': { src: 'img/story/project-proposal.webp', alt: 'Blueprint of the loft with three empty zones', art: 'blueprint' },
      'house-rules':      { src: 'img/story/house-rules.webp',      alt: 'Teenagers playing a board game together', art: 'room:boardgames' },
      'teen-visitors':    { src: 'img/story/teen-visitors.webp',    alt: 'A big group of teenagers with different interests: music, art, sport and photography', art: 'model:visitors' },
      'breakout-team':    { src: 'img/story/breakout-team.webp',    alt: 'Four teenagers planning a project at one big desk', art: 'model:visitors' },
      /* ── граматика ── */
      'girl-painting':    { src: 'img/photos/grammar-girl-painting.webp', alt: 'A teenage girl painting a picture at an easel', art: 'room:creative' },
      'mural-finished':   { src: 'img/photos/sophie-mural.webp',    alt: 'Sophie next to the huge colourful mural she has finished', art: 'room:creative' },
      /* ── зони (фото ще не додано → ізометрична кімната) ── */
      'zone-gaming':     { src: 'img/zones/zone-gaming.webp',     alt: 'Gaming Arena', art: 'room:gaming' },
      'zone-boardgames': { src: 'img/zones/zone-boardgames.webp', alt: 'Board Game Lounge', art: 'room:boardgames' },
      'zone-creative':   { src: 'img/zones/zone-creative.webp',   alt: 'Creative Studio', art: 'room:creative' },
      'zone-music':      { src: 'img/zones/zone-music.webp',      alt: 'Music Room', art: 'room:music' },
      'zone-chill':      { src: 'img/zones/zone-chill.webp',      alt: 'Chill Zone', art: 'room:chill' },
      'zone-tech':       { src: 'img/zones/zone-tech.webp',       alt: 'Tech Lab', art: 'room:tech' },
      'zone-sports':     { src: 'img/zones/zone-sports.webp',     alt: 'Indoor Sports Zone', art: 'room:sports' },
      'zone-cinema':     { src: 'img/zones/zone-cinema.webp',     alt: 'Mini Cinema', art: 'room:cinema' },
      /* ── герої ── */
      'cast-leo':    { src: 'img/cast/leo.webp',    alt: 'Leo' },
      'cast-mia':    { src: 'img/cast/mia.webp',    alt: 'Mia' },
      'cast-alex':   { src: 'img/cast/alex.webp',   alt: 'Alex' },
      'cast-sophie': { src: 'img/cast/sophie.webp', alt: 'Sophie' },
      'cast-daniel': { src: 'img/cast/daniel.webp', alt: 'Daniel' },
      'cut-leo-present': { src: 'img/cast/leo-present.webp', alt: 'Leo' },
      'cut-leo-look':    { src: 'img/cast/leo-look.webp',    alt: 'Leo' },
      'cut-leo-smile':   { src: 'img/cast/leo-smile.webp',   alt: 'Leo' },
      'cut-mia-smile':   { src: 'img/cast/mia-smile.webp',   alt: 'Mia' },
      'cut-mia-talk':    { src: 'img/cast/mia-talk.webp',    alt: 'Mia' },
      'cut-mia-listen':  { src: 'img/cast/mia-listen.webp',  alt: 'Mia' },
      'cut-high-five':   { src: 'img/cast/high-five.webp',   alt: 'Leo and Mia give each other a high five' }
    },
    /* розмиті фони етапів (img/bg/*.webp): готові, вже приглушені для читабельності */
    backgrounds: {
      building: 'img/bg/building.webp', community: 'img/bg/community.webp', survey: 'img/bg/survey.webp', proposal: 'img/bg/proposal.webp', rules: 'img/bg/rules.webp',
      visitors: 'img/bg/visitors.webp', builder: 'img/bg/builder.webp', teams: 'img/bg/teams.webp', opening: 'img/bg/opening.webp', games: 'img/bg/games.webp'
    },
    videos: {
      'intro':  { src: 'videos/hangout-intro.mp4',  poster: 'loft-entrance',    who: 'leo', desc: 'Leo and Mia open the doors of an empty industrial loft.',
        subs: [{ a: 5.4, b: 8.2, t: 'Leo: Imagine what we could do with this place!' }] },
      'finale': { src: 'videos/hangout-finale.mp4', poster: 'finished-hangout', who: 'mia', desc: 'The same doors open again — the youth hangout is ready.',
        subs: [{ a: 4.1, b: 7.9, t: 'Mia: We did it! This place is truly one-of-a-kind!' }] }
    }
  }
};
