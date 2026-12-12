-- ТЕСТ СПІВІСНУВАННЯ: імітуємо таблиці й функції інших застосунків у тому ж проєкті
-- (саме ті конфлікти, які показала перевірка: grammar_progress, lesson_access, teacher_notes, teacher_notes_touch)
create table public.grammar_progress (id serial primary key, owner uuid, note text);
create table public.lesson_access   (id serial primary key, owner uuid, note text);
create table public.teacher_notes   (id serial primary key, owner uuid, body text, updated_at timestamptz);
create table public.students        (id serial primary key, owner uuid, name text);
create table public.groups          (id serial primary key, owner uuid, title text);
create or replace function public.teacher_notes_touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
create trigger t_touch before update on public.teacher_notes for each row execute function public.teacher_notes_touch();
create index students_teacher_idx on public.students(owner);
do $$ declare t text; begin
  foreach t in array array['grammar_progress','lesson_access','teacher_notes','students','groups'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy other_app_policy on public.%I for all to anon, authenticated using (true) with check (true)', t);
    execute format('grant all on public.%I to anon, authenticated', t);
  end loop; end $$;
insert into public.teacher_notes(owner, body) values (gen_random_uuid(), 'other app note');
