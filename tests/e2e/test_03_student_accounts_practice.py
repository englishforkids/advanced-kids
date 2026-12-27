import sys, json, re; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
log = []; R = []
ids = json.load(open(os.path.join(SHOTS, 'ids.json')))
def ok(c, m): R.append(('PASS' if c else 'FAIL', m)); print(('PASS ' if c else 'FAIL ') + m)
def answer_current(s, correct=True):
    q = s.evaluate("(()=>{const q=SA.practice.run.queue[SA.practice.run.idx]; return {ex:q.ex, opts:q.opts||null, it:q.item, typed:!!q.typed, t:q.gtype}})()")
    it = q['it']; ex = q['ex']
    want = {'en_ua': it.get('translation'), 'ua_en': it.get('word'), 'en_def': it.get('definition'), 'def_en': it.get('word'), 'sentence': it.get('word')}.get(ex)
    if q['opts']:
        target = want if correct else [o for o in q['opts'] if o != want][0]
        s.locator('.opt', has_text=target).first.click()
    elif q['typed']:
        s.fill('#ans', it['word'] if correct else 'zzz wrong'); s.click('#af button')
    s.wait_for_selector('#next'); s.click('#next'); s.wait_for_timeout(300)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    tctx, t = new_page(b, log, storage=STATE)
    gt = ids['gt']
    t.goto(BASE + f'/teacher/#/group/{gt}/students'); t.wait_for_selector('table.tbl')
    sid = t.locator('tr:has-text("Anna K.")').get_attribute('data-id')
    t.click(f'[data-sm="{sid}"]'); t.click('.menu-pop button:has-text("Generate Access Link")')
    t.wait_for_selector('#gen'); t.click('#gen'); t.wait_for_selector('#lkText')
    link = t.inner_text('#lkText'); ok('/student/#activate=' in link, 'Access link generated')
    t.click('#qrb'); t.wait_for_selector('.qr svg'); ok(True, 'QR code generated')
    t.screenshot(path=SHOTS + '/access-link.png')
    t.click('dialog .dlg-f .btn'); 
    # TEST 9 — activation on a phone
    sctx, s = new_page(b, log, viewport=(390, 844))
    s.goto(link); s.wait_for_selector('#startBtn')
    ok('Hi, Anna K.!' in s.inner_text('h1') and 'Group TEST-1' in s.inner_text('.welcome'), 'Student sees own name and group')
    ok('activate' not in s.url, 'Token removed from the address bar')
    s.click('.avpick [data-a="🐼"]'); s.screenshot(path=SHOTS + '/student-activate.png')
    s.click('#startBtn'); s.wait_for_selector('.hey')
    ok('HEY, ANNA K.!' in s.inner_text('.hey').upper(), 'Home: HEY, ANNA K.!')
    s.screenshot(path=SHOTS + '/student-home.png', full_page=True)
    # used link no longer works
    xctx, x = new_page(b, log, viewport=(390, 844)); x.goto(link); x.wait_for_selector('.welcome h1')
    ok('Link not valid' in x.inner_text('.welcome h1'), 'Used link does not activate again'); xctx.close()
    # My Lessons
    s.goto(BASE + '/student/#/lessons'); s.wait_for_selector('.lesson')
    open_l = s.locator('.lesson:not(.locked)').count(); ok(open_l == 1 and s.locator('.lesson.locked:not(#soonLessons)').count() == 50, f'Only completed L36 is open (open={open_l})')
    s.screenshot(path=SHOTS + '/student-lessons.png')
    # TEST 11 — practice
    s.click('.lesson:not(.locked) a:has-text("Practise")'); s.wait_for_selector('[data-ex]')
    s.click('[data-ex="en_ua"]'); s.click('[data-len="5"]'); s.click('#go'); s.wait_for_selector('.opt')
    s.screenshot(path=SHOTS + '/student-question.png')
    answer_current(s, True); answer_current(s, False)
    s.screenshot(path=SHOTS + '/student-feedback.png')
    for _ in range(3): answer_current(s, True)
    s.wait_for_selector('.result'); s.screenshot(path=SHOTS + '/student-result.png', full_page=True)
    ok('4/5' in s.inner_text('.score'), 'Summary: 4/5 correct')
    s.goto(BASE + '/student/#/mistakes'); s.wait_for_selector('.wcard'); ok(s.locator('.wcard').count() == 1, 'My Mistakes shows the wrong answer')
    s.goto(BASE + '/student/#/vocabulary'); s.wait_for_selector('.wcard'); 
    ok(s.locator('.wcard .pill:has-text("mastered")').count() == 0, 'No word is Mastered after one correct answer')
    # grammar practice
    s.goto(BASE + '/student/#/grammar'); s.wait_for_selector('.tile'); s.click('.tile >> nth=0'); s.wait_for_selector('#go'); s.click('[data-len="5"]'); s.click('#go'); s.wait_for_selector('#qbox')
    s.screenshot(path=SHOTS + '/student-grammar.png')
    ok(s.locator('#qbox').count() == 1, 'Grammar practice runs (answers checked on the server)')
    if s.locator('.opt').count(): s.locator('.opt').first.click()
    elif s.locator('[data-p]').count(): s.locator('[data-p]').first.click()
    else: s.fill('#ans', 'my answer'); s.click('#af button')
    s.wait_for_selector('#next'); s.screenshot(path=SHOTS + '/student-grammar-fb.png'); s.click('#next'); s.wait_for_timeout(300)
    s.click('#exit'); s.wait_for_selector('.hey'); ok(s.locator('#contRun').count() == 1, 'Exit and Save → Continue Practice on Home')
    # next login
    s.goto(BASE + '/student/'); s.wait_for_selector('#cont'); ok('Welcome back, Anna K.!' in s.inner_text('h1'), 'Next login: Welcome back + Continue as')
    s.screenshot(path=SHOTS + '/student-welcome.png'); s.click('#cont'); s.wait_for_selector('.hey')
    # privacy: direct table read with the public key
    st = s.evaluate("""fetch('https://yhekszqxheljbxoucalt.supabase.co/rest/v1/ak_students?select=*',{headers:{apikey:AK_CONFIG.SUPABASE_KEY}}).then(r=>r.status)""")
    ok(st in (401, 403), f'Student cannot read the students table directly (HTTP {st})')
    s.evaluate('SA.refresh()'); s.wait_for_timeout(800); xp1 = s.evaluate('SA.me.xp'); m1 = s.evaluate('SA.me.stats.open_mistakes')
    # TEST 12 — second device
    t.click(f'[data-sm="{sid}"]'); t.click('.menu-pop button:has-text("Generate Access Link")'); t.click('#gen'); t.wait_for_selector('#lkText'); link2 = t.inner_text('#lkText'); t.click('dialog .dlg-f .btn')
    dctx, d = new_page(b, log, viewport=(1024, 768)); d.goto(link2); d.wait_for_selector('#startBtn'); d.click('#startBtn'); d.wait_for_selector('.hey')
    ok(d.evaluate('SA.me.xp') == xp1 and d.evaluate('SA.me.stats.open_mistakes') == m1, f'Second device shows the same XP ({xp1}) and open mistakes ({m1})')
    d.screenshot(path=SHOTS + '/student-home-tablet.png', full_page=True)
    # teacher sees results
    t.goto(BASE + '/teacher/#/dashboard'); t.wait_for_selector('.hello'); ok('Anna K.' in t.inner_text('main'), 'Teacher dashboard shows latest practice results')
    t.goto(BASE + f'/teacher/#/student/{sid}/overview'); t.wait_for_selector('.stat'); t.screenshot(path=SHOTS + '/student-profile.png', full_page=True)
    # revoke
    t.goto(BASE + f'/teacher/#/student/{sid}/access'); t.wait_for_selector('#acc2'); t.click('#acc2'); t.wait_for_selector('#logoutAll'); t.click('#logoutAll'); t.wait_for_timeout(800); t.click('dialog .dlg-f .btn')
    s.goto(BASE + '/student/#/home'); s.wait_for_timeout(500); s.reload(); s.wait_for_timeout(2500)
    body = s.inner_text('main'); ok('Welcome' in body and 'HEY' not in body.upper().split('WELCOME')[0], 'After Log Out All Devices the student session no longer works')
    b.close()
errs = [l for l in log if l[0] == 'pageerror' or (l[0] == 'console-error' and 'favicon' not in l[1] and 'ERR_FAILED' not in l[1] and '403' not in l[1] and '401' not in l[1] and '400' not in l[1])]
print('ERRORS:', errs[:12])
json.dump(R, open(os.path.join(SHOTS, 'r3.json'), 'w'))
