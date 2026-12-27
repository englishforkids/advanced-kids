// ═══════════════════════════════════════════════════════════════════════════
// Генерує supabase/migrations/20261212000500_course_content_seed.sql
// з реальних даних платформи:
//   study/data/course.js           → курс, юніти, усі уроки 1…totalLessons (без теми — «Coming Soon»)
//   index.html (const LESSONS)     → фактичні назви та шляхи сторінок уроків
//   study/data/vocabulary-data.js  → vocabulary_items
//   study/data/grammar-data.js     → grammar_items
// Запуск: node tools/build-seed.mjs   (після додавання слів / уроків — і знову виконати SQL)
// ═══════════════════════════════════════════════════════════════════════════
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const f of ['course.js', 'vocabulary-data.js', 'grammar-data.js'])
  vm.runInContext(fs.readFileSync(path.join(root, 'study/data', f), 'utf8'), ctx);
const COURSE = ctx.window.AK_COURSE, VOCAB = ctx.window.AK_VOCAB, GRAMMAR = ctx.window.AK_GRAMMAR;

// LESSONS з index.html
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/const LESSONS = (\[[\s\S]*?\n\]);/);
const LESSONS = m ? vm.runInNewContext('(' + m[1] + ')') : [];
const pageOf = new Map(LESSONS.map(L => [+L.n, { title: L.title, url: L.dir + L.home }]));

const q = v => v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`;
const arr = a => `array[${(a || []).map(q).join(',')}]::text[]`;
const slug = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SECTIONS = { vocab: ['warmup', 'vocab', 'reading', 'speaking'], grammar: ['warmup', 'vocab', 'grammar', 'speaking'],
  revision: ['warmup', 'vocab', 'grammar', 'speaking'], 'unit-revision': ['warmup', 'vocab', 'grammar', 'speaking'], 'course-review': ['vocab', 'grammar', 'speaking'] };

let sql = `-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · MIGRATION 005 — КУРС, УРОКИ, ЛЕКСИКА, ГРАМАТИКА (згенеровано)
--  Джерело: study/data/*.js + LESSONS з index.html. НЕ редагуйте вручну —
--  запустіть node tools/build-seed.mjs і виконайте файл знову (ідемпотентно).
--  Прогрес груп, учнів і налаштування викладача цей файл НЕ змінює.
--  Згенеровано: ${new Date().toISOString()}
-- ═══════════════════════════════════════════════════════════════════════════
begin;
insert into public.ak_courses(code, title) values ('advanced-kids-2', 'Advanced Kids 2.0')
on conflict (code) do nothing;

`;
sql += `-- юніти\n`;
for (const u of COURSE.units)
  sql += `insert into public.ak_units(course_id, number, title) select id, ${u.n}, ${q(u.title)} from public.ak_courses where code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title;\n`;

sql += `\n-- уроки (стабільний код L01…; статус is_published не перезаписується)\n`;
let lessonCount = 0;
for (const l of COURSE.list) {
  const page = pageOf.get(l.n);
  const title = page ? page.title : l.title;
  sql += `insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, ${l.n}, 'L${String(l.n).padStart(2, '0')}', ${q(title)}, ${q(l.kind)}, ${q(page ? page.url : null)}, ${arr(SECTIONS[l.kind] || [])},
       jsonb_build_object('reviews', ${l.reviews ? `jsonb_build_array(${l.reviews.join(',')})` : 'null'}, 'map_title', ${q(l.title)})
  from public.ak_courses c left join public.ak_units u on u.course_id = c.id and u.number = ${l.unit == null ? 'null' : l.unit} where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;\n`;
  lessonCount++;
}

sql += `\n-- лексика\n`;
let vCount = 0; const seen = new Set();
for (const block of VOCAB) for (const w of block.words) {
  if (w.repeat) continue;
  const code = w.id || `u${block.unit}-l${block.lesson}-${slug(w.word)}`;
  if (seen.has(code)) continue; seen.add(code);
  const type = w.type || (w.word.trim().includes(' ') ? 'phrase' : 'word');
  // допустимі варіанти англійською: без «sb / sth», з різними апострофами
  const alt = new Set();
  const plain = w.word.replace(/\b(sb|sth|someone|something)\b/gi, '').replace(/\s+/g, ' ').trim();
  if (plain && plain !== w.word) alt.add(plain);
  if (/[’']/.test(w.word)) { alt.add(w.word.replace(/’/g, "'")); alt.add(w.word.replace(/'/g, '’')); }
  (w.accept || []).forEach(a => alt.add(a));
  sql += `insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, ${q(code)}, ${q(w.word)}, ${q(type)}, ${q(w.translation || '')}, ${q(w.meaning || '')}, ${q(w.example || '')}, l.id, u.id, ${q(w.pron || null)}, ${arr([...alt])}
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = ${block.lesson} left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;\n`;
  vCount++;
}

sql += `\n-- граматика (питання з розділу Grammar → Practice)\n`;
let gCount = 0;
for (const t of GRAMMAR) (t.practice || []).forEach((p, i) => {
  const diff = i < 2 ? 1 : i < 5 ? 2 : 3;
  sql += `insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, ${q(t.id + '#' + i)}, ${q(t.id)}, ${q(t.title)}, l.id, ${q(p.t)}, ${q(JSON.stringify(p))}::jsonb, ${diff}
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = ${+t.introducedIn} where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;\n`;
  gCount++;
});

sql += `\n-- групи 633 і 645 для вже зареєстрованих викладачів (ідемпотентно, без перезапису змін)
select ak_private.seed_initial_groups(id) from public.ak_teachers;
commit;
-- підсумок: ${lessonCount} уроків, ${vCount} слів/виразів, ${gCount} граматичних завдань
`;
const out = path.join(root, 'supabase/migrations/20261212000500_course_content_seed.sql');
fs.writeFileSync(out, sql);
console.log(`OK → ${path.relative(root, out)}: ${lessonCount} lessons, ${vCount} vocabulary items, ${gCount} grammar items, ${LESSONS.length} lesson pages`);
