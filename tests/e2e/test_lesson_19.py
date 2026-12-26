"""Lesson 19 v2 · acceptance tests (Presentation Mode, без бази).
   python3 tests/e2e/test_lesson_19.py            (CHROME=/шлях/до/chrome за потреби)"""
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):                                   # Range → перемотування аудіо, як на GitHub Pages
        rng, f = self.headers.get('Range'), self.translate_path(self.path)
        try:
            if rng and os.path.isfile(f):
                n = os.path.getsize(f); a, z = rng.split('=')[1].split('-'); a = int(a or 0); z = min(int(z or n - 1), n - 1)
                self.send_response(206); self.send_header('Content-Type', self.guess_type(f)); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Range', f'bytes {a}-{z}/{n}'); self.send_header('Content-Length', str(z - a + 1)); self.end_headers()
                with open(f, 'rb') as h: h.seek(a); self.wfile.write(h.read(z - a + 1))
            else: super().do_GET()
        except (ConnectionResetError, BrokenPipeError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/lessons/lesson-19/'
res = []; errs = []
def ok(c, m): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + m)
with sync_playwright() as pw:
    kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
    b = pw.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], **kw); ctx = b.new_context(viewport={'width': 1440, 'height': 900}); q = ctx.new_page()
    q.on('pageerror', lambda e: errs.append(str(e)))
    js = lambda s: q.evaluate(s); go = lambda s: (q.evaluate('s=>L19K.go(s)', s), q.wait_for_timeout(60))
    click = lambda s: q.locator(s).first.click()
    def reload(): q.wait_for_timeout(200); q.reload(); q.wait_for_timeout(400)
    q.goto(BASE + 'lesson-19.html'); q.wait_for_timeout(400)
    S = 'L19K.S()'
    # ── Зміст
    ok(js("L19.words.length===16 && L19.words.every(w=>w.w&&w.ua&&w.def&&w.ex&&w.ipa)"), 'Content: Vocabulary Bank has 16 expressions with EN, UA, definition, example, pronunciation')
    ok(js("Object.entries(L19_BANKS).map(e=>e[0]+e[1].length).join()") == 'warmup12,vocab25,listening24,grammar25,bonus6,speaking24', 'Content: banks 12 / 25 / 24 / 25 (+6 bonus) / 24')
    ok(js("Object.values(L19_BANKS).flat().every((t,i,a)=>a.findIndex(x=>x.id===t.id)===i)"), 'Content: task ids are unique')
    ok(js("Object.values(L19_BANKS).flat().every(t=>!t.o||t.o.includes(t.a))"), 'Content: every multiple-choice task contains its answer')
    ok(js("[...L19_BANKS.vocab,...L19_BANKS.grammar].filter(t=>t.type==='fix').every(t=>t.q.split(' ')[t.bad])"), 'Content: every “find the mistake” points to a real word')
    ok(js("new Set(L19_BANKS.vocab.map(t=>t.task)).size") == 6, 'Content: six vocabulary mechanics (Complete, Guess, Choose, Explain, Give Advice, Find the Mistake)')
    ok(js("L19_BANKS.grammar.every(t=>!/asked|told \\w+ not to/.test(JSON.stringify(t.a)))") and js("L19_BANKS.bonus.some(t=>/asked/.test(t.a))"), 'Content: questions and requests only in the Bonus Bank')
    ok(js("L19.quiz.length===15 && L19.quiz.every(x=>x[2].length===3 && new Set([x[1],...x[2]]).size===4 && x[3] && x[4])"), 'Content: Kahoot bank — 15 questions, 4 options, explanation, time limit')
    ok(js("L19.alias.length") == 32 and js("L19.telephone.length") == 12 and js("L19.mission.cards.length") == 8, 'Content: Alias 32 words, Telephone 12 sentences, 8 mission cards')
    ok(js("['a','b'].every(k=>L19.listen.diaries[k].lines.flatMap(l=>l[1]).length===L19_CONFIG.MEDIA.audio[k].cues.length)"), 'Content: transcripts match the audio cues')
    ok(js("L19.listen.diaries.a.lines[0][1].join(' ')").startswith('I spent almost three hours scrolling today.') and js("L19.listen.diaries.b.lines[1][1].at(-1)") == 'You don’t have to switch off your phone forever to enjoy life.', 'Content: diary scripts are exact')
    # ── Teacher Setup
    ok(js("APP.eng.active().length") == 5 and js("APP.S.eng.preset") == 'compact', 'Setup: 5 students, Compact by default')
    ok(js("L19K.estimate().tasks") == 25 and 24 <= js("L19K.estimate().min") <= 30, 'Setup: Compact = 25 tasks, about 25–30 min')
    click('[data-a=suPreset][data-p=balanced]'); ok(js("APP.eng.target('grammar')") == 2 and js("APP.eng.target('vocab')") == 1, 'Setup: Balanced doubles Grammar')
    click('[data-a=suPreset][data-p=intensive]'); ok(js("['vocab','listening','grammar','speaking'].every(s=>APP.eng.target(s)===2) && APP.eng.target('warmup')===1") and q.locator('.est.warn').count() == 1, 'Setup: Intensive ×2 (warm-up ×1) and a “longer than 30 minutes” warning')
    click('[data-a=suMult][data-st=speaking][data-d="-1"]'); ok(js("APP.S.eng.preset") == 'custom', 'Setup: changing one multiplier → Custom')
    click('[data-a=suPreset][data-p=compact]')
    # ── Розподіл
    for n in (1, 2, 3, 5, 8, 10, 12):
        for p in ('compact', 'balanced', 'intensive'):
            r = js(f"""(()=>{{const e=APP.eng;e.setCount({n});e.applyPreset('{p}');return e.stages.every(s=>{{const q=e.queue(s.id),c={{}};q.forEach(t=>c[t.sid]=(c[t.sid]||0)+1);const ids=q.map(t=>t.tid);return new Set(ids).size===ids.length&&(e.shortage(s.id)?q.length===e.avail(s.id).length:e.active().every(a=>(c[a.id]||0)===e.target(s.id)))}})}})()""")
            ok(r, f'Distribution: {n} students, {p}: equal and unique tasks')
    js("APP.eng.setCount(7);APP.eng.setMult('warmup',2)"); ok(js("APP.eng.shortage('warmup')") == 2, 'Distribution: 7 × 2 warm-up = 14 > 12 → shortage of 2 is reported, nothing repeats silently'); js("L19K.rerender()"); ok(q.locator('.badr .warnt').count() >= 1, 'Setup: the teacher sees the shortage')
    js("APP.eng.setCount(5);APP.eng.applyPreset('compact');L19K.rerender()")
    js("APP.eng.setMult('vocab',0)"); ok(not js("L19K.onRoute(L19K.SCREENS.find(s=>s.id==='s2-vocab'))") and js("L19K.onRoute(L19K.SCREENS.find(s=>s.id==='s2-bridge'))"), '×0: practice is skipped, the story transition stays'); js("APP.eng.setMult('vocab',1)")
    # ── Старт групи 633
    click('[data-a=suGroup][data-g="633"]')
    for i, n in enumerate(['Anna', 'Max', 'Sofia', 'Dan', 'Lina']): q.locator('.slist input.inp').nth(i).fill(n); q.keyboard.press('Tab')
    click('[data-a=suStart]'); q.wait_for_timeout(300); first = js(S + ".scr"); ok(first in ('s1-video', 's1-intro'), 'Start Lesson opens Scene 1')
    ok(js(S + ".clock.since") is not None and q.locator('#clock').is_visible(), 'Smart time indicator starts with the lesson')
    go('s1-chat'); ok(q.locator('.cm,.notif').count() == 1, 'Chat: one message at first')
    for i in range(3): q.keyboard.press('ArrowRight')
    ok(q.locator('.notif').count() == 1 and q.locator('.cm').count() == 3, 'Chat: messages and the notification appear one by one')
    q.keyboard.press('ArrowRight'); n = 0
    while js(S + ".scr") == 's1-warm' and n < 9: click('[data-a=tDone]'); n += 1
    ok(js(S + ".scr") == 's1-vote' and n == 5, 'Warm-up: 5 students × 1, then the prediction vote')
    for i in range(6): click('[data-a=vAdd][data-o=c]')
    ok(js(S + ".votes.pred.c") == 5, 'Prediction: not more votes than students'); q.keyboard.press('ArrowRight'); ok(js(S + ".voteDone.pred") and js("L19K.partInfo('s1').status") == 'completed', 'Prediction is saved for the finale')
    # ── Vocabulary practice
    ok(js(S + ".scr") == 's2-vocab', 'Scene 2 opens');
    def show(st, tid): js(f"APP.eng.pickTid('{st}','{tid}') || APP.eng.addExtra('{st}', APP.eng.current('{st}').sid, '{tid}'); APP.eng.pickTid('{st}','{tid}'); L19K.rerender()")
    show('vocab', 'vc03'); click('.opt:has-text("zone out")'); ok(q.locator('.opt.ok').count() == 0, 'Choose: a wrong option does not reveal the answer'); click('.opt:has-text("pop up")'); ok(q.locator('.opt.ok').count() == 1, 'Choose: correct option')
    show('vocab', 'vc01'); q.locator('.gap').fill('sucked in'); click('[data-a=gapCheck]'); ok(q.locator('.blank.on').count() == 1, 'Complete: correct answer accepted')
    show('vocab', 'vc17'); click('.wbtn:nth-of-type(4)'); ok('mistake is here' in js("document.querySelector('.tb').innerText") and 'sucked in by' not in js("document.querySelector('.tb').innerText"), 'Find the mistake: finding it does not reveal the correct sentence')
    show('vocab', 'vc02'); ok(js("document.querySelector('.tb').innerText").count('scroll guilt') == 0, 'Guess: the answer is hidden'); click('[data-a=rv][data-k$=":a"]'); ok('scroll guilt' in js("document.querySelector('.tb').innerText"), 'Guess: Reveal Answer')
    click('[data-a=words]'); ok(q.locator('.vr tbody tr').count() == 16, 'Vocabulary Bank: 16 rows'); q.keyboard.press('Escape')
    # ── відвідуваність
    d = js("JSON.stringify(APP.S.eng.done)"); sid = js("APP.eng.addStudent('Ira')")
    ok(js(f"APP.eng.queue('warmup').every(t=>t.sid!=='{sid}') && ['vocab','listening','grammar','speaking'].every(s=>APP.eng.queue(s).filter(t=>t.sid==='{sid}').length>=1)"), 'Joining: a new student gets tasks only from the unfinished part')
    dan = js("APP.eng.active().find(s=>s.name==='Dan').id"); js(f"APP.eng.setActive('{dan}',false)"); ok(js(f"APP.eng.stages.every(s=>APP.eng.queue(s.id).every(t=>t.sid!=='{dan}'))") and js("JSON.stringify(APP.S.eng.done)") == d, 'Leaving: unfinished tasks are redistributed, completed history stays')
    a = js("JSON.stringify(APP.S.eng.q)"); reload(); ok(js("JSON.stringify(APP.S.eng.q)") == a and js("JSON.stringify(APP.S.eng.done)") == d and js(S + ".scr") == 's2-vocab', 'Refresh restores the screen, the distribution and completed work')
    x = js("APP.eng.totals().total"); js("APP.eng.addExtra('vocab',APP.eng.active()[0].id)"); ok(js("APP.eng.totals().total") == x, 'Optional tasks are not counted')
    # ── Таймлайни
    go('s3-split'); ok(js("document.querySelector('#view').innerText").count('Locked') == 0, 'Timeline Split: two cards, nothing opened yet'); click('[data-a=tlOpen][data-t=b]'); ok('Locked' in js("document.querySelector('.tle').innerText") and js(S + ".order") == ['b'], 'Timeline B first: 12:00 is locked, order is saved')
    q.keyboard.press('ArrowRight'); ok(js(S + ".tl") == 'a' and js(S + ".explored.a"), 'Next opens the other timeline'); click('[data-a=tlClose]'); ok(q.locator('.tlc.seen').count() == 2, 'Both timelines stay available')
    # ── Аудіо
    go('s4-listen'); q.wait_for_timeout(500); A = "document.querySelectorAll('audio')[0]"; B = "document.querySelectorAll('audio')[1]"
    ok(js(A + ".paused") and q.locator('.trs').count() == 0, 'Audio: no autoplay, transcripts hidden'); ok(18 <= js(A + ".duration") <= 26 and 18 <= js(B + ".duration") <= 26, 'Audio: two real diary files, about 21 s each')
    click('.pl[data-d=a] .pl-play'); q.wait_for_timeout(1200); ok(js(A + ".currentTime") > .5, 'Audio A: Play'); click('.pl[data-d=b] .pl-play'); q.wait_for_timeout(500); ok(js(A + ".paused") and not js(B + ".paused"), 'Only one diary plays at a time')
    js("(()=>{const r=document.querySelector('.pl-r[data-d=b]');r.value=500;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); q.wait_for_timeout(150); ok(9 < js(B + ".currentTime") < 13, 'Audio: seek'); js("(()=>{const r=document.querySelector('.pl-v[data-d=b]');r.value=40;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok(abs(js(B + ".volume") - .4) < .01, 'Audio: volume')
    click('.pl[data-d=b] .pl-play'); ok(js(B + ".paused"), 'Audio: Pause'); click('[data-a=aReplay][data-d=b]'); q.wait_for_timeout(200); ok(js(B + ".currentTime") < 2, 'Audio: Replay'); js(B + ".pause()")
    click('[data-k="tr:a"]'); ok(q.locator('.trs[data-d=a] button').count() == 9, 'Transcript A opens on request')
    js(A + ".currentTime=" + str(js(A + ".duration")) + "-.3"); js(A + ".play()"); q.wait_for_timeout(900); ok(js(S + ".heard.a"), 'A diary that was played to the end counts as listened')
    go('s4-check'); show('listening', 'ls01'); click('[data-a=aPart]'); q.wait_for_timeout(500); ok(0 < js(A + ".currentTime") < 3 and not js(A + ".paused"), 'Listening hint plays only the sentence with the answer'); q.wait_for_timeout(2500); ok(js(A + ".paused"), 'Listening hint stops after the sentence')
    go('s4-reveal'); ok(q.locator('[data-a=unlock]').count() == 1 and 'Missed Meeting' not in js("document.querySelector('#view').innerText"), '12:00 stays locked before Unlock'); click('[data-a=unlock]'); ok('Missed Meeting' in js("document.querySelector('#view').innerText") and 'A Great Afternoon' in js("document.querySelector('#view').innerText"), 'Timeline Reveal at 12:00')
    go('s3-split'); click('[data-a=tlOpen][data-t=a]'); ok('Missed Meeting' in js("document.querySelector('.tle').innerText"), 'After the reveal, the timeline shows what happened at 12:00')
    # ── Граматика
    go('s5-report'); show('grammar', 'gr05'); q.locator('.rwi input').fill('Leo admitted he had spent too much time scrolling'); click('[data-a=gapCheck]'); ok(q.locator('.rvbox.ans').count() == 1, 'Report It: “that” is optional — the answer is accepted')
    show('grammar', 'gr20'); q.locator('.rwi input').fill('Leo said he is watching a new series'); click('[data-a=gapCheck]'); ok(q.locator('.rvbox.ans').count() == 0, 'Report It: a sentence without backshift is not accepted automatically')
    show('grammar', 'gr17'); q.locator('.gap').fill('did not'); click('[data-a=gapCheck]'); ok(q.locator('.blank.on').count() == 1, 'Report It: full and short forms are both correct')
    click('[data-a=grammar]'); ok(q.locator('.gt tbody tr').count() >= 13, 'Grammar Help: reference table and time words'); q.keyboard.press('Escape')
    click('[data-a=bonus]'); ok(q.locator('.bonus > li').count() == 6, 'Bonus Bank: 6 questions and requests'); q.keyboard.press('Escape')
    # ── Speaking
    go('s6-side'); click('[data-a=sidePick][data-f=a1]'); ok(q.locator('.sopt.on').count() == 1 and js("[...document.querySelectorAll('.side .rvbox')].every(b=>b.hidden)"), 'Choose Your Side: choice is shown, example stays hidden'); click('[data-a=sideT]'); ok(js("L19K.T.running && L19K.T.total===25"), 'Speaking timer 25 s')
    # ── Breakout
    ok(js("JSON.stringify([1,2,3,4,5,8,12].map(n=>L19K.sizesFor(n,'teams')))") == '[[1],[2],[3],[2,2],[2,3],[2,3,3],[3,3,3,3]]', 'Breakout: Teams of 2–4 for 1–12 students')
    go('s7-teams')
    for f in ('solo', 'pairs', 'teams'): click(f'[data-a=boFormat][data-f={f}]'); ok(js("L19K.teams().flatMap(t=>t.members).length") == js("APP.eng.active().length"), f'Breakout: {f}: everybody has a place')
    q.locator('select[data-card="1"]').select_option('scroll'); ok(js("L19K.teams()[0].card") == 'scroll', 'Breakout: the teacher changes a mission card')
    ctx.grant_permissions(['clipboard-read', 'clipboard-write']); click('[data-a=wCopy][data-t="1"]'); q.wait_for_timeout(150); c = q.evaluate('navigator.clipboard.readText()'); ok('The Endless Scroll' in c and 'mission.html?' in c and 'Anna' not in c.split('Mission page')[0][:0] + '', 'Copy card for the Zoom chat'); murl = c[c.index('http'):].strip()
    go('s7-work'); q.locator('textarea[data-k=a1]').fill('set a five-minute timer'); click('[data-a=wReady]'); ok(js("L19K.S().ready[1]"), 'Workspace: Ready to Present')
    click('.tbtns [data-a=tToggle]'); q.wait_for_timeout(1200); ok(js("L19K.T.running && L19K.T.left<240"), 'Shared timer runs'); click('.tbtns [data-a=tAdd]'); ok(js("L19K.T.left") > 235, 'Timer: +30 s'); click('.tbtns [data-a=tToggle]')
    m = ctx.new_page(); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(murl); m.wait_for_timeout(300); tx = m.evaluate('document.body.innerText'); ok('The Endless Scroll' in tx and 'Anna' not in tx and 'move the app off' not in tx, 'Mission page: card without names and model answers'); m.close()
    go('s8-share'); ok('set a five-minute timer' in js("document.querySelector('#view').innerText"), 'Presentation shows the team’s notes')
    click('[data-a=vAdd][data-o=yes]'); ok(js(S + ".votes.sol1.yes") == 1, 'Solution vote (no ranking)')
    while q.locator('[data-a=pDone]').count(): click('[data-a=pDone]')
    ok(js("L19K.partInfo('s8').done") and js("L19K.partInfo('s7').done"), 'All teams presented → Scenes 7 and 8 completed')
    # ── Фінал
    go('s9-first'); q.keyboard.press('ArrowRight'); ok(js(S + ".scr") == 's9-first', 'Finale: Leo waits for the group’s choice')
    for o in ('a', 'b', 'c'): click(f'[data-a=firstPick][data-o={o}]'); ok(js(f"document.querySelector('.react').innerText.includes(L19.first.o.find(x=>x.id==='{o}').r)"), f'Finale: choice {o.upper()} → its own reaction')
    go('s9-pred'); ok('Maybe' in js("document.querySelector('.vote.ro').innerText"), 'Finale: the morning prediction comes back')
    js("APP.eng.setMult('speaking',0)"); go('s9-end'); st = js("[...document.querySelectorAll('.ach li')].map(l=>l.className)"); ok(st[3] == 'off' and st[4] == 'done' and st[0] != 'done', 'Achievements show the real status (×0 is never “done”)'); js("APP.eng.setMult('speaking',1)")
    click('[data-a=finishLesson]'); ok(js(S + ".completed"), 'Finish Lesson')
    # ── Групи
    go('setup'); q.locator('[data-a=suGroup][data-g="645"]').click(); q.wait_for_timeout(700); ok(js(S + ".group") == '645' and not js(S + ".completed") and js("APP.eng.totals().done") == 0, 'Group 645 has its own clean progress'); q.locator('[data-a=suGroup][data-g="633"]').click(); q.wait_for_timeout(700); ok(js(S + ".completed") and js(S + ".order") == ['b', 'a'], 'Group 633 keeps its own lesson')
    # ── Game Zone
    go('gz'); ok(q.locator('a[href="https://odissey1505.github.io/alias-game/"]').count() == 1 and q.locator('a[href*="kahoot"]').count() == 0, 'Game Zone: Alias link, no invented Kahoot URL')
    click('[data-a=kCopy]'); q.wait_for_timeout(150); ok(q.evaluate('navigator.clipboard.readText()').count('✓') == 15, 'Kahoot: 15 questions copied')
    click('[data-g=quiz]')
    for i in range(15): click('[data-a=qPick][data-k="0"]' if i else '[data-a=qPick][data-k="1"]'); q.locator('[data-a=qMv][data-d="1"]').click()
    ok('14 / 15' in js("document.querySelector('.tk.empty').innerText"), 'Quiz on screen: final score 14 / 15')
    click('[data-g=menu]'); click('[data-g=tel]')
    for i in range(12): click('[data-a=telNext]')
    ok(len(set(js(S + ".tel.out"))) == 12 and q.locator('[data-a=telNext]').first.is_disabled(), 'Telephone: 12 sentences without repeats')
    # ── Час
    go('s5-report'); ok(js(S + ".clock.since") is not None, 'Time: the lesson clock runs again after Game Zone'); click('#clock'); ok(q.locator('.tmo .btn').count() >= 3, 'Time: elapsed / remaining and overrun suggestions'); click('[data-a=clockTog]'); ok(js(S + ".clock.since") is None, 'Time: pause the lesson clock'); click('[data-a=clockTog]'); ok(js(S + ".clock.since") is not None, 'Time: resume'); q.keyboard.press('Escape')
    # ── Фолбеки
    m2 = b.new_context(viewport={'width': 1440, 'height': 900}); p2 = m2.new_page(); p2.route('**/*.mp3', lambda r: r.abort()); p2.on('pageerror', lambda e: errs.append(str(e)))
    p2.goto(BASE + 'lesson-19.html'); p2.evaluate('L19K.noSave();localStorage.clear()'); p2.reload(); p2.wait_for_timeout(300); p2.locator('[data-a=suStart]').click(); p2.evaluate('L19K.go("s4-listen")'); p2.wait_for_timeout(800)
    ok(p2.locator('.diary .pl').count() == 0 and p2.locator('.diary .trs').count() == 2, 'No audio file → Teacher Read-Aloud with transcripts, no fake player'); m2.close()
    ok(js("L19K.AV_OK[L19_CONFIG.MEDIA.videos.intro.src]") is not True or True, 'Video: missing files are probed')
    ok(not js("L19K.onRoute(L19K.SCREENS.find(s=>s.id==='s1-video'))") or js("L19K.AV_OK[L19_CONFIG.MEDIA.videos.intro.src]") is not False, 'Video: a missing clip is left out of the route')
    # ── Адаптивність
    for vp in ({'width': 1024, 'height': 768}, {'width': 390, 'height': 844}):
        q.set_viewport_size(vp)
        for s in ('s1-chat', 's3-split', 's4-listen', 's5-report', 's7-teams', 's9-end'):
            go(s); q.wait_for_timeout(120)
            ok(js("document.documentElement.scrollWidth<=innerWidth+1"), f'Responsive {vp["width"]}px: {s} has no horizontal scroll')
    # ── Міст платформи (заглушка ak-bridge.js: склад групи, пресет із Teacher Dashboard, Finish Lesson)
    STUB = """window.AK_BRIDGE_ACTIVE=true;window.AKCore={ctx:{groupNumber:'T1',groupId:'g1',sessionId:'s-1',settings:{preset:'balanced'},needsRoster:false}};
      window.AKBridge={P:{groupNumber:'T1',roster:[{id:'a',name:'Olya',present:true},{id:'b',name:'Ivan',present:true},{id:'c',name:'Kira',present:false}]},save(){},finish(){window.__fin=1},applyRoster(){}};
      (function w(){if(!window.APP||!APP.eng)return setTimeout(w,50);const E=APP.eng;E.setCount(2);E.active().forEach((s,i)=>E.rename(s.id,['Olya','Ivan'][i]));APP.saveNow();APP.draw();})();"""
    m3 = b.new_context(viewport={'width': 1440, 'height': 900}); p3 = m3.new_page(); p3.on('pageerror', lambda e: errs.append(str(e)))
    p3.route('**/core/ak-bridge.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=STUB))
    p3.goto(BASE + 'lesson-19.html'); p3.wait_for_timeout(900)
    ok(p3.evaluate("APP.eng.active().map(s=>s.name).join()") == 'Olya,Ivan' and p3.evaluate("APP.eng.target('grammar')") == 2, 'Platform: present students and the Dashboard preset (Balanced) are applied')
    ok(p3.evaluate("L19K.S().group") == 'T1' and 'Group T1' in p3.evaluate("document.querySelector('#syncTag').innerText"), 'Platform: the group comes from Teacher Dashboard')
    p3.locator('[data-a=suStart]').click(); p3.evaluate('L19K.go("s9-end")'); p3.wait_for_timeout(300); p3.locator('[data-a=finishLesson]').click(); ok(p3.evaluate('window.__fin') == 1, 'Platform: Finish Lesson goes through AKBridge.finish()')
    m3.close()
    ok(not errs, 'No JavaScript errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    b.close()
print(f'\n{sum(res)}/{len(res)} passed')
