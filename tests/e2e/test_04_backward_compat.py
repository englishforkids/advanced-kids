import sys, json, re; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
R = []
def ok(c, m): R.append(('PASS' if c else 'FAIL', m)); print(('PASS ' if c else 'FAIL ') + m)
lessons = sorted(int(x) for x in re.findall(r'lesson-(\d+)/', open(os.path.join(ROOT, 'core/lesson-registry.js')).read() + ''.join(f'lesson-{n}/' for n in json.loads(re.search(r'= (\{.*\});', open(os.path.join(ROOT, 'core/lesson-registry.js')).read(), re.S).group(1)).keys())))
lessons = sorted(set(lessons))
def run(b, n, strip):
    log = []
    ctx, p = new_page(b, log, storage=STATE)
    url = f'{BASE}/lessons/lesson-{n:02d}/lesson-{n:02d}.html'
    if strip:
        def h(route):
            r = route.fetch(); body = r.text().replace('<script src="../../core/ak-bridge.js"></script>', '')
            route.fulfill(response=r, body=body)
        p.route(url, h)
    p.goto(url); p.wait_for_timeout(2500)
    chip = p.evaluate("!!document.querySelector('#ak-bridge')")
    txt = len(p.inner_text('body'))
    errs = sorted(set(e for k, e in log if k == 'pageerror'))
    ctx.close(); return errs, chip, txt
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for n in lessons:
        e1, chip, t1 = run(b, n, False)
        e0, _, t0 = run(b, n, True)
        new = [e for e in e1 if e not in e0]
        ok(not new and chip and abs(t1 - t0) < 400, f'Lesson {n}: opens directly, no new JS errors (pre-existing: {len(e0)}), "Start with a group" chip={chip}')
        if new: print('   NEW:', new[:3])
    b.close()
json.dump(R, open(os.path.join(SHOTS, 'r4.json'), 'w'))
