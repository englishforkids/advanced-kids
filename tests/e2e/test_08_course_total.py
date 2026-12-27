# Кількість уроків курсу — одне налаштування (totalLessons у study/data/course.js).
# Перевіряє оновлення «як на живій базі»: 51 урок + наявний прогрес → після входу викладача totalLessons уроків, прогрес без змін;
# статуси Coming Soon / In Development на головній, у Dashboard і в кабінеті учня; поступове додавання уроків без зміни коду.
import sys, os, subprocess; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
SRC = open(os.path.join(ROOT, 'study/data/course.js'), encoding='utf8').read()
TOTAL = int(re.search(r'totalLessons\s*:\s*(\d+)', SRC).group(1))
HUB = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
PAGES = [int(x) for x in re.findall(r"^\s+n\s*:\s*(\d+)", re.sub(r'/\*.*?\*/', '', HUB.split('const LESSONS = [')[1].split('\n];')[0], flags=re.S), re.M)]
PG = ['psql', '-h', os.environ.get('PGHOST', '/tmp'), '-p', os.environ.get('PGPORT', '5432'), '-U', 'postgres', '-d', os.environ.get('AK_E2E_DB', 'ak_e2e'), '-At', '-c']
def sql(q): return subprocess.run(PG + [q], capture_output=True, text=True, check=True).stdout.strip()
def ok(c, m): print(('PASS ' if c else 'FAIL ') + m)
# знімок усіх даних, які оновлення не має права змінити
KEEP = """select md5(coalesce(string_agg(x, '|' order by x), '')) from (
  select 'p' || to_jsonb(t)::text x from ak_group_lesson_progress t union all select 's' || to_jsonb(t)::text from ak_students t
  union all select 'g' || (to_jsonb(t) - 'updated_at')::text from ak_groups t union all select 'm' || to_jsonb(t)::text from ak_group_members t
  union all select 'l' || id || number || code from ak_lessons t where number <= 51
  union all select 'v' || to_jsonb(t)::text from ak_vocabulary_progress t union all select 'x' || to_jsonb(t)::text from ak_xp_events t
  union all select 'a' || to_jsonb(t)::text from ak_attendance t) q"""
g633 = sql("select id from ak_groups where number = '633'")
sql(f"""delete from ak_lessons where number > 51;
insert into ak_group_lesson_progress(group_id, lesson_id, status) select '{g633}', id, 'completed' from ak_lessons where number <= 40 on conflict (group_id, lesson_id) do update set status = 'completed'""")
before = sql(KEEP)
log = []
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p = new_page(b, log, storage=STATE)
    # 1. вхід викладача після оновлення сайту: уроки додаються самі, лічильники одразу нові
    p.goto(BASE + f'/teacher/#/group/{g633}/progress')
    p.wait_for_function(f"() => {{ const h = document.querySelector('.prog-head'); return h && h.innerText.includes('of {TOTAL} lessons') }}", timeout=20000)
    head = p.inner_text('.prog-head')
    ok(f'40 of {TOTAL} lessons completed' in head and f'{round(4000 / TOTAL, 1):g}%' in head, f'Teacher login: 40 of {TOTAL}, {round(4000 / TOTAL, 1):g}% (no SQL, no manual reload)')
    ok(sql(KEEP) == before, 'Progress, students, groups, attendance, XP and lesson IDs 1–51 are unchanged')
    ok(sql('select count(*) || \'/\' || count(distinct code) || \'/\' || max(number) from ak_lessons') == f'{TOTAL}/{TOTAL}/{TOTAL}', f'Database: {TOTAL} lessons with unique codes')
    ok('null' not in p.inner_text('#units') and f'Lessons 52–{TOTAL} · Coming Soon' in p.inner_text('#units'), f'Progress: block “Lessons 52–{TOTAL} · Coming Soon”')
    p.click('#expAll'); row = p.locator('.lrow:has(.no:text-is("L42"))').inner_text() if 42 not in PAGES else 'In Development'
    ok('In Development' in row, 'Lesson with a topic but without a page: In Development')
    p.screenshot(path=SHOTS + '/total-progress.png')
    # остання галочка курсу працює й скасовується
    c = p.locator(f'.lrow:has(.no:text-is("L{TOTAL}")) input[type=checkbox]'); c.check(); p.wait_for_timeout(1200)
    ok(f'41 of {TOTAL}' in p.inner_text('.prog-head'), f'Lesson {TOTAL} can be marked'); p.click('#undoLast'); p.wait_for_timeout(1200)
    ok(f'40 of {TOTAL}' in p.inner_text('.prog-head'), 'Undo works')
    # Quick Setup: діапазон до останнього уроку і блок без юніту
    p.click('#qps'); p.wait_for_selector('#qto'); ok(p.locator('#qto option').count() == TOTAL, f'Quick Progress Setup lists {TOTAL} lessons')
    p.click('#qmode [data-m=unit]'); p.select_option('#qunit', 'null'); p.click('dialog .dlg-f button:has-text("Preview Changes")')
    ok(f'{TOTAL - 51} lessons will be changed' in p.inner_text('#qprev'), 'Quick Progress Setup works for lessons without a unit'); p.click('dialog [data-x]')
    p.goto(BASE + '/teacher/#/progress?mode=compare'); p.wait_for_selector('#ct input')
    ok('null' not in p.inner_text('#pv') and p.locator(f'#ct input[data-g="{g633}"]').count() == TOTAL, f'Compare Groups: {TOTAL} rows')
    p.goto(BASE + '/teacher/#/library'); p.wait_for_selector('#libList .lrow'); t = p.inner_text('#main')
    ok(f'{TOTAL} lessons · {len(PAGES)} published' in t and p.locator('#libList .lrow').count() == TOTAL and 'null' not in t, f'Course Library: {TOTAL} lessons, {len(PAGES)} published')
    p.screenshot(path=SHOTS + '/total-library.png')
    p.goto(BASE + '/teacher/#/groups'); p.wait_for_selector('.gcard'); ok(f'40 of {TOTAL} lessons completed' in p.inner_text('.gcard >> nth=0'), 'My Groups counter')
    p.goto(BASE + f'/teacher/#/launch?group={g633}'); p.wait_for_selector('#lsel')
    ok(p.locator('#lsel option').count() == TOTAL and p.locator('#lsel option:not([disabled])').count() == len(PAGES), 'Start Lesson: only published lessons can be started')

    # 2. головна
    h = ctx.new_page(); h.on('pageerror', lambda e: log.append(('pageerror', str(e)))); h.goto(BASE + '/index.html'); h.wait_for_selector('#lessonList .unit')
    ok(f'{len(PAGES)} / {TOTAL}' in h.inner_text('#lessonCount'), 'Hub: ' + h.inner_text('#lessonCount'))
    ok(h.locator('#lessonList .ep').count() == len(PAGES) and h.locator('#lessonList .soonrow').count() == TOTAL - len(PAGES), f'Hub: {len(PAGES)} cards + {TOTAL - len(PAGES)} future lessons = {TOTAL}')
    h.click('#expAll'); h.screenshot(path=SHOTS + '/total-hub.png', full_page=True)
    ok(h.locator('.soonrow', has_text='In Development').count() == len([n for n in range(1, 52) if n not in PAGES]), 'Hub: In Development = lessons 1–51 without a page')
    h.fill('#lessonSearch', str(TOTAL)); ok(h.locator('.soonrow:visible').count() == 1 and h.locator('.ep:visible').count() == 0, f'Hub search finds Lesson {TOTAL}')
    h.fill('#lessonSearch', ''); h.click('[data-done="1"]'); ok(f'1 / {TOTAL} (1%)' in h.inner_text('#lessonCount') and f'1 of {TOTAL}' in h.inner_text('#doneLine'), f'Hub: completed is counted out of {TOTAL}')

    # 3. нові уроки з'являються лише через дані: тема → In Development, картка в LESSONS → доступний
    new = SRC.replace("  ]\n};", "    ,{ n: 6, title: 'TEST UNIT', lessons: [ { n: 52, kind: 'vocab', title: 'TEST TOPIC' }, { n: 53, kind: 'revision', title: 'TEST REVISION', reviews: [52, 52] } ]}\n  ]\n};", 1)
    hub2 = HUB.replace('const LESSONS = [', "const LESSONS = [\n  { n: 52, dir: 'lessons/lesson-52/', home: 'lesson-52.html', title: 'TEST PAGE' },", 1)
    ctx.route('**/study/data/course.js*', lambda r: r.fulfill(body=new, content_type='text/javascript'))
    ctx.route(re.compile(r'/index\.html$'), lambda r: r.fulfill(body=hub2, content_type='text/html') if '/teacher/' not in r.request.url else r.fallback())
    h.goto(BASE + '/index.html'); h.reload(); h.wait_for_selector('#unit-u6'); h.click('#expAll'); u6 = h.inner_text('#unit-u6')
    ok('TEST PAGE' in u6 and 'TEST REVISION' in u6 and 'IN DEVELOPMENT' in u6.upper() and h.locator('#unit-more .soonrow').count() == TOTAL - 53, 'Hub: new unit and lessons appear from data only')
    p.goto(BASE + '/teacher/#/library'); p.reload(); p.wait_for_function("() => window.TA && sessionStorage.getItem('ak_course_sync')"); p.wait_for_timeout(2500)
    row = sql("select l.id is not null, u.number, l.title, l.page_url, (select meta -> 'reviews' from ak_lessons where number = 53) from ak_lessons l left join ak_units u on u.id = l.unit_id where l.number = 52")
    ok(row == 't|6|TEST PAGE|lessons/lesson-52/lesson-52.html|[52, 52]', 'Database: “Coming Soon” lesson became a real one: ' + row)
    ok(sql('select count(*) from ak_lessons') == str(TOTAL) and sql(KEEP) == before, f'Still {TOTAL} lessons, progress unchanged')

    # 4. кабінет учня: майбутні уроки — одним рядком
    ctx.unroute('**/study/data/course.js*'); sql("update ak_lessons set title = 'Coming Soon', unit_id = null, page_url = null, lesson_type = 'other', meta = '{\"reviews\": null}' where number in (52, 53); delete from ak_units where number = 6")
    sid = sql(f"select student_id from ak_group_members where group_id = '{g633}' and left_on is null limit 1") or sql(f"with s as (insert into ak_students(teacher_id, name) select teacher_id, 'Total Test' from ak_groups where id = '{g633}' returning id) insert into ak_group_members(group_id, student_id) select '{g633}', id from s returning student_id").split('\n')[0]
    link = p.evaluate("id => AKDB.rpc('teacher_create_access_link', { p_student: id })", sid)
    tok = link.get('token') if isinstance(link, dict) else link
    sctx, s = new_page(b, log, viewport=(390, 844)); s.goto(BASE + f'/student/#activate={tok}'); s.click('#startBtn'); s.wait_for_selector('.hey')
    s.goto(BASE + '/student/#/lessons'); s.wait_for_selector('#soonLessons'); t = s.inner_text('#main')
    ok(f'Lessons 52–{TOTAL}' in t and 'null' not in t and s.locator('.lesson').count() == 52, f'Student: 51 lessons + one line “Lessons 52–{TOTAL} · Coming Soon”')
    s.screenshot(path=SHOTS + '/total-student.png', full_page=True)
    s.goto(BASE + '/student/#/practice'); s.wait_for_selector('h1'); s.wait_for_timeout(500); ok('null' not in s.inner_text('#main').lower(), 'Student Practice Zone opens')
    b.close()
print('ERRORS:', [l for l in log if l[0] == 'pageerror'])
