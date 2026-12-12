# Стандарт інтеграції уроків з ADVANCED KIDS CORE

Коротка інструкція для створення нових уроків (зокрема з допомогою AI).
Вставте розділ «Вимоги для AI» у промпт генерації уроку.

## Новий урок без SQL

1. Завантажте теку `lessons/lesson-NN/` і додайте картку уроку в `const LESSONS` в `index.html`
   (за потреби — слова уроку в `study/data/vocabulary-data.js`).
2. GitHub Action `.github/workflows/integrate-lessons.yml` сам додає рядок `ak-bridge.js` і оновлює
   `core/lesson-registry.js` (якщо їх ще немає).
3. Увійдіть у Teacher Dashboard: він порівнює сайт із базою і сам записує в Supabase сторінку уроку
   (`ak_lessons.page_url`, назву) і слова (`ak_vocabulary_items`). Слово, прибране з уроку на сайті,
   відв'язується від уроку (не видаляється — історія практики учнів зберігається). Якщо сайт не змінився,
   синхронізація пропускається. SQL Editor для нового уроку не потрібен.

## Як урок підключається

1. Першим рядком у `<head>`:
   ```html
   <script src="../../core/ak-bridge.js"></script>
   ```
   (`node tools/integrate-lessons.mjs` додає його автоматично й ідемпотентно.)
2. `node tools/scan-lessons.mjs --write` — оновлює `core/lesson-registry.js` (ключ стану, модель інтеграції, етапи).
3. Міст активний **лише** коли урок запущено з Teacher Dashboard (`?ak=<session>`). Відкритий напряму урок працює як завжди.
   Сторінки учня (`?role=student`, `?join=`, `join.html`, `?view=screen`) міст не чіпає.

## Вимоги для AI (скопіюйте в промпт)

```
ADVANCED KIDS CORE — вимоги до нового уроку
1. Stable Lesson ID: файл lessons/lesson-NN/lesson-NN.html; номер уроку = NN; не змінювати номер після публікації.
2. Course/Unit/Lesson/Title/Type: lesson.meta = { course:'advanced-kids-2', unit, number, title,
   type:'vocab'|'grammar'|'revision'|'unit-revision', storageKey:'lessonNN-v1', targetMin }.
3. Перший рядок <head>: <script src="../../core/ak-bridge.js"></script>
4. window.LESSON_CONFIG = {...} — ОДИН об'єкт у <head>, підтримує:
     STUDENTS: ['Anna','Maksym',…]   — початковий список (міст підставить присутніх учнів групи)
     ROUNDS:   { vocab:1, listen:1, gram:1, speak:1 } — множники етапів (міст підставить налаштування групи)
5. Стан уроку — один JSON у localStorage під ключем storageKey, з полем v (версія).
   Завантаження: S = Object.assign(FRESH(), saved). Збереження: localStorage.setItem(KEY, JSON.stringify(S))
   після кожної дії (міст сам відправляє цей стан у хмару → Resume на будь-якому пристрої).
6. Учні: S.students = [{ id, name, here:true }] (або AK2TaskEngine з window.APP.eng — повна інтеграція).
   Відсутній (here:false / active:false) не отримує завдань і не потрапляє в Random Wheel.
7. Smart Task Distribution 2.0: етапи з id warmup | vocab | reading | listening | grammar | speaking
   (для AK2TaskEngine — const STAGES = [{ id, name, bank, … }], window.APP = { eng, STAGES, S, cur, screens, step, saveNow, draw }).
8. Етап → дані практики: усі нові слова уроку — у study/data/vocabulary-data.js
   ({ word, translation, meaning, example }), граматика — у study/data/grammar-data.js (practice: mc/gap/rewrite/error).
   Аудіо для самостійного Listening — окремий файл audio/*.mp3 + завдання з відповідями (див. «Listening Data»).
9. Не показувати на спільному екрані персональну статистику, приватні нотатки, ключі відповідей.
10. Не дублювати логіку бази в уроці: усе через міст (window.AKCore / window.AKBridge).
```

## Що отримує урок

| Можливість | engine (AK2TaskEngine) | config (STUDENTS/ROUNDS) | seed (S.students) | compatible |
|---|---|---|---|---|
| Group Selection, Attendance, Finish Lesson, оцінювання | ✓ | ✓ | ✓ | ✓ |
| Автозаповнення імен присутніх | ✓ | ✓ | ✓ | — |
| Відсутні не отримують завдань | ✓ | ✓ | ✓ (here:false) | — |
| Множники групи (N × R) | ✓ всі етапи | ✓ етапи з ROUNDS | — | — |
| Зміна складу під час уроку | ✓ без перезапуску | ✓ (перезавантаження зі збереженим станом) | ✓ (так само) | лише відвідуваність |
| Session Autosave / Resume (хмара) | ✓ | ✓ якщо є storageKey | ✓ | ✓ якщо є storageKey |

## API для уроків (`window.AKCore`)

`getCurrentGroup()`, `getGroupStudents(groupId)`, `getActiveParticipants()`, `getGroupSettings(groupId)`,
`saveGroupSettings(groupId, patch)`, `getLessonProgress(groupId)`, `updateLessonProgress(groupId, lessonIds, status, opts)`,
`markLessonCompleted(groupId, lessonId, date)`, `markLessonIncomplete(groupId, lessonId)`, `getNextLesson(groupId)`,
`createLessonSession({...})`, `saveLessonState(sessionId, patch, rev)`, `resumeLessonSession(sessionId)`,
`updateAttendance(sessionId, rows, date)`, `recordClassroomResult(sessionId, studentId, taskId, taskType, result)`,
`finishLessonSession(sessionId, opts)`, `getStudentProgress(studentId)`, `savePracticeAttempt(a)`,
`getAvailableLessons()`, `getVocabularyProgress()`, `getDueVocabulary()`, `updateVocabularyProgress(a)`,
`computeTasks(N, multipliers, sections)` (TOTAL TASKS = N × R).

Усередині запущеного уроку доступні `AKCore.ctx` (група, присутні, налаштування) і `window.AKBridge`
(`save()`, `finish()`, `applyRoster(list)`).

## Listening Data (для майбутньої самостійної практики)

Зараз у курсі немає структурованих Listening-завдань з перевіреними відповідями, тому Practice Zone
показує «Practice materials are coming soon». Формат для нових уроків:
```js
listening: [{ id:'l37-1', audio:'audio/voice-1.mp3', transcript:'…', tasks:[
  { t:'mc', q:'…', options:['…','…'], a:1 }, { t:'tf', q:'…', a:true }, { t:'gap', q:'… ___ …', a:['…'] } ] }]
```
