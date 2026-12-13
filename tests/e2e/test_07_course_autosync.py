# Новий урок з'являється в Teacher Dashboard БЕЗ SQL: після входу викладача сторінки з index.html
# і слова з study/data/vocabulary-data.js синхронізуються в базу автоматично.
import sys, os, json, subprocess; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
PG = ['psql', '-h', os.environ.get('PGHOST', '/tmp'), '-p', os.environ.get('PGPORT', '5432'), '-U', 'postgres', '-d', os.environ.get('AK_E2E_DB', 'ak_e2e'), '-At', '-c']
def sql(q): return subprocess.run(PG + [q], capture_output=True, text=True, check=True).stdout.strip()
# стан «як на живому Supabase до оновлення»: урок 37 без сторінки, зі старою назвою, старі слова
sql("""update ak_lessons set page_url = null, title = 'Flow State / Passion Pulse' where number = 37;
update ak_vocabulary_items set translation = 'стара версія' where code = 'u4-l37-time-flies';
insert into ak_vocabulary_items(course_id, code, word, lesson_id, unit_id)
  select course_id, 'u4-l37-old-removed-word', 'old removed word', id, unit_id from ak_lessons where number = 37 on conflict (code) do update set lesson_id = excluded.lesson_id;""")
log = []
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p = new_page(b, log, storage=STATE)
    p.add_init_script("try { localStorage.removeItem('ak_course_sync') } catch (e) {}")
    p.goto(BASE + '/teacher/#/library')
    p.wait_for_selector('.hello, .vhead', timeout=15000)
    p.wait_for_function("() => [...document.querySelectorAll('.ti b')].some(b => b.textContent.includes('The Boring Saturday Challenge'))", timeout=15000)
    row = p.evaluate("() => { const b = [...document.querySelectorAll('.ti b')].find(b => b.textContent.includes('The Boring Saturday Challenge')); return b.closest('.ti').parentElement.innerText }")
    ok_page = 'not published' not in row
    db = sql("select coalesce(page_url,'') || '|' || title from ak_lessons where number = 37")
    tr = sql("select translation from ak_vocabulary_items where code = 'u4-l37-time-flies'")
    stale = sql("select coalesce(lesson_id::text, 'null') from ak_vocabulary_items where code = 'u4-l37-old-removed-word'")
    n37 = sql("select count(*) from ak_vocabulary_items vi join ak_lessons l on l.id = vi.lesson_id where l.number = 37")
    print(('PASS' if ok_page and db == 'lessons/lesson-37/lesson-37.html|The Boring Saturday Challenge' else 'FAIL') + f' Lesson 37 published automatically after teacher login: {db}; library row shows Start={ok_page}')
    print(('PASS' if tr.startswith('час летить;') else 'FAIL') + f' Vocabulary updated from the site without SQL: time flies → {tr}')
    print(('PASS' if stale == 'null' and n37 == '10' else 'FAIL') + f' Word removed from the lesson is detached (kept for history): lesson_id={stale}; lesson 37 words={n37}')
    # повторний вхід нічого не переписує
    before = sql("select max(updated_at)::text from ak_vocabulary_items")
    p.reload(); p.wait_for_selector('.vhead', timeout=15000); p.wait_for_timeout(1500)
    after = sql("select max(updated_at)::text from ak_vocabulary_items")
    print(('PASS' if before == after else 'FAIL') + ' Second visit: nothing re-written (sync is skipped when the site has not changed)')
    b.close()
print('ERRORS:', [l for l in log if 'error' in l.lower()])
