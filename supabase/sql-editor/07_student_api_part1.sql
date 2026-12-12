-- Advanced Kids 2.0 · крок 7 · джерело: supabase/migrations/20261212000400_student_api.sql (частина 1 з 2)
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · MIGRATION 004 — STUDENT API (активація, кабінет, практика, XP)
--
--  Учень не має облікового запису Supabase Auth. Після активації персонального
--  посилання він отримує device-токен (32 випадкові байти); у базі зберігається
--  лише sha256. Кожна функція student_* перевіряє токен на сервері, тому учень
--  бачить тільки себе й лише дозволені уроки. Правильність відповідей, XP,
--  рівні та досягнення рахує ТІЛЬКИ сервер.
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────── нормалізація відповіді (як AK.norm у study-core.js) ──
create or replace function ak_private.norm(p text) returns text language plpgsql immutable as $$
declare t text := lower(coalesce(p, ''));
begin
  t := translate(t, '’‘`', '''''''');
  t := regexp_replace(t, '[“”"]', '', 'g');
  t := regexp_replace(t, 'won''t', 'will not', 'g');
  t := regexp_replace(t, 'can''t', 'cannot', 'g');
  t := regexp_replace(t, 'shan''t', 'shall not', 'g');
  t := regexp_replace(t, 'n''t\M', ' not', 'g');
  t := regexp_replace(t, '''ve\M', ' have', 'g');
  t := regexp_replace(t, '''re\M', ' are', 'g');
  t := regexp_replace(t, '''ll\M', ' will', 'g');
  t := regexp_replace(t, '\mi''m\M', 'i am', 'g');
  t := replace(t, 'cannot', 'can not');
  t := regexp_replace(t, '[.,!?;:—–-]', ' ', 'g');
  t := btrim(regexp_replace(t, '\s+', ' ', 'g'));
  return t;
end $$;

-- чи відповідь збігається з одним із варіантів
create or replace function ak_private.matches(p_answer text, p_variants text[]) returns boolean language sql immutable as $$
  select ak_private.norm(p_answer) <> '' and exists (select 1 from unnest(p_variants) v where ak_private.norm(v) = ak_private.norm(p_answer))
$$;

-- переклад «справжній; щирий» → {«справжній; щирий», «справжній», «щирий»}
create or replace function ak_private.translation_variants(p_translation text, p_extra text[]) returns text[] language sql immutable as $$
  select array(select distinct btrim(x) from unnest(
           array[p_translation] || regexp_split_to_array(coalesce(p_translation, ''), '\s*[;,/]\s*') || coalesce(p_extra, '{}')) x
         where btrim(x) <> '')
$$;

-- ───────────────────────── device-токен → учень ─────────────────────────
create or replace function ak_private.device_student(p_device text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare a record;
begin
  if p_device is null or char_length(p_device) < 20 then raise exception 'Please sign in again.' using errcode = 'P0401'; end if;
  select sa.id, sa.student_id, sa.shared_device, sa.expires_at, sa.last_seen_at into a
    from public.ak_student_access sa join public.ak_students s on s.id = sa.student_id
   where sa.token_hash = ak_private.token_hash(p_device) and sa.kind = 'device' and sa.revoked_at is null
     and sa.expires_at > now() and s.status = 'active';
  if not found then raise exception 'Please sign in again.' using errcode = 'P0401'; end if;
  if a.last_seen_at is null or a.last_seen_at < now() - interval '10 minutes' then
    update public.ak_student_access set last_seen_at = now(),
           expires_at = case when shared_device then expires_at else greatest(expires_at, now() + interval '180 days') end
     where id = a.id;
  end if;
  return a.student_id;
end $$;

-- поточна група учня
create or replace function ak_private.student_group(p_student uuid) returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select group_id from public.ak_group_members where student_id = p_student and left_on is null limit 1
$$;

-- доступні учневі уроки: lesson_id → рівень доступу (practice | full)
create or replace function ak_private.student_lesson_access(p_student uuid)
returns table (lesson_id uuid, number int, access text, status text)
language sql stable security definer set search_path = public, pg_temp as $$
  with g as (select ak_private.student_group(p_student) as gid),
  nx as (select nullif(ak_private.next_lesson((select gid from g)) ->> 'lesson_id', '')::uuid as nid)
  select l.id, l.number,
         ak_private.effective_access((select gid from g), l.id, coalesce(p.status, 'not_started'),
                                  l.id = (select nid from nx) or coalesce(p.status, '') = 'in_progress'),
         coalesce(p.status, 'not_started')
    from public.ak_lessons l
    join public.ak_groups gr on gr.id = (select gid from g) and gr.course_id = l.course_id
    left join public.ak_group_lesson_progress p on p.group_id = gr.id and p.lesson_id = l.id
   where l.is_published
$$;


-- матеріали, доступні учневі: відкриті уроки + уроки, які повторює відкритий урок повторення
-- (Revision 34–35 відкриває лексику уроку 34 і граматику уроку 35). via — урок, через який відкрито.
create or replace function ak_private.student_content_lessons(p_student uuid)
returns table (lesson_id uuid, via uuid)
language sql stable security definer set search_path = public, pg_temp as $$
  with acc as (select a.lesson_id from ak_private.student_lesson_access(p_student) a where a.access in ('practice','full'))
  select acc.lesson_id, acc.lesson_id from acc
  union
  select l2.id, acc.lesson_id from acc join public.ak_lessons l on l.id = acc.lesson_id
    join public.ak_lessons l2 on l2.course_id = l.course_id
   where jsonb_typeof(l.meta -> 'reviews') = 'array'
     and l2.number between (l.meta -> 'reviews' ->> 0)::int and (l.meta -> 'reviews' ->> 1)::int
$$;

-- ───────────────────────── активація ─────────────────────────
create or replace function public.ak_student_preview_activation(p_token text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare a record;
begin
  perform ak_private.hit_rate_limit('activate', 30, interval '10 minutes');
  select sa.*, s.name, s.display_name, s.avatar, s.status as student_status into a
    from public.ak_student_access sa join public.ak_students s on s.id = sa.student_id
   where sa.token_hash = ak_private.token_hash(coalesce(p_token, '')) and sa.kind = 'activation';
  if not found or a.student_status <> 'active' then return jsonb_build_object('ok', false, 'reason', 'invalid'); end if;
  if a.revoked_at is not null then return jsonb_build_object('ok', false, 'reason', 'revoked'); end if;
  if a.used_at is not null then return jsonb_build_object('ok', false, 'reason', 'used'); end if;
  if a.expires_at <= now() then return jsonb_build_object('ok', false, 'reason', 'expired'); end if;
  return jsonb_build_object('ok', true, 'name', coalesce(a.display_name, a.name), 'avatar', a.avatar,
    'group', (select jsonb_build_object('number', g.number, 'color', g.color, 'course', c.title)
                from public.ak_groups g join public.ak_courses c on c.id = g.course_id where g.id = ak_private.student_group(a.student_id)));
end $$;

-- Одноразово: посилання позначається використаним, створюється device-токен.
-- p_shared = true → «Shared Device»: сесія живе 12 годин і не продовжується.
create or replace function public.ak_student_activate(p_token text, p_avatar text default null, p_shared boolean default false,
  p_device_label text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare a record; v_device text := ak_private.new_token(32); v_exp timestamptz;
begin
  perform ak_private.hit_rate_limit('activate', 30, interval '10 minutes');
  select sa.* into a from public.ak_student_access sa join public.ak_students s on s.id = sa.student_id
   where sa.token_hash = ak_private.token_hash(coalesce(p_token, '')) and sa.kind = 'activation'
     and sa.used_at is null and sa.revoked_at is null and sa.expires_at > now() and s.status = 'active'
   for update of sa;
  if not found then raise exception 'This link is not valid any more. Ask your teacher for a new one.' using errcode = 'P0403'; end if;
  update public.ak_student_access set used_at = now() where id = a.id;
  v_exp := case when coalesce(p_shared, false) then now() + interval '12 hours' else now() + interval '180 days' end;
  perform ak_private.insert_access(a.student_id, 'device', ak_private.token_hash(v_device), v_exp, coalesce(p_shared, false),
                                left(nullif(p_device_label, ''), 60), a.id);
  if nullif(p_avatar, '') is not null and char_length(p_avatar) <= 16 then
    update public.ak_students set avatar = p_avatar where id = a.student_id;
  end if;
  insert into public.ak_audit_logs(teacher_id, actor, action, entity, entity_id, details)
  select s.teacher_id, 'student', 'device_activated', 'students', s.id, jsonb_build_object('shared', coalesce(p_shared, false))
    from public.ak_students s where s.id = a.student_id;
  return jsonb_build_object('device_token', v_device, 'expires_at', v_exp, 'profile', public.ak_student_session(v_device));
end $$;

create or replace function public.ak_student_logout(p_device text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update public.ak_student_access set revoked_at = now()
   where token_hash = ak_private.token_hash(coalesce(p_device, '')) and kind = 'device' and revoked_at is null;
  return found;
end $$;

-- ───────────────────────── XP, рівні, серії ─────────────────────────
create or replace function ak_private.student_xp(p_student uuid) returns int language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(sum(amount), 0)::int from public.ak_xp_events where student_id = p_student $$;

create or replace function ak_private.level_for(p_xp int) returns int language sql immutable as $$
  select floor(sqrt(greatest(p_xp, 0) / 50.0))::int + 1 $$;

create or replace function ak_private.student_streak(p_student uuid) returns int
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_today date := ak_private.local_date('Europe/Kyiv'); v_day date; v_n int := 0;
begin
  for v_day in select distinct (created_at at time zone 'Europe/Kyiv')::date d from public.ak_practice_attempts
                where student_id = p_student and created_at > now() - interval '400 days' order by d desc loop
    if v_n = 0 and v_day < v_today - 1 then return 0; end if;
    if v_day = v_today - v_n or (v_n = 0 and v_day = v_today - 1) then
      v_n := v_n + 1;
      if v_n = 1 and v_day = v_today - 1 then v_today := v_today - 1; end if;
    else exit; end if;
  end loop;
  return v_n;
end $$;

create or replace function ak_private.add_xp(p_student uuid, p_type text, p_source text, p_amount int) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_today_total int; v_amount int := p_amount;
begin
  if v_amount <= 0 then return 0; end if;
  select coalesce(sum(amount), 0) into v_today_total from public.ak_xp_events
   where student_id = p_student and created_at >= date_trunc('day', now() at time zone 'Europe/Kyiv') at time zone 'Europe/Kyiv';
  v_amount := least(v_amount, greatest(0, 800 - v_today_total));            -- денна межа XP
  if v_amount <= 0 then return 0; end if;
  insert into public.ak_xp_events(student_id, source_type, source_id, amount) values (p_student, p_type, p_source, v_amount)
  on conflict (student_id, source_type, source_id) do nothing;
  if not found then return 0; end if;
  return v_amount;
end $$;

-- досягнення: повертає список нових
create or replace function ak_private.award_achievements(p_student uuid) returns text[]
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_new text[] := '{}'; c text; ok boolean; v_streak int := ak_private.student_streak(p_student);
begin
  foreach c in array array['first_steps','first_10_words','vocabulary_explorer','grammar_hero','perfect_score',
                           'streak_3','streak_7','mistake_master','words_100_mastered','revision_champion'] loop
    continue when exists (select 1 from public.ak_student_achievements where student_id = p_student and code = c);
    ok := case c
      when 'first_steps' then exists (select 1 from public.ak_practice_sessions where student_id = p_student and status = 'finished' and answered > 0)
      when 'first_10_words' then (select count(*) from public.ak_vocabulary_progress where student_id = p_student and correct_attempts > 0) >= 10
      when 'vocabulary_explorer' then (select count(distinct vi.lesson_id) from public.ak_vocabulary_progress vp join public.ak_vocabulary_items vi on vi.id = vp.vocabulary_item_id
                                        where vp.student_id = p_student and vp.correct_attempts > 0) >= 3
      when 'grammar_hero' then (select count(*) from public.ak_practice_attempts where student_id = p_student and item_type = 'grammar' and is_correct) >= 30
      when 'perfect_score' then exists (select 1 from public.ak_practice_sessions where student_id = p_student and status = 'finished' and answered >= 5 and correct = answered)
      when 'streak_3' then v_streak >= 3
      when 'streak_7' then v_streak >= 7
      when 'mistake_master' then (select count(*) from public.ak_student_mistakes where student_id = p_student and status = 'resolved') >= 10
      when 'words_100_mastered' then (select count(*) from public.ak_vocabulary_progress where student_id = p_student and status = 'mastered') >= 100
      when 'revision_champion' then (select count(*) from public.ak_practice_sessions where student_id = p_student and status = 'finished' and kind = 'review' and answered >= 5) >= 5
      else false end;
    if ok then
      insert into public.ak_student_achievements(student_id, code) values (p_student, c) on conflict do nothing;
      perform ak_private.add_xp(p_student, 'achievement', c, 25);
      v_new := v_new || c;
    end if;
  end loop;
  return v_new;
end $$;

-- ───────────────────────── інтервальне повторення (1 → 3 → 7 → 14 → 30 днів) ──
create or replace function ak_private.update_vocab_progress(p_student uuid, p_item uuid, p_correct boolean, p_self boolean) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare vp record; v_today date := ak_private.local_date('Europe/Kyiv'); v_level int; v_interval int; v_acc numeric; v_status text;
        v_intervals int[] := array[1, 3, 7, 14, 30];
begin
  insert into public.ak_vocabulary_progress(student_id, vocabulary_item_id) values (p_student, p_item) on conflict do nothing;
  select * into vp from public.ak_vocabulary_progress where student_id = p_student and vocabulary_item_id = p_item for update;
  v_level := vp.mastery_level;
  if p_correct then
    -- рівень росте не частіше разу на день і лише за перевірені відповіді (самооцінка — максимум до рівня 2)
    if (vp.last_level_up_day is null or vp.last_level_up_day < v_today) and (not p_self or v_level < 2) then
      v_level := least(5, v_level + 1);
    end if;
  else
    v_level := greatest(0, v_level - 2);                                  -- помилка скорочує інтервал
  end if;
  v_interval := case when not p_correct then 0 when v_level = 0 then 0 else v_intervals[least(v_level, 5)] end;

  update public.ak_vocabulary_progress set
    total_attempts      = total_attempts + 1,
    correct_attempts    = correct_attempts + case when p_correct then 1 else 0 end,
    incorrect_attempts  = incorrect_attempts + case when p_correct then 0 else 1 end,
    consecutive_correct = case when p_correct and not p_self then consecutive_correct + 1 when p_correct then consecutive_correct else 0 end,
    distinct_days       = distinct_days + case when last_practised_day is distinct from v_today then 1 else 0 end,
    last_practised_at   = now(),
    last_practised_day  = v_today,
    last_level_up_day   = case when v_level > vp.mastery_level then v_today else last_level_up_day end,
    mastery_level       = v_level,
    review_interval_days = v_interval,
    next_review_at      = case when p_correct then now() + make_interval(days => greatest(v_interval, 1)) else now() + interval '10 minutes' end
  where id = vp.id
  returning round(100.0 * correct_attempts / nullif(total_attempts, 0), 1), consecutive_correct, distinct_days, total_attempts, incorrect_attempts
  into v_acc, vp.consecutive_correct, vp.distinct_days, vp.total_attempts, vp.incorrect_attempts;

  -- Mastered: ≥4 перевірені правильні поспіль, ≥3 різні дні, точність ≥80% (не після однієї відповіді!)
  v_status := case
    when vp.consecutive_correct >= 4 and vp.distinct_days >= 3 and v_acc >= 80 and v_level >= 3 then 'mastered'
    when vp.total_attempts >= 3 and vp.incorrect_attempts >= 3 and v_acc < 50 then 'difficult'
    when vp.total_attempts >= 3 and v_acc < 70 then 'needs_practice'
    else 'learning' end;
  update public.ak_vocabulary_progress set current_accuracy = v_acc, status = v_status where id = vp.id;
  return v_status;
end $$;

-- ───────────────────────── кабінет учня ─────────────────────────
create or replace function public.ak_student_session(p_device text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device); v_gid uuid := ak_private.student_group(v_sid); v_xp int; v jsonb; v_next jsonb;
begin
  v_xp := ak_private.student_xp(v_sid);
  v_next := case when v_gid is null then null else ak_private.next_lesson(v_gid) end;
  select jsonb_build_object(
    'student', jsonb_build_object('id', s.id, 'name', coalesce(s.display_name, s.name), 'avatar', s.avatar),
    'group', (select jsonb_build_object('id', g.id, 'number', g.number, 'color', g.color, 'course', c.title)
                from public.ak_groups g join public.ak_courses c on c.id = g.course_id where g.id = v_gid),
    'settings', (select jsonb_build_object('gamification', gs.gamification_enabled, 'transcript', gs.show_listening_transcript)
                   from public.ak_group_settings gs where gs.group_id = v_gid),
    'xp', v_xp, 'level', ak_private.level_for(v_xp),
    'level_floor', (power(ak_private.level_for(v_xp) - 1, 2) * 50)::int, 'level_next', (power(ak_private.level_for(v_xp), 2) * 50)::int,
    'streak', ak_private.student_streak(v_sid),
    'due_words', (select count(*) from public.ak_vocabulary_progress vp join public.ak_vocabulary_items vi on vi.id = vp.vocabulary_item_id
                  where vp.student_id = v_sid and vp.next_review_at <= now()
                    and vi.lesson_id in (select c.lesson_id from ak_private.student_content_lessons(v_sid) c)),
    'new_words', (select count(*) from public.ak_vocabulary_items vi
                  where vi.lesson_id in (select c.lesson_id from ak_private.student_content_lessons(v_sid) c) and not exists (select 1 from public.ak_vocabulary_progress vp where vp.student_id = v_sid and vp.vocabulary_item_id = vi.id)),
    'daily_done', exists (select 1 from public.ak_xp_events where student_id = v_sid and source_type = 'daily_challenge'
                           and source_id = ak_private.local_date('Europe/Kyiv')::text),
    'continue', (select jsonb_build_object('lesson_id', l.id, 'number', l.number, 'title', l.title)
                   from ak_private.student_lesson_access(v_sid) a join public.ak_lessons l on l.id = a.lesson_id
                  where a.access in ('practice','full')
                  order by (l.id = nullif(v_next ->> 'lesson_id', '')::uuid) desc,
                           (select max(ps.started_at) from public.ak_practice_sessions ps where ps.student_id = v_sid and ps.lesson_id = l.id) desc nulls last,
                           l.number desc limit 1),
    'unfinished_practice', (select jsonb_build_object('id', ps.id, 'kind', ps.kind, 'exercise', ps.exercise, 'answered', ps.answered,
                                                      'planned', ps.planned_count, 'scope', ps.scope, 'started_at', ps.started_at)
                              from public.ak_practice_sessions ps where ps.student_id = v_sid and ps.status = 'active'
                               and ps.answered > 0 and ps.answered < ps.planned_count and ps.started_at > now() - interval '3 days'
                             order by ps.started_at desc limit 1),
    'stats', jsonb_build_object(
      'lessons_practised', (select count(*) from public.ak_student_lesson_progress where student_id = v_sid and practice_sessions > 0),
      'words_mastered', (select count(*) from public.ak_vocabulary_progress where student_id = v_sid and status = 'mastered'),
      'words_seen', (select count(*) from public.ak_vocabulary_progress where student_id = v_sid),
      'vocab_accuracy', (select round(100.0 * count(*) filter (where is_correct) / nullif(count(*), 0), 0) from public.ak_practice_attempts
                          where student_id = v_sid and item_type = 'vocab' and not self_assessed),
      'grammar_accuracy', (select round(100.0 * count(*) filter (where is_correct) / nullif(count(*), 0), 0) from public.ak_practice_attempts
                            where student_id = v_sid and item_type = 'grammar'),
      'practice_minutes', (select coalesce(round(sum(coalesce(duration_sec, 0)) / 60.0), 0) from public.ak_practice_sessions where student_id = v_sid),
      'sessions', (select count(*) from public.ak_practice_sessions where student_id = v_sid and status = 'finished'),
      'open_mistakes', (select count(*) from public.ak_student_mistakes where student_id = v_sid and status <> 'resolved')),
    'achievements', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'earned_at', earned_at) order by earned_at)
                                from public.ak_student_achievements where student_id = v_sid), '[]'::jsonb)
  ) into v from public.ak_students s where s.id = v_sid;
  return v;
end $$;

create or replace function public.ak_student_set_avatar(p_device text, p_avatar text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device);
begin
  if char_length(coalesce(p_avatar, '')) not between 1 and 16 then raise exception 'bad avatar'; end if;
  update public.ak_students set avatar = p_avatar where id = v_sid;
  return true;
end $$;

-- уроки учня (лише його група; заблоковані — без матеріалів)
create or replace function public.ak_student_lessons(p_device text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device);
begin
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', l.id, 'number', l.number, 'title', l.title, 'type', l.lesson_type, 'unit', u.number, 'unit_title', u.title,
      'access', a.access, 'group_status', a.status,
      'words', case when a.access in ('practice','full') then (select count(*) from public.ak_vocabulary_items vi
                  where vi.lesson_id in (select c.lesson_id from ak_private.student_content_lessons(v_sid) c where c.via = l.id)) else null end,
      'grammar', case when a.access in ('practice','full') then (select count(*) from public.ak_grammar_items gi
                  where gi.lesson_id in (select c.lesson_id from ak_private.student_content_lessons(v_sid) c where c.via = l.id)) else null end,
      'grammar_topic', case when a.access in ('practice','full') then (select string_agg(distinct gi.topic_title, ' · ') from public.ak_grammar_items gi
                  where gi.lesson_id in (select c.lesson_id from ak_private.student_content_lessons(v_sid) c where c.via = l.id)) else null end,
      'reviews', l.meta -> 'reviews',
      'my', (select jsonb_build_object('sessions', slp.practice_sessions, 'best', slp.best_accuracy, 'last', slp.last_practised_at)
               from public.ak_student_lesson_progress slp where slp.student_id = v_sid and slp.lesson_id = l.id)
    ) order by l.number)
    from ak_private.student_lesson_access(v_sid) a join public.ak_lessons l on l.id = a.lesson_id left join public.ak_units u on u.id = l.unit_id), '[]'::jsonb);
end $$;

-- елементи практики. p_scope: {lesson_id} | {unit} | {all:true} | {due:true} | {mistakes:true}
-- Граматика повертається БЕЗ відповідей (ключі не потрапляють у браузер до відповіді).
create or replace function public.ak_student_practice_items(p_device text, p_kind text, p_scope jsonb default '{}', p_limit int default 20) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device); v_limit int := greatest(1, least(coalesce(p_limit, 20), 60));
        v_lesson uuid := nullif(p_scope ->> 'lesson_id', '')::uuid; v_unit int := nullif(p_scope ->> 'unit', '')::int;
        v_due boolean := coalesce((p_scope ->> 'due')::boolean, false); v_mist boolean := coalesce((p_scope ->> 'mistakes')::boolean, false);
        v_items jsonb; v_pool jsonb;
begin
  if p_kind = 'vocabulary' then
    with acc as (select distinct c.lesson_id, l.number, u.number as unit from ak_private.student_content_lessons(v_sid) c
                   join public.ak_lessons l on l.id = c.lesson_id left join public.ak_units u on u.id = l.unit_id
                  where v_lesson is null or c.via = v_lesson)
    select coalesce(jsonb_agg(x), '[]'::jsonb) into v_items from (
      select vi.id, vi.word, vi.word_type as type, vi.translation, vi.definition, vi.example, vi.pronunciation as pron, vi.audio_url as audio,
             acc.number as lesson, acc.unit, coalesce(vp.status, 'new') as status, coalesce(vp.next_review_at <= now(), false) as due
        from public.ak_vocabulary_items vi join acc on acc.lesson_id = vi.lesson_id
        left join public.ak_vocabulary_progress vp on vp.vocabulary_item_id = vi.id and vp.student_id = v_sid
       where (v_unit is null or acc.unit = v_unit)
         and (not v_due or vp.next_review_at <= now())
         and (not v_mist or exists (select 1 from public.ak_student_mistakes m where m.student_id = v_sid and m.item_type = 'vocab'
                                     and m.item_id = vi.id and m.status <> 'resolved'))
       order by coalesce(vp.next_review_at <= now(), false) desc, (vp.status = 'difficult') desc nulls last, random()
       limit v_limit) x;
    with acc as (select distinct c.lesson_id from ak_private.student_content_lessons(v_sid) c)
    select coalesce(jsonb_agg(x), '[]'::jsonb) into v_pool from (
      select vi.id, vi.word, vi.translation, vi.definition from public.ak_vocabulary_items vi join acc on acc.lesson_id = vi.lesson_id
       order by random() limit 60) x;
    return jsonb_build_object('items', v_items, 'pool', v_pool);
  elsif p_kind = 'grammar' then
    with acc as (select distinct c.lesson_id, l.number, u.number as unit from ak_private.student_content_lessons(v_sid) c
                   join public.ak_lessons l on l.id = c.lesson_id left join public.ak_units u on u.id = l.unit_id
                  where v_lesson is null or c.via = v_lesson)
    select coalesce(jsonb_agg(x), '[]'::jsonb) into v_items from (
      select gi.id, gi.topic_code as topic, gi.topic_title, gi.item_type as t, acc.number as lesson,
             (gi.item - 'a' - 'wrong' - 'fix' - 'full' - 'why') as q
        from public.ak_grammar_items gi join acc on acc.lesson_id = gi.lesson_id
       where (v_unit is null or acc.unit = v_unit)
         and (not v_mist or exists (select 1 from public.ak_student_mistakes m where m.student_id = v_sid and m.item_type = 'grammar'
                                     and m.item_id = gi.id and m.status <> 'resolved'))
       order by random() limit v_limit) x;
    return jsonb_build_object('items', v_items);
  end if;
  return jsonb_build_object('items', '[]'::jsonb, 'listening', 'coming_soon');
end $$;

-- старт тренування (ідемпотентно за client_id)
create or replace function public.ak_student_start_practice(p_device text, p_client_id uuid, p_kind text, p_exercise text,
  p_scope jsonb, p_planned int) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device); v_id uuid;
begin
  select id into v_id from public.ak_practice_sessions where client_id = p_client_id and student_id = v_sid;
  if v_id is not null then return v_id; end if;
  -- попередні незавершені «порожні» сесії не накопичуємо
  update public.ak_practice_sessions set status = 'abandoned' where student_id = v_sid and status = 'active' and answered = 0;
  insert into public.ak_practice_sessions(client_id, student_id, kind, exercise, scope, lesson_id, planned_count)
  values (p_client_id, v_sid, p_kind, left(p_exercise, 40), coalesce(p_scope, '{}'), nullif(p_scope ->> 'lesson_id', '')::uuid,
          greatest(1, least(coalesce(p_planned, 10), 100)))
  returning id into v_id;
  return v_id;
end $$;
