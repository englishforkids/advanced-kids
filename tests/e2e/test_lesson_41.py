"""Lesson 41 · acceptance tests (Presentation Mode, без бази).
   python3 tests/e2e/test_lesson_41.py            (CHROME=/шлях/до/chrome за потреби)"""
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
BASE = f'http://127.0.0.1:{srv.server_port}/lessons/lesson-41/'
res = []; errs = []
def ok(c, m): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + m)
with sync_playwright() as pw:
    kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
    b = pw.chromium.launch(args=['--no-sandbox'], **kw); ctx = b.new_context(viewport={'width': 1440, 'height': 810}); q = ctx.new_page()
    q.on('pageerror', lambda e: errs.append(str(e)))
    E = q.evaluate; js = lambda s: q.evaluate(s); go = lambda s: q.evaluate('s=>L41K.go(s)', s)
    click = lambda s: q.locator(s).first.click()
    def reload(): q.wait_for_timeout(200); q.reload(); q.wait_for_timeout(350)
    q.goto(BASE + 'lesson-41.html'); q.wait_for_timeout(300)
    S = 'L41K.S()'
    # ── Зміст
    ok(js("L41.words.length===11 && L41.words.every(w=>w.def&&w.ua&&w.ex.length&&w.ccq.length===2&&w.qp.length===2&&w.rua&&w.rdef&&w.rex)"), 'Content: 11 vocabulary cards with definition, translation, example, CCQ and Quick Practice')
    ok(js("Object.entries(L41_BANKS).map(e=>e[0]+e[1].length).join()") == 'warmup10,vocab20,listening15,speaking20,reflection10', 'Content: banks 10 / 20 / 15 / 20 / 10')
    ok(js("Object.values(L41_BANKS).flat().every((t,i,a)=>a.findIndex(x=>x.id===t.id)===i)"), 'Content: task ids are unique')
    ok(js("L41_BANKS.speaking.every(t=>t.a&&t.hint&&t.tl.length&&L41_CONFIG.MEDIA.images[t.img])"), 'Content: every event has a hidden model answer, a hint, target words and an image')
    ok(js("Object.values(L41_BANKS).flat().every(t=>!t.o||t.o.includes(t.a))"), 'Content: every multiple-choice task contains its answer')
    ok(js("L41.quiz.length===15 && L41.quiz.every(x=>x[2].length===3 && new Set([x[1],...x[2]]).size===4)"), 'Content: 15 quiz questions, 4 different options each')
    ok(js("L41.mission.chars.length") == 4 and js("L41.listen.lines.flatMap(l=>l[1]).length===L41.listen.cues.length"), 'Content: 4 characters; transcript matches the audio cues')
    # ── Teacher Setup
    ok(js("APP.eng.active().length") == 5 and js("APP.S.eng.preset") == 'balanced', 'Setup: 5 students, Balanced by default')
    ok(js("L41K.estimate().min") == 30 and js("L41K.estimate().tasks") == 25 and q.locator('.est.warn').count() == 0, 'Setup: Balanced = 25 tasks, 30 min')
    click('[data-a=suPreset][data-p=intensive]'); ok(js("L41K.estimate().tasks") == 40 and q.locator('.est.warn').count() == 1, 'Setup: Intensive = 40 tasks and a “longer than 30 minutes” warning')
    click('[data-a=suPreset][data-p=compact]'); ok(js("L41K.estimate().tasks") == 15 and js("APP.eng.target('warmup')") == 0, 'Setup: Compact = 15 tasks, warm-up ×0')
    click('[data-a=suMult][data-st=listening][data-d="1"]'); ok(js("APP.S.eng.preset") == 'custom' and js("APP.eng.target('vocab')") == 1, 'Setup: independent multipliers → Custom')
    click('[data-a=suPreset][data-p=balanced]')
    # ── Розподіл для різної кількості учнів
    for n in (1, 3, 5, 6, 10):
        for p in ('compact', 'balanced', 'intensive'):
            r = js("([n,p])=>{const e=APP.eng;e.setCount(n);e.applyPreset(p);return e.stages.every(s=>{const q=e.queue(s.id),c={};q.forEach(t=>c[t.sid]=(c[t.sid]||0)+1);const v=e.active().map(a=>c[a.id]||0);const ids=q.map(t=>t.tid);return new Set(ids).size===ids.length&&(e.shortage(s.id)?q.length===e.avail(s.id).length:v.every(x=>x===e.target(s.id)))})}".replace("([n,p])=>", f"(([n,p])=>") + f")([{n},'{p}'])")
            ok(r, f'Distribution: {n} students, {p}: equal and unique tasks')
    sh = js("APP.eng.shortage('listening')"); ok(sh == 5, 'Distribution: 10 × 2 listening = 20 > 15 → shortage of 5 is reported'); js("L41K.rerender()"); ok(q.locator('.badr .warnt').count() >= 1, 'Setup: the teacher sees the shortage')
    js("APP.eng.allowRepeat('listening')"); ok(js("APP.eng.queue('listening').length") == 20 and js("APP.eng.active().every(s=>{const b=APP.eng.queue('listening').filter(t=>t.sid===s.id).map(t=>APP.eng.base(t.tid));return new Set(b).size===b.length})"), 'Distribution: with permission repeats fill the gap, never twice for one student'); js("APP.eng.allowRepeat('listening',false)")
    for i in range(5): js("APP.eng.addCustom('listening',{q:'My question %d',a:'Yes'})" % i)
    ok(js("APP.eng.shortage('listening')") == 0, 'Distribution: the teacher’s own tasks fill the gap'); js("APP.S.eng.custom.listening.slice().forEach(t=>APP.eng.removeCustom('listening',t.id))")
    js("APP.eng.setCount(5);APP.eng.applyPreset('balanced');L41K.rerender()")
    ok(js("(()=>{const l=APP.eng.active().map(s=>APP.eng.load(s.id));return Math.max(...l)-Math.min(...l)})()") <= 4, 'Distribution: difficulty is balanced')
    # ── Старт групи 633
    click('[data-a=suGroup][data-g="633"]')
    for i, n in enumerate(['Anna', 'Max', 'Sofia', 'Dan', 'Lina']): q.locator('.slist input.inp').nth(i).fill(n); q.keyboard.press('Tab')
    click('[data-a=suStart]'); ok(js(S + ".scr") == 'c1-hero', 'Start Lesson opens the welcome screen')
    ok('Not opened yet' in js("document.querySelector('#side').innerText") and 'Unexpected Twist' not in js("document.querySelector('#side').innerText"), 'Story: titles of future chapters stay hidden')
    q.keyboard.press('ArrowRight'); ok(js(S + ".scr") == 'c1-video1', 'Navigation: Next'); q.keyboard.press('ArrowLeft'); ok(js(S + ".scr") == 'c1-hero', 'Navigation: Previous'); q.keyboard.press('ArrowRight')
    # ── Відео
    q.wait_for_timeout(500); ok(js("document.querySelector('.vp video').paused"), 'Video: no autoplay')
    click('.vbig'); q.wait_for_timeout(1500); ok(js("!document.querySelector('.vp video').paused && document.querySelector('.vp video').currentTime>.4") and js("document.querySelector('.vname').textContent") == 'Leo', 'Video 1 plays, name overlay “Leo”')
    js("document.querySelector('.vp video').currentTime=6"); q.wait_for_timeout(700); ok(js("document.querySelector('.vname').textContent") == 'Mia', 'Video: seek works, overlay changes to “Mia”')
    q.locator('.vctl [data-a=vPlay]').click(); ok(js("document.querySelector('.vp video').paused"), 'Video: Pause'); q.locator('[data-a=vReplay]').click(); q.wait_for_timeout(300); ok(js("document.querySelector('.vp video').currentTime") < 2, 'Video: Replay')
    ok(js("document.querySelector('.vq .rvbox').hidden"), 'Video: the answer is hidden'); click('[data-a=vqDone]'); ok(js(S + ".scr") == 'c1-video2' and js("APP.eng.isDone('warmup','wu01')"), 'Video question counts as a warm-up task and opens video 2')
    q.wait_for_timeout(400); click('.vbig'); q.wait_for_timeout(1200); ok(js("document.querySelector('.vname').textContent") == 'Maya', 'Video 2 plays'); click('[data-a=vSkip]'); ok(js(S + ".scr") == 'c1-news', 'Video: Skip')
    q.keyboard.press('ArrowRight'); ok(q.locator('.sheet').count() == 1 and js(S + ".scr") == 'c1-news', 'Announcement opens first'); q.keyboard.press('ArrowRight'); ok(q.locator('.cm').count() == 1, 'Group chat: one message at first')
    for i in range(3): q.keyboard.press('ArrowRight')
    ok(q.locator('.cm').count() == 4 and js("new Set(['news','chat0','chat1','chat2','chat3'].map(k=>L41K.S().readers[k])).size") == 5, 'Chat: messages are progressive, five students get five different roles')
    q.keyboard.press('ArrowRight'); n = 0
    while js(S + ".scr") == 'c1-warm' and n < 9: click('[data-a=tDone]'); n += 1
    ok(js(S + ".scr") == 'c1-bridge' and n == 4 and js("L41K.partInfo('friends').status") == 'completed', 'Warm-up: 5 tasks (one after the video), then the story goes on by itself')
    # ── Словник
    q.keyboard.press('ArrowRight'); ok(js("[...document.querySelectorAll('.wc-x .rvbox')].every(b=>b.hidden)"), 'Cards: meaning, translation and answers are hidden')
    q.keyboard.press('t'); ok(q.locator('.wc-x [lang=uk]').first.is_visible(), 'Cards: key T shows the translation')
    for i in range(10): q.keyboard.press('ArrowRight')
    ok(js(S + ".scr") == 'c2-cards' and '11/11' in js("document.querySelector('.wc-top').innerText") and js("L41K.partInfo('toolkit').done"), 'Cards: 1/11 … 11/11 with the keyboard')
    # ── Рішення 1
    go('c3-dec1'); q.keyboard.press('ArrowRight'); ok(js(S + ".scr") == 'c3-dec1', 'Decision 1: Next waits for the group’s decision')
    for i in range(5): click('[data-a=vote][data-o=plan]')
    click('[data-a=vote][data-o=discovery]'); ok(js(S + ".votes.d1.plan") == 5 and not js(S + ".votes.d1.discovery"), 'Votes: not more than the number of students'); ok(js(S + ".dec1") is None, 'Votes never decide without the teacher')
    for o in ('plan', 'discovery', 'flexible'): click(f'[data-a=decide][data-o={o}]'); ok(js(f"document.querySelector('.decd').innerText.includes(L41.dec1.o.find(x=>x.id==='{o}').c)"), f'Decision 1 “{o}”: consequence is shown'); (click('[data-a=decChange]') if o != 'flexible' else None)
    # ── Vocabulary Practice
    go('c3-help'); t = js("document.querySelector('.tk').dataset.tid"); q.keyboard.press('f'); q.wait_for_timeout(80); ok(js("document.querySelector('.tk').dataset.tid") == t and not q.locator('#side').is_visible() and q.locator('.fx').is_visible(), 'Focus Mode keeps the task, hides panels, shows Exit'); q.keyboard.press('f')
    def show(st, tid): js(f"APP.eng.pickTid('{st}','{tid}') || APP.eng.addExtra('{st}', APP.eng.current('{st}').sid, '{tid}'); APP.eng.pickTid('{st}','{tid}'); L41K.S().cardOpen=null; L41K.rerender()")
    show('vocab', 'vp01'); ok(q.locator('.tb .rvbox.ans').count() == 0, 'Practice: answer and explanation are hidden'); click('.opt:has-text("reset")'); ok(q.locator('.opt.no').count() == 1 and q.locator('.opt.ok').count() == 0, 'Multiple choice: a wrong option does not reveal the answer'); click('.opt:has-text("keep her options open")'); ok(q.locator('.opt.ok').count() == 1 and 'final choice' in js("document.querySelector('.tb').innerText"), 'Multiple choice: correct → explanation')
    show('vocab', 'vp05'); q.locator('.gap').nth(0).fill('makes'); q.locator('.gap').nth(1).fill('happy'); click('[data-a=gapCheck]'); ok(q.locator('.blank.on').count() == 0, 'Gap: another answer is not marked wrong'); q.locator('.gap').nth(0).fill('Lights'); q.locator('.gap').nth(1).fill('up'); click('[data-a=gapCheck]'); ok(q.locator('.blank.on').count() == 2, 'Gap: a correct answer is accepted')
    show('vocab', 'vp03'); click('.wbtn:nth-of-type(3)'); ok('mistake is here' in js("document.querySelector('.tb').innerText") and 'aim to become' not in js("document.querySelector('.tb').innerText"), 'Find the mistake: finding it does not reveal the correct sentence')
    show('vocab', 'vp16'); ok(q.locator('.opt,.gap').count() == 0 and 'Show Example' in js("document.querySelector('.tb').innerText"), 'Open task: no automatic marking')
    # ── відвідуваність під час уроку
    click('.tk [data-a=tDone]'); click('.tk [data-a=tDone]'); d = js("JSON.stringify(APP.S.eng.done)"); sid = js("APP.eng.addStudent('Ira')")
    ok(js(f"APP.eng.queue('warmup').every(t=>t.sid!=='{sid}') && ['vocab','listening','speaking','reflection'].every(s=>APP.eng.queue(s).filter(t=>t.sid==='{sid}').length===1)"), 'Joining: a new student gets tasks only from the unfinished part'); ok(js("L41K.partInfo('friends').status") == 'completed', 'Joining: finished chapters stay completed')
    dan = js("APP.eng.active().find(s=>s.name==='Dan').id"); js(f"APP.eng.setActive('{dan}',false)"); ok(js(f"APP.eng.stages.every(s=>APP.eng.queue(s.id).every(t=>t.sid!=='{dan}'))") and js("JSON.stringify(APP.S.eng.done)") == d, 'Leaving: unfinished tasks disappear, completed history stays')
    a = js("JSON.stringify(APP.S.eng.q)"); reload(); ok(js("JSON.stringify(APP.S.eng.q)") == a and js("JSON.stringify(APP.S.eng.done)") == d and js(S + ".scr") == 'c3-help', 'Refresh restores the screen, tasks and answers')
    x = js("APP.eng.totals().total"); js("APP.eng.addExtra('vocab',APP.eng.active()[0].id)"); ok(js("APP.eng.totals().total") == x, 'Optional tasks are not part of the required progress')
    # ── 9 маршрутів
    seen = set(); good = True
    for a1 in ('plan', 'discovery', 'flexible'):
        for a2 in ('game', 'photo', 'tech'):
            js(f"Object.assign({S},{{dec1:'{a1}',dec2:'{a2}'}});{S}.line['c5-exp']=0"); go('c5-exp'); t1 = js("document.querySelector('.cap p').textContent"); im = js("document.querySelector('.film-bg img').getAttribute('src')"); go('c7-journey'); j = js("document.querySelector('.tline').innerText"); go('c7-final'); f = js("document.querySelector('.pt-b .hl').textContent")
            o = js(f"L41.dec2.o.find(x=>x.id==='{a2}')"); s1 = js(f"L41.dec1.o.find(x=>x.id==='{a1}').short"); good = good and t1 == o['scene'] and o['img'] in im and s1 in j and o['at'] in j and f == o['final']; seen.add(j)
    ok(good and len(seen) == 9, 'Story: 9 routes → correct scene, picture, summary and last sentence')
    js(f"Object.assign({S},{{dec1:'flexible',dec2:null}})"); go('c5-exp'); ok('has not chosen' in js("document.querySelector('#view').innerText"), 'Story: no workplace yet → the lesson asks to choose'); go('c3-dec2'); click('[data-a=decide][data-o=game]'); go('c7-journey'); ok('flexible plan' in js("document.querySelector('.tline').innerText") and 'explore game development while keeping his options open' in js("document.querySelector('.tline').innerText"), 'Story: the example route from the brief')
    # ── Аудіо
    go('c4-message'); q.keyboard.press('ArrowRight'); q.keyboard.press('ArrowRight'); click('[data-o="Not sure"]'); ok(js(S + ".votes.pre['Not sure']") == 1, 'Pre-listening vote'); q.keyboard.press('ArrowRight'); q.wait_for_timeout(500)
    A = "document.querySelector('audio')"; ok(js(A + ".paused") and q.locator('.trs').count() == 0, 'Audio: no autoplay, transcript is hidden'); ok(70 <= js(A + ".duration") <= 85, 'Audio: 70–85 seconds')
    click('[data-a=aPlay]'); q.wait_for_timeout(1200); ok(js(A + ".currentTime") > .5 and not js(A + ".paused"), 'Audio: Play'); click('[data-a=aRate][data-r="0.85"]'); ok(js(A + ".playbackRate") == .85, 'Audio: 0.85×'); js("(()=>{const r=document.querySelector('.pl-r');r.value=500;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); q.wait_for_timeout(200); ok(34 < js(A + ".currentTime") < 38, 'Audio: seek'); js("(()=>{const r=document.querySelector('.pl-v');r.value=30;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok(abs(js(A + ".volume") - .3) < .01, 'Audio: volume')
    click('[data-a=aPlay]'); ok(js(A + ".paused"), 'Audio: Pause'); click('[data-a=aReplay]'); q.wait_for_timeout(200); ok(js(A + ".currentTime") < 2, 'Audio: Replay'); click('[data-k=tr]'); ok(q.locator('.trs button').count() == 19 and not js(A + ".paused"), 'Transcript opens on request, the audio keeps playing')
    go('c4-check'); ok(js(A + ".paused"), 'Audio stops when the screen changes'); show('listening', 'ls01'); click('[data-a=aPart]'); q.wait_for_timeout(500); ok(6 < js(A + ".currentTime") < 10, 'Listening hint plays only the needed part'); show('listening', 'ls06'); click('.opt:has-text("False")'); ok(q.locator('.opt.ok').count() == 1, 'True / False works')
    # ── картки подій
    go('c5-cards'); n = js("APP.eng.queue('speaking').length"); ok(q.locator('button.dk').count() == n == 5, 'Event cards: the deck follows the task distribution'); idc = q.locator('button.dk').nth(3).get_attribute('data-id'); who = js("APP.eng.current('speaking').name"); q.locator('button.dk').nth(3).click(); ok(js("document.querySelector('.tk').dataset.tid") == idc and who in js("document.querySelector('.tk-name').textContent"), 'Event cards: the student gets exactly the chosen card'); ok(js("[...document.querySelectorAll('.ev .rvbox')].every(b=>b.hidden)") and q.locator('.opt,.ev input').count() == 0, 'Event cards: hint and example hidden, nothing is graded')
    click('[data-a=speakT]'); ok(js("L41K.T.running && L41K.T.total===40"), 'Speaking timer'); click('.tk [data-a=tDone]'); ok(q.locator('.dk.used').count() == 1 and q.locator('button.dk').count() == n - 1, 'Event cards: used card stays open in the deck')
    js("APP.eng.setMult('speaking',3);L41K.rerender()"); ok(q.locator('button.dk').count() == 14, 'Event cards: more than five cards when needed'); js("APP.eng.setMult('speaking',1);L41K.rerender()")
    go('c5-values')
    for i in range(4): q.locator('.vcard').nth(i).click()
    ok(js(S + ".values.leo.length") == 3 and q.locator('.fu').count() == 1, 'Values Compass: only three values'); q.locator('.vcard').nth(0).click(); ok(js(S + ".values.leo.length") == 2, 'Values Compass: a value can be taken away')
    # ── Breakout
    ok(js("JSON.stringify([1,2,3,4,5,6].map(n=>L41K.sizesFor(n,'teams')))") == '[[1],[2],[3],[2,2],[2,3],[3,3]]' and js("JSON.stringify([L41K.sizesFor(5,'pairs'),L41K.sizesFor(3,'solo')])") == '[[2,3],[1,1,1]]', 'Breakout: suggested groups for 1–6 students, Pairs and Solo')
    go('c6-chars'); click('[data-a=chrSet][data-t="1"][data-c=sam]'); ok(js("L41K.teams()[0].char") == 'sam', 'Breakout: the teacher assigns a character')
    for f in ('solo', 'pairs', 'teams'): click(f'[data-a=boFormat][data-f={f}]'); ok(js("L41K.teams().flatMap(t=>t.members).length") == js("APP.eng.active().length"), f'Breakout: {f}: everybody has a place')
    ctx.grant_permissions(['clipboard-read', 'clipboard-write']); go('c6-board'); clip = lambda: q.evaluate('navigator.clipboard.readText()')
    q.locator('textarea[data-k=a]').fill('explore nature photography'); click('[data-a=wPlan]'); q.wait_for_timeout(150); ok('Plan A: explore nature photography' in clip(), 'Copy Team Plan'); click('[data-a=wCopy]'); q.wait_for_timeout(150); c = clip(); ok('Your character:' in c and 'Our character could aim to' in c and 'mission.html?' in c, 'Copy Breakout Instructions'); murl = c[c.index('http'):].strip()
    click('.tbtns [data-a=tToggle]'); q.wait_for_timeout(1300); ok(js("L41K.T.running && L41K.T.left<240"), 'Preparation timer starts'); click('.tbtns [data-a=tToggle]'); ok(not js("L41K.T.running"), 'Timer: Pause'); click('.tbtns [data-a=tReset]'); ok(js("L41K.T.left") == 240, 'Timer: Reset')
    go('c6-present'); ok('explore nature photography' in js("document.querySelector('.plans').innerText") and js("[...document.querySelectorAll('.pr-r .rvbox')].every(b=>b.hidden)"), 'Presentation Mode shows the plan; the model answer is hidden')
    while js(S + ".scr") == 'c6-present': click('[data-a=pDone]')
    ok(js(S + ".scr") == 'c6-bridge' and js("L41K.partInfo('mission').done"), 'Next Team → all teams → the story goes on')
    m = ctx.new_page(); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(murl); m.wait_for_timeout(300); tx = m.evaluate('document.body.innerText'); ok('Plan A' in tx and 'Anna' not in tx and 'Our Plan A is to' not in tx, 'Student page: mission without names and model answers'); m.close()
    # ── фінал
    go('c7-move'); n = 0
    while js(S + ".scr") == 'c7-move' and n < 12: click('[data-a=tDone]'); n += 1
    ok(js(S + ".scr") == 'c7-end' and n == 5, 'Final Reflection → The End'); st = js(f"JSON.stringify([{S}.dec1,{S}.dec2,APP.S.eng.done])"); click('[data-a=altOpen]'); click('[data-a=altSet][data-k=d2][data-o=tech]'); ok('tech lab' in js("document.querySelector('#modal').innerText"), 'Explore Another Ending shows another route'); q.keyboard.press('Escape'); ok(js(f"JSON.stringify([{S}.dec1,{S}.dec2,APP.S.eng.done])") == st, 'Explore Another Ending does not change the saved journey')
    click('[data-a=finishLesson]'); ok(js(S + ".completed"), 'Finish Lesson marks the lesson as completed'); go('c1-chat'); ok(js("L41K.partInfo('friends').status") == 'completed' and js(S + ".completed"), 'Reviewing earlier screens does not lower progress')
    # ── групи
    go('setup'); q.locator('[data-a=suGroup][data-g="645"]').click(); q.wait_for_timeout(600); ok(js(S + ".group") == '645' and not js(S + ".completed") and js("APP.eng.totals().done") == 0, 'Group 645 has its own clean progress'); q.locator('[data-a=suGroup][data-g="633"]').click(); q.wait_for_timeout(600); ok(js(S + ".completed") and js(S + ".dec2") == 'game', 'Group 633 is still completed with its own story')
    # ── Game Zone
    go('gz'); ok(q.locator('a[href="https://odissey1505.github.io/alias-game/"]').count() == 1, 'Alias link'); click('.gcard [data-a=words]'); ok(q.locator('.vr tbody tr').count() == 11, 'Vocabulary Reference: 11 rows'); click('[data-a=vbShow][data-k=ua]'); ok(q.locator('.vr td[lang=uk]').count() == 0, 'Vocabulary Reference: hide translation'); click('[data-a=vbShow][data-k=ua]'); q.keyboard.press('Escape')
    js("L41K.S().settings.motion=false"); click('[data-g=wheel]')
    for i in range(12): click('[data-a=wSpin]'); q.wait_for_timeout(110)
    ok(js("new Set(L41K.S().wheel.out).size") == 12 and q.locator('[data-a=wSpin]').is_disabled(), 'Wheel: 12 questions without repeats'); click('[data-a=wReset]'); ok(js("L41K.S().wheel.out.length") == 0, 'Wheel: Reset'); js("L41K.S().settings.motion=true"); click('[data-a=wSpin]'); q.wait_for_timeout(3300); seg = js("(()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector('#wRot')).transform);const a=(360-Math.atan2(m.b,m.a)*180/Math.PI+360)%360;return Math.floor(a/30)})()"); ok(seg == js("L41K.S().wheel.last"), 'Wheel: the pointer shows the chosen question')
    click('[data-g=menu]'); click('[data-g=quiz]')
    for i in range(15): click('[data-a=qPick][data-k="0"]' if i else '[data-a=qPick][data-k="1"]'); q.locator('[data-a=qMv][data-d="1"]').click()
    ok('14 / 15' in js("document.querySelector('.tk.empty').innerText"), 'Quick Quiz: feedback and final score 14 / 15'); click('[data-a=qNew]'); ok(js("L41K.S().quiz.i") == 0, 'Quick Quiz: Play Again')
    # ── ×0, перезапуск
    js("APP.eng.applyPreset('compact')"); js("L41K.confirmBox"); js("L41K.ACT.restartLesson()"); ok(q.locator('#cOk').count() == 1, 'Restart Lesson asks for confirmation'); click('#cOk'); q.wait_for_timeout(700); ok(js("APP.eng.totals().done") == 0 and js(S + ".group") == '633' and js("APP.eng.active()[0].name") == 'Anna', 'Restart keeps the group and the names')
    click('[data-a=suPreset][data-p=compact]'); click('[data-a=suStart]'); path = [js(S + ".scr")]; js(f"Object.assign({S},{{dec1:'plan',dec2:'tech',chatN:4}});{S}.reveal.news=1;{S}.line={{}};{S}.card=10")
    for i in range(60):
        q.keyboard.press('ArrowRight'); c = js(S + ".scr")
        if c != path[-1]: path.append(c)
        if c == 'gz': break
    ok('c1-warm' not in path and 'c7-move' not in path and all(x in path for x in ('c1-chat', 'c1-bridge', 'c4-listen', 'c7-journey', 'c7-end')), '×0 skips only the individual practice, story scenes stay')
    # ── немає файлів
    p2 = ctx.new_page(); p2.on('pageerror', lambda e: errs.append(str(e)))
    for g in ('**/*.mp4', '**/*.mp3', '**/img/**'): p2.route(g, lambda r: r.abort())
    p2.goto(BASE + 'lesson-41.html'); p2.wait_for_timeout(400); p2.evaluate("L41K.S().started=true;L41K.go('c1-video1')"); p2.wait_for_timeout(900); ok(p2.locator('.vp.off').count() == 1 and 'Leo is working' in p2.evaluate("document.querySelector('.vp').innerText"), 'Missing video → scene description')
    p2.evaluate("L41K.go('c4-listen')"); p2.wait_for_timeout(700); ok('Audio file not found' in p2.evaluate("document.querySelector('#view').innerText"), 'Missing audio → clear status'); p2.locator('[data-k=tr]').click(); ok('Host:' in p2.evaluate("document.querySelector('.trs').innerText"), 'Missing audio → transcript with two readers'); p2.evaluate("L41K.go('c6-chars')"); p2.wait_for_timeout(600); ok(p2.locator('.noimg').count() >= 4 and p2.evaluate("[...document.images].every(i=>i.naturalWidth)"), 'Missing images → text cards, no broken pictures'); p2.close()
    # ── розміри
    bad = []
    for w, h in ((1920, 1000), (1440, 810), (1366, 650), (820, 1180), (390, 844)):
        q.set_viewport_size({'width': w, 'height': h})
        for sc in js("L41K.SCREENS.map(s=>s.id)"):
            go(sc); q.wait_for_timeout(40)
            if js("document.documentElement.scrollWidth>innerWidth || document.querySelector('#stage').scrollWidth>document.querySelector('#stage').clientWidth+1"): bad.append((w, sc))
    ok(not bad, f'No horizontal overflow on 5 screen sizes {bad}')
    b.close()
ok(not errs, f'No page errors {errs[:3]}')
print(f'\nLesson 41: {sum(res)} PASS, {len(res) - sum(res)} FAIL')
