-- Після міграцій Advanced Kids: чужі об'єкти мають лишитися без змін
do $$
declare n int;
begin
  select count(*) into n from pg_policies where schemaname = 'public' and policyname = 'other_app_policy'
    and tablename in ('grammar_progress','lesson_access','teacher_notes','students','groups');
  if n <> 5 then raise exception 'FAIL: policies of other apps changed (% of 5)', n; end if;
  if not has_table_privilege('anon', 'public.teacher_notes', 'select') then raise exception 'FAIL: anon lost access to other app table'; end if;
  if not exists (select 1 from public.teacher_notes where body = 'other app note') then raise exception 'FAIL: other app data changed'; end if;
  if (select count(*) from information_schema.columns where table_schema='public' and table_name='students') <> 3 then raise exception 'FAIL: other app table altered'; end if;
  if not exists (select 1 from pg_trigger where tgname = 't_touch') then raise exception 'FAIL: other trigger lost'; end if;
  if not has_function_privilege('anon', 'public.teacher_notes_touch()', 'execute') then raise exception 'FAIL: other function privileges changed'; end if;
  select count(*) into n from information_schema.tables where table_schema = 'public' and table_name like 'ak\_%';
  if n <> 28 then raise exception 'FAIL: expected 28 ak_ tables, got %', n; end if;
  raise notice 'PASS: other apps untouched; 28 ak_ tables created';
end $$;
