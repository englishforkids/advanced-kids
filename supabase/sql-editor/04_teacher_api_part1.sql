-- Advanced Kids 2.0 · крок 4 · джерело: supabase/migrations/20261212000300_teacher_api.sql (частина 1 з 3)
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · MIGRATION 003 — TEACHER API (RPC) + ПОЧАТКОВІ ГРУПИ
--  Функції teacher_* виконуються з правами викладача (security invoker):
--  RLS діє й тут, тож чужі групи/учні недоступні навіть через RPC.
-- ═══════════════════════════════════════════════════════════════════════════

-- запис у журнал аудиту з функцій викладача (сам викладач не може писати в audit_logs напряму)
create or replace function ak_private.log(p_action text, p_entity text, p_id uuid, p_details jsonb) returns void
language sql security definer set search_path = public, pg_temp as $$
  insert into public.ak_audit_logs(teacher_id, actor, action, entity, entity_id, details)
  values (ak_private.teacher_id(), 'teacher', p_action, p_entity, p_id, coalesce(p_details, '{}'::jsonb))
$$;

-- ───────────────────────── дата «сьогодні» в часовому поясі групи ──────────
create or replace function ak_private.local_date(p_tz text default 'Europe/Kyiv') returns date
language sql stable as $$ select (now() at time zone coalesce(nullif(p_tz, ''), 'Europe/Kyiv'))::date $$;

-- ───────────────────────── доступ учнів до уроку ─────────────────────────
-- 'locked' | 'practice' | 'full' | 'teacher'
create or replace function ak_private.effective_access(p_group uuid, p_lesson uuid, p_status text, p_is_current boolean)
returns text language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    (select la.access from public.ak_lesson_access la where la.group_id = p_group and la.lesson_id = p_lesson),
    (select case
       when not l.is_published then 'locked'
       when gs.access_mode = 'unlock_all' then 'full'
       when p_status = 'completed' and coalesce(gs.auto_unlock_completed, true) then 'full'
       when p_is_current and coalesce(gs.allow_current_practice, false) then 'practice'
       else 'locked' end
       from public.ak_lessons l left join public.ak_group_settings gs on gs.group_id = p_group
      where l.id = p_lesson),
    'locked')
$$;

-- ───────────────────────── наступний урок групи ─────────────────────────
-- Пріоритет: 1) ручний вибір  2) незавершена сесія  3) перший незавершений і непропущений
create or replace function ak_private.next_lesson(p_group uuid) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare g record; v_id uuid; v_reason text;
begin
  select * into g from public.ak_groups where id = p_group;
  if not found then return null; end if;

  if g.manual_next_lesson_id is not null and not exists (
       select 1 from public.ak_group_lesson_progress p where p.group_id = p_group and p.lesson_id = g.manual_next_lesson_id and p.status = 'completed') then
    v_id := g.manual_next_lesson_id; v_reason := 'manual';
  end if;

  if v_id is null then
    select s.lesson_id into v_id from public.ak_lesson_sessions s
     where s.group_id = p_group and s.status in ('active','paused') order by s.updated_at desc limit 1;
    if v_id is not null then v_reason := 'session'; end if;
  end if;

  if v_id is null then
    select l.id into v_id from public.ak_lessons l
      left join public.ak_group_lesson_progress p on p.lesson_id = l.id and p.group_id = p_group
     where l.course_id = g.course_id and l.is_published and coalesce(p.status, 'not_started') not in ('completed','skipped')
     order by l.number limit 1;
    if v_id is not null then v_reason := 'auto'; end if;
  end if;

  if v_id is null then return jsonb_build_object('lesson_id', null, 'reason', 'course_completed'); end if;
  return (select jsonb_build_object('lesson_id', l.id, 'number', l.number, 'title', l.title, 'code', l.code,
                                    'page_url', l.page_url, 'reason', v_reason,
                                    'manual_ignored', g.manual_next_lesson_id is not null and v_reason <> 'manual')
            from public.ak_lessons l where l.id = v_id);
end $$;

-- ───────────────────────── зведення прогресу групи ─────────────────────────
create or replace function public.ak_teacher_course_summary(p_group uuid) returns jsonb
language plpgsql stable security invoker set search_path = public, pg_temp as $$
declare g record; v_next jsonb; v_next_id uuid; v_max_done int; v jsonb;
begin
  perform ak_private.require_teacher();
  select * into g from public.ak_groups where id = p_group;                 -- RLS: лише своя група
  if not found then raise exception 'group not found' using errcode = 'P0002'; end if;
  v_next := ak_private.next_lesson(p_group);
  v_next_id := nullif(v_next ->> 'lesson_id', '')::uuid;
  select max(l.number) into v_max_done from public.ak_group_lesson_progress p join public.ak_lessons l on l.id = p.lesson_id
   where p.group_id = p_group and p.status = 'completed';

  with rows as (
    select l.id, l.number, l.code, l.title, l.lesson_type, l.page_url, l.is_published, u.number as unit, u.title as unit_title,
           coalesce(p.status, 'not_started') as status, coalesce(p.needs_revision, false) as needs_revision,
           p.completed_on, p.source, p.updated_at as changed_at,
           (l.id = v_next_id) as is_next
      from public.ak_lessons l
      left join public.ak_units u on u.id = l.unit_id
      left join public.ak_group_lesson_progress p on p.lesson_id = l.id and p.group_id = p_group
     where l.course_id = g.course_id
  )
  select jsonb_build_object(
    'group', jsonb_build_object('id', g.id, 'number', g.number, 'color', g.color, 'status', g.status, 'timezone', g.timezone,
                                'manual_next_lesson_id', g.manual_next_lesson_id),
    'total',          count(*) filter (where is_published),
    'completed',      count(*) filter (where is_published and status = 'completed'),
    'in_progress',    count(*) filter (where is_published and status = 'in_progress'),
    'not_started',    count(*) filter (where is_published and status = 'not_started'),
    'skipped',        count(*) filter (where is_published and status = 'skipped'),
    'needs_revision', count(*) filter (where is_published and needs_revision),
    'percent', case when count(*) filter (where is_published) = 0 then 0
                    else round(100.0 * count(*) filter (where is_published and status = 'completed') / count(*) filter (where is_published), 1) end,
    'next', v_next,
    'gaps', coalesce(jsonb_agg(jsonb_build_object('id', id, 'number', number, 'title', title) order by number)
                     filter (where is_published and v_max_done is not null and number < v_max_done and status not in ('completed','skipped')), '[]'::jsonb),
    'lessons', coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'number', number, 'code', code, 'title', title, 'type', lesson_type, 'unit', unit, 'unit_title', unit_title,
        'page_url', page_url, 'published', is_published, 'status', status, 'needs_revision', needs_revision,
        'completed_on', completed_on, 'source', source, 'changed_at', changed_at, 'is_next', is_next,
        'access', ak_private.effective_access(p_group, id, status, is_next or status = 'in_progress')) order by number), '[]'::jsonb),
    'last_class_date', (select max(d) from public.ak_lesson_sessions s, unnest(s.class_dates) d where s.group_id = p_group),
    'active_session', (select jsonb_build_object('id', s.id, 'lesson_id', s.lesson_id, 'lesson_number', l.number, 'lesson_title', l.title,
                                                 'status', s.status, 'current_section', s.current_section, 'current_screen', s.current_screen,
                                                 'current_task', s.current_task, 'session_progress', s.session_progress,
                                                 'updated_at', s.updated_at, 'last_class_date', s.last_class_date, 'page_url', l.page_url)
                         from public.ak_lesson_sessions s join public.ak_lessons l on l.id = s.lesson_id
                        where s.group_id = p_group and s.status in ('active','paused') order by s.updated_at desc limit 1)
  ) into v from rows;
  return v;
end $$;

-- ───────────────────────── зміна статусів (галочки, масові дії) ─────────────
-- p_status: completed | not_started | skipped | in_progress | null (не змінювати)
-- p_needs_revision: true | false | null (не змінювати)
create or replace function public.ak_teacher_set_lesson_status(
  p_group uuid, p_lessons uuid[], p_status text default null, p_needs_revision boolean default null,
  p_source text default 'manual', p_completed_on date default null, p_batch uuid default null)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_tid uuid := ak_private.require_teacher(); v_batch uuid := coalesce(p_batch, gen_random_uuid());
        r record; v_old record; v_changed int := 0; v_new_status text; v_new_rev boolean; v_new_date date; v_course uuid;
begin
  if p_status is not null and p_status not in ('completed','not_started','skipped','in_progress') then raise exception 'bad status'; end if;
  if p_source not in ('manual','bulk_import','lesson_completion','lesson_session','teacher_correction') then raise exception 'bad source'; end if;
  select course_id into v_course from public.ak_groups where id = p_group;
  if v_course is null then raise exception 'group not found' using errcode = 'P0002'; end if;

  for r in select l.id from public.ak_lessons l where l.id = any(p_lessons) and l.course_id = v_course order by l.number loop
    select status, needs_revision, completed_on into v_old from public.ak_group_lesson_progress where group_id = p_group and lesson_id = r.id;
    v_new_status := coalesce(p_status, v_old.status, 'not_started');
    v_new_rev    := coalesce(p_needs_revision, v_old.needs_revision, false);
    v_new_date   := case when v_new_status = 'completed' then coalesce(p_completed_on, case when v_old.status = 'completed' then v_old.completed_on end) else null end;
    if v_old.status is not distinct from v_new_status and v_old.needs_revision is not distinct from v_new_rev
       and v_old.completed_on is not distinct from v_new_date then continue; end if;
    if v_old.status is null and v_new_status = 'not_started' and not v_new_rev then continue; end if;

    insert into public.ak_group_lesson_progress(group_id, lesson_id, status, needs_revision, completed_on, source, updated_by)
    values (p_group, r.id, v_new_status, v_new_rev, v_new_date, p_source, v_tid)
    on conflict (group_id, lesson_id) do update set status = excluded.status, needs_revision = excluded.needs_revision,
           completed_on = excluded.completed_on, source = excluded.source, updated_by = excluded.updated_by;

    insert into public.ak_progress_history(group_id, lesson_id, batch_id, old_status, new_status, old_needs_revision, new_needs_revision,
                                        old_completed_on, new_completed_on, source, changed_by)
    values (p_group, r.id, v_batch, v_old.status, v_new_status, v_old.needs_revision, v_new_rev, v_old.completed_on, v_new_date, p_source, v_tid);
    v_changed := v_changed + 1;
  end loop;
  return jsonb_build_object('batch_id', v_batch, 'changed', v_changed);
end $$;

-- Undo: повертає стани з історії конкретної дії
create or replace function public.ak_teacher_undo_batch(p_batch uuid) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_tid uuid := ak_private.require_teacher(); r record; v_n int := 0;
begin
  for r in select * from public.ak_progress_history where batch_id = p_batch and not undone order by created_at desc loop
    if r.old_status is null then
      delete from public.ak_group_lesson_progress where group_id = r.group_id and lesson_id = r.lesson_id;
    else
      update public.ak_group_lesson_progress set status = r.old_status, needs_revision = coalesce(r.old_needs_revision, false),
             completed_on = r.old_completed_on, source = 'teacher_correction', updated_by = v_tid
       where group_id = r.group_id and lesson_id = r.lesson_id;
    end if;
    update public.ak_progress_history set undone = true where id = r.id;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('restored', v_n);
end $$;

create or replace function public.ak_teacher_last_batch(p_group uuid) returns jsonb
language sql stable security invoker set search_path = public, pg_temp as $$
  select jsonb_build_object('batch_id', h.batch_id, 'count', count(*), 'source', min(h.source), 'at', max(h.created_at))
    from public.ak_progress_history h
   where h.group_id = p_group and not h.undone
     and h.batch_id = (select batch_id from public.ak_progress_history where group_id = p_group and not undone order by created_at desc limit 1)
   group by h.batch_id
$$;

create or replace function public.ak_teacher_set_next_lesson(p_group uuid, p_lesson uuid) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
begin
  perform ak_private.require_teacher();
  update public.ak_groups set manual_next_lesson_id = p_lesson where id = p_group;
  if not found then raise exception 'group not found' using errcode = 'P0002'; end if;
  return ak_private.next_lesson(p_group);
end $$;

-- ───────────────────────── групи ─────────────────────────
-- p: {number,color,course_code,timezone,lesson_duration_min,notes,starting_lesson_id,
--     schedule:[{weekday,start_time,duration_min}], students:[{name,display_name,avatar}]}
create or replace function public.ak_teacher_create_group(p jsonb) returns uuid
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_tid uuid := ak_private.require_teacher(); v_gid uuid; v_course uuid; s jsonb;
begin
  select id into v_course from public.ak_courses where code = coalesce(p ->> 'course_code', 'advanced-kids-2');
  if v_course is null then raise exception 'course not found'; end if;
  if char_length(btrim(coalesce(p ->> 'number', ''))) = 0 then raise exception 'Group name or number is required'; end if;
  insert into public.ak_groups(teacher_id, course_id, number, color, timezone, lesson_duration_min, notes, starting_lesson_id, manual_next_lesson_id)
  values (v_tid, v_course, btrim(p ->> 'number'), coalesce(nullif(p ->> 'color', ''), '#A78BFA'), coalesce(nullif(p ->> 'timezone', ''), 'Europe/Kyiv'),
          coalesce((p ->> 'lesson_duration_min')::int, 60), nullif(p ->> 'notes', ''),
          nullif(p ->> 'starting_lesson_id', '')::uuid, nullif(p ->> 'starting_lesson_id', '')::uuid)
  returning id into v_gid;
  insert into public.ak_group_settings(group_id) values (v_gid) on conflict do nothing;
  perform public.ak_teacher_set_schedule(v_gid, coalesce(p -> 'schedule', '[]'::jsonb));
  for s in select * from jsonb_array_elements(coalesce(p -> 'students', '[]'::jsonb)) loop
    perform public.ak_teacher_add_student(v_gid, s ->> 'name', s ->> 'display_name', s ->> 'avatar', null, null);
  end loop;
  return v_gid;
end $$;

create or replace function public.ak_teacher_set_schedule(p_group uuid, p_slots jsonb) returns int
language plpgsql security invoker set search_path = public, pg_temp as $$
declare s jsonb; v_n int := 0; v_dur int;
begin
  perform ak_private.require_teacher();
  select lesson_duration_min into v_dur from public.ak_groups where id = p_group;
  if v_dur is null then raise exception 'group not found' using errcode = 'P0002'; end if;
  delete from public.ak_group_schedules where group_id = p_group;
  for s in select * from jsonb_array_elements(coalesce(p_slots, '[]'::jsonb)) loop
    insert into public.ak_group_schedules(group_id, weekday, start_time, duration_min)
    values (p_group, (s ->> 'weekday')::smallint, (s ->> 'start_time')::time, coalesce((s ->> 'duration_min')::int, v_dur))
    on conflict (group_id, weekday, start_time) do nothing;
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- ───────────────────────── учні ─────────────────────────
create or replace function public.ak_teacher_add_student(p_group uuid, p_name text, p_display_name text default null,
  p_avatar text default null, p_join date default null, p_notes text default null) returns uuid
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_tid uuid := ak_private.require_teacher(); v_sid uuid; v_join date;
begin
  if char_length(btrim(coalesce(p_name, ''))) = 0 then raise exception 'Student name is required'; end if;
  v_join := coalesce(p_join, (select ak_private.local_date(timezone) from public.ak_groups where id = p_group), current_date);
  insert into public.ak_students(teacher_id, name, display_name, avatar, join_date, notes)
  values (v_tid, left(btrim(regexp_replace(p_name, '\s+', ' ', 'g')), 40), nullif(left(btrim(coalesce(p_display_name, '')), 40), ''),
          coalesce(nullif(p_avatar, ''), '🙂'), v_join, nullif(p_notes, ''))
  returning id into v_sid;
  if p_group is not null then
    insert into public.ak_group_members(group_id, student_id, joined_on, sort_order)
    values (p_group, v_sid, v_join, coalesce((select max(sort_order) + 1 from public.ak_group_members where group_id = p_group and left_on is null), 0));
  end if;
  return v_sid;
end $$;

-- p_rows: [{name, display_name}] — кожен рядок = окремий учень (однакові імена НЕ об'єднуються)
create or replace function public.ak_teacher_bulk_add_students(p_group uuid, p_rows jsonb) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare r jsonb; v_ids uuid[] := '{}';
begin
  perform ak_private.require_teacher();
  if jsonb_array_length(coalesce(p_rows, '[]'::jsonb)) > 60 then raise exception 'Too many students at once (max 60)'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    if char_length(btrim(coalesce(r ->> 'name', ''))) > 0 then
      v_ids := v_ids || public.ak_teacher_add_student(p_group, r ->> 'name', r ->> 'display_name', r ->> 'avatar', null, null);
    end if;
  end loop;
  return jsonb_build_object('created', coalesce(array_length(v_ids, 1), 0), 'ids', to_jsonb(v_ids));
end $$;

-- Переведення: історія членства, практика, слова й відвідуваність лишаються; прогрес груп не змінюється
create or replace function public.ak_teacher_transfer_student(p_student uuid, p_to_group uuid, p_date date default null) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_date date; v_from uuid;
begin
  perform ak_private.require_teacher();
  if not ak_private.owns_student(p_student) or not ak_private.owns_group(p_to_group) then raise exception 'not allowed' using errcode = '42501'; end if;
  v_date := coalesce(p_date, (select ak_private.local_date(timezone) from public.ak_groups where id = p_to_group));
  select group_id into v_from from public.ak_group_members where student_id = p_student and left_on is null;
  if v_from = p_to_group then return jsonb_build_object('moved', false, 'reason', 'already in group'); end if;
  update public.ak_group_members set left_on = greatest(v_date, joined_on) where student_id = p_student and left_on is null;
  insert into public.ak_group_members(group_id, student_id, joined_on, sort_order)
  values (p_to_group, p_student, v_date, coalesce((select max(sort_order) + 1 from public.ak_group_members where group_id = p_to_group and left_on is null), 0));
  perform ak_private.log('transfer', 'students', p_student, jsonb_build_object('from', v_from, 'to', p_to_group, 'date', v_date));
  return jsonb_build_object('moved', true, 'from', v_from, 'to', p_to_group, 'date', v_date);
end $$;

create or replace function public.ak_teacher_set_student_status(p_student uuid, p_archived boolean) returns void
language plpgsql security invoker set search_path = public, pg_temp as $$
begin
  perform ak_private.require_teacher();
  update public.ak_students set status = case when p_archived then 'archived' else 'active' end,
         archived_at = case when p_archived then now() else null end where id = p_student;
  if p_archived then   -- архівний учень не може увійти
    perform ak_private.revoke_student_access(p_student, true, true);
  end if;
end $$;

-- Видалення персональних даних — лише з підтвердженням іменем
create or replace function public.ak_teacher_delete_student_data(p_student uuid, p_confirm_name text) returns boolean
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_name text;
begin
  perform ak_private.require_teacher();
  select name into v_name from public.ak_students where id = p_student;
  if v_name is null then raise exception 'student not found' using errcode = 'P0002'; end if;
  if btrim(p_confirm_name) is distinct from v_name then raise exception 'Confirmation name does not match'; end if;
  perform ak_private.log('erase_personal_data', 'students', p_student, '{}'::jsonb);
  delete from public.ak_students where id = p_student;     -- каскадом: практика, відвідуваність, нотатки, доступи
  return true;
end $$;

-- ───────────────────────── посилання активації ─────────────────────────
create or replace function ak_private.token_hash(p_token text) returns text language sql immutable as $$
  select encode(extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'), 'hex') $$;

create or replace function ak_private.new_token(p_bytes int default 24) returns text language sql volatile as $$
  select translate(rtrim(encode(extensions.gen_random_bytes(p_bytes), 'base64'), '='), '+/', '-_') $$;

create or replace function ak_private.revoke_student_access(p_student uuid, p_links boolean, p_devices boolean) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare v int;
begin
  update public.ak_student_access set revoked_at = now()
   where student_id = p_student and revoked_at is null
     and ((p_links and kind = 'activation' and used_at is null) or (p_devices and kind = 'device'));
  get diagnostics v = row_count; return v;
end $$;

-- Повертає токен ОДИН раз. У базі — лише sha256. Попередні невикористані посилання відкликаються.
create or replace function public.ak_teacher_create_access_link(p_student uuid, p_valid_hours int default 168) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_token text := ak_private.new_token(24); v_exp timestamptz;
begin
  perform ak_private.require_teacher();
  if not ak_private.owns_student(p_student) then raise exception 'not allowed' using errcode = '42501'; end if;
  if exists (select 1 from public.ak_students where id = p_student and status = 'archived') then raise exception 'Student is archived'; end if;
  perform ak_private.revoke_student_access(p_student, true, false);
  v_exp := now() + make_interval(hours => greatest(1, least(coalesce(p_valid_hours, 168), 24 * 30)));
  perform ak_private.insert_access(p_student, 'activation', ak_private.token_hash(v_token), v_exp, false, null, null);
  perform ak_private.log('access_link_created', 'students', p_student, jsonb_build_object('expires_at', v_exp));
  return jsonb_build_object('token', v_token, 'expires_at', v_exp);
end $$;

create or replace function ak_private.insert_access(p_student uuid, p_kind text, p_hash text, p_exp timestamptz,
  p_shared boolean, p_label text, p_parent uuid) returns uuid
language sql security definer set search_path = public, pg_temp as $$
  insert into public.ak_student_access(student_id, kind, token_hash, expires_at, shared_device, device_label, activated_by, last_seen_at)
  values (p_student, p_kind, p_hash, p_exp, p_shared, p_label, p_parent, case when p_kind = 'device' then now() end)
  returning id
$$;

-- p_scope: 'links' | 'devices' | 'all'
create or replace function public.ak_teacher_revoke_access(p_student uuid, p_scope text default 'all') returns int
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v int;
begin
  perform ak_private.require_teacher();
  if not ak_private.owns_student(p_student) then raise exception 'not allowed' using errcode = '42501'; end if;
  v := ak_private.revoke_student_access(p_student, p_scope in ('links','all'), p_scope in ('devices','all'));
  perform ak_private.log('access_revoked', 'students', p_student, jsonb_build_object('scope', p_scope, 'count', v));
  return v;
end $$;

-- ───────────────────────── сесії уроків ─────────────────────────
create or replace function public.ak_teacher_start_session(p_client_id uuid, p_group uuid, p_lesson uuid,
  p_active_students jsonb default '[]', p_settings jsonb default '{}', p_restarted_from uuid default null) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_tid uuid := ak_private.require_teacher(); v_id uuid; v_date date; v_status text;
begin
  select id into v_id from public.ak_lesson_sessions where client_id = p_client_id;
  if v_id is not null then return (select to_jsonb(s) - 'lesson_state' from public.ak_lesson_sessions s where s.id = v_id); end if;
  if p_group is not null and not ak_private.owns_group(p_group) then raise exception 'not allowed' using errcode = '42501'; end if;
  v_date := ak_private.local_date(coalesce((select timezone from public.ak_groups where id = p_group), 'Europe/Kyiv'));
  if p_restarted_from is not null then
    update public.ak_lesson_sessions set status = 'abandoned', finished_at = coalesce(finished_at, now())
     where id = p_restarted_from and status in ('active','paused');
  end if;
  insert into public.ak_lesson_sessions(client_id, teacher_id, group_id, lesson_id, active_students, teacher_setup_settings,
                                     last_class_date, class_dates, restarted_from)
  values (p_client_id, v_tid, p_group, p_lesson, coalesce(p_active_students, '[]'), coalesce(p_settings, '{}'),
          v_date, array[v_date], p_restarted_from)
  returning id into v_id;
  if p_group is not null then
    select status into v_status from public.ak_group_lesson_progress where group_id = p_group and lesson_id = p_lesson;
    if coalesce(v_status, 'not_started') = 'not_started' then
      perform public.ak_teacher_set_lesson_status(p_group, array[p_lesson], 'in_progress', null, 'lesson_session', null, null);
    end if;
  end if;
  return (select to_jsonb(s) - 'lesson_state' from public.ak_lesson_sessions s where s.id = v_id);
end $$;
