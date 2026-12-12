// ═══════════════════════════════════════════════════════════════════════════
// Публікація ОДНОГО уроку в базі платформи (без повторного запуску всього seed).
//   node tools/build-lesson-sql.mjs 37   →  supabase/sql-editor/14_lesson37_publish.sql
// Бере дані з тих самих джерел, що й seed:
//   study/data/course.js (юніт, тип) · index.html LESSONS (назва, сторінка)
//   study/data/vocabulary-data.js (слова уроку) · core/lesson-registry.js (етапи уроку)
// Формат — як у supabase/sql-editor/09…13: дані в base64 JSON, щоб SQL Editor
// не плутав слова з прикладів з назвами таблиць. Повторний запуск безпечний.
// Прогрес груп, учнів і налаштування викладача файл НЕ змінює.
// ═══════════════════════════════════════════════════════════════════════════
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const N = +process.argv[2];
if (!N) { console.error('usage: node tools/build-lesson-sql.mjs <lesson number> [file name]'); process.exit(1); }
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['study/data/course.js', 'study/data/vocabulary-data.js', 'core/lesson-registry.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const COURSE = ctx.window.AK_COURSE, VOCAB = ctx.window.AK_VOCAB, REG = ctx.window.AK_LESSON_REGISTRY || {};
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/const LESSONS = (\[[\s\S]*?\n\]);/);
const LESSONS = m ? vm.runInNewContext('(' + m[1] + ')') : [];
const page = LESSONS.find(L => +L.n === N);
let unit = null, les = null;
for (const u of COURSE.units) for (const l of u.lessons) if (l.n === N) { unit = u; les = l; }
if (!les) { console.error(`Lesson ${N} is not in study/data/course.js`); process.exit(1); }
if (!page) { console.error(`Lesson ${N} has no card in index.html LESSONS — add it first`); process.exit(1); }
if (!fs.existsSync(path.join(root, page.dir, page.home))) { console.error(`Page ${page.dir}${page.home} not found`); process.exit(1); }

const SECTIONS = { vocab: ['warmup', 'vocab', 'reading', 'speaking'], grammar: ['warmup', 'vocab', 'grammar', 'speaking'],
  revision: ['warmup', 'vocab', 'grammar', 'speaking'], 'unit-revision': ['warmup', 'vocab', 'grammar', 'speaking'], 'course-review': ['vocab', 'grammar', 'speaking'] };
const stages = (REG[N] && REG[N].stages && REG[N].stages.length) ? REG[N].stages : (SECTIONS[les.kind] || []);
const lessonRow = [{ n: N, unit: unit.n, code: 'L' + String(N).padStart(2, '0'), title: page.title, kind: les.kind,
  url: page.dir + page.home, sections: stages, reviews: les.reviews || null, map_title: les.title }];

const slug = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const words = [];
for (const block of VOCAB.filter(b => b.lesson === N)) for (const w of block.words) {
  if (w.repeat) continue;
  const alt = new Set();
  const plain = w.word.replace(/\b(sb|sth|someone|something)\b/gi, '').replace(/\s+/g, ' ').trim();
  if (plain && plain !== w.word) alt.add(plain);
  if (/[’']/.test(w.word)) { alt.add(w.word.replace(/’/g, "'")); alt.add(w.word.replace(/'/g, '’')); }
  (w.accept || []).forEach(a => alt.add(a));
  words.push({ code: w.id || `u${block.unit}-l${block.lesson}-${slug(w.word)}`, word: w.word, wtype: w.type || (w.word.trim().includes(' ') ? 'phrase' : 'word'),
    tr: w.translation || '', def: w.meaning || '', ex: w.example || '', lesson_no: N, pron: w.pron || null, alt: [...alt] });
}
const b64 = o => Buffer.from(JSON.stringify(o), 'utf8').toString('base64');
const name = process.argv[3] || `14_lesson${N}_publish.sql`;
const sql = `-- Advanced Kids 2.0 · публікація Lesson ${N} «${page.title}» у базі платформи
-- Згенеровано: node tools/build-lesson-sql.mjs ${N}  (${new Date().toISOString()})
-- Виконати ОДИН раз у Supabase → SQL Editor після кроків 01–13. Повторний запуск безпечний.
-- Що робить: урок отримує сторінку (${page.dir}${page.home}) і з’являється в Course Library /
-- Start Lesson; оновлює ${words.length} слів уроку для Practice Zone. Прогрес груп і учнів НЕ змінює.
begin;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, un.id, v.n, v.code, v.title, v.kind, v.url, v.sections, jsonb_build_object('reviews', v.reviews, 'map_title', v.map_title)
  from public.ak_courses c, public.ak_units un, jsonb_to_recordset(convert_from(decode('${b64(lessonRow)}', 'base64'), 'UTF8')::jsonb)
       as v(n int, unit int, code text, title text, kind text, url text, sections text[], reviews jsonb, map_title text)
 where c.code = 'advanced-kids-2' and un.course_id = c.id and un.number = v.unit
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
${words.length ? `
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, v.code, v.word, v.wtype, v.tr, v.def, v.ex, l.id, l.unit_id, v.pron, coalesce(v.alt, '{}')
  from public.ak_courses c, public.ak_lessons l, jsonb_to_recordset(convert_from(decode('${b64(words)}', 'base64'), 'UTF8')::jsonb)
       as v(code text, word text, wtype text, tr text, def text, ex text, lesson_no int, pron text, alt text[])
 where c.code = 'advanced-kids-2' and l.course_id = c.id and l.number = v.lesson_no
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
` : ''}
commit;
-- перевірка: має показати сторінку уроку
select number, title, page_url, sections from public.ak_lessons where number = ${N};
`;
const out = path.join(root, 'supabase/sql-editor', name);
fs.writeFileSync(out, sql);
console.log(`OK → ${path.relative(root, out)}: lesson ${N} «${page.title}», page ${page.dir}${page.home}, ${words.length} words, sections ${stages.join(',')}`);
