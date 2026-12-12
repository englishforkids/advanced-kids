-- Advanced Kids 2.0 · крок 3 · джерело: supabase/migrations/20261212000200_security_rls.sql
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · MIGRATION 002 — РОЛІ, ROW LEVEL SECURITY, АУДИТ
--
--  Модель доступу
--   • teacher — користувач Supabase Auth, для якого є рядок у public.ak_teachers.
--     Роль НЕ можна призначити собі з браузера: рядок створює лише
--     ak_private.grant_teacher(), яку виконує власник проєкту в SQL Editor.
--   • student — НЕ користувач Supabase Auth. Учень має device-токен
--     (отримує після активації персонального посилання). Таблиці учням
--     напряму НЕ доступні: усе читання й запис — через RPC-функції
--     student_* (migration 004), які перевіряють токен на сервері.
--   • anon — без жодної політики на таблицях → доступ заборонено.
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────── хто я? ─────────────────────────
create or replace function ak_private.teacher_id() returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select t.id from public.ak_teachers t where t.auth_user_id = auth.uid() and t.status = 'active' limit 1
$$;

create or replace function ak_private.owns_group(p_group uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.ak_groups g where g.id = p_group and g.teacher_id = ak_private.teacher_id())
$$;

create or replace function ak_private.owns_student(p_student uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.ak_students s where s.id = p_student and s.teacher_id = ak_private.teacher_id())
$$;

create or replace function ak_private.owns_session(p_session uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.ak_lesson_sessions s where s.id = p_session and s.teacher_id = ak_private.teacher_id())
$$;

create or replace function ak_private.require_teacher() returns uuid
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v uuid := ak_private.teacher_id();
begin
  if v is null then raise exception 'teacher access required' using errcode = '42501'; end if;
  return v;
end $$;

-- публічна (для UI): чи я викладач?
create or replace function public.ak_whoami() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    (select jsonb_build_object('role', t.role, 'teacher_id', t.id, 'display_name', t.display_name, 'settings', t.settings)
       from public.ak_teachers t where t.auth_user_id = auth.uid() and t.status = 'active'),
    jsonb_build_object('role', case when auth.uid() is null then 'anon' else 'none' end))
$$;
revoke all on function public.ak_whoami() from public;
grant execute on function public.ak_whoami() to authenticated, anon;

-- ───────────────────────── призначення ролі (ТІЛЬКИ SQL Editor) ─────────────
create or replace function ak_private.grant_teacher(p_email text, p_display_name text default 'Teacher') returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_uid uuid; v_tid uuid;
begin
  select id into v_uid from auth.users where lower(email) = lower(btrim(p_email));
  if v_uid is null then raise exception 'Користувача % не знайдено в Authentication → Users', p_email; end if;
  insert into public.ak_teachers(auth_user_id, display_name) values (v_uid, p_display_name)
  on conflict (auth_user_id) do update set status = 'active'
  returning id into v_tid;
  perform ak_private.seed_initial_groups(v_tid);
  return v_tid;
end $$;
revoke all on function ak_private.grant_teacher(text, text) from public, anon, authenticated;

-- ═════════════════════════════ RLS ═════════════════════════════
do $$
declare t text;
begin
  foreach t in array array['ak_teachers','ak_courses','ak_units','ak_lessons','ak_groups','ak_group_schedules','ak_group_settings','ak_students',
    'ak_group_members','ak_group_lesson_progress','ak_progress_history','ak_lesson_sessions','ak_attendance','ak_classroom_results',
    'ak_vocabulary_items','ak_grammar_items','ak_student_lesson_progress','ak_practice_sessions','ak_practice_attempts',
    'ak_vocabulary_progress','ak_grammar_progress','ak_student_mistakes','ak_student_achievements','ak_xp_events','ak_teacher_notes',
    'ak_student_access','ak_lesson_access','ak_audit_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
alter table ak_private.rate_limits enable row level security;
revoke all on ak_private.rate_limits from public, anon, authenticated;

-- допоміжний макрос: видалити всі старі політики таблиці (ідемпотентність)
create or replace function ak_private.drop_policies(p_table text) returns void language plpgsql as $$
declare r record;
begin
  for r in select policyname from pg_policies where schemaname = 'public' and tablename = p_table loop
    execute format('drop policy %I on public.%I', r.policyname, p_table);
  end loop;
end $$;

-- teachers: бачу та редагую лише себе; INSERT/DELETE з браузера заборонені
select ak_private.drop_policies('ak_teachers');
create policy teachers_select on public.ak_teachers for select to authenticated using (auth_user_id = auth.uid());
create policy teachers_update on public.ak_teachers for update to authenticated
  using (auth_user_id = auth.uid()) with check (auth_user_id = auth.uid());
-- роль і статус не можна змінити навіть самому собі:
revoke update on public.ak_teachers from authenticated;
grant update (display_name, settings) on public.ak_teachers to authenticated;

-- курс, юніти, уроки, контент: читає будь-який викладач; змінює теж викладач (синхронізація карти курсу)
do $$
declare t text;
begin
  foreach t in array array['ak_courses','ak_units','ak_lessons','ak_vocabulary_items','ak_grammar_items'] loop
    perform ak_private.drop_policies(t);
    execute format('create policy %I on public.%I for select to authenticated using (ak_private.teacher_id() is not null)', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (ak_private.teacher_id() is not null)', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (ak_private.teacher_id() is not null) with check (ak_private.teacher_id() is not null)', t || '_update', t);
  end loop;
end $$;
-- видаляти уроки/контент з браузера не можна (стабільні ID → прогрес не губиться)
revoke delete on public.ak_courses, public.ak_units, public.ak_lessons, public.ak_vocabulary_items, public.ak_grammar_items from authenticated;

-- таблиці з прямим teacher_id
do $$
declare t text;
begin
  foreach t in array array['ak_groups','ak_students','ak_lesson_sessions','ak_teacher_notes'] loop
    perform ak_private.drop_policies(t);
    execute format('create policy %I on public.%I for all to authenticated using (teacher_id = ak_private.teacher_id()) with check (teacher_id = ak_private.teacher_id())', t || '_owner', t);
  end loop;
end $$;

-- таблиці, що належать групі
do $$
declare t text;
begin
  foreach t in array array['ak_group_schedules','ak_group_settings','ak_group_lesson_progress','ak_progress_history','ak_lesson_access'] loop
    perform ak_private.drop_policies(t);
    execute format('create policy %I on public.%I for all to authenticated using (ak_private.owns_group(group_id)) with check (ak_private.owns_group(group_id))', t || '_owner', t);
  end loop;
end $$;

-- group_members: і група, і учень мають належати викладачу (не можна «вкрасти» чужого учня)
select ak_private.drop_policies('ak_group_members');
create policy group_members_owner on public.ak_group_members for all to authenticated
  using (ak_private.owns_group(group_id) and ak_private.owns_student(student_id))
  with check (ak_private.owns_group(group_id) and ak_private.owns_student(student_id));

-- attendance / classroom_results: через сесію викладача + учень викладача
select ak_private.drop_policies('ak_attendance');
create policy attendance_owner on public.ak_attendance for all to authenticated
  using (ak_private.owns_session(session_id)) with check (ak_private.owns_session(session_id) and ak_private.owns_student(student_id));
select ak_private.drop_policies('ak_classroom_results');
create policy classroom_results_owner on public.ak_classroom_results for all to authenticated
  using (ak_private.owns_session(session_id)) with check (ak_private.owns_session(session_id) and ak_private.owns_student(student_id));

-- дані практики учня: викладач лише ЧИТАЄ (пише сервер через student_* RPC)
do $$
declare t text;
begin
  foreach t in array array['ak_student_lesson_progress','ak_practice_sessions','ak_practice_attempts','ak_vocabulary_progress',
                           'ak_grammar_progress','ak_student_mistakes','ak_student_achievements','ak_xp_events'] loop
    perform ak_private.drop_policies(t);
    execute format('create policy %I on public.%I for select to authenticated using (ak_private.owns_student(student_id))', t || '_teacher_read', t);
    execute format('revoke insert, update, delete on public.%I from authenticated', t);
  end loop;
end $$;

-- student_access: викладач бачить посилання й пристрої (але не токени — їх і немає), змінює лише через RPC
select ak_private.drop_policies('ak_student_access');
create policy student_access_teacher_read on public.ak_student_access for select to authenticated using (ak_private.owns_student(student_id));
revoke insert, update, delete on public.ak_student_access from authenticated;

-- audit_logs: лише читання власного журналу
select ak_private.drop_policies('ak_audit_logs');
create policy audit_logs_read on public.ak_audit_logs for select to authenticated using (teacher_id = ak_private.teacher_id());
revoke insert, update, delete on public.ak_audit_logs from authenticated;

-- ═════════════════════════════ АУДИТ ═════════════════════════════
create or replace function ak_private.audit() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_row jsonb; v_id uuid; v_teacher uuid := ak_private.teacher_id();
begin
  v_row := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_id := (v_row ->> 'id')::uuid;
  insert into public.ak_audit_logs(teacher_id, actor, action, entity, entity_id, details)
  values (coalesce(v_teacher, (v_row ->> 'teacher_id')::uuid),
          case when v_teacher is null then 'system' else 'teacher' end,
          lower(tg_op), tg_table_name, v_id,
          case when tg_op = 'UPDATE' then
            (select coalesce(jsonb_object_agg(n.key, n.value), '{}'::jsonb) from jsonb_each(to_jsonb(new)) n
               where n.key not in ('updated_at','lesson_state','rev') and n.value is distinct from (to_jsonb(old) -> n.key))
          else v_row - 'lesson_state' end);
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['ak_groups','ak_group_schedules','ak_group_settings','ak_students','ak_group_members','ak_lesson_access','ak_teacher_notes'] loop
    execute format('drop trigger if exists trg_audit on public.%I', t);
    execute format('create trigger trg_audit after insert or update or delete on public.%I for each row execute function ak_private.audit()', t);
  end loop;
end $$;

-- ═════════════════════════════ RATE LIMIT ═════════════════════════════
-- ключ = дія + IP запиту (заголовок x-forwarded-for від PostgREST)
create or replace function ak_private.client_ip() returns text language sql stable as $$
  with h as (select coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb as j)
  select coalesce(nullif(j ->> 'cf-connecting-ip', ''), nullif(j ->> 'x-real-ip', ''),
                  nullif(btrim(split_part(coalesce(j ->> 'x-forwarded-for', ''), ',', 1)), ''), '') from h
$$;

create or replace function ak_private.hit_rate_limit(p_action text, p_max int, p_window interval) returns void
language plpgsql security definer set search_path = public, ak_private, pg_temp as $$
declare v_ip text := nullif(ak_private.client_ip(), ''); v_key text := p_action || ':' || coalesce(v_ip, 'unknown'); v_hits int;
begin
  if v_ip is null then p_max := p_max * 6; end if;     -- без IP ліміт спільний для всіх → м'якший
  insert into ak_private.rate_limits(key, window_start, hits) values (v_key, now(), 1)
  on conflict (key) do update set
    hits = case when ak_private.rate_limits.window_start < now() - p_window then 1 else ak_private.rate_limits.hits + 1 end,
    window_start = case when ak_private.rate_limits.window_start < now() - p_window then now() else ak_private.rate_limits.window_start end
  returning hits into v_hits;
  if v_hits > p_max then raise exception 'Too many attempts. Please wait a few minutes.' using errcode = 'P0429'; end if;
end $$;

-- приватні функції не викликаються через API
revoke all on all functions in schema ak_private from public, anon, authenticated;
grant execute on function ak_private.teacher_id(), ak_private.owns_group(uuid), ak_private.owns_student(uuid), ak_private.owns_session(uuid)
  to authenticated;   -- потрібні політикам RLS

