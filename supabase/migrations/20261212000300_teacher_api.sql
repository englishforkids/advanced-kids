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

-- Автозбереження з оптимістичним блокуванням. Повертає {ok, rev} або {ok:false, conflict:true, rev, updated_at}
create or replace function public.ak_teacher_save_session(p_session uuid, p_rev int, p_patch jsonb, p_force boolean default false) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare s record; v_today date;
begin
  perform ak_private.require_teacher();
  select ls.*, coalesce(g.timezone, 'Europe/Kyiv') as tz into s
    from public.ak_lesson_sessions ls left join public.ak_groups g on g.id = ls.group_id where ls.id = p_session for update of ls;
  if not found then raise exception 'session not found' using errcode = 'P0002'; end if;
  if s.status in ('finished','abandoned') then return jsonb_build_object('ok', false, 'closed', true, 'status', s.status, 'rev', s.rev); end if;
  if not p_force and p_rev is not null and p_rev <> s.rev then
    return jsonb_build_object('ok', false, 'conflict', true, 'rev', s.rev, 'updated_at', s.updated_at);
  end if;
  v_today := ak_private.local_date(s.tz);
  update public.ak_lesson_sessions set
    current_screen         = case when p_patch ? 'current_screen'         then p_patch ->> 'current_screen'         else current_screen end,
    current_section        = case when p_patch ? 'current_section'        then p_patch ->> 'current_section'        else current_section end,
    current_task           = case when p_patch ? 'current_task'           then p_patch ->> 'current_task'           else current_task end,
    completed_tasks        = case when p_patch ? 'completed_tasks'        then p_patch -> 'completed_tasks'         else completed_tasks end,
    skipped_tasks          = case when p_patch ? 'skipped_tasks'          then p_patch -> 'skipped_tasks'           else skipped_tasks end,
    selected_task_ids      = case when p_patch ? 'selected_task_ids'      then p_patch -> 'selected_task_ids'       else selected_task_ids end,
    task_order             = case when p_patch ? 'task_order'             then p_patch -> 'task_order'              else task_order end,
    student_turn_order     = case when p_patch ? 'student_turn_order'     then p_patch -> 'student_turn_order'      else student_turn_order end,
    participation_data     = case when p_patch ? 'participation_data'     then p_patch -> 'participation_data'      else participation_data end,
    teacher_setup_settings = case when p_patch ? 'teacher_setup_settings' then p_patch -> 'teacher_setup_settings'  else teacher_setup_settings end,
    remaining_timer_state  = case when p_patch ? 'remaining_timer_state'  then p_patch -> 'remaining_timer_state'   else remaining_timer_state end,
    active_students        = case when p_patch ? 'active_students'        then p_patch -> 'active_students'         else active_students end,
    session_progress       = case when p_patch ? 'session_progress'       then least(100, greatest(0, (p_patch ->> 'session_progress')::numeric)) else session_progress end,
    lesson_state           = case when p_patch ? 'lesson_state'           then p_patch -> 'lesson_state'            else lesson_state end,
    lesson_state_key       = case when p_patch ? 'lesson_state_key'       then p_patch ->> 'lesson_state_key'       else lesson_state_key end,
    summary                = case when p_patch ? 'summary'                then summary || (p_patch -> 'summary')    else summary end,
    status                 = 'active',
    last_class_date        = v_today,
    class_dates            = case when v_today = any(class_dates) then class_dates else class_dates || v_today end,
    rev                    = rev + 1
  where id = p_session;
  return jsonb_build_object('ok', true, 'rev', s.rev + 1, 'class_date', v_today);
end $$;

create or replace function public.ak_teacher_get_session(p_session uuid) returns jsonb
language sql stable security invoker set search_path = public, pg_temp as $$
  select to_jsonb(s) || jsonb_build_object('lesson', jsonb_build_object('number', l.number, 'title', l.title, 'page_url', l.page_url),
                                         'group', case when g.id is null then null else jsonb_build_object('id', g.id, 'number', g.number, 'color', g.color) end)
    from public.ak_lesson_sessions s join public.ak_lessons l on l.id = s.lesson_id left join public.ak_groups g on g.id = s.group_id
   where s.id = p_session
$$;

-- p_rows: [{student_id, status}] ; class_date за замовчуванням — сьогодні (час групи)
create or replace function public.ak_teacher_set_attendance(p_session uuid, p_rows jsonb, p_class_date date default null) returns int
language plpgsql security invoker set search_path = public, pg_temp as $$
declare s record; r jsonb; v_date date; v_n int := 0;
begin
  perform ak_private.require_teacher();
  select ls.*, coalesce(g.timezone, 'Europe/Kyiv') as tz into s from public.ak_lesson_sessions ls left join public.ak_groups g on g.id = ls.group_id where ls.id = p_session;
  if not found then raise exception 'session not found' using errcode = 'P0002'; end if;
  v_date := coalesce(p_class_date, ak_private.local_date(s.tz));
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    continue when nullif(r ->> 'student_id', '') is null;
    insert into public.ak_attendance(session_id, group_id, student_id, class_date, status)
    values (p_session, s.group_id, (r ->> 'student_id')::uuid, v_date, r ->> 'status')
    on conflict (session_id, student_id, class_date) do update set status = excluded.status;
    v_n := v_n + 1;
  end loop;
  update public.ak_lesson_sessions set class_dates = case when v_date = any(class_dates) then class_dates else class_dates || v_date end
   where id = p_session;
  return v_n;
end $$;

create or replace function public.ak_teacher_record_result(p_client_id uuid, p_session uuid, p_student uuid, p_task_id text,
  p_task_type text, p_result text) returns uuid
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_id uuid; v_lesson uuid;
begin
  perform ak_private.require_teacher();
  select id into v_id from public.ak_classroom_results where client_id = p_client_id;
  if v_id is not null then return v_id; end if;
  select lesson_id into v_lesson from public.ak_lesson_sessions where id = p_session;
  if v_lesson is null then raise exception 'session not found' using errcode = 'P0002'; end if;
  insert into public.ak_classroom_results(client_id, session_id, lesson_id, student_id, task_id, task_type, result)
  values (p_client_id, p_session, v_lesson, p_student, left(coalesce(p_task_id, 'task'), 80),
          case when p_task_type in ('warmup','vocab','reading','listening','grammar','speaking','game') then p_task_type else 'other' end, p_result)
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.ak_teacher_delete_result(p_client_id uuid) returns boolean
language plpgsql security invoker set search_path = public, pg_temp as $$
begin
  perform ak_private.require_teacher();
  delete from public.ak_classroom_results where client_id = p_client_id;
  return found;
end $$;

-- p_opts: {mark_completed, save_attendance, save_results, unlock_practice, set_next_auto, notes, summary, pause}
create or replace function public.ak_teacher_finish_session(p_session uuid, p_opts jsonb) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare s record; v_tid uuid := ak_private.require_teacher(); v_pause boolean := coalesce((p_opts ->> 'pause')::boolean, false);
        v_res jsonb := '{}'::jsonb; v_status text;
begin
  select ls.*, coalesce(g.timezone, 'Europe/Kyiv') as tz into s
    from public.ak_lesson_sessions ls left join public.ak_groups g on g.id = ls.group_id where ls.id = p_session for update of ls;
  if not found then raise exception 'session not found' using errcode = 'P0002'; end if;

  if nullif(btrim(coalesce(p_opts ->> 'notes', '')), '') is not null then
    insert into public.ak_teacher_notes(teacher_id, group_id, session_id, category, body)
    values (v_tid, s.group_id, p_session, 'lesson', left(p_opts ->> 'notes', 8000));
  end if;

  if v_pause then          -- Save & Continue Later: урок лишається In Progress
    update public.ak_lesson_sessions set status = 'paused', summary = summary || coalesce(p_opts -> 'summary', '{}'), rev = rev + 1 where id = p_session;
    return jsonb_build_object('status', 'paused');
  end if;

  if not coalesce((p_opts ->> 'save_attendance')::boolean, true) then delete from public.ak_attendance where session_id = p_session; end if;
  if not coalesce((p_opts ->> 'save_results')::boolean, true) then delete from public.ak_classroom_results where session_id = p_session; end if;

  update public.ak_lesson_sessions set status = 'finished', finished_at = now(), session_progress = greatest(session_progress,
         case when coalesce((p_opts ->> 'mark_completed')::boolean, true) then 100 else session_progress end),
         summary = summary || coalesce(p_opts -> 'summary', '{}'), rev = rev + 1
   where id = p_session;

  if s.group_id is not null then
    if coalesce((p_opts ->> 'mark_completed')::boolean, true) then
      v_res := public.ak_teacher_set_lesson_status(s.group_id, array[s.lesson_id], 'completed', null, 'lesson_completion', s.last_class_date, null);
      if coalesce((p_opts ->> 'set_next_auto')::boolean, true) then
        update public.ak_groups set manual_next_lesson_id = null where id = s.group_id and manual_next_lesson_id = s.lesson_id;
      end if;
    end if;
    if coalesce((p_opts ->> 'unlock_practice')::boolean, true) then
      delete from public.ak_lesson_access where group_id = s.group_id and lesson_id = s.lesson_id and access = 'locked';
    else
      insert into public.ak_lesson_access(group_id, lesson_id, access) values (s.group_id, s.lesson_id, 'locked')
      on conflict (group_id, lesson_id) do update set access = 'locked';
    end if;
    select status into v_status from public.ak_group_lesson_progress where group_id = s.group_id and lesson_id = s.lesson_id;
  end if;
  return jsonb_build_object('status', 'finished', 'lesson_status', v_status, 'progress', v_res,
                            'next', case when s.group_id is null then null else ak_private.next_lesson(s.group_id) end);
end $$;

-- ───────────────────────── головна сторінка викладача ─────────────────────────
create or replace function public.ak_teacher_dashboard() returns jsonb
language plpgsql stable security invoker set search_path = public, pg_temp as $$
declare v_tid uuid := ak_private.require_teacher(); v jsonb;
begin
  select jsonb_build_object(
    'teacher', (select jsonb_build_object('id', id, 'display_name', display_name, 'settings', settings) from public.ak_teachers where id = v_tid),
    'groups', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'number', g.number, 'color', g.color, 'status', g.status, 'timezone', g.timezone,
        'lesson_duration_min', g.lesson_duration_min, 'notes', g.notes, 'course', c.title, 'course_id', c.id,
        'schedule', coalesce((select jsonb_agg(jsonb_build_object('weekday', sc.weekday, 'start_time', to_char(sc.start_time, 'HH24:MI'), 'duration_min', sc.duration_min)
                                     order by sc.weekday, sc.start_time) from public.ak_group_schedules sc where sc.group_id = g.id), '[]'::jsonb),
        'students', (select count(*) from public.ak_group_members m join public.ak_students st on st.id = m.student_id
                      where m.group_id = g.id and m.left_on is null and st.status = 'active'),
        'completed', (select count(*) from public.ak_group_lesson_progress p join public.ak_lessons l on l.id = p.lesson_id
                       where p.group_id = g.id and p.status = 'completed' and l.is_published),
        'total', (select count(*) from public.ak_lessons l where l.course_id = g.course_id and l.is_published),
        'current', (select jsonb_build_object('id', l.id, 'number', l.number, 'title', l.title) from public.ak_group_lesson_progress p
                     join public.ak_lessons l on l.id = p.lesson_id where p.group_id = g.id and p.status = 'in_progress' order by l.number desc limit 1),
        'next', ak_private.next_lesson(g.id),
        'last_class_date', (select max(d) from public.ak_lesson_sessions s, unnest(s.class_dates) d where s.group_id = g.id and s.status <> 'abandoned'),
        'active_session', (select jsonb_build_object('id', s.id, 'lesson_id', s.lesson_id, 'lesson_number', l.number, 'lesson_title', l.title,
                                                     'status', s.status, 'current_section', s.current_section, 'current_task', s.current_task,
                                                     'session_progress', s.session_progress, 'updated_at', s.updated_at, 'page_url', l.page_url)
                             from public.ak_lesson_sessions s join public.ak_lessons l on l.id = s.lesson_id
                            where s.group_id = g.id and s.status in ('active','paused') order by s.updated_at desc limit 1),
        'opened_at', (select max(s.updated_at) from public.ak_lesson_sessions s where s.group_id = g.id)
      ) order by g.status, g.number) from public.ak_groups g join public.ak_courses c on c.id = g.course_id), '[]'::jsonb),
    'counts', jsonb_build_object(
      'active_groups', (select count(*) from public.ak_groups where status = 'active'),
      'active_students', (select count(*) from public.ak_students where status = 'active'),
      'classes_conducted', (select count(*) from (select distinct s.group_id, d from public.ak_lesson_sessions s, unnest(s.class_dates) d where s.status <> 'abandoned') x),
      'practice_7d', (select count(*) from public.ak_practice_attempts where created_at > now() - interval '7 days'),
      'active_learners_7d', (select count(distinct student_id) from public.ak_practice_attempts where created_at > now() - interval '7 days')),
    'recent_practice', coalesce((select jsonb_agg(x order by x.finished_at desc) from (
        select ps.id, ps.kind, ps.answered, ps.correct, ps.finished_at, ps.xp_awarded, st.id as student_id,
               coalesce(st.display_name, st.name) as student, st.avatar
          from public.ak_practice_sessions ps join public.ak_students st on st.id = ps.student_id
         where ps.status = 'finished' order by ps.finished_at desc limit 8) x), '[]'::jsonb),
    'unfinished', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'group_id', s.group_id, 'group', g.number, 'lesson_number', l.number,
                                                           'lesson_title', l.title, 'status', s.status, 'updated_at', s.updated_at, 'page_url', l.page_url)
                                     order by s.updated_at desc)
                              from public.ak_lesson_sessions s join public.ak_lessons l on l.id = s.lesson_id left join public.ak_groups g on g.id = s.group_id
                             where s.status in ('active','paused')), '[]'::jsonb)
  ) into v;
  return v;
end $$;

-- ───────────────────────── аналітика групи ─────────────────────────
create or replace function public.ak_teacher_group_analytics(p_group uuid, p_from date default null, p_to date default null) returns jsonb
language plpgsql stable security invoker set search_path = public, pg_temp as $$
declare v_from date := coalesce(p_from, date '2000-01-01'); v_to date := coalesce(p_to, date '2999-12-31'); v jsonb;
begin
  perform ak_private.require_teacher();
  if not ak_private.owns_group(p_group) then raise exception 'group not found' using errcode = 'P0002'; end if;
  with members as (
    select distinct m.student_id from public.ak_group_members m
     where m.group_id = p_group and m.joined_on <= v_to and (m.left_on is null or m.left_on >= v_from)
  ), classes as (
    select distinct d as class_date from public.ak_lesson_sessions s, unnest(s.class_dates) d
     where s.group_id = p_group and s.status <> 'abandoned' and d between v_from and v_to
  ), att as (
    select a.* from public.ak_attendance a where a.group_id = p_group and a.class_date between v_from and v_to
  ), pa as (
    select a.* from public.ak_practice_attempts a join members m on m.student_id = a.student_id
     where a.created_at::date between v_from and v_to and not a.self_assessed
  ), ps as (
    select p.* from public.ak_practice_sessions p join members m on m.student_id = p.student_id
     where p.started_at::date between v_from and v_to
  )
  select jsonb_build_object(
    'summary', public.ak_teacher_course_summary(p_group) - 'lessons',
    'classes_conducted', (select count(*) from classes),
    'attendance_rate', (select case when count(*) = 0 then null else round(100.0 * count(*) filter (where status in ('present','late')) / count(*), 1) end from att),
    'vocab_accuracy', (select case when count(*) = 0 then null else round(100.0 * count(*) filter (where is_correct) / count(*), 1) end from pa where item_type = 'vocab'),
    'grammar_accuracy', (select case when count(*) = 0 then null else round(100.0 * count(*) filter (where is_correct) / count(*), 1) end from pa where item_type = 'grammar'),
    'practice_sessions', (select count(*) from ps),
    'practice_students', (select count(distinct student_id) from ps),
    'practice_minutes', (select coalesce(round(sum(coalesce(duration_sec, 0)) / 60.0), 0) from ps),
    'members', (select count(*) from members),
    'difficult_words', coalesce((select jsonb_agg(x) from (
        select vi.word, count(*) as attempts, count(*) filter (where not pa.is_correct) as wrong,
               round(100.0 * count(*) filter (where pa.is_correct) / count(*), 0) as accuracy
          from pa join public.ak_vocabulary_items vi on vi.id = pa.vocabulary_item_id
         group by vi.word having count(*) >= 3 and count(*) filter (where not pa.is_correct) > 0
         order by count(*) filter (where pa.is_correct)::numeric / count(*), count(*) desc limit 8) x), '[]'::jsonb),
    'difficult_grammar', coalesce((select jsonb_agg(x) from (
        select gi.topic_title as topic, count(*) as attempts, round(100.0 * count(*) filter (where pa.is_correct) / count(*), 0) as accuracy
          from pa join public.ak_grammar_items gi on gi.id = pa.grammar_item_id
         group by gi.topic_title having count(*) >= 3
         order by count(*) filter (where pa.is_correct)::numeric / count(*) limit 6) x), '[]'::jsonb),
    'weekly', coalesce((select jsonb_agg(x order by x.week) from (
        select to_char(date_trunc('week', d), 'YYYY-MM-DD') as week, sum(attempts) as attempts, sum(classes) as classes from (
          select created_at::date as d, 1 as attempts, 0 as classes from pa
          union all select class_date, 0, 1 from classes) z group by date_trunc('week', d)) x), '[]'::jsonb),
    'support', coalesce((select jsonb_agg(x) from (
        select st.id, coalesce(st.display_name, st.name) as name, st.avatar,
               (select round(100.0 * count(*) filter (where a.status in ('present','late')) / nullif(count(*), 0), 0) from att a where a.student_id = st.id) as attendance,
               (select round(100.0 * count(*) filter (where p.is_correct) / nullif(count(*), 0), 0) from pa p where p.student_id = st.id) as accuracy,
               (select count(*) from pa p where p.student_id = st.id) as answers
          from members m join public.ak_students st on st.id = m.student_id where st.status = 'active') x
       where (x.attendance is not null and x.attendance < 70) or (x.answers >= 10 and x.accuracy < 60)), '[]'::jsonb)
  ) into v;
  return v;
end $$;

-- ───────────────────────── аналітика учня ─────────────────────────
create or replace function public.ak_teacher_student_analytics(p_student uuid, p_from date default null, p_to date default null) returns jsonb
language plpgsql stable security invoker set search_path = public, pg_temp as $$
declare v_from date := coalesce(p_from, date '2000-01-01'); v_to date := coalesce(p_to, date '2999-12-31'); v jsonb;
begin
  perform ak_private.require_teacher();
  if not ak_private.owns_student(p_student) then raise exception 'student not found' using errcode = 'P0002'; end if;
  with att as (
    select a.*, l.number as lesson_number, l.title as lesson_title from public.ak_attendance a
      join public.ak_lesson_sessions s on s.id = a.session_id join public.ak_lessons l on l.id = s.lesson_id
     where a.student_id = p_student and a.class_date between v_from and v_to
  ), pa as (
    select * from public.ak_practice_attempts where student_id = p_student and created_at::date between v_from and v_to
  ), cr as (
    select * from public.ak_classroom_results where student_id = p_student and created_at::date between v_from and v_to
  )
  select jsonb_build_object(
    'student', (select jsonb_build_object('id', st.id, 'name', st.name, 'display_name', st.display_name, 'avatar', st.avatar, 'status', st.status,
                       'join_date', st.join_date, 'notes', st.notes,
                       'group', (select jsonb_build_object('id', g.id, 'number', g.number, 'color', g.color, 'joined_on', m.joined_on)
                                   from public.ak_group_members m join public.ak_groups g on g.id = m.group_id where m.student_id = st.id and m.left_on is null),
                       'history', coalesce((select jsonb_agg(jsonb_build_object('group', g.number, 'joined_on', m.joined_on, 'left_on', m.left_on) order by m.joined_on)
                                             from public.ak_group_members m join public.ak_groups g on g.id = m.group_id where m.student_id = st.id), '[]'::jsonb))
                  from public.ak_students st where st.id = p_student),
    'attendance', jsonb_build_object(
        'records', (select count(*) from att),
        'attended', (select count(*) from att where status in ('present','late')),
        'missed', (select count(*) from att where status in ('absent','excused')),
        'rate', (select round(100.0 * count(*) filter (where status in ('present','late')) / nullif(count(*), 0), 1) from att),
        'list', coalesce((select jsonb_agg(jsonb_build_object('date', class_date, 'status', status, 'lesson', lesson_number, 'title', lesson_title) order by class_date desc) from att), '[]'::jsonb)),
    'classroom', jsonb_build_object(
        'total', (select count(*) from cr),
        'by_result', coalesce((select jsonb_object_agg(result, n) from (select result, count(*) n from cr group by result) x), '{}'::jsonb)),
    'practice', jsonb_build_object(
        'sessions', (select count(*) from public.ak_practice_sessions where student_id = p_student and started_at::date between v_from and v_to),
        'minutes', (select coalesce(round(sum(coalesce(duration_sec, 0)) / 60.0), 0) from public.ak_practice_sessions where student_id = p_student and started_at::date between v_from and v_to),
        'last_active', (select max(created_at) from public.ak_practice_attempts where student_id = p_student),
        'vocab_accuracy', (select round(100.0 * count(*) filter (where is_correct) / nullif(count(*), 0), 1) from pa where item_type = 'vocab' and not self_assessed),
        'grammar_accuracy', (select round(100.0 * count(*) filter (where is_correct) / nullif(count(*), 0), 1) from pa where item_type = 'grammar'),
        'answers', (select count(*) from pa)),
    'vocabulary', jsonb_build_object(
        'by_status', coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from public.ak_vocabulary_progress where student_id = p_student group by status) x), '{}'::jsonb),
        'need_practice', coalesce((select jsonb_agg(x) from (select vi.word, vp.status, vp.current_accuracy from public.ak_vocabulary_progress vp
             join public.ak_vocabulary_items vi on vi.id = vp.vocabulary_item_id where vp.student_id = p_student and vp.status in ('difficult','needs_practice')
             order by vp.current_accuracy nulls last limit 12) x), '[]'::jsonb)),
    'mistakes', coalesce((select jsonb_agg(x) from (select question, correct_answer, student_answer, wrong_count, status, topic
                            from public.ak_student_mistakes where student_id = p_student order by wrong_count desc, last_wrong_at desc limit 10) x), '[]'::jsonb),
    'grammar', coalesce((select jsonb_agg(x) from (select topic_code, attempts, correct, round(100.0 * correct / nullif(attempts, 0), 0) as accuracy
                            from public.ak_grammar_progress where student_id = p_student order by attempts desc) x), '[]'::jsonb),
    'achievements', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'earned_at', earned_at) order by earned_at) from public.ak_student_achievements where student_id = p_student), '[]'::jsonb),
    'xp', (select coalesce(sum(amount), 0) from public.ak_xp_events where student_id = p_student),
    'timeline', coalesce((select jsonb_agg(x order by x.week) from (
        select to_char(date_trunc('week', created_at), 'YYYY-MM-DD') as week, count(*) as answers,
               round(100.0 * count(*) filter (where is_correct) / count(*), 0) as accuracy
          from pa group by date_trunc('week', created_at)) x), '[]'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'category', category, 'body', body, 'created_at', created_at) order by created_at desc)
                         from public.ak_teacher_notes where student_id = p_student), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'created_at', created_at, 'expires_at', expires_at, 'used_at', used_at,
                                                            'revoked_at', revoked_at, 'shared', shared_device, 'label', device_label, 'last_seen_at', last_seen_at) order by created_at desc)
                         from public.ak_student_access where student_id = p_student), '[]'::jsonb)
  ) into v;
  return v;
end $$;


-- ───────────────────────── список учнів зі статистикою ─────────────────────────
create or replace function public.ak_teacher_students_overview(p_group uuid default null, p_include_archived boolean default false) returns jsonb
language plpgsql stable security invoker set search_path = public, pg_temp as $$
begin
  perform ak_private.require_teacher();
  return coalesce((select jsonb_agg(x order by x.sort, x.name) from (
    select st.id, st.name, st.display_name, st.avatar, st.status, st.join_date, coalesce(m.sort_order, 999) as sort,
           case when g.id is null then null else jsonb_build_object('id', g.id, 'number', g.number, 'color', g.color) end as "group",
           (select count(*) from public.ak_attendance a where a.student_id = st.id and a.status in ('present','late')) as attended,
           (select round(100.0 * count(*) filter (where a.status in ('present','late')) / nullif(count(*), 0), 0) from public.ak_attendance a where a.student_id = st.id) as attendance,
           (select round(100.0 * count(*) filter (where pa.is_correct) / nullif(count(*), 0), 0) from public.ak_practice_attempts pa
             where pa.student_id = st.id and pa.item_type = 'vocab' and not pa.self_assessed) as vocab_accuracy,
           (select round(100.0 * count(*) filter (where pa.is_correct) / nullif(count(*), 0), 0) from public.ak_practice_attempts pa
             where pa.student_id = st.id and pa.item_type = 'grammar') as grammar_accuracy,
           (select count(*) from public.ak_practice_sessions ps where ps.student_id = st.id and ps.status = 'finished' and ps.started_at > now() - interval '30 days') as practice_30d,
           (select max(pa.created_at) from public.ak_practice_attempts pa where pa.student_id = st.id) as last_active,
           (select count(*) from public.ak_student_access sa where sa.student_id = st.id and sa.kind = 'device' and sa.revoked_at is null and sa.expires_at > now()) as devices,
           exists (select 1 from public.ak_student_access sa where sa.student_id = st.id and sa.kind = 'activation' and sa.used_at is null
                    and sa.revoked_at is null and sa.expires_at > now()) as link_pending
      from public.ak_students st
      left join public.ak_group_members m on m.student_id = st.id and m.left_on is null
      left join public.ak_groups g on g.id = m.group_id
     where (p_group is null or m.group_id = p_group) and (p_include_archived or st.status = 'active')) x), '[]'::jsonb);
end $$;

-- ───────────────────────── синхронізація карти курсу ─────────────────────────
-- Додає нові юніти/уроки з study/data/course.js (+ LESSONS з index.html). Статуси груп не чіпає.
-- p_units: [{number,title}]  p_lessons: [{number,unit,title,type,page_url,reviews}]
create or replace function public.ak_teacher_sync_course(p_course_code text, p_units jsonb, p_lessons jsonb) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_course uuid; u jsonb; l jsonb; v_added int := 0; v_updated int := 0; v_unit uuid; v_ins boolean;
begin
  perform ak_private.require_teacher();
  select id into v_course from public.ak_courses where code = p_course_code;
  if v_course is null then raise exception 'course not found'; end if;
  for u in select * from jsonb_array_elements(coalesce(p_units, '[]')) loop
    insert into public.ak_units(course_id, number, title) values (v_course, (u ->> 'number')::int, u ->> 'title')
    on conflict (course_id, number) do update set title = excluded.title where public.ak_units.title is distinct from excluded.title;
  end loop;
  for l in select * from jsonb_array_elements(coalesce(p_lessons, '[]')) loop
    select id into v_unit from public.ak_units where course_id = v_course and number = (l ->> 'unit')::int;
    insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, meta)
    values (v_course, v_unit, (l ->> 'number')::int, 'L' || lpad(l ->> 'number', 2, '0'), l ->> 'title',
            coalesce(nullif(l ->> 'type', ''), 'other'), nullif(l ->> 'page_url', ''), jsonb_build_object('reviews', l -> 'reviews'))
    on conflict (course_id, number) do update set
      title = excluded.title, page_url = coalesce(excluded.page_url, public.ak_lessons.page_url), unit_id = excluded.unit_id,
      lesson_type = excluded.lesson_type
    where (public.ak_lessons.title, public.ak_lessons.page_url, public.ak_lessons.unit_id, public.ak_lessons.lesson_type)
          is distinct from (excluded.title, coalesce(excluded.page_url, public.ak_lessons.page_url), excluded.unit_id, excluded.lesson_type)
    returning (xmax = 0) into v_ins;
    if v_ins is true then v_added := v_added + 1; elsif v_ins is false then v_updated := v_updated + 1; end if;
    v_ins := null;
  end loop;
  return jsonb_build_object('added', v_added, 'updated', v_updated);
end $$;

-- ───────────────────────── початкові групи 633 і 645 (ідемпотентно) ─────────────
-- Створюються для викладача під час grant_teacher(); повторний виклик нічого не перезаписує.
create or replace function ak_private.seed_initial_groups(p_teacher uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_course uuid; v_gid uuid;
begin
  select id into v_course from public.ak_courses where code = 'advanced-kids-2';
  if v_course is null then return; end if;

  insert into public.ak_groups(teacher_id, course_id, number, color, timezone, lesson_duration_min)
  values (p_teacher, v_course, '633', '#A78BFA', 'Europe/Kyiv', 60) on conflict (teacher_id, number) do nothing returning id into v_gid;
  if v_gid is not null then
    insert into public.ak_group_schedules(group_id, weekday, start_time, duration_min) values (v_gid, 1, '19:00', 60), (v_gid, 3, '19:00', 60)
    on conflict do nothing;
    insert into public.ak_group_settings(group_id) values (v_gid) on conflict do nothing;
  end if;
  v_gid := null;
  insert into public.ak_groups(teacher_id, course_id, number, color, timezone, lesson_duration_min)
  values (p_teacher, v_course, '645', '#4D7CFE', 'Europe/Kyiv', 60) on conflict (teacher_id, number) do nothing returning id into v_gid;
  if v_gid is not null then
    insert into public.ak_group_schedules(group_id, weekday, start_time, duration_min) values (v_gid, 6, '13:00', 60)
    on conflict do nothing;
    insert into public.ak_group_settings(group_id) values (v_gid) on conflict do nothing;
  end if;
end $$;
revoke all on function ak_private.seed_initial_groups(uuid) from public, anon, authenticated;

-- ───────────────────────── права на функції ─────────────────────────
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname like 'ak\_teacher\_%' loop
    execute format('revoke all on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end $$;
-- приватні помічники, які викликаються з функцій викладача (схема ak_private не відкрита через API)
grant execute on function ak_private.log(text, text, uuid, jsonb), ak_private.require_teacher(), ak_private.next_lesson(uuid), ak_private.effective_access(uuid, uuid, text, boolean),
  ak_private.local_date(text), ak_private.token_hash(text), ak_private.new_token(int), ak_private.revoke_student_access(uuid, boolean, boolean),
  ak_private.insert_access(uuid, text, text, timestamptz, boolean, text, uuid) to authenticated;
