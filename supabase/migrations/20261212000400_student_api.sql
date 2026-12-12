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

-- відповідь: сервер перевіряє, рахує XP, оновлює прогрес слова/теми і My Mistakes
create or replace function public.ak_student_submit_answer(p_device text, p_client_id uuid, p_session uuid, p_item_type text,
  p_item uuid, p_exercise text, p_answer text, p_self_correct boolean default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device); ps record; prev record; v_ok boolean; v_self boolean := false; v_xp int := 0;
        v_correct_answer text; v_expl text; v_question text; v_lesson uuid; v_topic text; vi record; gi record; v_status text;
        v_aid uuid; v_today_hits int;
begin
  select * into ps from public.ak_practice_sessions where id = p_session and student_id = v_sid;
  if not found then raise exception 'practice session not found' using errcode = 'P0002'; end if;

  select pa.is_correct, pa.xp into prev from public.ak_practice_attempts pa where pa.client_id = p_client_id and pa.student_id = v_sid;
  if found then return jsonb_build_object('correct', prev.is_correct, 'xp', prev.xp, 'duplicate', true); end if;
  if ps.status <> 'active' then raise exception 'practice session is closed'; end if;
  if ps.answered >= ps.planned_count + 5 then raise exception 'practice session is full'; end if;

  if p_item_type = 'vocab' then
    select * into vi from public.ak_vocabulary_items where id = p_item;
    if not found then raise exception 'item not found' using errcode = 'P0002'; end if;
    v_lesson := vi.lesson_id;
    case p_exercise
      when 'flashcard' then v_self := true; v_ok := coalesce(p_self_correct, false); v_correct_answer := vi.translation; v_question := vi.word;
      when 'en_ua', 'match' then v_ok := ak_private.matches(p_answer, ak_private.translation_variants(vi.translation, vi.accepted_translations));
                                v_correct_answer := vi.translation; v_question := vi.word;
      when 'en_def' then v_ok := ak_private.matches(p_answer, array[vi.definition]); v_correct_answer := vi.definition; v_question := vi.word;
      when 'ua_en' then v_ok := ak_private.matches(p_answer, array[vi.word] || vi.accepted_answers); v_correct_answer := vi.word; v_question := vi.translation;
      when 'def_en', 'mc_word' then v_ok := ak_private.matches(p_answer, array[vi.word] || vi.accepted_answers); v_correct_answer := vi.word; v_question := vi.definition;
      when 'spelling' then v_ok := ak_private.matches(p_answer, array[vi.word] || vi.accepted_answers); v_correct_answer := vi.word; v_question := vi.translation || ' — ' || vi.definition;
      when 'gap', 'sentence' then v_ok := ak_private.matches(p_answer, array[vi.word] || vi.accepted_answers); v_correct_answer := vi.word; v_question := vi.example;
      else raise exception 'unknown exercise';
    end case;
    v_expl := vi.word || ' — ' || vi.translation || '. ' || vi.definition;
    v_topic := 'vocabulary';
  elsif p_item_type = 'grammar' then
    select * into gi from public.ak_grammar_items where id = p_item;
    if not found then raise exception 'item not found' using errcode = 'P0002'; end if;
    v_lesson := gi.lesson_id; v_topic := gi.topic_title; v_expl := gi.item ->> 'why';
    case gi.item_type
      when 'mc' then v_ok := nullif(p_answer, '') ~ '^\d+$' and p_answer::int = (gi.item ->> 'a')::int;
                     v_correct_answer := gi.item -> 'options' ->> ((gi.item ->> 'a')::int); v_question := gi.item ->> 'q';
      when 'gap', 'rewrite' then v_ok := ak_private.matches(p_answer, array(select jsonb_array_elements_text(gi.item -> 'a')));
                     v_correct_answer := gi.item -> 'a' ->> 0; v_question := gi.item ->> 'q';
      when 'error' then v_ok := nullif(p_answer, '') ~ '^\d+$' and p_answer::int = (gi.item ->> 'wrong')::int;
                     v_correct_answer := (gi.item -> 'parts' ->> ((gi.item ->> 'wrong')::int)) || ' → ' || (gi.item ->> 'fix');
                     v_question := (select string_agg(x, ' ') from jsonb_array_elements_text(gi.item -> 'parts') x);
      else raise exception 'unsupported grammar item';
    end case;
  else
    raise exception 'bad item type';
  end if;

  -- матеріал має бути доступний учневі
  if not exists (select 1 from ak_private.student_content_lessons(v_sid) c where c.lesson_id = v_lesson) then
    raise exception 'This lesson is locked.' using errcode = '42501';
  end if;

  -- XP: перевірена правильна = 10, самооцінка = 2; один і той самий елемент дає XP не більше 3 разів на день і раз за сесію
  if v_ok then
    select count(*) into v_today_hits from public.ak_practice_attempts
     where student_id = v_sid and xp > 0 and coalesce(vocabulary_item_id, grammar_item_id) = p_item
       and created_at >= date_trunc('day', now() at time zone 'Europe/Kyiv') at time zone 'Europe/Kyiv';
    if v_today_hits < 3 and not exists (select 1 from public.ak_practice_attempts where session_id = p_session and xp > 0
                                          and coalesce(vocabulary_item_id, grammar_item_id) = p_item) then
      v_xp := case when v_self then 2 else 10 end;
    end if;
  end if;

  insert into public.ak_practice_attempts(client_id, session_id, student_id, item_type, vocabulary_item_id, grammar_item_id, exercise, answer, is_correct, self_assessed, xp)
  values (p_client_id, p_session, v_sid, p_item_type, case when p_item_type = 'vocab' then p_item end, case when p_item_type = 'grammar' then p_item end,
          left(p_exercise, 40), left(p_answer, 400), v_ok, v_self, 0)
  returning id into v_aid;
  if v_xp > 0 then
    v_xp := ak_private.add_xp(v_sid, 'attempt', v_aid::text, v_xp);
    update public.ak_practice_attempts set xp = v_xp where id = v_aid;
  end if;

  update public.ak_practice_sessions set answered = answered + 1, correct = correct + case when v_ok then 1 else 0 end,
         xp_awarded = xp_awarded + v_xp where id = p_session;

  if p_item_type = 'vocab' then
    v_status := ak_private.update_vocab_progress(v_sid, p_item, v_ok, v_self);
  else
    insert into public.ak_grammar_progress(student_id, topic_code, lesson_id, attempts, correct, last_practised_at)
    values (v_sid, gi.topic_code, gi.lesson_id, 1, case when v_ok then 1 else 0 end, now())
    on conflict (student_id, topic_code) do update set attempts = public.ak_grammar_progress.attempts + 1,
       correct = public.ak_grammar_progress.correct + case when v_ok then 1 else 0 end, last_practised_at = now();
  end if;

  -- My Mistakes: помилка фіксується; історія НЕ зникає після однієї правильної відповіді
  if not v_ok and not v_self then
    insert into public.ak_student_mistakes(student_id, item_type, item_id, exercise, question, student_answer, correct_answer, explanation, lesson_id, topic)
    values (v_sid, p_item_type, p_item, left(p_exercise, 40), coalesce(v_question, ''), left(p_answer, 400), coalesce(v_correct_answer, ''), v_expl, v_lesson, v_topic)
    on conflict (student_id, item_type, item_id, exercise) do update set wrong_count = public.ak_student_mistakes.wrong_count + 1,
       right_after = 0, status = 'active', student_answer = excluded.student_answer, last_wrong_at = now();
  elsif v_ok and not v_self then
    update public.ak_student_mistakes set right_after = right_after + 1,
           status = case when right_after + 1 >= 2 then 'resolved' else 'improving' end
     where student_id = v_sid and item_type = p_item_type and item_id = p_item and status <> 'resolved';
  end if;

  insert into public.ak_student_lesson_progress(student_id, lesson_id, answers, correct, last_practised_at)
  values (v_sid, v_lesson, 1, case when v_ok then 1 else 0 end, now())
  on conflict (student_id, lesson_id) do update set answers = public.ak_student_lesson_progress.answers + 1,
     correct = public.ak_student_lesson_progress.correct + case when v_ok then 1 else 0 end, last_practised_at = now();

  return jsonb_build_object('correct', v_ok, 'self_assessed', v_self, 'xp', v_xp, 'correct_answer', v_correct_answer,
                            'explanation', v_expl, 'word_status', v_status);
end $$;

create or replace function public.ak_student_finish_practice(p_device text, p_session uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device); ps record; v_bonus int := 0; v_daily int := 0; v_new text[]; v_dur int;
begin
  select * into ps from public.ak_practice_sessions where id = p_session and student_id = v_sid for update;
  if not found then raise exception 'practice session not found' using errcode = 'P0002'; end if;
  if ps.status = 'active' then
    v_dur := least(extract(epoch from (now() - ps.started_at))::int, 3 * 3600);
    update public.ak_practice_sessions set status = 'finished', finished_at = now(), duration_sec = v_dur where id = p_session;
    if ps.answered >= 5 then
      v_bonus := ak_private.add_xp(v_sid, 'session_bonus', p_session::text, 20);
      if ps.kind = 'review' then v_daily := ak_private.add_xp(v_sid, 'daily_challenge', ak_private.local_date('Europe/Kyiv')::text, 30); end if;
    end if;
    update public.ak_practice_sessions set xp_awarded = xp_awarded + v_bonus + v_daily where id = p_session;
    if ps.lesson_id is not null and ps.answered > 0 then
      insert into public.ak_student_lesson_progress(student_id, lesson_id, practice_sessions, best_accuracy, last_practised_at)
      values (v_sid, ps.lesson_id, 1, round(100.0 * ps.correct / ps.answered, 1), now())
      on conflict (student_id, lesson_id) do update set practice_sessions = public.ak_student_lesson_progress.practice_sessions + 1,
         best_accuracy = greatest(coalesce(public.ak_student_lesson_progress.best_accuracy, 0), excluded.best_accuracy), last_practised_at = now();
    end if;
  end if;
  v_new := ak_private.award_achievements(v_sid);
  select * into ps from public.ak_practice_sessions where id = p_session;
  return jsonb_build_object(
    'answered', ps.answered, 'correct', ps.correct, 'mistakes', ps.answered - ps.correct,
    'accuracy', case when ps.answered = 0 then null else round(100.0 * ps.correct / ps.answered) end,
    'duration_sec', ps.duration_sec, 'xp', ps.xp_awarded, 'bonus', v_bonus, 'daily', v_daily, 'new_achievements', to_jsonb(v_new),
    'review_words', coalesce((select jsonb_agg(distinct vi.word) from public.ak_practice_attempts pa join public.ak_vocabulary_items vi on vi.id = pa.vocabulary_item_id
                              where pa.session_id = p_session and not pa.is_correct), '[]'::jsonb),
    'total_xp', ak_private.student_xp(v_sid), 'level', ak_private.level_for(ak_private.student_xp(v_sid)));
end $$;

-- бібліотека слів учня
create or replace function public.ak_student_vocabulary(p_device text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', vi.id, 'word', vi.word, 'type', vi.word_type, 'translation', vi.translation,
            'definition', vi.definition, 'example', vi.example, 'pron', vi.pronunciation, 'lesson', l.number, 'unit', u.number,
            'status', coalesce(vp.status, 'new'), 'accuracy', vp.current_accuracy, 'attempts', coalesce(vp.total_attempts, 0),
            'due', coalesce(vp.next_review_at <= now(), false), 'next_review_at', vp.next_review_at) order by l.number, vi.word)
    from public.ak_vocabulary_items vi
    join (select distinct c.lesson_id from ak_private.student_content_lessons(v_sid) c) a on a.lesson_id = vi.lesson_id
    join public.ak_lessons l on l.id = vi.lesson_id left join public.ak_units u on u.id = l.unit_id
    left join public.ak_vocabulary_progress vp on vp.vocabulary_item_id = vi.id and vp.student_id = v_sid), '[]'::jsonb);
end $$;

create or replace function public.ak_student_mistakes(p_device text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid := ak_private.device_student(p_device);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'item_type', m.item_type, 'item_id', m.item_id, 'exercise', m.exercise,
            'question', m.question, 'student_answer', m.student_answer, 'correct_answer', m.correct_answer, 'explanation', m.explanation,
            'lesson', l.number, 'topic', m.topic, 'attempts', m.wrong_count, 'status', m.status, 'date', m.last_wrong_at)
            order by (m.status = 'resolved'), m.last_wrong_at desc)
    from public.ak_student_mistakes m left join public.ak_lessons l on l.id = m.lesson_id where m.student_id = v_sid), '[]'::jsonb);
end $$;

-- ───────────────────────── права ─────────────────────────
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname like 'ak\_student\_%' loop
    execute format('revoke all on function %s from public', f.sig);
    execute format('grant execute on function %s to anon, authenticated', f.sig);
  end loop;
end $$;
revoke all on all functions in schema ak_private from public, anon;
