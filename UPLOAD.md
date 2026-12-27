# Advanced Kids — структура курсу

Сайт: **https://englishforkids.github.io/advanced-kids/**

```
advanced-kids/
├── index.html                       платформа (єдиний index.html у проєкті)
├── UPLOAD.md  .nojekyll
├── assets/watermark.png             спільний логотип для всіх уроків
├── study/                           розділи Vocabulary і Grammar
│   ├── study.css  study-core.js  vocabulary.js  grammar.js
│   └── data/
│       ├── course.js                кількість уроків курсу (totalLessons: 110), юніти й уроки
│       ├── vocabulary-data.js       слова
│       └── grammar-data.js          граматичні теми
└── lessons/
    ├── lesson-01/lesson-01.html   Wearing a Mask? — The First Impression  (+ audio/ — 4 голосові)
    ├── lesson-05/lesson-05.html   The Night Everything Went Wrong
    ├── lesson-06/lesson-06.html   The Unlabelled Room
    ├── lesson-07/lesson-07.html   Voices in My Head
    ├── lesson-08/lesson-08.html   The Message That Was Never Sent
    ├── lesson-09/lesson-09.html   The Unsent Message
    ├── lesson-10/lesson-10.html   The Identity Files
    ├── lesson-11/lesson-11.html   The Perfect Post
    ├── lesson-12/lesson-12.html   Behind the Perfect Post
    ├── lesson-13/lesson-13.html   The Post That Disappeared
    ├── lesson-14/lesson-14.html   Likes Don't Equal Love
    ├── lesson-15/lesson-15.html   If Only I Had Known…
    ├── lesson-16/lesson-16.html   The Hype Detector
    ├── lesson-17/lesson-17.html   Who’s Controlling the Scroll?
    ├── lesson-18/lesson-18.html   Who Actually Said That?
    ├── lesson-19/lesson-19.html   Two Timelines: One Saturday
    ├── lesson-20/lesson-20.html   Escape the Algorithm
    ├── lesson-21/lesson-21.html   Real Ones Only
    ├── lesson-22/lesson-22.html   The Confidence Show
    ├── lesson-23/lesson-23.html   The Last Hangout
    ├── lesson-24/lesson-24.html   The New Kid
    ├── lesson-25/lesson-25.html   The Invitation Problem
    ├── lesson-26/lesson-26.html   Backstage Pass — Save the Show
    ├── lesson-27/lesson-27.html   The Group Project Disaster
    ├── lesson-28/lesson-28.html   Real Talk — The Friendship Podcast
    ├── lesson-29/lesson-29.html   The Message at Midnight
    ├── lesson-30/lesson-30.html   What If...? The Friendship Multiverse
    ├── lesson-31/lesson-31.html   My Hobby Went Viral!  (+ media/ — відео учнів)
    ├── lesson-32/lesson-32.html   The Most Pointless Talent Show  (+ audio/ — запис ведучої, необов’язково)
    ├── lesson-33/lesson-33.html   The Ultimate Passion Show
    ├── lesson-34/lesson-34.html   Game On — The Ultimate Game Night  (+ audio/ — запис, необов’язково)
    ├── lesson-35/lesson-35.html   The Glitch in Reality: What If...?  (+ css/, js/ — урок у кількох файлах)
    └── lesson-36/lesson-36.html   The Game That Became Real  (+ join.html — сторінка учня, css/, js/, audio/)
```

**Advanced Kids 2.0** додає `teacher/` (Teacher Dashboard), `student/` (кабінет учня), `core/` (спільний код),
`supabase/migrations/` (SQL), `docs/` і `tools/`. Налаштування й інструкції — `docs/PLATFORM-SETUP.md`.

Головне правило: **файл уроку ніколи не називається `index.html`**. Так його
неможливо випадково залити в корінь і затерти платформу.

У кожній папці уроку: сам `lesson-NN.html`, папка `img/`, за потреби `docs/`,
`audio/`, `README.md` і PDF-методичка.

---

## Як додати наступний урок

1. Папка `lessons/lesson-37/`, усередині `lesson-37.html` та `img/`.
2. На GitHub зайдіть **у папку `lessons`** → **Add file → Upload files** →
   перетягніть папку `lesson-37` цілком → **Commit changes**.
3. Відкрийте кореневий `index.html` → олівець ✏️ → знайдіть `const LESSONS = [`
   і допишіть блок після останнього уроку. Шаблон лежить там же в коментарі.
   Кома перед `{` обов'язкова.
4. **Commit changes** → через 1–2 хвилини **Ctrl+Shift+R** на сайті.
5. **Advanced Kids 2.0:** локально `node tools/integrate-lessons.mjs` (додає в урок рядок
   `<script src="../../core/ak-bridge.js">`) і `node tools/scan-lessons.mjs --write` (оновлює
   `core/lesson-registry.js`) — залийте змінений урок і `core/lesson-registry.js`. Після нових слів чи
   уроків — `node tools/build-seed.mjs` і виконати `supabase/migrations/…_500_course_content_seed.sql`.

Урок з найбільшим номером платформа показує в головній кнопці й позначає
міткою **Latest**. Юніти та міні-арки на головній будуються самі з
`study/data/course.js` (Unit 01 зверху, далі по порядку; відкритий лише юніт з
найновішим уроком). Назва міні-арки = назва її лексичного уроку; власну
назву можна задати в `ARC_TITLES` одразу під списком `LESSONS`
(`'3.1': 'The Friendship Test'`).

Мітка **Current** («Set current» на картці) зберігається лише в цьому
браузері, як і **Mark as done**.

### Поля картки

| Поле | Що це |
|---|---|
| `n` | номер уроку — за ним іде сортування |
| `dir` | папка уроку, зі слешем у кінці |
| `home` | файл уроку всередині папки |
| `title` | назва історії |
| `grammar` | тема під назвою |
| `blurb` | 1–2 речення опису |
| `minutes` | тривалість, як показати на картці |
| `cover` | обкладинка, **відносно папки уроку** |
| `guide` | PDF-методичка, теж відносно папки уроку; рядок можна прибрати |
| `tags` | короткі мітки під описом |

---

## Vocabulary і Grammar

Обидва розділи будуються автоматично з трьох файлів у `study/data/`.
Код (`study/*.js`, `study.css`) при додаванні уроків **не чіпаємо**.

**Нове слово / новий урок зі словами** → `study/data/vocabulary-data.js`.
Скопіюйте останній блок `{ unit, lesson, title, practisedIn, revisedIn, words: [...] }`
і поставте кому перед ним. Одне слово — один рядок:
`{ word: 'phrase', type: 'phrase', translation: '…', meaning: '…', example: '…' }`.
Якщо слово вже було раніше — пишемо лише `{ word: 'fit in', repeat: true }`,
дубля в словнику не буде.

**Нова граматична тема** → `study/data/grammar-data.js`: скопіюйте будь-яку
тему й змініть поля. Перші 5 питань у `practice` — це Mini Practice у темі,
усі разом — вкладка Practice.

**Тема уроку 52–110** → допишіть рядок у `study/data/course.js` (номер, тип, назва) у потрібний юніт
або новий юніт. До цього урок показується як **Coming Soon**, після — як **In Development**, а щойно його
картка з'явиться в `LESSONS` — як звичайний доступний урок.

**Кількість уроків курсу** → одне число `totalLessons` у `study/data/course.js` (зараз **110**).
Більше ніде її міняти не треба: головна, Teacher Dashboard і база беруть її звідти.

Прогрес учнів (вивчені слова, обране, теми) зберігається в `localStorage`
браузера — окремо на кожному пристрої, без сервера.

### Посилання з уроку на словник і граматику

Кнопки на картках уроків з'являються самі. Усередині файлу уроку можна
поставити такі посилання:

| Куди | href |
|---|---|
| Слова цього уроку | `../../#words?lesson=14` |
| Практика слів уроку | `../../#words?tab=practice` |
| Граматика уроку | `../../#grammar?lesson=15` |
| Конкретна тема | `../../#grammar?topic=mixed-conditionals` |
| Конкретне слово | `../../#words?word=u2-l14-take-it-down` |

---

## Що всередині уроку

- Кнопка **←** угорі зліва веде на `../../` — назад на платформу.
- Логотип береться з `../../assets/watermark.png` (не з папки уроку).
- Картинки — відносними шляхами: `img/cover.webp`.
- Live-режим: той самий проєкт Supabase у всіх уроках, ключі вже вписані
  в `window.LESSON_CONFIG` на початку файлу. Схема таблиць —
  `lessons/lesson-05/sql/schema.sql`. Кожен урок має свій канал, тому
  кімнати різних уроків не змішуються.

> Безкоштовний Supabase засинає після 7 днів без активності. Якщо між
> уроками пауза більше тижня — перевірте кімнату напередодні, а не за
> п'ять хвилин до заняття.

---

## Якщо щось пішло не так

| Симптом | Причина |
|---|---|
| Картка не з'явилася | Загублена кома перед `{` у списку `LESSONS` |
| Картка без обкладинки | Немає файлу за шляхом із поля `cover` |
| **Open lesson** → 404 | Файл лежить не за шляхом `dir` + `home` |
| В уроці немає картинок | Не залилася папка `img/` |
| Сайт відкривається уроком, а не платформою | У корінь залили файл уроку під іменем `index.html` — відновіть платформу з історії GitHub |
| Live room: `local only` | Урок відкрито з диска, а не з адреси GitHub Pages |
| Змінив файл, а на сайті старе | GitHub Pages оновлюється до хвилини, далі Ctrl+Shift+R |
| Vocabulary / Grammar показує «could not load» | Пропущена кома або лапка в `study/data/…` — відкрийте консоль браузера (F12) |
| Розділи показують «Loading…» | Не завантажилась папка `study/` |

Завантаження на GitHub **додає й замінює** файли, але ніколи не видаляє.
Якщо файл став непотрібним — відкрийте його → **⋯ → Delete file** → Commit.
