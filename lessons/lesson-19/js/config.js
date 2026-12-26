/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · TWO TIMELINES: ONE SATURDAY · НАЛАШТУВАННЯ
   • MEDIA — маніфест усіх файлів. Щоб замінити фото, відео чи аудіо,
     покладіть файл з ТІЄЮ САМОЮ назвою в ту саму папку — код міняти не треба.
   • Файлу немає → урок не ламається: замість відео — кадр і опис сцени,
     замість аудіо — текст для читання вголос (Teacher Read-Aloud).
   • KAHOOT_URL — посилання на ваш Kahoot (порожньо → лише банк питань для копіювання).
   • Тут НЕМАЄ жодних ключів доступу. Service-role ключ сюди НІКОЛИ не вписуйте.
   ═══════════════════════════════════════════════════════════════ */
window.L19_CONFIG = {
  STORAGE_KEY: 'lesson19-v2',
  KAHOOT_URL: '',
  ALIAS_URL: 'https://odissey1505.github.io/alias-game/',
  PLATFORM_HOME: '../../',
  DASHBOARD_LAUNCH: '../../teacher/#/launch?lesson=19',
  GROUPS: [
    { id: '633', label: 'Group 633', when: 'Monday & Wednesday · 19:00' },
    { id: '645', label: 'Group 645', when: 'Saturday · 13:00' }
  ],
  MEDIA: {
    images: {
      'cover':           { src: 'img/cover.webp',           alt: 'Two Timelines: One Saturday — Leo’s room in two timelines' },
      'leo':             { src: 'img/leo.webp',             alt: 'Leo' },
      'mia':             { src: 'img/mia.webp',             alt: 'Mia' },
      'room-morning':    { src: 'img/room-morning.webp',    alt: 'Leo’s bedroom on a sunny Saturday morning' },
      'room-timeline-a': { src: 'img/room-timeline-a.webp', alt: 'Leo’s dark bedroom with the curtains closed and a glowing screen' },
      'room-evening':    { src: 'img/room-evening.webp',    alt: 'Leo’s bedroom in the evening: the moon in the window and a desk lamp' },
      'park':            { src: 'img/park.webp',            alt: 'A sunny park with a basketball court' }
    },
    /* розмиті фони розділів (зроблені з тих самих фото, вже приглушені) */
    backgrounds: { setup: 'img/bg/morning.webp', s1: 'img/bg/morning.webp', s2: 'img/bg/morning.webp', s3: 'img/bg/split.webp', s4: 'img/bg/evening.webp', s5: 'img/bg/evening.webp', s6: 'img/bg/park.webp', s7: 'img/bg/split.webp', s8: 'img/bg/park.webp', s9: 'img/bg/morning.webp', games: 'img/bg/park.webp', a: 'img/bg/dark.webp' },
    /* необов’язкові відео, 8 с, 16:9. Файлу немає → показується кадр-фото */
    videos: {
      'intro': { src: 'videos/lesson19-just-five-minutes.mp4', poster: 'room-morning', desc: 'Saturday morning in Leo’s sunny room. His phone lights up with a new notification. Leo smiles: “Just five minutes…”', who: [] },
      'outro': { src: 'videos/lesson19-five-minutes-later.mp4', poster: 'park', desc: 'Noon at the park. Leo runs up to Mia with a basketball — right on time.', who: [] }
    },
    /* голосові щоденники: Kokoro TTS (Leo — am_puck, Mia — af_bella). cues — початок і кінець кожного речення, с */
    audio: {
      'a': { src: 'audio/lesson19-diary-a.mp3', sec: 21.21, cues: [[0.4, 2.45], [2.9, 5.32], [5.77, 8.54], [8.99, 10.72], [11.17, 12.45], [13.9, 15.89], [16.34, 17.52], [17.97, 19.14], [19.59, 20.76]], peaks: [24, 79, 79, 57, 48, 33, 60, 89, 59, 61, 64, 43, 0, 63, 73, 69, 65, 87, 54, 9, 88, 75, 43, 42, 22, 78, 85, 62, 4, 0, 0, 83, 22, 33, 22, 12, 0, 78, 31, 13, 42, 47, 37, 5, 55, 34, 16, 0] },
      'b': { src: 'audio/lesson19-diary-b.mp3', sec: 21.63, cues: [[0.4, 2.56], [3.01, 4.44], [4.89, 8.4], [8.85, 9.77], [10.22, 12.7], [14.15, 15.15], [15.6, 17.62], [18.07, 21.18]], peaks: [22, 60, 89, 38, 30, 49, 50, 60, 71, 28, 21, 70, 56, 36, 43, 44, 36, 27, 23, 39, 69, 35, 53, 71, 53, 53, 26, 43, 3, 0, 0, 33, 33, 9, 39, 34, 20, 18, 16, 2, 44, 25, 27, 20, 21, 16, 13, 0] }
    }
  }
};
