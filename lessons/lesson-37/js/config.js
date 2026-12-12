/* ═══════════════════════════════════════════════════════════════════
   НАЛАШТУВАННЯ УРОКУ 37 — єдине місце, яке зазвичай треба редагувати
   (підключається в lesson-37.html, planner.html і join.html)
   ───────────────────────────────────────────────────────────────────
   SUPABASE_URL / SUPABASE_KEY — той самий проєкт, що й в інших уроках.
     Лише публічний (publishable) ключ; потрібні тільки Realtime broadcast
     + presence, таблиці НЕ потрібні. Порожні значення → Teacher Only Mode,
     а Live Student Mode показує «requires configuration».
     Service-role ключ сюди НІКОЛИ не вписуйте.
   MEDIA — маніфест усіх медіафайлів. Щоб замінити файл — покладіть свій
     з ТІЄЮ САМОЮ назвою в ту саму папку. Немає файлу → резервний кадр /
     голос браузера, урок не ламається.
   KAHOOT_URL — посилання на ваш Kahoot (порожньо → вбудована вікторина).
   ALIAS_URL — постійне посилання на гру Alias.
   ═══════════════════════════════════════════════════════════════════ */
window.LESSON_CONFIG = {
  SUPABASE_URL : 'https://yhekszqxheljbxoucalt.supabase.co',
  SUPABASE_KEY : 'sb_publishable_knHTxZLX-Ucg0WtnfP0RTw_ytJ2Dyoa',
  KAHOOT_URL   : '',
  ALIAS_URL    : 'https://odissey1505.github.io/alias-game/',

  MEDIA : {
    /* аватарки персонажів (ті самі фото, що в попередніх уроках) */
    CAST : {
      mia   : 'img/cast/mia.webp',
      leo   : 'img/cast/leo.webp',
      maya  : 'img/cast/maya.webp',
      ethan : 'img/cast/ethan.webp'
    },
    /* відео (≈ 10 с, 1280×720) */
    VIDEOS : {
      'v-mia'   : 'videos/01-mia-scrolling.mp4',
      'v-leo'   : 'videos/02-leo-gaming.mp4',
      'v-maya'  : 'videos/03-maya-fridge.mp4',
      'v-ethan' : 'videos/04-ethan-idea.mp4',
      'v-final' : 'videos/05-saturday-saved.mp4'
    },
    /* голосові повідомлення (8 версій: по 2 на персонажа) */
    AUDIO : {
      'mia-painting'        : 'audio/mia-painting.mp3',
      'mia-tshirt'          : 'audio/mia-tshirt.mp3',
      'leo-pizza'           : 'audio/leo-pizza.mp3',
      'leo-guitar'          : 'audio/leo-guitar.mp3',
      'maya-photography'    : 'audio/maya-photography.mp3',
      'maya-movie'          : 'audio/maya-movie.mp3',
      'ethan-skateboarding' : 'audio/ethan-skateboarding.mp3',
      'ethan-basketball'    : 'audio/ethan-basketball.mp3',
      'notify'              : ''          /* звук повідомлення (порожньо → синтезований) */
    },
    /* картинки (16:9). pos — точка кадрування (захист облич), sun — де на фото сонце/вікно (тепла анімація світла) */
    IMAGES : {
      'cover'          : { src: 'img/cover.webp' },
      'mia-bedroom'    : { src: 'img/scenes/mia-bedroom.webp',    pos: '55% 35%' },
      'leo-gaming'     : { src: 'img/scenes/leo-gaming.webp',     pos: '40% 40%' },
      'leo-close'      : { src: 'img/scenes/leo-close.webp',      pos: '32% 30%' },
      'maya-fridge'    : { src: 'img/scenes/maya-fridge.webp',    pos: '50% 35%' },
      'ethan-backyard' : { src: 'img/scenes/ethan-backyard.webp', pos: '55% 40%' },
      'ethan-idea'     : { src: 'img/scenes/ethan-idea.webp',     pos: '50% 35%' },
      'chat'           : { src: 'img/scenes/chat.webp',           pos: '40% 40%' },
      'challenge'      : { src: 'img/scenes/challenge.webp',      pos: '60% 40%' },
      'flow'           : { src: 'img/scenes/flow.webp' },
      'listening'      : { src: 'img/scenes/listening.webp', pos: '60% 60%' },
      'speaking'       : { src: 'img/scenes/speaking.webp',       pos: '50% 35%' },
      'planner'        : { src: 'img/scenes/planner.webp',        pos: '50% 35%' },
      'sunset'         : { src: 'img/scenes/sunset.webp',         pos: '50% 35%' },
      'game-zone'      : { src: 'img/scenes/game-zone.webp' },
      /* фото активностей (залежать від голосування) */
      'act-mia-painting'        : { src: 'img/activities/mia-painting.webp' , sun: '91% 20%' },
      'act-mia-tshirt'          : { src: 'img/activities/mia-tshirt.webp' , sun: '20% 17%' },
      'act-leo-pizza'           : { src: 'img/activities/leo-pizza.webp' , sun: '87% 31%' },
      'act-leo-guitar'          : { src: 'img/activities/leo-guitar.webp' , sun: '78% 30%' },
      'act-maya-photography'    : { src: 'img/activities/maya-photography.webp' , sun: '84% 18%' },
      'act-maya-movie'          : { src: 'img/activities/maya-movie.webp' , sun: '15% 11%' },
      'act-ethan-skateboarding' : { src: 'img/activities/ethan-skateboarding.webp' , sun: '76% 52%' },
      'act-ethan-basketball'    : { src: 'img/activities/ethan-basketball.webp' , sun: '16% 40%' }
    }
  }
};
