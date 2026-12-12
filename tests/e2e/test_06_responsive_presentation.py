import sys, json; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
log = []; R = []
ids = json.load(open(os.path.join(SHOTS, 'ids.json')))
def ok(c, m): R.append(('PASS' if c else 'FAIL', m)); print(('PASS ' if c else 'FAIL ') + m)
VPS = [(1920,1080),(1366,768),(1280,720),(1024,768),(390,844),(360,800)]
TPAGES = ['#/dashboard', '#/groups', f'#/group/{ids["g633"]}/students', f'#/group/{ids["g633"]}/progress', '#/progress?mode=compare', f'#/attendance?group={ids["gt"]}',
          f'#/launch?group={ids["g633"]}&lesson=36', '#/analytics', '#/reports', '#/settings', '#/library', '#/students']
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # TEST 13 — responsive (teacher)
    for vw, vh in VPS:
        ctx, p = new_page(b, log, viewport=(vw, vh), storage=STATE)
        bad = []
        for pg in TPAGES:
            p.goto(BASE + '/teacher/' + pg); p.wait_for_selector('#main > :not(.loading)', timeout=15000); p.wait_for_timeout(500)
            ov = p.evaluate('document.documentElement.scrollWidth - innerWidth')
            if ov > 1: bad.append((pg, ov))
        if vw in (1366, 390): p.goto(BASE + '/teacher/#/dashboard'); p.wait_for_selector('.hello'); p.wait_for_timeout(300); p.screenshot(path=f'{SHOTS}/t-dash-{vw}.png')
        if vw == 390:
            p.goto(BASE + f'/teacher/#/group/{ids["g633"]}/progress'); p.wait_for_selector('.prog-head'); p.screenshot(path=SHOTS + '/t-progress-390.png')
        ok(not bad, f'Teacher Dashboard {vw}×{vh}: no horizontal overflow on {len(TPAGES)} pages {bad}')
        ctx.close()
    # student + hub
    for vw, vh in VPS:
        ctx, p = new_page(b, log, viewport=(vw, vh))
        bad = []
        for url in ['/', '/student/']:
            p.goto(BASE + url); p.wait_for_timeout(900)
            ov = p.evaluate('document.documentElement.scrollWidth - innerWidth')
            if ov > 1: bad.append((url, ov))
        if vw == 360: p.goto(BASE + '/'); p.wait_for_timeout(500); p.screenshot(path=SHOTS + '/hub-360.png')
        ok(not bad, f'Hub + Student welcome {vw}×{vh}: no horizontal overflow {bad}')
        ctx.close()
    # Presentation Mode
    ctx, p = new_page(b, log, storage=STATE)
    p.goto(BASE + f'/teacher/#/group/{ids["gt"]}/students'); p.wait_for_selector('table.tbl')
    vis_before = p.locator('th.private').first.is_visible()
    p.keyboard.press('p'); p.wait_for_timeout(200)
    vis_after = p.locator('th.private').first.is_visible()
    ok(vis_before and not vis_after and p.locator('.present-flag').first.is_visible(), 'Presentation Mode (P) hides private statistics columns')
    sid = p.locator('tr:has-text("Anna K.")').get_attribute('data-id')
    p.goto(BASE + f'/teacher/#/student/{sid}/overview'); p.wait_for_selector('.vhead')
    ok(not p.locator('#stab').is_visible() and not p.locator('#acc').is_visible(), 'Presentation Mode hides personal statistics and access links on the student page')
    p.screenshot(path=SHOTS + '/present-student.png')
    p.keyboard.press('p')
    ctx.close()
    # mid-lesson participant changes (config lesson 29 → reload; engine lesson 36 → live)
    ctx, p = new_page(b, log, storage=STATE)
    p.goto(BASE + '/teacher/#/dashboard'); p.wait_for_selector('.hello')
    for n in (29, 36):
        pkt = p.evaluate("""async ([n, gid]) => {
          const L = (await AKDB.select('lessons','id,number,title,page_url',{number:n}))[0];
          const st = await AKCore.getGroupStudents(gid);
          const roster = st.map((s,i)=>({id:s.id, name:s.name, avatar:s.avatar, present: i<3, status: i<3?'present':'absent'}));
          const s = await AKCore.createLessonSession({groupId: gid, lessonId: L.id, roster, settings:{preset:'compact', mult:AKCore.PRESETS.compact}});
          const pkt = {v:1, sessionId:s.id, groupId:gid, groupNumber:'TEST-1', groupColor:'#5FE3B3', lessonId:L.id, lessonNo:n, lessonTitle:L.title, mode:'new', rev:s.rev, startedAt:s.started_at, roster, settings:{preset:'compact', mult:AKCore.PRESETS.compact}, reg:Object.assign({model:'compatible'}, AK_LESSON_REGISTRY[n])};
          AKCore.savePacket(pkt); return {url:L.page_url, id:s.id, late: roster[3].name, key: pkt.reg.key};
        }""", [n, ids['gt']])
        q = ctx.new_page(); q.goto(f"{BASE}/{pkt['url']}?ak={pkt['id']}"); q.wait_for_function('window.AKBridge', timeout=15000); q.wait_for_timeout(1500)
        if n == 36: q.wait_for_function('APP.eng && APP.eng.active().length===3', timeout=10000)
        q.evaluate("() => { const P = AKBridge.P; const r = P.roster.map((s,i)=> i===3 ? Object.assign({}, s, {present:true, status:'late'}) : Object.assign({}, s)); return AKBridge.applyRoster(r); }")
        q.wait_for_timeout(3500)
        if n == 36:
            names = q.evaluate('APP.eng.active().map(s=>s.name)')
            ok(pkt['late'] in names and len(names) == 4, f'Engine lesson: late student added live without restart {names}')
        else:
            st = q.evaluate("k => JSON.parse(localStorage.getItem(k)).students.filter(s=>s.here).map(s=>s.name)", pkt['key'])
            ok(pkt['late'] in st and len(st) == 4, f'Config lesson 29: late student added (lesson reloaded with its saved state) {st}')
        att = p.evaluate("async id => (await AKDB.select('attendance','status',{session_id:id})).map(a=>a.status).sort()", pkt['id'])
        ok('late' in att, f'Attendance updated with Late: {att}')
        q.close()
    b.close()
print('ERRORS:', [l for l in log if l[0]=='pageerror'][:10])
json.dump(R, open(os.path.join(SHOTS, 'r6.json'), 'w'))
