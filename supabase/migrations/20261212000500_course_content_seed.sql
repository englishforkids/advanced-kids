-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · MIGRATION 005 — КУРС, УРОКИ, ЛЕКСИКА, ГРАМАТИКА (згенеровано)
--  Джерело: study/data/*.js + LESSONS з index.html. НЕ редагуйте вручну —
--  запустіть node tools/build-seed.mjs і виконайте файл знову (ідемпотентно).
--  Прогрес груп, учнів і налаштування викладача цей файл НЕ змінює.
--  Згенеровано: 2026-12-12T19:42:52.476Z
-- ═══════════════════════════════════════════════════════════════════════════
begin;
insert into public.ak_courses(code, title) values ('advanced-kids-2', 'Advanced Kids 2.0')
on conflict (code) do nothing;

-- юніти
insert into public.ak_units(course_id, number, title) select id, 1, 'Identity & Self-Expression' from public.ak_courses where code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title;
insert into public.ak_units(course_id, number, title) select id, 2, 'Digital Life & Social Media Pressure' from public.ak_courses where code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title;
insert into public.ak_units(course_id, number, title) select id, 3, 'Relationships, Belonging & Conflict' from public.ak_courses where code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title;
insert into public.ak_units(course_id, number, title) select id, 4, 'Obsessions, Gaming & Flow State' from public.ak_courses where code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title;
insert into public.ak_units(course_id, number, title) select id, 5, 'Future, Identity, Growth & Resilience' from public.ak_courses where code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title;

-- уроки (стабільний код L01…; статус is_published не перезаписується)
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 1, 'L01', 'Wearing a Mask? — The First Impression', 'vocab', 'lessons/lesson-01/lesson-01.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Wearing a Mask?')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 2, 'L02', 'Perfect Tenses', 'grammar', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Perfect Tenses')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 3, 'L03', 'Revision', 'revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(1,2), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 4, 'L04', 'Labels and Boxes', 'vocab', null, array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Labels and Boxes')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 5, 'L05', 'The Night Everything Went Wrong', 'grammar', 'lessons/lesson-05/lesson-05.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'The Night Everything Went Wrong')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 6, 'L06', 'The Unlabelled Room', 'revision', 'lessons/lesson-06/lesson-06.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(4,5), 'map_title', 'The Unlabelled Room')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 7, 'L07', 'Voices in My Head', 'vocab', 'lessons/lesson-07/lesson-07.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Inner Critic / Self-Talk')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 8, 'L08', 'The Message That Was Never Sent', 'grammar', 'lessons/lesson-08/lesson-08.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'The Message That Was Never Sent')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 9, 'L09', 'The Unsent Message', 'revision', 'lessons/lesson-09/lesson-09.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(7,8), 'map_title', 'The Unsent Message')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 10, 'L10', 'The Identity Files', 'unit-revision', 'lessons/lesson-10/lesson-10.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(1,9), 'map_title', 'The Identity Files')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 1 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 11, 'L11', 'The Perfect Post', 'vocab', 'lessons/lesson-11/lesson-11.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'The Perfect Post')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 12, 'L12', 'Behind the Perfect Post', 'grammar', 'lessons/lesson-12/lesson-12.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Causative Structures')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 13, 'L13', 'The Post That Disappeared', 'revision', 'lessons/lesson-13/lesson-13.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(11,12), 'map_title', 'The Post That Disappeared')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 14, 'L14', 'Likes Don’t Equal Love', 'vocab', 'lessons/lesson-14/lesson-14.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Likes Don’t Equal Love')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 15, 'L15', 'If Only I Had Known…', 'grammar', 'lessons/lesson-15/lesson-15.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'If Only I Had Known…')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 16, 'L16', 'The Hype Detector: Before You Hit Send', 'revision', 'lessons/lesson-16/lesson-16.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(14,15), 'map_title', 'The Hype Detector')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 17, 'L17', 'Who’s Controlling the Scroll?', 'vocab', 'lessons/lesson-17/lesson-17.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Algorithm & Screen Time')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 18, 'L18', 'Who Actually Said That?', 'grammar', 'lessons/lesson-18/lesson-18.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Who Actually Said That?')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 19, 'L19', 'Two Timelines: One Saturday', 'revision', 'lessons/lesson-19/lesson-19.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(17,18), 'map_title', 'Two Timelines: One Saturday')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 20, 'L20', 'Escape the Algorithm', 'unit-revision', 'lessons/lesson-20/lesson-20.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(11,19), 'map_title', 'Escape the Algorithm')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 2 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 21, 'L21', 'Real Ones Only', 'vocab', 'lessons/lesson-21/lesson-21.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Real Ones Only')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 22, 'L22', 'The Confidence Show', 'grammar', 'lessons/lesson-22/lesson-22.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Emphatic do / does / did')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 23, 'L23', 'The Last Hangout', 'revision', 'lessons/lesson-23/lesson-23.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(21,22), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 24, 'L24', 'The New Kid', 'vocab', 'lessons/lesson-24/lesson-24.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'The New Kid')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 25, 'L25', 'The Invitation Problem', 'grammar', 'lessons/lesson-25/lesson-25.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Relative Clauses with Prepositions')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 26, 'L26', 'Backstage Pass — Save the Show', 'revision', 'lessons/lesson-26/lesson-26.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(24,25), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 27, 'L27', 'The Group Project Disaster', 'vocab', 'lessons/lesson-27/lesson-27.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Conflict & Repair')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 28, 'L28', 'Real Talk — The Friendship Podcast', 'grammar', 'lessons/lesson-28/lesson-28.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Cleft Sentences')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 29, 'L29', 'The Message at Midnight', 'revision', 'lessons/lesson-29/lesson-29.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(27,28), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 30, 'L30', 'What If...? The Friendship Multiverse', 'unit-revision', 'lessons/lesson-30/lesson-30.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(21,29), 'map_title', 'Unit 3 Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 3 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 31, 'L31', 'My Hobby Went Viral!', 'vocab', 'lessons/lesson-31/lesson-31.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'My Weird Obsession')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 32, 'L32', 'The Most Pointless Talent Show', 'grammar', 'lessons/lesson-32/lesson-32.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Nominalisation')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 33, 'L33', 'The Ultimate Passion Show', 'revision', 'lessons/lesson-33/lesson-33.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(31,32), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 34, 'L34', 'Game On — The Ultimate Game Night', 'vocab', 'lessons/lesson-34/lesson-34.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Game On')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 35, 'L35', 'The Glitch in Reality: What If...?', 'grammar', 'lessons/lesson-35/lesson-35.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Advanced Conditionals')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 36, 'L36', 'The Game That Became Real', 'revision', 'lessons/lesson-36/lesson-36.html', array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(34,35), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 37, 'L37', 'The Boring Saturday Challenge', 'vocab', 'lessons/lesson-37/lesson-37.html', array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Flow & Fun')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 38, 'L38', 'Reduced Relative Clauses', 'grammar', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Reduced Relative Clauses')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 39, 'L39', 'Revision', 'revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(37,38), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 40, 'L40', 'Unit 4 Revision', 'unit-revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(31,39), 'map_title', 'Unit 4 Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 4 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 41, 'L41', 'What’s the Plan? / Finding Your Path', 'vocab', null, array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'What’s the Plan? / Finding Your Path')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 42, 'L42', 'Participle Clauses', 'grammar', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Participle Clauses')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 43, 'L43', 'Revision', 'revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(41,42), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 44, 'L44', 'Personality & Strengths', 'vocab', null, array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Personality & Strengths')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 45, 'L45', 'Third Conditional with “But for”', 'grammar', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Third Conditional with “But for”')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 46, 'L46', 'Revision', 'revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(44,45), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 47, 'L47', 'Grit & Growth / Overcoming Setbacks', 'vocab', null, array['warmup','vocab','reading','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Grit & Growth / Overcoming Setbacks')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 48, 'L48', 'Concessive Clauses', 'grammar', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', null, 'map_title', 'Concessive Clauses')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 49, 'L49', 'Revision', 'revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(47,48), 'map_title', 'Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 50, 'L50', 'Unit 5 Revision', 'unit-revision', null, array['warmup','vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(41,49), 'map_title', 'Unit 5 Revision')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;
insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, sections, meta)
select c.id, u.id, 51, 'L51', 'Final Course Review', 'course-review', null, array['vocab','grammar','speaking']::text[],
       jsonb_build_object('reviews', jsonb_build_array(1,50), 'map_title', 'Final Course Review')
  from public.ak_courses c join public.ak_units u on u.course_id = c.id and u.number = 5 where c.code = 'advanced-kids-2'
on conflict (course_id, number) do update set title = excluded.title, unit_id = excluded.unit_id, lesson_type = excluded.lesson_type,
  page_url = excluded.page_url, sections = excluded.sections, meta = public.ak_lessons.meta || excluded.meta;

-- лексика
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-authentic', 'authentic', 'word', 'справжній; щирий', 'real and true to who you are, not fake', 'She tries to stay authentic online, even when it’s not “cool”.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-overthink', 'overthink', 'word', 'надто багато думати; накручувати себе', 'to think about something so much that it makes you worried', 'I overthink every message before I send it.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-bottle-up', 'bottle up', 'phrasal', 'тримати (емоції) в собі', 'to keep strong feelings inside and not show them', 'He bottled up his anger for weeks, and then it all came out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-reveal', 'reveal', 'word', 'розкривати; показувати', 'to show something that was hidden or secret', 'In the last episode, Mia finally reveals her real reason.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-put-together', 'put together', 'phrase', 'зібраний; упевнений (на вигляд)', 'looking calm, organised and in control', 'She always looks so put together, even on Monday mornings.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-lowkey', 'lowkey', 'slang', 'трохи; потай; не афішуючи', 'a little, or secretly — you don’t say it loudly', 'I’m lowkey nervous about the presentation.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-blank-out', 'blank out', 'phrasal', 'усе вилетіло з голови', 'to suddenly forget everything, so your mind is empty', 'I knew the answer, but I blanked out when the teacher looked at me.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-energy-shift', 'energy shift', 'slang', 'зміна настрою / атмосфери', 'a sudden change in the mood of a person or a room', 'There was a huge energy shift when the new girl walked in.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-in-my-feels', 'in my feels', 'slang', 'на емоціях; розчулений', 'feeling very emotional, often a bit sad or nostalgic', 'That song always gets me in my feels.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-no-filter', 'no filter', 'slang', 'без фільтрів; кажу як є', 'saying exactly what you think, without being careful', 'My grandma has no filter — she tells everyone what she thinks.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-awkward', 'awkward', 'word', 'незручний; ніяковий', 'uncomfortable and a little embarrassing', 'There was an awkward silence after his joke.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-feel-seen', 'feel seen', 'slang', 'відчувати, що тебе справді розуміють', 'to feel that someone really understands you', 'When she said she overthinks too, I felt so seen.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l1-unbothered', 'unbothered', 'word', 'спокійний; байдужий до чужої думки', 'calm and not worried by what other people say or do', 'People laughed, but she stayed totally unbothered.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 1 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-label', 'label', 'word', 'ярлик; навішувати ярлик', 'a quick word people use to describe and judge someone', 'Don’t let one label define who you are.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-rebel-n', 'rebel (noun)', 'word', 'бунтар', 'a person who refuses to follow rules or do what others expect', 'Everyone saw him as the class rebel.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-rebel-v', 'rebel (verb)', 'word', 'бунтувати; повставати', 'to fight against rules or the people in control', 'Teenagers often rebel against strict rules.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-peer-pressure', 'peer pressure', 'phrase', 'тиск з боку однолітків', 'when people your age push you to do something so you fit in', 'He bought the expensive trainers because of peer pressure.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-outcast', 'outcast', 'word', 'вигнанець; ізгой', 'a person who is not accepted by a group', 'In the film, the outcast becomes the hero.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-fit-in', 'fit in', 'phrasal', 'вписуватися; бути своїм', 'to be accepted by a group because you are like them', 'At my new school, I tried really hard to fit in.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-vibe', 'vibe', 'slang', 'атмосфера; настрій; «вайб»', 'the feeling a person or place gives you', 'This café has such a calm vibe.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-conform', 'conform', 'word', 'підкорятися правилам; бути як усі', 'to behave the way the group or the rules expect', 'You don’t have to conform to be liked.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-quirky', 'quirky', 'word', 'дивакуватий (у хорошому сенсі)', 'unusual in an interesting and fun way', 'Her quirky style makes her stand out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-mainstream', 'mainstream', 'word', 'масовий; популярний; мейнстрим', 'what most people like or think is normal', 'He doesn’t really listen to mainstream music.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-misfit', 'misfit', 'word', '«біла ворона»', 'someone who doesn’t fit into a group', 'The story is about a group of misfits who become best friends.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-fake-it', 'fake it', 'phrase', 'прикидатися', 'to pretend to feel or be something', 'I wasn’t confident at all, so I just faked it.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l4-stand-out', 'stand out', 'phrasal', 'вирізнятися', 'to be easy to notice because you are different or better', 'Her bright yellow jacket really stands out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 4 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-self-talk', 'self-talk', 'word', 'внутрішній діалог', 'the things you say to yourself in your head', 'Positive self-talk helps me before tests.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-confidence-boost', 'confidence boost', 'phrase', 'заряд упевненості', 'something that makes you feel more confident', 'Her kind comment was a real confidence boost.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-glow-up', 'glow-up', 'slang', 'помітне перетворення на краще', 'a big positive change in how you look or feel', 'He had a total glow-up over the summer.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-negative-loop', 'negative loop', 'phrase', 'замкнене коло негативних думок', 'when the same bad thoughts repeat again and again', 'I got stuck in a negative loop after one bad grade.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-mental-reset', 'mental reset', 'phrase', 'перезавантаження для голови', 'a short break that clears your mind so you can start again', 'A walk outside is my mental reset.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-second-guess', 'second-guess', 'word', 'сумніватися в собі; перепитувати себе', 'to doubt a decision you have already made', 'Stop second-guessing yourself — your first answer was right.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-reframe', 'reframe', 'word', 'переосмислити; подивитися інакше', 'to think about a situation in a new, more positive way', 'Try to reframe the mistake as a lesson.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-hype-yourself-up', 'hype yourself up', 'slang', 'підбадьорити себе', 'to make yourself feel excited and confident', 'I hype myself up with music before a match.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-chill-your-brain', 'chill your brain', 'slang', 'заспокоїти голову', 'to calm your thoughts down', 'I need ten minutes to chill my brain after school.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-talk-it-out', 'talk it out', 'phrasal', 'обговорити; проговорити', 'to talk about a problem until you feel better or solve it', 'Instead of fighting, let’s talk it out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-empowering', 'empowering', 'word', 'що додає сили й упевненості', 'making you feel strong and in control', 'It was so empowering to finally say no.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u1-l7-inner-critic', 'inner critic', 'phrase', 'внутрішній критик', 'the voice in your head that says you’re not good enough', 'My inner critic says my drawings are bad, but I keep drawing.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 7 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-fomo', 'FOMO', 'slang', 'страх щось пропустити', 'fear of missing out — worry that others are having fun without you', 'I got FOMO when I saw the party photos.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-doomscrolling', 'doomscrolling', 'slang', 'безкінечне гортання поганих новин', 'scrolling for a long time, usually through bad or negative content', 'I was doomscrolling until 2 a.m. and felt terrible the next day.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-overshare', 'overshare', 'word', 'розповідати забагато особистого', 'to share too much private information, especially online', 'He overshares in his stories — we know what he eats every hour.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-ghost-follow', 'ghost follow', 'slang', 'мовчки стежити (без лайків)', 'to follow someone but never like or comment', 'I ghost follow a few artists — I never comment, I just watch.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-drop-a-post', 'drop a post', 'slang', 'викласти допис', 'to publish something new online', 'She dropped a post at midnight and it blew up.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-post-and-regret', 'post and regret', 'slang', 'викласти й одразу пошкодувати', 'to post something and soon wish you hadn’t', 'Classic post and regret: he deleted the photo after five minutes.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-edited', 'edited', 'word', 'оброблений; відредагований', 'changed with an app to look different or better', 'Everyone could tell the photo was edited.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-over-edit', 'over-edit', 'word', 'переборщити з обробкою', 'to change a photo so much that it looks fake', 'Don’t over-edit your selfies — you look great as you are.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-highlight-reel', 'highlight reel', 'idiom', 'лише найкращі моменти', 'only the best moments of someone’s life that they show online', 'Remember, Instagram is just a highlight reel.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-show-up-real', 'show up real', 'slang', 'бути справжнім (онлайн)', 'to show your true self online, not a perfect version', 'I like creators who show up real — messy room and all.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-snap-and-scroll', 'snap and scroll', 'slang', 'клацнув фото — і гортаєш далі', 'to take a quick photo, post it and keep scrolling without really enjoying the moment', 'We didn’t enjoy the concert — we just snapped and scrolled.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l11-post-worthy', 'post-worthy', 'word', 'вартий того, щоб викласти', 'good or interesting enough to share online', 'This sunset is totally post-worthy.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 11 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-take-it-down', 'take it down', 'phrasal', 'видалити (допис, відео)', 'to remove a post or video from the internet', 'Please take it down — I look terrible in that video.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-blow-it-out-of-proportion', 'blow it out of proportion', 'idiom', 'перебільшувати проблему', 'to make something seem much more serious than it really is', 'Don’t blow it out of proportion. It was only a small mistake.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-live-up-to-the-hype', 'live up to the hype', 'idiom', 'виправдати очікування', 'to be as good as people said it would be', 'The new game didn’t live up to the hype.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-be-all-about-something', 'be all about something', 'phrase', 'дуже захоплюватися чимось', 'to be very interested in or focused on something', 'My brother is all about football right now.', l.id, u.id, null, array['be all about']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-be-into-something', 'be into something', 'phrasal', 'захоплюватися; подобатися', 'to like something a lot', 'I’m really into K-pop at the moment.', l.id, u.id, null, array['be into']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-look-up-to', 'look up to', 'phrasal', 'рівнятися на когось', 'to admire and respect someone', 'I really look up to my older sister.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-back-off', 'back off', 'phrasal', 'відчепитися; відступити', 'to stop pushing or bothering someone', 'Back off! I said I don’t want to talk about it.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-check-out', 'check out', 'phrasal', 'подивитися; зацінити', 'to look at something because it’s interesting', 'Check out my new video!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-get-over-it', 'get over it', 'phrasal', 'пережити; змиритися', 'to stop feeling upset about something', 'It was embarrassing, but she got over it.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l14-go-for-it', 'go for it', 'idiom', 'дій!; спробуй!', 'used to encourage someone to try something', 'You want to sing at the concert? Go for it!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 14 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-pop-up', 'pop up', 'phrasal', 'вискакувати; з’являтися', 'to appear suddenly on your screen', 'A notification popped up in the middle of my revision.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-tune-it-out', 'tune it out', 'phrasal', 'не звертати уваги', 'to stop listening to or noticing something', 'My phone kept buzzing, so I just tuned it out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-zone-out', 'zone out', 'phrasal', 'відключитися; «залипнути»', 'to stop paying attention and start daydreaming', 'I zoned out during the video and missed the main point.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-mute-ads', 'mute ads', 'phrase', 'вимкнути звук реклами', 'to turn off the sound of adverts', 'I always mute ads when I’m watching videos.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-binge-watch', 'binge-watch', 'word', 'дивитися серіал запоєм', 'to watch many episodes of a series one after another', 'We binge-watched the whole season in one weekend.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-scroll-guilt', 'scroll guilt', 'slang', 'провина через «залипання» в телефоні', 'feeling bad because you spent too much time scrolling', 'After three hours on TikTok, the scroll guilt hit me.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-stay-plugged-in', 'stay plugged in', 'idiom', 'постійно бути онлайн', 'to stay connected to your phone and the internet all the time', 'She feels she has to stay plugged in or she’ll miss something.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-go-off', 'go off', 'phrasal', 'спрацювати; задзвонити', 'when a phone or alarm suddenly makes a noise', 'My phone went off in the middle of class.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-freak-out-over-likes', 'freak out over likes', 'slang', 'панікувати через лайки', 'to get very worried about how many likes you get', 'Don’t freak out over likes — they don’t measure your worth.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-turn-it-into-content', 'turn it into content', 'slang', 'зробити з цього контент', 'to use a real moment to make a post or video', 'He fell off his skateboard and immediately turned it into content.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-get-pinged', 'get pinged', 'slang', 'отримати сповіщення', 'to get a notification or a message', 'I get pinged every five minutes by the class group chat.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-get-sucked-in', 'get sucked in', 'phrasal', 'затягнути (кудись)', 'to become so involved in something that you can’t stop', 'I opened YouTube for one video and got sucked in for two hours.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-get-inside-your-head', 'get inside your head', 'idiom', '«залізти в голову»', 'when something keeps affecting your thoughts and feelings', 'Don’t let mean comments get inside your head.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u2-l17-switch-it-off', 'switch it off', 'phrasal', 'вимкнути', 'to turn a device off', 'If you can’t focus, just switch it off.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 17 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-ride-or-die', 'ride or die', 'slang', 'вірний друг, який завжди поруч', 'a friend who stays loyal and supports you in difficult times', 'Mia thought Sophie was her ride or die.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-click-with-someone', 'click with someone', 'idiom', 'одразу знайти спільну мову', 'to become friendly with someone very easily', 'Leo and Noah clicked when they first met.', l.id, u.id, null, array['click with']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-fall-out', 'fall out', 'phrasal', 'посваритися', 'to have an argument and stop being friendly', 'Mia doesn’t want to fall out with her friends.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-squad', 'squad', 'slang', 'компанія друзів', 'a group of friends', 'Our squad loves spending time together.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-drift-apart', 'drift apart', 'phrasal', 'поступово віддалятися', 'to slowly become less close to someone', 'They started to drift apart after changing schools.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-flaky', 'flaky', 'word', 'ненадійний, необов’язковий', 'someone who often changes plans or doesn’t keep promises', 'Leo can be flaky when making weekend plans.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-be-there-for-someone', 'be there for someone', 'phrase', 'бути поруч, підтримувати когось', 'to support someone when they need help', 'Good friends are there for each other.', l.id, u.id, null, array['be there for']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-two-faced', 'two-faced', 'word', 'дволикий, лицемірний', 'friendly to someone in person but unkind behind their back', 'A two-faced friend says nice things to you but insults you later.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-third-wheel', 'third wheel', 'idiom', 'третій зайвий', 'a person who feels unnecessary or left out when spending time with two other people, often a couple', 'Mia felt like a third wheel when Sophie and Leo ignored her.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-no-drama', 'no drama', 'slang', 'без зайвих сварок і конфліктів', 'no unnecessary arguments or conflicts', 'We just want a relaxing weekend with no drama.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-spill-the-tea', 'spill (the) tea', 'slang', 'пліткувати, розповідати цікаві подробиці', 'to share gossip or interesting personal information', 'Leo wanted to spill the tea about what happened.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-show-up-for-someone', 'show up for someone', 'phrasal', 'підтримати когось у важливий момент', 'to make an effort to support someone when it matters', 'Noah showed up for Mia when she felt upset.', l.id, u.id, null, array['show up for']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-bestie-energy', 'bestie energy', 'slang', 'вайб найкращих друзів', 'a feeling or atmosphere of close friendship', 'Their funny videos have real bestie energy.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-have-someones-back', 'have someone’s back', 'idiom', 'підтримувати, захищати когось', 'to support, defend, or protect someone', 'Real friends have each other’s backs.', l.id, u.id, null, array['have ’s back','have someone''s back','have someone’s back']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l21-bond-over-something', 'bond over something', 'phrasal', 'зблизитися завдяки спільному інтересу', 'to become closer because of a shared interest or experience', 'They bonded over music and video games.', l.id, u.id, null, array['bond over']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 21 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-stick-together', 'stick together', 'phrasal', 'триматися разом', 'to stay together and support each other', 'Our friends always stick together when things get difficult.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-social-circle', 'social circle', 'phrase', 'коло спілкування', 'the people you usually spend time with', 'My social circle is small, but we’re really close.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-have-your-people', 'have your people', 'idiom', 'мати своїх людей', 'to have friends who understand and accept you', 'You don’t need hundreds of friends when you have your people.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-excluded', 'excluded', 'word', 'виключений, не залучений', 'not invited or not allowed to join something', 'I felt excluded when everyone got an invitation except me.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-left-out', 'left out', 'phrase', 'залишений осторонь', 'not included in something; feeling forgotten', 'Everyone made plans without me, so I felt left out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-get-ditched', 'get ditched', 'slang', 'бути покинутим', 'to be left behind by someone', 'I got ditched at the mall and had to go home alone.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-vibe-with-someone', 'vibe with someone', 'slang', 'бути на одній хвилі', 'to feel comfortable with someone and get along naturally', 'We both love the same music, so we really vibe with each other.', l.id, u.id, null, array['vibe with']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-tag-along', 'tag along', 'phrasal', 'піти разом, приєднатися', 'to go somewhere with other people', 'We’re going for pizza. Do you want to tag along?', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-blend-in', 'blend in', 'phrasal', 'зливатися з натовпом', 'to look or act like everyone else', 'I wore a plain hoodie to blend in on my first day.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-get-ghosted', 'get ghosted', 'slang', 'бути проігнорованим у спілкуванні', 'when someone suddenly stops communicating with you', 'We chatted every day, but then I got ghosted.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l24-leave-someone-on-read', 'leave someone on read', 'slang', 'прочитати повідомлення й не відповісти', 'to read someone’s message but not reply', 'She left me on read after I asked about the party.', l.id, u.id, null, array['leave on read']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 24 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-cross-the-line', 'cross the line', 'idiom', 'перейти межу', 'to do something that is not OK', 'Leo crossed the line when he took all the credit.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-set-boundaries', 'set boundaries', 'phrase', 'встановити особисті межі', 'to say what you will and won’t accept', 'Maya needs to set boundaries.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-give-someone-space', 'give someone space', 'phrase', 'дати комусь простір', 'to let someone have time alone', 'Leo needs some space to calm down.', l.id, u.id, null, array['give space']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-hold-a-grudge', 'hold a grudge', 'idiom', 'тримати образу', 'to stay angry about something for a long time', 'Maya doesn’t want to hold a grudge.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-walk-away-from-drama', 'walk away from drama', 'phrase', 'не вплутуватися у сварку', 'to leave an unnecessary argument', 'Sofia wants to walk away from drama.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-own-up-to-something', 'own up to something', 'phrasal', 'визнати свою помилку', 'to admit you did something wrong', 'Leo should own up to his mistake.', l.id, u.id, null, array['own up to']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-hear-someone-out', 'hear someone out', 'phrasal', 'вислухати когось', 'to listen until someone finishes speaking', 'Ethan wants to hear Leo out.', l.id, u.id, null, array['hear out']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-make-it-up-to-someone', 'make it up to someone', 'phrasal', 'загладити провину', 'to do something to fix the harm you caused', 'Leo wants to make it up to his friends.', l.id, u.id, null, array['make it up to']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u3-l27-patch-things-up', 'patch things up', 'idiom', 'помиритися', 'to become friends again after an argument', 'Maybe they can patch things up.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 27 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-lowkey-obsessed', 'lowkey obsessed', 'slang', 'потай одержимий', 'quietly but seriously into something', 'I’m lowkey obsessed with this anime.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-thats-my-jam', 'that’s my jam', 'slang', 'це моє!; обожнюю', 'this is something (often a song) I really love', 'Turn it up — that’s my jam!', l.id, u.id, null, array['that''s my jam','that’s my jam']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-deep-in-it', 'deep in it', 'slang', 'по вуха в цьому', 'very involved in a hobby or activity', 'She started knitting last month and now she’s deep in it.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-cant-shut-up-about-it', 'can’t shut up about it', 'phrase', 'не може замовкнути про це', 'to talk about something all the time because you love it', 'He got a new bike and can’t shut up about it.', l.id, u.id, null, array['can''t shut up about it','can’t shut up about it']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-total-geek-for', 'total geek for', 'slang', 'справжній фанат (чогось)', 'someone who loves and knows a lot about a topic', 'I’m a total geek for space.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-the-go-to-person-for', 'the go-to person for', 'phrase', 'той, до кого всі звертаються', 'the person everyone asks for help with something', 'Max is the go-to person for computer problems.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-not-just-a-phase', 'not just a phase', 'idiom', 'це не минуще захоплення', 'a serious, lasting interest, not something that will end soon', 'Mum, skateboarding is not just a phase!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-mad-skills-in', 'mad skills in', 'slang', 'круті навички в', 'very strong skills in something', 'She has mad skills in video editing.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-turn-heads', 'turn heads', 'idiom', 'привертати увагу', 'to make people notice and look at you', 'Her costume turned heads at the festival.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l31-one-of-a-kind', 'one-of-a-kind', 'phrase', 'унікальний; єдиний такий', 'completely unique — there is nothing else like it', 'His sneaker designs are one-of-a-kind.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 31 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-glitch', 'glitch', 'word', 'збій; глюк', 'a small fault that makes a game or program act strangely', 'A glitch made my character fall through the floor.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-bluff', 'bluff', 'word', 'блефувати; блеф', 'to pretend you have or know something, to trick others', 'He was bluffing — he didn’t have a single good card.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-lag', 'lag', 'word', 'лаг; затримка', 'a delay in a game because the internet is slow', 'I only lost because of the lag!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-revive', 'revive', 'word', 'оживити (персонажа)', 'to bring a character back to life in a game', 'Wait for me, I’ll revive you!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-mayhem', 'mayhem', 'word', 'хаос; безлад', 'wild, noisy chaos', 'The last round was total mayhem.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-rage-quit', 'rage quit', 'slang', 'вийти з гри від злості', 'to angrily stop playing because you are losing', 'He lost three times in a row and rage quit.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-perseverance', 'perseverance', 'word', 'наполегливість', 'continuing to try even when something is hard', 'It took real perseverance to finish that level.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-noob', 'noob', 'slang', 'новачок; «нуб»', 'a new or not very good player (can sound rude)', 'Don’t call her a noob — it’s her first game.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-gamer-tag', 'gamer tag', 'phrase', 'ігровий нік', 'your name in an online game', 'What’s your gamer tag? I’ll add you.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-take-turns', 'take turns', 'phrase', 'по черзі', 'to do something one after another', 'Let’s take turns with the controller.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-roll-the-dice', 'roll the dice', 'idiom', 'кинути кубики; ризикнути', 'to throw dice in a game — also, to take a risk', 'It’s your go — roll the dice!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-draw-a-card', 'draw a card', 'phrase', 'взяти карту', 'to take a card from the pile in a card game', 'If you can’t play, draw a card.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-sore-loser', 'sore loser', 'idiom', 'той, хто не вміє програвати', 'someone who gets angry or upset when they lose', 'Don’t be a sore loser — it’s just a game.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-team-up', 'team up', 'phrasal', 'об’єднатися в команду', 'to join together to do something', 'Let’s team up for the next mission.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-roleplay', 'roleplay', 'word', 'рольова гра; грати роль', 'to pretend to be a character', 'In this game, you roleplay as a detective.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l34-deck', 'deck', 'word', 'колода (карт)', 'a full set of playing cards', 'Shuffle the deck before you deal.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 34 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-time-flies', 'time flies', 'idiom', 'час летить; час швидко минає', 'time passes very quickly', 'Time flies when I’m playing football with my friends.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-fully-locked-in', 'fully locked in', 'slang', 'максимально зосереджений, повністю сконцентрований', 'completely focused on what you’re doing', 'I was fully locked in during the final round of the game.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-fully-present', 'fully present', 'phrase', 'повністю присутній у моменті', 'giving all your attention to what is happening right now', 'I put my phone away so I could be fully present with my friends.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-in-the-zone', 'in the zone', 'idiom', 'бути в потоці; на хвилі; у своїй стихії', 'feeling focused and doing something really well', 'I was in the zone and scored three goals in ten minutes.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-lost-track-of-time', 'lost track of time', 'phrase', 'втратив(-ла) відчуття часу', 'forgot how much time had passed', 'I lost track of time while reading my favourite book.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-ideas-just-poured-out', 'ideas just poured out', 'phrase', 'ідеї просто лилися потоком', 'lots of ideas came very easily and quickly', 'I started writing a story, and the ideas just poured out.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-hands-on', 'hands-on', 'word', 'практичний, із безпосередньою участю', 'involving real practice and doing something yourself', 'We had a hands-on cooking lesson and made our own pizzas.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-get-in-your-creative-bag', 'get in your creative bag', 'slang', 'дати волю своїй творчості, увімкнути фантазію', 'start using your imagination and creative skills (informal)', 'Put on some music and get in your creative bag!', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-mentally-recharged', 'mentally recharged', 'phrase', 'ментально відпочилий, відновив сили та енергію', 'feeling fresh, relaxed and ready to think again', 'After a walk in the park, I felt mentally recharged.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u4-l37-pushed-to-your-limit', 'pushed to your limit', 'idiom', 'доведений до межі своїх можливостей', 'challenged as much as you can handle', 'I was pushed to my limit during basketball training.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 37 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-map-out', 'map out', 'phrasal', 'детально спланувати', 'to plan something carefully in detail', 'Let’s map out the next three years.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-be-in-discovery-mode', 'be in discovery mode', 'phrase', 'бути в пошуку', 'to explore and try things to find out what you like', 'I don’t know my dream job yet — I’m in discovery mode.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-keep-options-open', 'keep options open', 'idiom', 'залишати собі вибір', 'to not decide too early, so you still have choices', 'I’m taking science and art to keep my options open.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-aim-for', 'aim for', 'phrasal', 'прагнути; цілитися на', 'to try to get or reach something', 'I’m aiming for a top grade in English.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-aim-to', 'aim to', 'phrase', 'мати на меті (щось зробити)', 'to plan or try to do something', 'I aim to read one book a month.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-gap-year', 'gap year', 'phrase', 'рік перерви перед університетом', 'a year off between school and university, often to travel or work', 'My cousin is taking a gap year to volunteer in Spain.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-reset', 'reset', 'word', 'перезапуск; почати з нуля', 'a fresh start', 'Summer is my chance for a full reset.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-light-someone-up', 'light someone up', 'phrasal', 'запалювати; робити щасливим', 'to make someone very happy and excited', 'Talking about animals really lights her up.', l.id, u.id, null, array['light up']::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-job-shadowing', 'job shadowing', 'phrase', 'день «у тіні» фахівця', 'following a worker for a day to see what their job is like', 'I did job shadowing at a vet clinic.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-values', 'values', 'word', 'цінності', 'the beliefs and ideas that are most important to you', 'Honesty is one of my core values.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-align-with', 'align with', 'phrasal', 'відповідати; узгоджуватися з', 'to match or agree with', 'I want a job that aligns with my values.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l41-true-vocation', 'true vocation', 'phrase', 'справжнє покликання', 'the work you feel you were born to do', 'Teaching is her true vocation.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 41 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-core-strength', 'core strength', 'phrase', 'головна сильна сторона', 'your biggest, most important strength', 'Listening is my core strength.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-introvert', 'introvert', 'word', 'інтроверт', 'a person who gets energy from quiet time alone', 'As an introvert, I need some quiet time after school.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-extrovert', 'extrovert', 'word', 'екстраверт', 'a person who gets energy from being with other people', 'He’s a total extrovert — he loves big parties.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-ambivert', 'ambivert', 'word', 'амбіверт', 'a person who is a mix of introvert and extrovert', 'I’m an ambivert: I love parties, but I need alone time too.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-empathetic', 'empathetic', 'word', 'емпатичний; співчутливий', 'able to understand and share other people’s feelings', 'She’s very empathetic — she always knows when I’m sad.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-strategic-thinker', 'strategic thinker', 'phrase', 'стратегічний мислитель', 'someone who plans carefully to reach a goal', 'In chess, you need to be a strategic thinker.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-problem-solver', 'problem-solver', 'word', 'той, хто вміє розв’язувати проблеми', 'someone who is good at finding solutions', 'When the Wi-Fi stops, Dad is our problem-solver.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-adaptable', 'adaptable', 'word', 'гнучкий; що легко пристосовується', 'able to change easily when things change', 'You have to be adaptable when plans change at the last minute.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-emotionally-intelligent', 'emotionally intelligent', 'phrase', 'з високим емоційним інтелектом', 'good at understanding your own and other people’s feelings', 'An emotionally intelligent captain listens before reacting.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-big-picture-thinker', 'big-picture thinker', 'phrase', 'той, хто бачить загальну картину', 'someone who sees the whole situation, not just the details', 'She’s a big-picture thinker, so she leads our project.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-driven', 'driven', 'word', 'цілеспрямований; вмотивований', 'very motivated to succeed', 'He’s so driven — he trains every morning before school.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-collaborative', 'collaborative', 'word', 'що вміє співпрацювати', 'good at working together with others', 'Our class project was really collaborative.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-resilient', 'resilient', 'word', 'стійкий; що швидко відновлюється', 'able to recover quickly after problems', 'Teenagers are often more resilient than adults think.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l44-grounded', 'grounded', 'word', 'врівноважений; приземлений', 'calm, sensible and not easily stressed', 'Even after winning, she stayed grounded.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 44 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-fail-forward', 'fail forward', 'idiom', 'вчитися на невдачах і рухатися далі', 'to use failures as steps towards success', 'Every bad test taught me something — I’m failing forward.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-bounce-back', 'bounce back', 'phrasal', 'швидко відновитися', 'to recover quickly after a problem', 'She lost the first match but bounced back in the second.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-grit', 'grit', 'word', 'сила духу; наполегливість', 'courage and determination to keep going', 'It takes grit to train every single day.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-trial-and-error', 'trial and error', 'idiom', 'метод спроб і помилок', 'trying different ways until you find one that works', 'I learned to cook by trial and error.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-learn-the-hard-way', 'learn the hard way', 'idiom', 'навчитися на власних помилках', 'to learn something through a bad experience', 'I learned the hard way to save my work every five minutes.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-own-your-mistakes', 'own your mistakes', 'phrase', 'визнавати свої помилки', 'to accept that you made a mistake and take responsibility', 'Good captains own their mistakes.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-setback', 'setback', 'word', 'невдача; перешкода', 'a problem that stops your progress for a while', 'The injury was a big setback, but he came back.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-take-it-on-the-chin', 'take it on the chin', 'idiom', 'стійко прийняти удар', 'to accept bad news or criticism without complaining', 'The coach criticised him, and he took it on the chin.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-come-back-stronger', 'come back stronger', 'phrase', 'повернутися сильнішим', 'to return better after a difficult time', 'After failing the audition, she came back stronger the next year.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-trial-run', 'trial run', 'phrase', 'пробний запуск; репетиція', 'a practice to test something before the real thing', 'Let’s do a trial run of the presentation.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-progress-over-perfection', 'progress over perfection', 'idiom', 'прогрес важливіший за ідеал', 'it’s better to improve step by step than to be perfect', 'My motto this year: progress over perfection.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;
insert into public.ak_vocabulary_items(course_id, code, word, word_type, translation, definition, example, lesson_id, unit_id, pronunciation, accepted_answers)
select c.id, 'u5-l47-turning-point', 'turning point', 'phrase', 'поворотний момент', 'a moment when things change in an important way', 'Joining the band was a turning point in my life.', l.id, u.id, null, array[]::text[]
  from public.ak_courses c join public.ak_lessons l on l.course_id = c.id and l.number = 47 left join public.ak_units u on u.id = l.unit_id
 where c.code = 'advanced-kids-2'
on conflict (code) do update set word = excluded.word, word_type = excluded.word_type, translation = excluded.translation, definition = excluded.definition,
  example = excluded.example, lesson_id = excluded.lesson_id, unit_id = excluded.unit_id, pronunciation = excluded.pronunciation, accepted_answers = excluded.accepted_answers;

-- граматика (питання з розділу Grammar → Practice)
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#0', 'perfect-tenses', 'Perfect Tenses', l.id, 'mc', '{"t":"mc","q":"My hands are covered in paint because I ___ my room all morning.","options":["have painted","have been painting","had painted"],"a":1,"why":"The action continued up to now and you can see the result (paint!) → Present Perfect Continuous."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#1', 'perfect-tenses', 'Perfect Tenses', l.id, 'gap', '{"t":"gap","q":"By the time we got to the cinema, the film ___ (already / start).","a":["had already started"],"why":"The film started before we got there → Past Perfect: had + V3."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#2', 'perfect-tenses', 'Perfect Tenses', l.id, 'mc', '{"t":"mc","q":"She was exhausted because she ___ for the exam all night.","options":["had been studying","has been studying","was study"],"a":0,"why":"How long before a past moment (she was exhausted) → Past Perfect Continuous."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#3', 'perfect-tenses', 'Perfect Tenses', l.id, 'error', '{"t":"error","parts":["I","am learning","English","since I was six."],"wrong":1,"fix":"have been learning","full":"I have been learning English since I was six.","why":"With since + an action up to now → Present Perfect Continuous."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#4', 'perfect-tenses', 'Perfect Tenses', l.id, 'rewrite', '{"t":"rewrite","q":"I started waiting at 4 o’clock. It’s 5 o’clock now.","start":"I","a":["I have been waiting for an hour","I have been waiting for one hour","I have been waiting since 4 o’clock","I have been waiting since 4"],"why":"Action from the past up to now → have been + V-ing."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#5', 'perfect-tenses', 'Perfect Tenses', l.id, 'mc', '{"t":"mc","q":"When I opened TikTok, the video ___ one million views.","options":["got","had already got","has got"],"a":1,"why":"It got the views BEFORE I opened the app → Past Perfect."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'perfect-tenses#6', 'perfect-tenses', 'Perfect Tenses', l.id, 'gap', '{"t":"gap","q":"How long have you ___ (play) this game? — Since lunch!","a":["been playing"],"why":"How long + up to now → have been + V-ing."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 2 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'inversion#0', 'inversion', 'Inversion for Emphasis', l.id, 'mc', '{"t":"mc","q":"Never ___ such a boring film!","options":["I have watched","have I watched","I watched"],"a":1,"why":"Never at the start → auxiliary + subject: have I watched."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 5 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'inversion#1', 'inversion', 'Inversion for Emphasis', l.id, 'mc', '{"t":"mc","q":"No sooner had the bell rung ___ everyone ran out.","options":["when","than","then"],"a":1,"why":"No sooner … than."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 5 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'inversion#2', 'inversion', 'Inversion for Emphasis', l.id, 'rewrite', '{"t":"rewrite","q":"I didn’t know that my friends were planning a surprise.","start":"Little","a":["Little did I know that my friends were planning a surprise","Little did I know my friends were planning a surprise"],"why":"Little + did + subject + base verb (know)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 5 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'inversion#3', 'inversion', 'Inversion for Emphasis', l.id, 'error', '{"t":"error","parts":["Hardly","we had","started the game","when the power went off."],"wrong":1,"fix":"had we","full":"Hardly had we started the game when the power went off.","why":"After Hardly → had + subject."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 5 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'inversion#4', 'inversion', 'Inversion for Emphasis', l.id, 'gap', '{"t":"gap","q":"Rarely ___ (I / feel) this nervous before a test.","a":["do I feel","have I felt"],"why":"Rarely → auxiliary + subject: do I feel / have I felt."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 5 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'inversion#5', 'inversion', 'Inversion for Emphasis', l.id, 'mc', '{"t":"mc","q":"Not until the next morning ___ the message.","options":["did she see","she saw","she did see"],"a":0,"why":"Not until … did + subject + base verb."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 5 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'past-modals#0', 'past-modals', 'Modal Verbs in the Past', l.id, 'mc', '{"t":"mc","q":"All the lights are off. They ___ gone to bed already.","options":["must have","should have","couldn’t have"],"a":0,"why":"Strong deduction from evidence (lights off) → must have."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 8 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'past-modals#1', 'past-modals', 'Modal Verbs in the Past', l.id, 'mc', '{"t":"mc","q":"I failed the test. I ___ studied more.","options":["must have","should have","might have"],"a":1,"why":"Regret: it was a good idea, but I didn’t do it → should have."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 8 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'past-modals#2', 'past-modals', 'Modal Verbs in the Past', l.id, 'gap', '{"t":"gap","q":"Don’t worry — she ___ (not / get) your text yet. Her phone is often off.","a":["might not have got","might not have gotten","may not have got","may not have gotten"],"why":"Possibility in the past (negative) → might not have + V3."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 8 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'past-modals#3', 'past-modals', 'Modal Verbs in the Past', l.id, 'error', '{"t":"error","parts":["It","mustn’t have been","Leo —","he was in Spain."],"wrong":1,"fix":"couldn’t have been","full":"It couldn’t have been Leo — he was in Spain.","why":"Impossible past → couldn’t have + V3."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 8 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'past-modals#4', 'past-modals', 'Modal Verbs in the Past', l.id, 'rewrite', '{"t":"rewrite","q":"It was a bad idea for me to post that photo.","start":"I","a":["I shouldn’t have posted that photo","I should not have posted that photo"],"why":"Criticism of a past action → shouldn’t have + V3."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 8 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'past-modals#5', 'past-modals', 'Modal Verbs in the Past', l.id, 'mc', '{"t":"mc","q":"I can’t find my headphones anywhere. I ___ left them on the bus.","options":["might have","should have","couldn’t have"],"a":0,"why":"A possible explanation — we’re not sure → might have."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 8 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'causatives#0', 'causatives', 'Causative Structures', l.id, 'mc', '{"t":"mc","q":"My hair is too long. I’m going to ___ tomorrow.","options":["cut my hair","have my hair cut","have cut my hair"],"a":1,"why":"A service → have + object + V3."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 12 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'causatives#1', 'causatives', 'Causative Structures', l.id, 'gap', '{"t":"gap","q":"Our teacher made us ___ (write) the essay again.","a":["write"],"why":"make + person + base verb (no to)."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 12 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'causatives#2', 'causatives', 'Causative Structures', l.id, 'gap', '{"t":"gap","q":"I finally got my sister ___ (lend) me her jacket.","a":["to lend"],"why":"get + person + TO + base verb."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 12 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'causatives#3', 'causatives', 'Causative Structures', l.id, 'error', '{"t":"error","parts":["Leo","had","fixed his laptop","at a repair shop."],"wrong":2,"fix":"his laptop fixed","full":"Leo had his laptop fixed at a repair shop.","why":"have + object + V3 — the object comes first."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 12 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'causatives#4', 'causatives', 'Causative Structures', l.id, 'rewrite', '{"t":"rewrite","q":"A photographer took our class photo.","start":"We had","a":["We had our class photo taken","We had our class photo taken by a photographer"],"why":"have + object + V3."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 12 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'causatives#5', 'causatives', 'Causative Structures', l.id, 'mc', '{"t":"mc","q":"Somebody stole my bike yesterday. → I ___ yesterday.","options":["had my bike stolen","stole my bike","got stolen my bike"],"a":0,"why":"have something done also describes bad experiences."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 12 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'mixed-conditionals#0', 'mixed-conditionals', 'Mixed Conditionals', l.id, 'mc', '{"t":"mc","q":"If I ___ my phone, I’d be able to call you now.","options":["hadn’t lost","didn’t lose","wouldn’t lose"],"a":0,"why":"Past cause → present result: If + Past Perfect."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 15 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'mixed-conditionals#1', 'mixed-conditionals', 'Mixed Conditionals', l.id, 'gap', '{"t":"gap","q":"If Leo had listened to the coach, he ___ (be) in the team now.","a":["would be"],"why":"Present result → would + base verb."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 15 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'mixed-conditionals#2', 'mixed-conditionals', 'Mixed Conditionals', l.id, 'mc', '{"t":"mc","q":"I’m scared of heights. If I ___ scared of heights, I would have tried the zipline yesterday.","options":["weren’t","wouldn’t be","am not"],"a":0,"why":"Unreal present situation → If + Past Simple (weren’t). Never “would” in the if-part."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 15 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'mixed-conditionals#3', 'mixed-conditionals', 'Mixed Conditionals', l.id, 'error', '{"t":"error","parts":["If I","would have saved","my work,","I wouldn’t be so stressed now."],"wrong":1,"fix":"had saved","full":"If I had saved my work, I wouldn’t be so stressed now.","why":"No “would” in the if-part → Past Perfect."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 15 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'mixed-conditionals#4', 'mixed-conditionals', 'Mixed Conditionals', l.id, 'rewrite', '{"t":"rewrite","q":"I didn’t take a jacket, so I’m cold now.","start":"If I had","a":["If I had taken a jacket, I wouldn’t be cold now","If I had taken a jacket, I would not be cold now"],"why":"Past cause (had taken) → present result (wouldn’t be)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 15 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'mixed-conditionals#5', 'mixed-conditionals', 'Mixed Conditionals', l.id, 'mc', '{"t":"mc","q":"Which sentence means: “She isn’t brave, so she didn’t sing at the party”?","options":["If she were braver, she would have sung at the party.","If she had been braver, she would sing now.","If she is braver, she will sing."],"a":0,"why":"Present situation (were) → past result (would have sung)."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 15 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#0', 'reported-speech', 'Reported Speech', l.id, 'mc', '{"t":"mc","q":"“I am bored,” said Leo. → Leo said he ___ bored.","options":["is","was","has been"],"a":1,"why":"present simple → past simple."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#1', 'reported-speech', 'Reported Speech', l.id, 'gap', '{"t":"gap","q":"“I will text you tomorrow.” → She said she would text me ___.","a":["the next day","the following day"],"why":"tomorrow → the next day."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#2', 'reported-speech', 'Reported Speech', l.id, 'mc', '{"t":"mc","q":"“Okay, okay — I took your charger.” → He ___ taking my charger.","options":["denied","admitted","warned"],"a":1,"why":"He says it’s true → admitted + -ing."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#3', 'reported-speech', 'Reported Speech', l.id, 'error', '{"t":"error","parts":["Nora","said me","that the rumour","wasn’t true."],"wrong":1,"fix":"told me","full":"Nora told me that the rumour wasn’t true.","why":"tell + person."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#4', 'reported-speech', 'Reported Speech', l.id, 'rewrite', '{"t":"rewrite","q":"“I have seen the video,” Max said.","start":"Max said","a":["Max said he had seen the video","Max said that he had seen the video"],"why":"present perfect → past perfect."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#5', 'reported-speech', 'Reported Speech', l.id, 'mc', '{"t":"mc","q":"“Don’t touch my laptop!” → My brother ___ me not to touch his laptop.","options":["denied","warned","claimed"],"a":1,"why":"warn + person + not to + verb."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reported-speech#6', 'reported-speech', 'Reported Speech', l.id, 'gap', '{"t":"gap","q":"“I didn’t post it!” → She denied ___ (post) it.","a":["posting"],"why":"deny + -ing."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 18 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'emphatic-do#0', 'emphatic-do', 'Emphatic do / does / did', l.id, 'mc', '{"t":"mc","q":"You think I don’t like your music? I ___ like it!","options":["do","does","did"],"a":0,"why":"I + present → do."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 22 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'emphatic-do#1', 'emphatic-do', 'Emphatic do / does / did', l.id, 'gap', '{"t":"gap","q":"He forgot my birthday, but he ___ (send) me a message the next day.","a":["did send"],"why":"Past → did + base verb."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 22 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'emphatic-do#2', 'emphatic-do', 'Emphatic do / does / did', l.id, 'error', '{"t":"error","parts":["She","does knows","how to keep","a secret."],"wrong":1,"fix":"does know","full":"She does know how to keep a secret.","why":"does + base verb (no -s)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 22 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'emphatic-do#3', 'emphatic-do', 'Emphatic do / does / did', l.id, 'rewrite', '{"t":"rewrite","q":"I really tried to call you! (use emphatic did)","start":"I","a":["I did try to call you"],"why":"did + base verb: did try."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 22 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'emphatic-do#4', 'emphatic-do', 'Emphatic do / does / did', l.id, 'mc', '{"t":"mc","q":"Which sentence is correct?","options":["Max does love gaming.","Max does loves gaming.","Max do love gaming."],"a":0,"why":"he / she → does + base verb."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 22 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'emphatic-do#5', 'emphatic-do', 'Emphatic do / does / did', l.id, 'gap', '{"t":"gap","q":"My sister ___ (look) just like my mum — everyone says so!","a":["does look"],"why":"she + present → does + base verb."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 22 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'relative-prepositions#0', 'relative-prepositions', 'Relative Clauses with Prepositions', l.id, 'mc', '{"t":"mc","q":"She’s the teacher ___ I always talk to.","options":["who","to whom","to who"],"a":0,"why":"Preposition at the end (talk to) → who / that / nothing before the clause."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 25 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'relative-prepositions#1', 'relative-prepositions', 'Relative Clauses with Prepositions', l.id, 'mc', '{"t":"mc","q":"The friend ___ I shared my secret was very kind.","options":["with whom","with who","whom with"],"a":0,"why":"Formal: preposition + whom."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 25 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'relative-prepositions#2', 'relative-prepositions', 'Relative Clauses with Prepositions', l.id, 'error', '{"t":"error","parts":["That’s the podcast","about that","I was telling","you."],"wrong":1,"fix":"about which","full":"That’s the podcast about which I was telling you.","why":"No preposition before that → about which (or: the podcast I was telling you about)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 25 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'relative-prepositions#3', 'relative-prepositions', 'Relative Clauses with Prepositions', l.id, 'rewrite', '{"t":"rewrite","q":"The team for which I play has won again. (make it informal)","start":"The team","a":["The team I play for has won again","The team that I play for has won again","The team which I play for has won again"],"why":"Informal: preposition goes to the end."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 25 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'relative-prepositions#4', 'relative-prepositions', 'Relative Clauses with Prepositions', l.id, 'gap', '{"t":"gap","q":"This is the boy ___ whom I went to the concert.","a":["with"],"why":"go with someone → with whom."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 25 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'relative-prepositions#5', 'relative-prepositions', 'Relative Clauses with Prepositions', l.id, 'error', '{"t":"error","parts":["The app","on which","I spend hours","on","is free."],"wrong":3,"fix":"remove the second “on”","full":"The app on which I spend hours is free.","why":"The preposition is already before which — don’t repeat it."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 25 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'cleft-sentences#0', 'cleft-sentences', 'Cleft Sentences', l.id, 'mc', '{"t":"mc","q":"___ was Leo who found my phone.","options":["It","What","All"],"a":0,"why":"It-cleft: It was + person + who…"}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 28 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'cleft-sentences#1', 'cleft-sentences', 'Cleft Sentences', l.id, 'mc', '{"t":"mc","q":"___ I love about summer is sleeping late.","options":["What","It","That"],"a":0,"why":"What-cleft: What + subject + verb + is…"}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 28 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'cleft-sentences#2', 'cleft-sentences', 'Cleft Sentences', l.id, 'rewrite', '{"t":"rewrite","q":"Nora broke the window. (focus on Nora)","start":"It was","a":["It was Nora who broke the window","It was Nora that broke the window"],"why":"It was + FOCUS + who…"}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 28 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'cleft-sentences#3', 'cleft-sentences', 'Cleft Sentences', l.id, 'error', '{"t":"error","parts":["All","what I wanted","was","a quiet weekend."],"wrong":1,"fix":"I wanted","full":"All I wanted was a quiet weekend.","why":"No “what” after All."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 28 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'cleft-sentences#4', 'cleft-sentences', 'Cleft Sentences', l.id, 'rewrite', '{"t":"rewrite","q":"I need some sleep.","start":"What I","a":["What I need is some sleep","What I need is sleep"],"why":"What + I + need + is + FOCUS."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 28 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'cleft-sentences#5', 'cleft-sentences', 'Cleft Sentences', l.id, 'gap', '{"t":"gap","q":"It ___ my best friend who helped me last year.","a":["was"],"why":"Past situation → It was."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 28 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#0', 'nominalisation', 'Nominalisation', l.id, 'mc', '{"t":"mc","q":"The ___ of the city park took two years.","options":["transform","transformation","transforming"],"a":1,"why":"After “the … of” → a noun."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#1', 'nominalisation', 'Nominalisation', l.id, 'gap', '{"t":"gap","q":"achieve → ___","a":["achievement"],"why":"verb + -ment."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#2', 'nominalisation', 'Nominalisation', l.id, 'gap', '{"t":"gap","q":"aware → ___","a":["awareness"],"why":"adjective + -ness."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#3', 'nominalisation', 'Nominalisation', l.id, 'mc', '{"t":"mc","q":"Her ___ on stage was unforgettable.","options":["perform","performance","performment"],"a":1,"why":"perform → performance (-ance)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#4', 'nominalisation', 'Nominalisation', l.id, 'rewrite', '{"t":"rewrite","q":"She decided to quit, and this surprised everyone.","start":"Her decision","a":["Her decision to quit surprised everyone"],"why":"decide → decision: the action becomes the subject."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#5', 'nominalisation', 'Nominalisation', l.id, 'error', '{"t":"error","parts":["Everyone talks about","the popular","of the new","game."],"wrong":1,"fix":"the popularity","full":"Everyone talks about the popularity of the new game.","why":"popular → popularity (-ity)."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'nominalisation#6', 'nominalisation', 'Nominalisation', l.id, 'gap', '{"t":"gap","q":"curious → ___","a":["curiosity"],"why":"adjective + -ity (curious → curiosity)."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 32 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'advanced-conditionals#0', 'advanced-conditionals', 'Advanced Conditionals', l.id, 'mc', '{"t":"mc","q":"You can come with us ___ you don’t tell my parents.","options":["even if","as long as","unless"],"a":1,"why":"A strict condition → as long as."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 35 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'advanced-conditionals#1', 'advanced-conditionals', 'Advanced Conditionals', l.id, 'mc', '{"t":"mc","q":"___ he says sorry, I won’t forgive him this time.","options":["Even if","Provided that","As long as"],"a":0,"why":"The result won’t change → even if."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 35 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'advanced-conditionals#2', 'advanced-conditionals', 'Advanced Conditionals', l.id, 'gap', '{"t":"gap","q":"Provided that you ___ (finish) the project on time, you’ll get a good mark.","a":["finish"],"why":"Provided that + present simple (no will)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 35 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'advanced-conditionals#3', 'advanced-conditionals', 'Advanced Conditionals', l.id, 'error', '{"t":"error","parts":["As long as","you will practise","every day,","you’ll improve."],"wrong":1,"fix":"you practise","full":"As long as you practise every day, you’ll improve.","why":"No will after as long as."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 35 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'advanced-conditionals#4', 'advanced-conditionals', 'Advanced Conditionals', l.id, 'mc', '{"t":"mc","q":"___ you lost your phone on a trip — what would you do?","options":["Even if","Suppose","Provided"],"a":1,"why":"Imagine a situation → Suppose + past simple."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 35 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'advanced-conditionals#5', 'advanced-conditionals', 'Advanced Conditionals', l.id, 'rewrite', '{"t":"rewrite","q":"You can stay up late, but only if you do your chores first.","start":"As long as","a":["As long as you do your chores first, you can stay up late"],"why":"as long as = only if."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 35 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reduced-relatives#0', 'reduced-relatives', 'Reduced Relative Clauses', l.id, 'mc', '{"t":"mc","q":"The boy ___ the guitar is in my class.","options":["playing","played","is playing"],"a":0,"why":"He does the action → -ing."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 38 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reduced-relatives#1', 'reduced-relatives', 'Reduced Relative Clauses', l.id, 'mc', '{"t":"mc","q":"The cake ___ by my grandma was delicious.","options":["making","made","is made"],"a":1,"why":"The cake was made → V3."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 38 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reduced-relatives#2', 'reduced-relatives', 'Reduced Relative Clauses', l.id, 'rewrite', '{"t":"rewrite","q":"The video that was posted last night has 10k views.","start":"The video","a":["The video posted last night has 10k views"],"why":"Passive → remove that was, keep V3."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 38 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reduced-relatives#3', 'reduced-relatives', 'Reduced Relative Clauses', l.id, 'error', '{"t":"error","parts":["The students","took part","in the contest","got medals."],"wrong":1,"fix":"taking part","full":"The students taking part in the contest got medals.","why":"Active → -ing."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 38 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reduced-relatives#4', 'reduced-relatives', 'Reduced Relative Clauses', l.id, 'gap', '{"t":"gap","q":"Anyone ___ (want) tickets should message me.","a":["wanting"],"why":"who want → wanting."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 38 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'reduced-relatives#5', 'reduced-relatives', 'Reduced Relative Clauses', l.id, 'rewrite', '{"t":"rewrite","q":"The girl who is dancing on stage is my best friend.","start":"The girl","a":["The girl dancing on stage is my best friend"],"why":"Active → remove who is, keep -ing."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 38 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'participle-clauses#0', 'participle-clauses', 'Participle Clauses', l.id, 'mc', '{"t":"mc","q":"___ that I was late, I ran to the bus stop.","options":["Realising","Realised","Having realise"],"a":0,"why":"Reason / same time, active → -ing."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 42 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'participle-clauses#1', 'participle-clauses', 'Participle Clauses', l.id, 'mc', '{"t":"mc","q":"___ his homework, Leo went to play football.","options":["Having finished","Finished","Having finish"],"a":0,"why":"Completed before the next action → Having + V3."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 42 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'participle-clauses#2', 'participle-clauses', 'Participle Clauses', l.id, 'mc', '{"t":"mc","q":"___ by her friends, Mia felt more confident.","options":["Supporting","Supported","Having support"],"a":1,"why":"Mia was supported → passive → V3."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 42 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'participle-clauses#3', 'participle-clauses', 'Participle Clauses', l.id, 'rewrite', '{"t":"rewrite","q":"Because I didn’t know the answer, I stayed quiet.","start":"Not","a":["Not knowing the answer, I stayed quiet"],"why":"Negative reason → Not + V-ing."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 42 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'participle-clauses#4', 'participle-clauses', 'Participle Clauses', l.id, 'error', '{"t":"error","parts":["Having","eat","dinner,","we watched a film."],"wrong":1,"fix":"eaten","full":"Having eaten dinner, we watched a film.","why":"having + V3 (eaten)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 42 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'participle-clauses#5', 'participle-clauses', 'Participle Clauses', l.id, 'gap', '{"t":"gap","q":"___ (write) by a 15-year-old, the book became a bestseller.","a":["Written"],"why":"The book was written → V3."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 42 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'but-for#0', 'but-for', 'Third Conditional with “But for”', l.id, 'mc', '{"t":"mc","q":"___ my coach, I would have quit the team.","options":["But for","But if","Even"],"a":0,"why":"But for + noun → would have + V3."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 45 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'but-for#1', 'but-for', 'Third Conditional with “But for”', l.id, 'gap', '{"t":"gap","q":"But for the traffic jam, we ___ (arrive) on time.","a":["would have arrived"],"why":"Past result → would have + V3."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 45 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'but-for#2', 'but-for', 'Third Conditional with “But for”', l.id, 'mc', '{"t":"mc","q":"___ it not been for her advice, I would have made a big mistake.","options":["Had","If","Has"],"a":0,"why":"Had it not been for… (inversion)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 45 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'but-for#3', 'but-for', 'Third Conditional with “But for”', l.id, 'rewrite', '{"t":"rewrite","q":"If you hadn’t helped me, I would have failed.","start":"But for","a":["But for your help, I would have failed","But for you, I would have failed"],"why":"But for + noun (your help)."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 45 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'but-for#4', 'but-for', 'Third Conditional with “But for”', l.id, 'error', '{"t":"error","parts":["But for","you warned me,","I would have","missed the bus."],"wrong":1,"fix":"your warning","full":"But for your warning, I would have missed the bus.","why":"After but for → a noun, not a clause."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 45 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'but-for#5', 'but-for', 'Third Conditional with “But for”', l.id, 'gap', '{"t":"gap","q":"If it ___ been for the storm, the concert would have gone ahead.","a":["hadn’t","had not"],"why":"If it hadn’t been for…"}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 45 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'concessive-clauses#0', 'concessive-clauses', 'Concessive Clauses', l.id, 'mc', '{"t":"mc","q":"___ the bad weather, the match went ahead.","options":["Although","Despite","However"],"a":1,"why":"A noun follows → despite."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 48 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'concessive-clauses#1', 'concessive-clauses', 'Concessive Clauses', l.id, 'mc', '{"t":"mc","q":"___ she was scared, she jumped into the pool.","options":["Despite","In spite of","Although"],"a":2,"why":"A full clause follows (she was scared) → although."}'::jsonb, 1
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 48 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'concessive-clauses#2', 'concessive-clauses', 'Concessive Clauses', l.id, 'gap', '{"t":"gap","q":"In spite of ___ (be) the youngest, she won.","a":["being"],"why":"In spite of + -ing."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 48 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'concessive-clauses#3', 'concessive-clauses', 'Concessive Clauses', l.id, 'error', '{"t":"error","parts":["Although","I studied a lot,","but","I failed the test."],"wrong":2,"fix":"remove “but”","full":"Although I studied a lot, I failed the test.","why":"Don’t use although and but together."}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 48 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'concessive-clauses#4', 'concessive-clauses', 'Concessive Clauses', l.id, 'rewrite', '{"t":"rewrite","q":"Although he was injured, he played the final.","start":"Despite","a":["Despite being injured, he played the final","Despite his injury, he played the final","Despite the fact that he was injured, he played the final"],"why":"Despite + -ing / noun / the fact that…"}'::jsonb, 2
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 48 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;
insert into public.ak_grammar_items(course_id, code, topic_code, topic_title, lesson_id, item_type, item, difficulty)
select c.id, 'concessive-clauses#5', 'concessive-clauses', 'Concessive Clauses', l.id, 'mc', '{"t":"mc","q":"The game was really expensive. ___, I bought it.","options":["Despite","Although","Nevertheless"],"a":2,"why":"A new sentence after a full stop → Nevertheless / However."}'::jsonb, 3
  from public.ak_courses c left join public.ak_lessons l on l.course_id = c.id and l.number = 48 where c.code = 'advanced-kids-2'
on conflict (code) do update set topic_title = excluded.topic_title, lesson_id = excluded.lesson_id, item_type = excluded.item_type,
  item = excluded.item, difficulty = excluded.difficulty;

-- групи 633 і 645 для вже зареєстрованих викладачів (ідемпотентно, без перезапису змін)
select ak_private.seed_initial_groups(id) from public.ak_teachers;
commit;
-- підсумок: 51 уроків, 183 слів/виразів, 93 граматичних завдань
