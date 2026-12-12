import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
log = []
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p = new_page(b, log)
    p.goto(BASE + '/teacher/')
    p.wait_for_selector('#loginForm')
    p.fill('[name=email]', 'taras@test.local'); p.fill('[name=password]', 'secret-pass-1'); p.click('[type=submit]')
    p.wait_for_selector('.hello', timeout=15000)
    p.wait_for_timeout(800)
    p.screenshot(path=SHOTS + '/dash.png', full_page=True)
    ctx.storage_state(path=STATE)
    print('PASS Teacher login (email + password) → Dashboard: ' + p.inner_text('.hello').split(chr(10))[0])
    b.close()
for l in log: print(l)
