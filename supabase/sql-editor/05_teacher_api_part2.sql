-- Advanced Kids 2.0 · крок 5 · джерело: supabase/migrations/20261212000300_teacher_api.sql (частина 2 з 3)
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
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
