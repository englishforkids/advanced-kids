-- Advanced Kids 2.0 · крок 8 · джерело: supabase/migrations/20261212000400_student_api.sql (частина 2 з 2)
-- Виконуйте файли з цієї папки строго по черзі. Повторний запуск безпечний.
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
