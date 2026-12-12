-- Advanced Kids 2.0 · крок 6 · джерело: supabase/migrations/20261212000300_teacher_api.sql (частина 3 з 3)
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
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
