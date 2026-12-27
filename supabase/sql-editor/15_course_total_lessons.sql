-- ═══════════════════════════════════════════════════════════════════════════
--  ADVANCED KIDS 2.0 · MIGRATION 006 — синхронізація курсу на будь-яку кількість уроків (зараз 110)
--  Змінює ЛИШЕ функцію ak_teacher_sync_course. Таблиці, дані груп, учнів і прогрес не чіпає.
--  Самі уроки додає Teacher Dashboard після входу: кількість — totalLessons у study/data/course.js.
--  Що виправлено:
--    1) коди уроків 100+ (L100…L110): раніше обрізалися до L10 / L11 і конфліктували;
--    2) коли урок «Coming Soon» стає уроком повторення, оновлюється і meta.reviews
--       (інакше практика не відкривала б матеріали уроків, які він повторює).
--  Повторний запуск безпечний.
-- ═══════════════════════════════════════════════════════════════════════════
create or replace function public.ak_teacher_sync_course(p_course_code text, p_units jsonb, p_lessons jsonb) returns jsonb
language plpgsql security invoker set search_path = public, pg_temp as $$
declare v_course uuid; u jsonb; l jsonb; v_added int := 0; v_updated int := 0; v_unit uuid; v_ins boolean; v_no text;
begin
  perform ak_private.require_teacher();
  select id into v_course from public.ak_courses where code = p_course_code;
  if v_course is null then raise exception 'course not found'; end if;
  for u in select * from jsonb_array_elements(coalesce(p_units, '[]')) loop
    insert into public.ak_units(course_id, number, title) values (v_course, (u ->> 'number')::int, u ->> 'title')
    on conflict (course_id, number) do update set title = excluded.title where public.ak_units.title is distinct from excluded.title;
  end loop;
  for l in select * from jsonb_array_elements(coalesce(p_lessons, '[]')) loop
    v_no := l ->> 'number';
    select id into v_unit from public.ak_units where course_id = v_course and number = (l ->> 'unit')::int;   -- без юніту → null
    insert into public.ak_lessons(course_id, unit_id, number, code, title, lesson_type, page_url, meta)
    values (v_course, v_unit, v_no::int, 'L' || lpad(v_no, greatest(2, length(v_no)), '0'), l ->> 'title',
            coalesce(nullif(l ->> 'type', ''), 'other'), nullif(l ->> 'page_url', ''), jsonb_build_object('reviews', l -> 'reviews'))
    on conflict (course_id, number) do update set
      title = excluded.title, page_url = coalesce(excluded.page_url, public.ak_lessons.page_url), unit_id = excluded.unit_id,
      lesson_type = excluded.lesson_type, meta = public.ak_lessons.meta || excluded.meta
    where (public.ak_lessons.title, public.ak_lessons.page_url, public.ak_lessons.unit_id, public.ak_lessons.lesson_type,
           coalesce(public.ak_lessons.meta -> 'reviews', 'null'::jsonb))
          is distinct from (excluded.title, coalesce(excluded.page_url, public.ak_lessons.page_url), excluded.unit_id, excluded.lesson_type,
           coalesce(excluded.meta -> 'reviews', 'null'::jsonb))
    returning (xmax = 0) into v_ins;
    if v_ins is true then v_added := v_added + 1; elsif v_ins is false then v_updated := v_updated + 1; end if;
    v_ins := null;
  end loop;
  return jsonb_build_object('added', v_added, 'updated', v_updated);
end $$;
revoke all on function public.ak_teacher_sync_course(text, jsonb, jsonb) from public, anon;
grant execute on function public.ak_teacher_sync_course(text, jsonb, jsonb) to authenticated;
