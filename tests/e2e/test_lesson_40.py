"""Lesson 40 · acceptance tests (Presentation Mode, без бази).
   python3 tests/e2e/test_lesson_40.py            (CHROME=/шлях/до/chrome за потреби)"""
import os, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):                                   # Range → перемотування відео, як на GitHub Pages
        rng, f = self.headers.get('Range'), self.translate_path(self.path)
        try:
            if rng and os.path.isfile(f):
                n = os.path.getsize(f); a, z = rng.split('=')[1].split('-'); a = int(a or 0); z = min(int(z or n - 1), n - 1)
                self.send_response(206); self.send_header('Content-Type', self.guess_type(f)); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Range', f'bytes {a}-{z}/{n}'); self.send_header('Content-Length', str(z - a + 1)); self.end_headers()
                with open(f, 'rb') as h: h.seek(a); self.wfile.write(h.read(z - a + 1))
            else: super().do_GET()
        except (ConnectionResetError, BrokenPipeError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/lessons/lesson-40/'
res = []; errs = []
def ok(c, m): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + m)
with sync_playwright() as pw:
    kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
    b = pw.chromium.launch(args=['--no-sandbox'], **kw); ctx = b.new_context(viewport={'width': 1440, 'height': 810}); q = ctx.new_page()
    q.on('pageerror', lambda e: errs.append(str(e)))
    E = q.evaluate; js = lambda s: q.evaluate(s); go = lambda s: q.evaluate('s=>L40K.go(s)', s)
    click = lambda s: q.locator(s).first.click(); pick = lambda z: q.locator(f'[data-a=zPick][data-z={z}]').click()
    dis = lambda z: q.locator(f'[data-a=zPick][data-z={z}]').get_attribute('aria-disabled') == 'true'
    left = lambda: js("document.querySelector('.bg-n b').textContent")
    def reload(): q.wait_for_timeout(200); q.reload(); q.wait_for_timeout(350)
    q.goto(BASE + 'lesson-40.html'); q.wait_for_timeout(300)
    # ── Teacher Setup
    ok(js("APP.eng.active().length") == 5, 'Setup: 5 students by default')
    ok(js("APP.S.eng.preset") == 'compact' and 'Compact' in js("document.querySelector('.tasks .seg .on').textContent"), 'Setup: Compact is selected by default')
    ok(js("L40K.estimate().tasks") == 35 and 30 <= js("L40K.estimate().min") <= 32, f"Setup: 35 tasks, ≈{js('L40K.estimate().min')} min")
    click('[data-a=suMult][data-st=reading][data-d="1"]'); ok(js("L40K.estimate().tasks") == 40 and js("APP.eng.target('reading')") == 2 and js("APP.eng.target('vocab')") == 1, 'Setup: multipliers are independent, total updates 35 → 40')
    ok(js("APP.S.eng.preset") == 'custom', 'Setup: changed multiplier → Custom')
    for p, t in (('balanced', 45), ('intensive', 75), ('compact', 35)): click(f'[data-a=suPreset][data-p={p}]'); ok(js("L40K.estimate().tasks") == t and not js("L40K.STAGES.some(s=>APP.eng.shortage(s.id))"), f'Setup: {p} = {t} tasks, no shortage for 5 students')
    for i in range(3): click('[data-a=suMult][data-st=nominal][data-d="1"]')
    ok(js("APP.eng.shortage('nominal')") == 10 and q.locator('.badr .warnt').count() == 1, 'Setup: 5 × 4 = 20 > 10 unique tasks → clear warning')
    ids = js("APP.eng.queue('nominal').map(t=>t.tid)"); ok(len(ids) == len(set(ids)) == 10, 'Setup: no task is silently repeated')
    click('[data-a=expand][data-st=nominal]'); ok(js("APP.eng.capacity('nominal')") == 20 and js("APP.eng.shortage('nominal')") == 0, 'Setup: expanded bank covers the shortage')
    js("APP.eng.useExpanded('nominal',false)"); js("L40K.rerender()"); click('[data-a=fitMult][data-st=nominal]'); ok(js("APP.eng.target('nominal')") == 2, 'Setup: “Reduce” offers the biggest safe multiplier (×2)')
    click('[data-a=suPreset][data-p=compact]')
    for i, n in enumerate(['Anna', 'Max', 'Sofia', 'Dan', 'Lina']): q.locator('.slist input.inp').nth(i).fill(n); q.keyboard.press('Tab')
    click('[data-a=suStart]'); ok(js("APP.S.scr") == 's1-hero', 'Start Lesson opens the hero screen')
    # ── Task distribution
    ok(js("['nominal','conditional','relative'].every(s=>APP.eng.queue(s).length===5)"), 'Distribution: 5 students × 1 = 5 tasks in every grammar stage')
    ok(js("APP.eng.active().every(s=>APP.eng.studentStats(s.id).every(x=>x.pending===1))"), 'Distribution: equal number of tasks for everyone')
    ok(js("new Set(APP.eng.queue('vocab').map(t=>APP.eng.task('vocab',t.tid).cat)).size") == 3, 'Distribution: all three vocabulary categories')
    ok(js("new Set(APP.eng.queue('relative').map(t=>APP.eng.task('relative',t.tid).voice)).size") == 2, 'Distribution: active and passive clauses')
    ok(js("new Set(APP.eng.queue('conditional').map(t=>APP.eng.task('conditional',t.tid).k)).size") == 5, 'Distribution: all five conditional structures in one round')
    ok(js("(()=>{const l=APP.eng.active().map(s=>APP.eng.load(s.id));return Math.max(...l)-Math.min(...l)})()") <= 4, 'Distribution: difficulty is balanced')
    a = js("JSON.stringify(APP.S.eng.q)"); js("L40K.rerender()"); js("L40K.rerender()"); ok(a == js("JSON.stringify(APP.S.eng.q)"), 'Distribution: assignments do not change on re-render')
    # ── Навігація, Focus, відповіді
    q.keyboard.press('ArrowRight'); ok(js("APP.S.scr") == 's1-video', 'Navigation: Next'); q.keyboard.press('ArrowLeft'); ok(js("APP.S.scr") == 's1-hero', 'Navigation: Previous')
    go('s2-sprint'); q.keyboard.press('a'); t = js("document.querySelector('.tk').dataset.tid"); ok(js("document.querySelector('.ansline').classList.contains('on')"), 'Answer is hidden until revealed'); q.keyboard.press('f'); q.wait_for_timeout(80)
    ok(js("document.querySelector('.tk').dataset.tid") == t and js("document.querySelector('.ansline').classList.contains('on')") and not q.locator('#side').is_visible() and not q.locator('.tk-more').is_visible(), 'Focus Mode keeps the card and the answer, hides teacher controls'); q.keyboard.press('f')
    ok(js("L40K.partInfo('building').status") == 'skipped', 'Leaving an unfinished stage → Skipped, not Completed')
    # ── відвідуваність
    click('.tk [data-a=tDone]'); click('.tk [data-a=tDone]'); d = js("Object.keys(APP.S.eng.done.vocab)")
    js("APP.eng.setActive(APP.eng.active()[4].id,false)"); ok(js("Object.keys(APP.S.eng.done.vocab)") == d and js("APP.eng.stageSummary('vocab').left") == 2, 'Attendance: completed tasks stay, only unfinished are recalculated (5 → 4)')
    js("APP.eng.addStudent('Mark')"); ok(js("Object.keys(APP.S.eng.done.vocab)") == d and js("APP.eng.queue('vocab').length") == 3, 'Attendance: a new student gets a task (4 → 5)')
    js("APP.eng.setActive(APP.S.eng.students[5].id,false);APP.eng.setActive(APP.S.eng.students[4].id,true);L40K.rerender()")
    before = js("APP.eng.stageSummary('vocab').total"); js("APP.eng.addExtra('vocab',APP.eng.active()[0].id)"); ok(js("APP.eng.stageSummary('vocab').total") == before and js("APP.eng.stageSummary('vocab').leftReq") == 3, 'Optional task does not change N × R'); js("L40K.rerender()")
    while js("APP.eng.current('vocab')!==null"): click('.scr [data-a=tDone]')
    ok(js("L40K.partInfo('community').status") == 'completed', 'Stage 2 completed after all required tasks')
    go('s4-doc'); click('.tk [data-a=tSkip]'); ok(js("APP.eng.stageSummary('nominal').ok") == 0 and js("APP.eng.stageSummary('nominal').skipped") == 1, 'Skipped task is not counted as completed')
    for i in range(4): click('.tk [data-a=tDone]')
    ok(q.locator('.stamp').count() == 1 and js("L40K.partInfo('proposal').done"), '“Proposal approved” appears after the last sentence')
    js("APP.eng.setMult('conditional',0)"); go('s4-doc'); q.keyboard.press('ArrowRight'); q.keyboard.press('ArrowRight'); ok(js("APP.S.scr") != 's5-cases', '×0: Next skips the individual practice'); go('s5-cases'); ok('×0' in js("document.querySelector('#view').textContent"), '×0: the block can still be opened by hand'); js("APP.eng.setMult('conditional',1)")
    # ── Vocabulary Bank
    click('#top [data-a=words]'); ok(q.locator('.wds .wd').count() == 36, 'Vocabulary Bank: 36 expressions'); q.fill('#vbQ', 'хаос'); ok(q.locator('.wds .wd').count() == 1 and 'mayhem' in q.locator('.wds').inner_text(), 'Vocabulary Bank: search by translation'); q.fill('#vbQ', "can't"); ok(q.locator('.wds .wd').count() == 1, 'Vocabulary Bank: search by word'); q.fill('#vbQ', '')
    click('#modal [data-a=vbCat][data-k=gaming]'); ok(q.locator('.wds .wd').count() == 16, 'Vocabulary Bank: category filter (16)'); click('#modal [data-a=vbRand]'); ok(q.locator('.wd.big').count() == 1, 'Random Word'); click('#modal [data-a=vbShow][data-k=ua]'); ok(q.locator('.wd em').count() == 0, 'Show/Hide Translation'); click('#modal [data-a=vbAlias]'); ok(q.locator('.al-c').count() == 1, 'Alias mode'); q.keyboard.press('Escape'); ok(js("APP.S.scr") == 's5-cases', 'Vocabulary Bank does not lose the current screen'); js("APP.S.vb.cat='all';APP.S.vb.mode='list'")
    # ── Hangout Builder
    go('s7-zones'); pick('gaming'); pick('tech'); ok(left() == '$2,000' and dis('creative') and 'Not enough budget' in q.locator('.zc', has_text='Creative Studio').inner_text(), 'Case B: $8,000 spent → Creative Studio is disabled with “Not enough budget”')
    q.locator('[data-a=zPick][data-z=creative]').click(force=True); ok(js("APP.S.sel") == ['gaming', 'tech'] and left() == '$2,000' and '$3,000' in q.locator('#toasts').inner_text(), 'Case B: the zone is not added, budget stays positive, reason is explained')
    pick('tech'); pick('creative'); pick('chill'); ok(left() == '$1,500' and js("L40K.BUILD.cost(APP.S.sel)") == 8500 and js("L40K.BUILD.valid(APP.S.sel)"), 'Case A: 4,000 + 3,000 + 1,500 = $8,500, left $1,500, plan can be confirmed')
    q.locator('[data-a=zPick][data-z=boardgames]').click(force=True); ok(js("APP.S.sel") == ['gaming', 'creative', 'chill'], 'Case C: a fourth zone cannot be added')
    pick('chill'); ok(left() == '$3,000' and not dis('boardgames') and not js("L40K.BUILD.valid(APP.S.sel)"), 'Case D: deselect → money is back, zones available, plan not valid'); go('s7-confirm'); ok(q.locator('[data-a=bConfirm]').count() == 0, 'Case D: Confirm Plan is not available with two zones'); go('s7-zones'); pick('chill')
    go('s7-confirm'); click('[data-a=bConfirm]'); ok(js("APP.S.plan") == ['gaming', 'creative', 'chill'] and 'plan confirmed' in q.locator('.confirm h1').inner_text().lower(), 'PROJECT PLAN CONFIRMED')
    go('s7-zones'); q.locator('[data-a=zPick][data-z=chill]').click(force=True); ok(js("APP.S.sel.length") == 3, 'Confirmed plan is locked until “Edit Selection”')
    # ── Breakout
    go('s8-teams'); ok(js("L40K.teams().map(t=>t.members.length)") == [2, 3] and js("L40K.teams().map(t=>t.zone)") == ['gaming', 'creative'], 'Breakout: 5 students → 2 + 3, zones come from the plan')
    ok(q.locator('[data-bozone="1"] option').all_inner_texts() == ['Gaming Arena', 'Creative Studio', 'Chill Zone'], 'Breakout: only confirmed zones can be assigned')
    go('s8-work'); ok(js("L40K.T.left") == 240, 'Breakout: timer = 4 minutes by default'); q.fill('[data-note="1"]', 'Retro games on Friday'); q.fill('[data-zname="1"]', 'Pixel Cave')
    click('#view [data-a=tToggle]'); q.wait_for_timeout(2300); click('#view [data-a=tToggle]'); x = js("L40K.T.left"); q.wait_for_timeout(1300); ok(x in (237, 238) and js("L40K.T.left") == x, 'Timer: start and pause'); click('#view [data-a=tToggle]'); q.wait_for_timeout(1200); ok(js("L40K.T.left") < x, 'Timer: resume')
    y = js("L40K.T.left"); q.keyboard.press('Escape'); js("L40K.ACT.focus()"); q.wait_for_timeout(60); ok(js("L40K.T.running") and js("L40K.T.left") >= y - 1, 'Timer keeps running when the mode changes'); js("L40K.ACT.focus()")
    click('#view [data-a=tAdd]'); ok(js("L40K.T.left") > 240, 'Timer: +30 s'); click('#view [data-a=tEnd]'); ok(js("L40K.T.left") == 0 and js("APP.S.notes[1]") == 'Retro games on Friday' and js("document.querySelector('[data-note=\"1\"]').value") == 'Retro games on Friday', 'Timer end keeps the team notes')
    go('s8-teams'); q.locator('[data-a=boMove][data-d="1"]').first.click(); ok(js("APP.S.notes[1]") == 'Retro games on Friday' and js("APP.S.plan.length") == 3, 'Moving a student keeps notes and progress')
    for f, n in (('pairs', [2, 3]), ('solo', [1] * 5), ('teams', [2, 3])): click(f'[data-a=boFormat][data-f={f}]'); ok(js("L40K.teams().map(t=>t.members.length)") == n, f'Breakout mode {f}: {n}')
    go('s7-confirm'); click('[data-a=bEdit]'); pick('creative'); pick('boardgames'); go('s7-confirm'); click('[data-a=bConfirm]'); ok(q.locator('#modal select').count() == 1 and js("APP.S.editing"), 'Edited plan: warning about the team that lost its zone'); q.locator('#modal select').select_option('boardgames'); click('#raOk'); ok(js("APP.S.plan") == ['gaming', 'chill', 'boardgames'] and js("APP.S.teams[1].zone") == 'boardgames' and js("APP.S.notes[1]") == 'Retro games on Friday', 'Edited plan: team is reassigned, notes are kept')
    # ── збереження
    go('s8-present'); click('[data-a=pDone]'); reload(); ok(js("APP.S.scr") == 's8-present' and js("APP.S.presentIdx") == 1 and js("APP.S.plan.length") == 3 and js("APP.S.notes[1]") == 'Retro games on Friday', 'Refresh restores screen, plan, teams and notes')
    click('[data-a=pDone]'); ok(js("L40K.partInfo('teams').done"), 'Team projects completed after all presentations')
    # ── фінал
    go('s9-summary'); q.wait_for_timeout(200); txt = q.locator('.final').inner_text(); ok(all(z in txt for z in ('Gaming Arena', 'Chill Zone', 'Board Game Lounge', 'Pixel Cave')) and 'Creative Studio' not in txt, 'Final: exactly the three confirmed zones and the team name')
    ok('$7,500' in txt and '$2,500' in txt, 'Final: budget used $7,500, remaining $2,500'); ok('completed with skipped' in txt.lower() and 'mission complete' not in txt.lower() and q.locator('.f-c .no').count() == 2 and q.locator('.f-c .ok').count() == 3, 'Final: skipped stages are shown honestly (survey, rules)')
    reload(); ok(js("APP.S.scr") == 's9-summary' and '$7,500' in q.locator('.final').inner_text(), 'Final screen survives refresh')
    # ── ігри
    go('s10-games'); ok('Link not configured' in q.locator('.gcards').inner_text() and q.locator('a[href*="kahoot"]').count() == 0, 'Kahoot: “Link not configured”, no invented link'); ok(q.locator('a[href="https://odissey1505.github.io/alias-game/"]').count() == 1, 'Alias link')
    click('[data-g=quiz]'); o1 = q.locator('.qo').inner_text(); js("L40K.rerender()"); ok(o1 == q.locator('.qo').inner_text(), 'Quiz: options are shuffled once and stay in place'); js("(()=>{const b=[...document.querySelectorAll('.qo button')].find(x=>x.dataset.k==='0');b.click()})()"); click('[data-a=qShow]'); ok("angry" in q.locator('.qo .ok').inner_text(), 'Quiz: the correct answer stays correct after shuffling')
    js("APP.S.settings.motion=false;APP.S.wheel.turns={};L40K.rerender()"); js("APP.S.gz='wheel';L40K.rerender()"); seen = []
    for i in range(5): click('[data-a=wSpin]'); q.wait_for_timeout(160); seen.append(js("APP.S.wheel.last.id"))
    ok(len(set(seen)) == 5, 'Wheel: nobody is repeated before everyone has had a turn')
    # ── скидання, групи
    js("L40K.openPanel('session')"); click('#panel [data-a=restartLesson]'); ok(q.locator('#cOk').count() == 1 and js("APP.S.plan.length") == 3, 'Reset asks for confirmation'); click('#cOk'); q.wait_for_timeout(500); ok(js("APP.S.plan") is None and js("APP.S.scr") == 'setup' and js("APP.eng.active()[0].name") == 'Anna', 'Reset clears the lesson, names stay')
    click('[data-a=suGroup][data-g="633"]'); q.wait_for_timeout(400); click('[data-a=suStart]'); go('s3-read'); go('setup'); click('[data-a=suGroup][data-g="645"]'); q.wait_for_timeout(600); ok(js("APP.S.group") == '645' and not js("APP.S.started"), 'Groups: 645 starts clean'); click('[data-a=suGroup][data-g="633"]'); q.wait_for_timeout(600); ok(js("APP.S.resumeAt") == 's3-read', 'Groups: progress of 633 is kept')
    click('[data-a=suResume]'); ok(js("APP.S.scr") == 's3-read', 'Resume Lesson')
    js("L40K.ACT.quickFinish()"); click('#cOk'); ok(js("APP.S.scr") == 's9-video' and js("L40K.partInfo('rules').status") == 'skipped', 'Quick Finish → Grand Opening, unfinished stages are skipped')
    # ── медіа
    go('s1-video'); q.wait_for_timeout(500); v = "document.querySelector('.vp video')"; ok(js(v + ".paused"), 'Video: no autoplay'); click('.vbig'); q.wait_for_timeout(900); can = js(v + ".currentTime>0")
    if can:
        js(v + ".currentTime=5.6")
        try: q.wait_for_function("document.querySelector('.vsub').textContent!==''", timeout=4000)
        except Exception: pass
        ok('Imagine what we could do' in q.locator('.vsub').inner_text(), 'Video: plays, subtitles in sync'); click('.vp [data-a=vSub]'); q.wait_for_timeout(300); ok(q.locator('.vsub').inner_text() == '', 'Video: subtitles off')
        click('.vp [data-a=vMute]'); ok(js(v + ".muted"), 'Video: mute'); js(v + ".pause()"); click('.vp [data-a=vReplay]'); q.wait_for_timeout(300); ok(js(v + ".currentTime<2"), 'Video: replay')
    else: print('SKIP Video playback: this browser has no H.264 codec')
    p2 = ctx.new_page(); p2.on('pageerror', lambda e: errs.append(str(e))); p2.route('**/*.mp4', lambda r: r.abort()); p2.route('**/img/**', lambda r: r.abort()); p2.goto(BASE + 'lesson-40.html'); p2.wait_for_timeout(300); p2.evaluate("L40K.go('s1-video')"); p2.wait_for_timeout(900); ok(p2.locator('.vp.off').count() == 1, 'Missing video → fallback scene'); p2.evaluate("L40K.go('s1-chat')"); p2.wait_for_timeout(500); ok(p2.evaluate("[...document.images].every(i=>i.naturalWidth>0||!i.complete)") and p2.locator('.chat .art svg').count() >= 1, 'Missing images → drawn scenes, no broken icons'); p2.close()
    # ── адаптив: жодної горизонтальної прокрутки
    js("APP.S.sel=['gaming','creative','chill'];APP.S.plan=APP.S.sel.slice()")
    for w, h in ((1920, 1080), (1366, 768), (820, 1180), (390, 844), (360, 740)):
        q.set_viewport_size({'width': w, 'height': h}); bad = []
        for s in js("L40K.SCREENS.map(s=>s.id)"):
            js("L40K.closeModal()"); E('s=>L40K.go(s)', s); q.wait_for_timeout(30)
            if js("Math.max(document.querySelector('#stage').scrollWidth-document.querySelector('#stage').clientWidth,document.documentElement.scrollWidth-innerWidth)") > 1: bad.append(s)
        ok(not bad, f'No horizontal overflow on 27 screens at {w}×{h} {bad or ""}')
    # ── сторінка місії
    q.set_viewport_size({'width': 390, 'height': 844}); q.goto(BASE + 'mission.html?team=2&zone=creative&size=3&min=4'); q.wait_for_timeout(300); t = q.locator('#mp').inner_text(); ok('Team 2' in t and 'Creative Studio' in t and '4:00' in t and 'Creative Lab' not in t and 'Anna' not in t, 'Mission page: zone, timer, no names and no sample'); ok(js("document.documentElement.scrollWidth<=innerWidth"), 'Mission page: no overflow on a phone')
    b.close()
ok(not errs, f'No JavaScript errors {errs[:3] or ""}')
print(f'\n{sum(res)} PASS, {len(res) - sum(res)} FAIL')
