-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · PLATFORM UPDATE · MIGRATION 001 — SCHEMA
--  Групи, учні, розклад, прогрес курсу, сесії уроків, відвідуваність,
--  результати, практика, словник, досягнення, нотатки, доступ, аудит.
--
--  Виконати в Supabase → SQL Editor (файли по черзі: 001, 002, 003, 004).
--  Міграція ЛИШЕ ДОДАЄ об'єкти (create … if not exists). Наявна таблиця
--  lesson_answers (live-режим уроків) не змінюється. Повторний запуск безпечний.
--  Перед запуском на робочій базі: Database → Backups (або pg_dump) — див. docs/PLATFORM-SETUP.md.
-- ═══════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto with schema extensions;
create schema if not exists ak_private;          -- внутрішні функції, недоступні через API
revoke all on schema ak_private from public;
grant usage on schema ak_private to authenticated, anon, service_role;

-- ───────────────────────── допоміжне: updated_at ─────────────────────────
create or replace function ak_private.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

-- ═════════════════════════════ 1. TEACHERS ═════════════════════════════
create table if not exists public.ak_teachers (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid not null unique references auth.users(id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 1 and 60),
  role          text not null default 'teacher' check (role in ('teacher','admin')),   -- розширюється в майбутньому
  status        text not null default 'active' check (status in ('active','disabled')),
  settings      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ═════════════════════════════ 2. COURSES / 8. UNITS / 7. LESSONS ═════════
create table if not exists public.ak_courses (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[a-z0-9-]{2,40}$'),
  title       text not null check (char_length(title) between 1 and 80),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.ak_units (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.ak_courses(id) on delete cascade,
  number      int  not null check (number between 1 and 99),
  title       text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (course_id, number)
);

create table if not exists public.ak_lessons (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid not null references public.ak_courses(id) on delete cascade,
  unit_id       uuid references public.ak_units(id) on delete set null,
  number        int  not null check (number between 1 and 999),
  code          text not null check (code ~ '^L[0-9]{2,3}$'),          -- стабільний код: L01, L37 …
  title         text not null,
  lesson_type   text not null default 'vocab' check (lesson_type in ('vocab','grammar','revision','unit-revision','course-review','other')),
  is_published  boolean not null default true,
  page_url      text,                                  -- відносний шлях до сторінки уроку (якщо є)
  sections      text[] not null default '{}',          -- warmup, vocab, reading, listening, grammar, speaking
  meta          jsonb not null default '{}'::jsonb,     -- reviews:[a,b], integration: 'engine'|'config'|'compatible'
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (course_id, number),
  unique (course_id, code)
);
create index if not exists ak_lessons_unit_idx on public.ak_lessons(unit_id);

-- ═════════════════════════════ 3. GROUPS / 4. SCHEDULES / 21. SETTINGS ════
create table if not exists public.ak_groups (
  id                     uuid primary key default gen_random_uuid(),
  teacher_id             uuid not null references public.ak_teachers(id) on delete cascade,
  course_id              uuid not null references public.ak_courses(id),
  number                 text not null check (char_length(number) between 1 and 40),   -- відображуване: «633»
  color                  text not null default '#A78BFA' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  timezone               text not null default 'Europe/Kyiv',
  lesson_duration_min    int  not null default 60 check (lesson_duration_min between 10 and 240),
  status                 text not null default 'active' check (status in ('active','archived')),
  starting_lesson_id     uuid references public.ak_lessons(id) on delete set null,
  manual_next_lesson_id  uuid references public.ak_lessons(id) on delete set null,
  notes                  text check (char_length(notes) <= 4000),
  archived_at            timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  unique (teacher_id, number)
);
create index if not exists ak_groups_teacher_idx on public.ak_groups(teacher_id, status);

create table if not exists public.ak_group_schedules (
  id            uuid primary key default gen_random_uuid(),
  group_id      uuid not null references public.ak_groups(id) on delete cascade,
  weekday       smallint not null check (weekday between 1 and 7),       -- ISO: 1 = Monday … 7 = Sunday
  start_time    time not null,
  duration_min  int  not null default 60 check (duration_min between 10 and 240),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (group_id, weekday, start_time)
);

create table if not exists public.ak_group_settings (
  id                         uuid primary key default gen_random_uuid(),
  group_id                   uuid not null unique references public.ak_groups(id) on delete cascade,
  teacher_setup              jsonb not null default '{}'::jsonb,   -- preset, multipliers, timers, wheel, order…
  remember_setup             boolean not null default true,
  access_mode                text not null default 'auto' check (access_mode in ('auto','unlock_all','custom')),
  auto_unlock_completed      boolean not null default true,
  allow_current_practice     boolean not null default false,
  show_listening_transcript  boolean not null default true,
  classroom_evaluation       boolean not null default true,
  gamification_enabled       boolean not null default true,
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);

-- ═════════════════════════════ 5. STUDENTS / 6. GROUP MEMBERS ═════════════
create table if not exists public.ak_students (
  id            uuid primary key default gen_random_uuid(),
  teacher_id    uuid not null references public.ak_teachers(id) on delete cascade,
  name          text not null check (char_length(btrim(name)) between 1 and 40),
  display_name  text check (display_name is null or char_length(btrim(display_name)) between 1 and 40),
  avatar        text not null default '🙂' check (char_length(avatar) <= 16),
  status        text not null default 'active' check (status in ('active','archived')),
  join_date     date not null default current_date,
  notes         text check (char_length(notes) <= 4000),          -- приватне, лише викладач
  archived_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists ak_students_teacher_idx on public.ak_students(teacher_id, status);

create table if not exists public.ak_group_members (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.ak_groups(id) on delete cascade,
  student_id  uuid not null references public.ak_students(id) on delete cascade,
  joined_on   date not null default current_date,
  left_on     date,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (left_on is null or left_on >= joined_on)
);
-- один учень — одна АКТИВНА група; історія належності зберігається
create unique index if not exists ak_group_members_one_active on public.ak_group_members(student_id) where left_on is null;
create index if not exists ak_group_members_group_idx on public.ak_group_members(group_id) where left_on is null;

-- ═════════════════════════════ 9. GROUP LESSON PROGRESS / 24. HISTORY ═════
create table if not exists public.ak_group_lesson_progress (
  id               uuid primary key default gen_random_uuid(),
  group_id         uuid not null references public.ak_groups(id) on delete cascade,
  lesson_id        uuid not null references public.ak_lessons(id) on delete cascade,
  status           text not null default 'not_started' check (status in ('not_started','in_progress','completed','skipped')),
  needs_revision   boolean not null default false,          -- окрема ознака: Completed + Needs Revision
  completed_on     date,                                    -- null = дата невідома (історичний імпорт)
  source           text not null default 'manual' check (source in ('manual','bulk_import','lesson_completion','lesson_session','teacher_correction')),
  updated_by       uuid references public.ak_teachers(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (group_id, lesson_id)
);
create index if not exists ak_glp_group_idx on public.ak_group_lesson_progress(group_id, status);

create table if not exists public.ak_progress_history (
  id                  uuid primary key default gen_random_uuid(),
  group_id            uuid not null references public.ak_groups(id) on delete cascade,
  lesson_id           uuid not null references public.ak_lessons(id) on delete cascade,
  batch_id            uuid not null,
  old_status          text, new_status text not null,
  old_needs_revision  boolean, new_needs_revision boolean not null,
  old_completed_on    date, new_completed_on date,
  source              text not null,
  undone              boolean not null default false,
  changed_by          uuid references public.ak_teachers(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists ak_ph_group_idx on public.ak_progress_history(group_id, created_at desc);
create index if not exists ak_ph_batch_idx on public.ak_progress_history(batch_id);

-- ═════════════════════════════ 10. LESSON SESSIONS ═════════════════════════
create table if not exists public.ak_lesson_sessions (
  id                      uuid primary key default gen_random_uuid(),
  client_id               uuid not null unique,                 -- захист від дубля при повторному надсиланні
  teacher_id              uuid not null references public.ak_teachers(id) on delete cascade,
  group_id                uuid references public.ak_groups(id) on delete set null,   -- null = Quick Session
  lesson_id               uuid not null references public.ak_lessons(id) on delete cascade,
  status                  text not null default 'active' check (status in ('active','paused','finished','abandoned')),
  started_at              timestamptz not null default now(),
  finished_at             timestamptz,
  last_class_date         date not null default current_date,
  class_dates             date[] not null default array[current_date],
  active_students         jsonb not null default '[]'::jsonb,   -- [{student_id|guest_id,name,present,status}]
  current_screen          text,
  current_section         text,
  current_task            text,
  completed_tasks         jsonb not null default '[]'::jsonb,
  skipped_tasks           jsonb not null default '[]'::jsonb,
  selected_task_ids       jsonb not null default '[]'::jsonb,
  task_order              jsonb not null default '[]'::jsonb,
  student_turn_order      jsonb not null default '[]'::jsonb,
  participation_data      jsonb not null default '{}'::jsonb,
  teacher_setup_settings  jsonb not null default '{}'::jsonb,
  remaining_timer_state   jsonb not null default '{}'::jsonb,
  session_progress        numeric(5,2) not null default 0 check (session_progress between 0 and 100),
  lesson_state            jsonb,                                 -- повний внутрішній стан сторінки уроку (resume)
  lesson_state_key        text,
  summary                 jsonb not null default '{}'::jsonb,
  rev                     int not null default 0,                -- оптимістичне блокування
  restarted_from          uuid references public.ak_lesson_sessions(id) on delete set null,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create index if not exists ak_ls_group_idx on public.ak_lesson_sessions(group_id, status, updated_at desc);
create index if not exists ak_ls_teacher_idx on public.ak_lesson_sessions(teacher_id, updated_at desc);

-- ═════════════════════════════ 11. ATTENDANCE ═════════════════════════════
create table if not exists public.ak_attendance (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.ak_lesson_sessions(id) on delete cascade,
  group_id    uuid references public.ak_groups(id) on delete set null,
  student_id  uuid not null references public.ak_students(id) on delete cascade,
  class_date  date not null,
  status      text not null check (status in ('present','absent','late','excused')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (session_id, student_id, class_date)
);
create index if not exists ak_att_group_date_idx on public.ak_attendance(group_id, class_date);
create index if not exists ak_att_student_idx on public.ak_attendance(student_id, class_date);

-- ═════════════════════════════ 12. CLASSROOM RESULTS ═══════════════════════
create table if not exists public.ak_classroom_results (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null unique,
  session_id  uuid not null references public.ak_lesson_sessions(id) on delete cascade,
  lesson_id   uuid not null references public.ak_lessons(id) on delete cascade,
  student_id  uuid not null references public.ak_students(id) on delete cascade,
  task_id     text not null check (char_length(task_id) <= 80),
  task_type   text not null default 'other' check (task_type in ('warmup','vocab','reading','listening','grammar','speaking','game','other')),
  result      text not null check (result in ('correct','with_help','incorrect','skipped','not_assessed')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists ak_cr_student_idx on public.ak_classroom_results(student_id, created_at);
create index if not exists ak_cr_session_idx on public.ak_classroom_results(session_id);

-- ═════════════════════════════ 16. VOCABULARY ITEMS + GRAMMAR ITEMS ════════
create table if not exists public.ak_vocabulary_items (
  id                     uuid primary key default gen_random_uuid(),
  course_id              uuid not null references public.ak_courses(id) on delete cascade,
  code                   text not null unique,                  -- u1-l1-authentic (як у study/data)
  word                   text not null,
  word_type              text not null default 'word',
  translation            text not null default '',
  definition             text not null default '',
  example                text not null default '',
  lesson_id              uuid references public.ak_lessons(id) on delete set null,
  unit_id                uuid references public.ak_units(id) on delete set null,
  pronunciation          text,
  audio_url              text,
  accepted_answers       text[] not null default '{}',          -- варіанти написання англійською
  accepted_translations  text[] not null default '{}',          -- варіанти перекладу
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists ak_vi_lesson_idx on public.ak_vocabulary_items(lesson_id);

create table if not exists public.ak_grammar_items (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.ak_courses(id) on delete cascade,
  code         text not null unique,                    -- perfect-tenses#3
  topic_code   text not null,
  topic_title  text not null,
  lesson_id    uuid references public.ak_lessons(id) on delete set null,
  item_type    text not null check (item_type in ('mc','gap','rewrite','error','order')),
  item         jsonb not null,                          -- питання + відповіді + пояснення
  difficulty   smallint not null default 2 check (difficulty between 1 and 3),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists ak_gi_lesson_idx on public.ak_grammar_items(lesson_id);

-- ═════════════════════════════ 13. STUDENT LESSON PROGRESS (практика) ══════
create table if not exists public.ak_student_lesson_progress (
  id                 uuid primary key default gen_random_uuid(),
  student_id         uuid not null references public.ak_students(id) on delete cascade,
  lesson_id          uuid not null references public.ak_lessons(id) on delete cascade,
  practice_sessions  int not null default 0,
  answers            int not null default 0,
  correct            int not null default 0,
  best_accuracy      numeric(5,2),
  last_practised_at  timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (student_id, lesson_id)
);

-- ═════════════════════════════ 14. PRACTICE SESSIONS / 15. ATTEMPTS ════════
create table if not exists public.ak_practice_sessions (
  id             uuid primary key default gen_random_uuid(),
  client_id      uuid not null unique,
  student_id     uuid not null references public.ak_students(id) on delete cascade,
  kind           text not null check (kind in ('vocabulary','grammar','listening','mistakes','review','mixed')),
  exercise       text,
  scope          jsonb not null default '{}'::jsonb,       -- {lesson_id} | {unit} | {all:true} | {due:true}
  lesson_id      uuid references public.ak_lessons(id) on delete set null,
  planned_count  int not null default 10 check (planned_count between 1 and 100),
  answered       int not null default 0,
  correct        int not null default 0,
  xp_awarded     int not null default 0,
  status         text not null default 'active' check (status in ('active','finished','abandoned')),
  started_at     timestamptz not null default now(),
  finished_at    timestamptz,
  duration_sec   int,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists ak_ps_student_idx on public.ak_practice_sessions(student_id, started_at desc);

create table if not exists public.ak_practice_attempts (
  id                  uuid primary key default gen_random_uuid(),
  client_id           uuid not null unique,
  session_id          uuid not null references public.ak_practice_sessions(id) on delete cascade,
  student_id          uuid not null references public.ak_students(id) on delete cascade,
  item_type           text not null check (item_type in ('vocab','grammar')),
  vocabulary_item_id  uuid references public.ak_vocabulary_items(id) on delete cascade,
  grammar_item_id     uuid references public.ak_grammar_items(id) on delete cascade,
  exercise            text not null,
  answer              text check (char_length(answer) <= 400),
  is_correct          boolean not null,
  self_assessed       boolean not null default false,
  xp                  int not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check ((item_type = 'vocab' and vocabulary_item_id is not null) or (item_type = 'grammar' and grammar_item_id is not null))
);
create index if not exists ak_pa_student_idx on public.ak_practice_attempts(student_id, created_at desc);
create index if not exists ak_pa_session_idx on public.ak_practice_attempts(session_id);

-- ═════════════════════════════ 17. VOCABULARY PROGRESS / 18. GRAMMAR ═══════
create table if not exists public.ak_vocabulary_progress (
  id                    uuid primary key default gen_random_uuid(),
  student_id            uuid not null references public.ak_students(id) on delete cascade,
  vocabulary_item_id    uuid not null references public.ak_vocabulary_items(id) on delete cascade,
  total_attempts        int not null default 0,
  correct_attempts      int not null default 0,
  incorrect_attempts    int not null default 0,
  consecutive_correct   int not null default 0,
  distinct_days         int not null default 0,
  last_practised_at     timestamptz,
  last_practised_day    date,
  last_level_up_day     date,
  next_review_at        timestamptz,
  review_interval_days  int not null default 0,
  mastery_level         smallint not null default 0 check (mastery_level between 0 and 5),
  current_accuracy      numeric(5,2),
  status                text not null default 'new' check (status in ('new','learning','needs_practice','difficult','mastered')),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (student_id, vocabulary_item_id)
);
create index if not exists ak_vp_due_idx on public.ak_vocabulary_progress(student_id, next_review_at);

create table if not exists public.ak_grammar_progress (
  id                 uuid primary key default gen_random_uuid(),
  student_id         uuid not null references public.ak_students(id) on delete cascade,
  topic_code         text not null,
  lesson_id          uuid references public.ak_lessons(id) on delete set null,
  attempts           int not null default 0,
  correct            int not null default 0,
  last_practised_at  timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (student_id, topic_code)
);

-- My Mistakes (розширення розділу 18 ТЗ)
create table if not exists public.ak_student_mistakes (
  id               uuid primary key default gen_random_uuid(),
  student_id       uuid not null references public.ak_students(id) on delete cascade,
  item_type        text not null check (item_type in ('vocab','grammar')),
  item_id          uuid not null,
  exercise         text not null,
  question         text not null,
  student_answer   text,
  correct_answer   text not null,
  explanation      text,
  lesson_id        uuid references public.ak_lessons(id) on delete set null,
  topic            text,
  wrong_count      int not null default 1,
  right_after      int not null default 0,         -- правильних відповідей після останньої помилки
  status           text not null default 'active' check (status in ('active','improving','resolved')),
  last_wrong_at    timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (student_id, item_type, item_id, exercise)
);
create index if not exists ak_sm_student_idx on public.ak_student_mistakes(student_id, status);

-- ═════════════════════════════ 19. ACHIEVEMENTS + XP ══════════════════════
create table if not exists public.ak_student_achievements (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.ak_students(id) on delete cascade,
  code        text not null,
  earned_at   timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (student_id, code)
);

create table if not exists public.ak_xp_events (                      -- журнал XP: кожна подія один раз
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.ak_students(id) on delete cascade,
  source_type  text not null,                      -- attempt | session_bonus | achievement | daily_challenge
  source_id    text not null,
  amount       int not null check (amount between 0 and 500),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (student_id, source_type, source_id)
);
create index if not exists ak_xp_student_idx on public.ak_xp_events(student_id, created_at);

-- ═════════════════════════════ 20. TEACHER NOTES ═════════════════════════
create table if not exists public.ak_teacher_notes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.ak_teachers(id) on delete cascade,
  student_id  uuid references public.ak_students(id) on delete cascade,
  group_id    uuid references public.ak_groups(id) on delete cascade,
  session_id  uuid references public.ak_lesson_sessions(id) on delete set null,
  category    text not null default 'general' check (category in ('general','strengths','improvement','speaking','vocabulary','grammar','participation','homework','comments','lesson','report')),
  body        text not null check (char_length(body) between 1 and 8000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists ak_tn_student_idx on public.ak_teacher_notes(student_id, created_at desc);

-- ═════════════════════════════ 22. STUDENT ACCESS (посилання + пристрої) ═══
create table if not exists public.ak_student_access (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.ak_students(id) on delete cascade,
  kind          text not null check (kind in ('activation','device')),
  token_hash    text not null unique,                 -- sha256(токена); сам токен НЕ зберігається
  expires_at    timestamptz not null,
  used_at       timestamptz,
  revoked_at    timestamptz,
  shared_device boolean not null default false,
  device_label  text check (char_length(device_label) <= 60),
  activated_by  uuid references public.ak_student_access(id) on delete set null,
  last_seen_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists ak_sa_student_idx on public.ak_student_access(student_id, kind);

-- ═════════════════════════════ 23. LESSON ACCESS (ручні винятки) ═══════════
create table if not exists public.ak_lesson_access (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.ak_groups(id) on delete cascade,
  lesson_id   uuid not null references public.ak_lessons(id) on delete cascade,
  access      text not null check (access in ('locked','practice','full','teacher')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (group_id, lesson_id)
);

-- ═════════════════════════════ 25. AUDIT LOGS ════════════════════════════
create table if not exists public.ak_audit_logs (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid references public.ak_teachers(id) on delete set null,
  actor       text not null default 'teacher',     -- teacher | student | system
  action      text not null,
  entity      text not null,
  entity_id   uuid,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists ak_al_teacher_idx on public.ak_audit_logs(teacher_id, created_at desc);

-- службова таблиця для rate limiting (активація, вхід)
create table if not exists ak_private.rate_limits (
  key           text primary key,
  window_start  timestamptz not null default now(),
  hits          int not null default 0
);

-- ───────────────────────── тригери updated_at ─────────────────────────
do $$
declare t text;
begin
  foreach t in array array['ak_teachers','ak_courses','ak_units','ak_lessons','ak_groups','ak_group_schedules','ak_group_settings','ak_students',
    'ak_group_members','ak_group_lesson_progress','ak_progress_history','ak_lesson_sessions','ak_attendance','ak_classroom_results',
    'ak_vocabulary_items','ak_grammar_items','ak_student_lesson_progress','ak_practice_sessions','ak_practice_attempts',
    'ak_vocabulary_progress','ak_grammar_progress','ak_student_mistakes','ak_student_achievements','ak_xp_events','ak_teacher_notes',
    'ak_student_access','ak_lesson_access','ak_audit_logs']
  loop
    execute format('drop trigger if exists trg_touch on public.%I', t);
    execute format('create trigger trg_touch before update on public.%I for each row execute function ak_private.touch_updated_at()', t);
  end loop;
end $$;
