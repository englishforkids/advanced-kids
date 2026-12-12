-- Advanced Kids 2.0 · крок 2 · джерело: supabase/migrations/20261212000100_platform_schema.sql (частина 2 з 2)
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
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
