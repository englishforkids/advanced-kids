"""Lesson 42 · acceptance tests (Presentation Mode, без бази).
   python3 tests/e2e/test_lesson_42.py            (CHROME=/шлях/до/chrome за потреби)"""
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
BASE = f'http://127.0.0.1:{srv.server_port}/lessons/lesson-42/'
res = []; errs = []
def ok(c, m): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + m)
with sync_playwright() as pw:
    kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
    b = pw.chromium.launch(args=['--no-sandbox'], **kw); ctx = b.new_context(viewport={'width': 1440, 'height': 810}); q = ctx.new_page()
    q.on('pageerror', lambda e: errs.append(str(e))); q.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    js = lambda s: q.evaluate(s); go = lambda s: q.evaluate('s=>L42K.go(s)', s); click = lambda s: q.locator(s).first.click(); key = lambda k: q.keyboard.press(k)
    S = 'L42K.S()'; scr = lambda: js(S + '.scr'); txt = lambda s='#view': js(f"document.querySelector('{s}').innerText")
    q.goto(BASE + 'lesson-42.html'); q.wait_for_timeout(400)
    # ── Зміст
    ok(js("L42K.CH.length") == 8, 'Content: eight chapters')
    ok(js("L42.words.length===11 && L42.words.every(w=>w.def&&w.ua&&w.ex)"), 'Content: 11 expressions with definition, translation, example')
    ok(js("Object.entries(L42_BANKS).map(e=>e[0]+e[1].length).join()") == 'warmup24,vocab24,discovery24,reading24,grammar36,speaking24', 'Content: banks 24 / 24 / 24 / 24 / 36 / 24')
    ok(js("Object.entries(L42_BANKS).map(e=>e[1].filter(t=>t.main).length).join()") == '5,5,5,5,10,5', 'Content: approved main tasks 5 / 5 / 5 / 5 / 10 / 5')
    ok(js("Object.values(L42_BANKS).flat().every((t,i,a)=>a.findIndex(x=>x.id===t.id)===i && (t.a||t.pa) && t.lvl && t.sec)"), 'Content: unique ids; every task has an answer or sample, a level and an estimated time')
    ok(js("Object.values(L42_BANKS).flat().every(t=>!t.o||(t.o.filter(x=>x===t.a).length===1&&new Set(t.o).size===t.o.length))"), 'Content: every multiple-choice task has exactly one correct option')
    ok(js("Object.values(L42_BANKS).every(b=>b.every((t,i,a)=>a.findIndex(x=>x.q===t.q&&x.ctx===t.ctx&&x.a===t.a)===i))"), 'Content: no repeated questions inside a stage')
    ok(js("L42.quiz.length===15 && L42.quiz.every(x=>x[0].length<=95&&[x[1],...x[2]].every(y=>y.length<=60)&&new Set([x[1],...x[2]]).size===4)"), 'Content: 15 quiz questions, 4 different options, Kahoot limits')
    ok(js("Object.keys(L42.reading).length===5 && L42.mission.cards.length===6 && new Set(L42.mission.cards.map(c=>c.job)).size===6"), 'Content: 5 reading cards, 6 different Career Cards')
    ok(js("L42.mission.cards.every(c=>{const t=c.ex.join(' ');return t.includes('[[ing:')&&t.includes('[[v3:')&&t.includes('[[hav:Having')})"), 'Content: every example presentation uses V-ing, V3 and Having + V3')
    ok(js("[...JSON.stringify([L42,L42_BANKS]).matchAll(/\\[\\[(ing|v3|hav)(?:\\.\\w+)?:(.+?)\\]\\]/g)].every(m=>m[1]==='hav'?/^having \\w+/i.test(m[2]):m[1]==='ing'?/^(not )?\\w+ing\\b/i.test(m[2]):/^(\\w+ed)\\b/.test(m[2]))"), 'Content: every highlighted clause has the colour of its form')
    # ── Teacher Setup
    ok(js("APP.eng.active().length") == 5 and js("APP.S.eng.preset") == 'balanced', 'Setup: 5 students, Balanced by default')
    ok(js("L42K.estimate().min") == 30 and js("L42K.estimate().tasks") == 35, 'Setup: Balanced = 35 tasks, 30 min'); ok(js("[1,2,3,4,5,6,7,8].map(n=>Math.round(L42K.partSec(L42K.PARTS[n].k)/60)).join()") == '2,3,5,4,5,3,7,1', 'Setup: chapters take 2, 3, 5, 4, 5, 3, 7 and 1 minutes')
    click('[data-a=suPreset][data-p=compact]'); ok(js("L42K.estimate().tasks") == 25 and js("APP.eng.target('warmup')") == 0 and 25 <= js("L42K.estimate().min") <= 30, 'Setup: Compact = 25 tasks, warm-up ×0, 25–30 min')
    click('[data-a=suPreset][data-p=intensive]'); ok(js("L42K.estimate().tasks") == 65 and q.locator('.est.warn').count() == 1, 'Setup: Intensive = 65 tasks and a warning about the time')
    click('[data-a=suMult][data-st=grammar][data-d="-1"]'); ok(js("APP.S.eng.preset") == 'custom', 'Setup: independent multipliers → Custom'); click('[data-a=suPreset][data-p=balanced]')
    for n in (1, 2, 3, 5, 6, 10, 12):
        for p in ('compact', 'balanced', 'intensive'):
            r = q.evaluate("([n,p])=>{const e=APP.eng;e.setCount(n);e.applyPreset(p);return e.stages.every(s=>{const q=e.queue(s.id),c={};q.forEach(t=>c[t.sid]=(c[t.sid]||0)+1);const ids=q.map(t=>t.tid);return !e.shortage(s.id)&&ids.length===n*e.target(s.id)&&new Set(ids).size===ids.length&&e.active().every(a=>(c[a.id]||0)===e.target(s.id))})}", [n, p]); ok(r, f'Distribution: {n} students, {p}: N × R, equal and unique')
    js("APP.eng.setCount(5);APP.eng.applyPreset('balanced')"); ok(js("APP.eng.queue('grammar').map(t=>t.tid).join()") == ','.join('gp%02d' % i for i in range(1, 11)), 'Distribution: 5 students get the 10 approved grammar tasks: Round 1, then Round 2')
    ok(js("(()=>{const q=APP.eng.queue('grammar');return q.slice(0,5).every((t,i)=>q[i+5].sid===t.sid)&&new Set(q.slice(0,5).map(t=>t.sid)).size===5})()"), 'Distribution: every student has one task from each round')
    js("APP.eng.setCount(12);APP.eng.setMult('warmup',3)"); ok(js("APP.eng.shortage('warmup')") == 12, 'Custom ×3 for 12 students: shortage is reported'); js("L42K.rerender()"); ok(q.locator('.badr .warnt').count() == 1 and js("APP.eng.target('warmup')") == 3, 'Setup: clear warning, the configuration is not changed silently')
    js("APP.eng.setCount(5);APP.eng.applyPreset('balanced');L42K.rerender()")
    # ── Старт
    click('[data-a=suGroup][data-g="633"]')
    for i, n in enumerate(['Anna', 'Max', 'Sofia', 'Dan', 'Lina']): q.locator('.slist input.inp').nth(i).fill(n); key('Tab')
    click('[data-a=suStart]'); ok(scr() == 'c1-invite' and js("!!L42K.S().clock.at"), 'Start Lesson opens the invitation and starts the lesson clock')
    ok(q.locator('.mail').count() == 0, 'Invitation: closed at first'); click('.ph1 .btn'); ok(q.locator('.mail').count() == 1 and js("[...document.querySelectorAll('.inv-q .rvbox')].every(b=>b.hidden)"), 'Open Invitation works, comprehension questions are hidden'); key('ArrowRight')
    ok(scr() == 'c1-chat' and q.locator('.cm').count() == 1, 'Chat: one message at first'); key('ArrowRight'); key('ArrowRight'); ok(q.locator('.cm').count() == 3 and js("new Set(['invite','c1-chat:0','c1-chat:1','c1-chat:2'].map(k=>L42K.S().readers[k])).size") == 4, 'Chat: three messages, different readers'); key('ArrowRight')
    # ── Відео
    V = "document.querySelector('.vp video')"; q.wait_for_timeout(500); ok(scr() == 'c1-video1' and js(V + '.paused') and not js(V + '.loop'), 'Video: no autoplay, no loop')
    key(' '); q.wait_for_timeout(1300); ok(js(V + '.currentTime') > .4 and js("document.querySelector('.vname').textContent") == 'Leo', 'Video 1: Space plays, name overlay “Leo”'); key(' '); ok(js(V + '.paused'), 'Video: Space pauses')
    js(V + '.currentTime=6'); q.wait_for_timeout(600); ok(js("document.querySelector('.vname').textContent") == 'Mia', 'Video 1: second scene “Mia”'); q.locator('[data-a=vReplay]').click(); q.wait_for_timeout(300); ok(js(V + '.currentTime') < 2, 'Video: Replay'); click('[data-a=vMute]'); ok(js(V + '.muted'), 'Video: volume control'); click('[data-a=vSkip]'); ok(scr() == 'c1-video2', 'Video: Skip'); q.wait_for_timeout(400); click('.vbig'); q.wait_for_timeout(1000); ok(js(V + '.currentTime') > .3 and js("document.querySelector('source').getAttribute('src')") == 'videos/video-02-into-the-unknown.mp4', 'Video 2 plays, original file name'); key('ArrowRight')
    n = 0
    while scr() == 'c1-warm' and n < 9: click('[data-a=tDone]'); n += 1
    ok(scr() == 'c1-go' and n == 5 and js("L42K.partInfo('invite').status") == 'completed', 'Warm-up: 5 answers, then the story goes on'); key('ArrowRight')
    # ── Словник
    ok(scr() == 'c2-tools', 'Career Toolkit'); q.locator('.tool').nth(1).click(); ok('перебувати в пошуку' in txt(), 'Toolkit: a tile shows definition and translation'); key('ArrowRight'); ok(q.locator('.tb .chips').count() == 1 and not q.locator('.tb .chips').is_visible(), 'Help Your Friends: hint is hidden'); key('h'); ok('map out' in txt('.tb .hint'), 'Hint: useful vocabulary (key H)'); key('a'); ok('Map out your next steps' in txt('.tb'), 'Example answer (key A)')
    n = 0
    while scr() == 'c2-help' and n < 9: click('[data-a=tDone]'); n += 1
    ok(n == 5 and scr() == 'c2-go', 'Vocabulary: five main cards'); key('ArrowRight')
    # ── Граматика: відкриття
    ok(scr() == 'c3-leo' and 'V-ing' not in txt() and q.locator('.g').count() == 0, 'Discovery: the message has no highlighting before the rule'); key('ArrowRight'); ok('Version A' in txt() and 'Present Participle' not in txt() and 'We removed' not in txt(), 'Discovery: comparison first, no rule, no answer'); key('a'); ok(q.locator('.cutd s.cut').count() == 2, 'Discovery: “I was” and “and” are crossed out')
    a = js("APP.eng.queue('discovery')[0].sid"); click('[data-a=bSwap]'); ok(js("APP.eng.queue('discovery').find(t=>t.tid==='dc01').sid") != a and js("(()=>{const c={};APP.eng.queue('discovery').forEach(t=>c[t.sid]=(c[t.sid]||0)+1);return Object.values(c).every(x=>x===1)})()"), 'Scene task: another student can answer, turns stay equal')
    key('ArrowRight'); ok(js("APP.eng.isDone('discovery','dc01')") and 'Present Participle Clauses' in txt(), '“Done, next” records the answer, then the rule appears')
    for i, w in enumerate(['While Leo was walking', 'Because Leo felt nervous', 'didn’t know what to do']): q.locator('.rule .seg button').nth(i).click(); key('a'); ok(w in txt('.usec'), f'Rule V-ing, use {i + 1}: full sentence')
    key('ArrowLeft'); ok('Version A' in txt(), 'Back returns to the previous step'); key('ArrowRight'); key('ArrowRight'); ok('Mia felt excited' in txt() and 'Feeling excited' not in txt(), 'Quick Practice: answer is hidden'); key('ArrowRight')
    ok(scr() == 'c3-mia', 'Mia’s message'); key('ArrowRight'); key('a'); ok('Inspired by my mentor' in txt() and q.locator('.g-v3').count() == 1, 'V3: Show the change'); key('ArrowRight'); key('h'); ok('Does V3 always mean the action happened earlier?' in txt(), 'V3: concept check about “earlier”'); key('ArrowRight'); key('ArrowRight')
    ok(scr() == 'c3-sophie', 'Sophie’s message'); key('ArrowRight'); q.locator('.ord .opt').nth(0).click(); ok(q.locator('.seq').count() == 0, 'Timeline: a wrong order does not give the answer'); q.locator('.ord .opt').nth(1).click(); ok(q.locator('.seq').count() == 1 and q.locator('.g-hav').count() == 1, 'Timeline: first collected, then analysed'); key('ArrowRight'); key('ArrowRight'); key('ArrowRight')
    ok(scr() == 'c3-subject' and q.locator('.toon.walk').count() == 3, 'Who was walking? Three walking robots'); q.locator('.subj .opt').nth(1).click(); ok(q.locator('.opt.ok').count() == 1, 'Who was walking? Leo'); key('ArrowRight'); key('a'); ok('I noticed the robots' in txt(), 'The message is corrected'); key('ArrowRight'); ok('must match the subject of the main clause' in txt(), 'Golden Rule'); key('ArrowRight')
    ok(scr() == 'c3-go' and js("L42K.partInfo('messages').done") and js("APP.eng.queue('discovery').length") == 0, 'Discovery: 5 students, 5 tasks, the extra Quick Check screen is skipped')
    key('g'); ok(q.locator('#modal .sh').count() == 3 and 'It doesn’t automatically mean' in txt('#modal'), 'Grammar Reference (key G)'); key('Escape'); key('v'); ok(q.locator('.vr tbody tr').count() == 11, 'Vocabulary Reference (key V)'); key('Escape'); key('ArrowRight')
    # ── Читання
    ok(scr() == 'c4-1' and q.locator('.paper .g').count() == 0 and q.locator('.bq').count() == 0, 'Reading: text first, clauses are not highlighted'); key('ArrowRight'); ok('What surprised Leo' in txt(), 'Reading: then the question'); click('[data-k="c4-1:gr"]'); ok(q.locator('.paper .g').count() == 2, 'Reading: grammar on request'); r1 = js("APP.eng.queue('reading')[0].sid"); ok(js(f"document.querySelector('.paper .rdr b').textContent===APP.eng.nameOf('{r1}')"), 'Reading: the reader answers the question'); key('ArrowRight')
    ok(scr() == 'c4-p1', 'Prediction comes before the outcome'); [q.locator('.po button').nth(0).click() for i in range(6)]; ok(js(S + '.votes.p1.A') == 5, 'Votes: not more than the number of students')
    for o in 'ABC': click(f'[data-a=chSet][data-o={o}]'); ok(js(f"document.querySelector('.po.me p').textContent===L42.predict.p1.o.find(x=>x[0]==='{o}')[2]"), f'Prediction {o}: its own feedback')
    path = []
    for i in range(20):
        path.append(scr())
        if scr() == 'c4-go': break
        key('ArrowRight')
    ok([x for i, x in enumerate(path) if x not in path[:i]] == ['c4-p1', 'c4-2', 'c4-3', 'c4-p2', 'c4-4', 'c4-5', 'c4-group', 'c4-go'] and js("L42K.partInfo('reality').done"), 'Reading: five cards, two predictions, group question')
    # ── Focus, оновлення сторінки
    key('ArrowRight'); t = js("document.querySelector('.tk').dataset.tid"); key('f'); q.wait_for_timeout(80); ok(js("document.querySelector('.tk').dataset.tid") == t and not q.locator('#side').is_visible() and q.locator('.fx').is_visible(), 'Focus Mode keeps the task and hides the panels'); key('f')
    ok('Round 1' in txt() and q.locator('.fill').count() == 0, 'Practice: Round 1, no answer'); q.locator('.opt').nth(1).click(); ok(q.locator('.opt.no').count() == 1 and q.locator('.opt.ok').count() == 0, 'Practice: a wrong option, retry is possible'); q.locator('.opt').nth(0).click(); ok(q.locator('.opt.ok').count() == 1, 'Practice: correct state'); key('h'); ok('Feeling explains the reason.' in txt('.tb'), 'Practice: explanation on request'); click('[data-a=tDone]')
    js(S + ".settings.autofb=false"); q.locator('.opt').nth(1).click(); ok(q.locator('.opt.sel').count() == 1 and q.locator('.opt.ok,.opt.no').count() == 0, 'Automatic feedback off: the choice is saved, nothing is judged'); key('a'); ok(q.locator('.opt.ok').count() == 1, 'Automatic feedback off: the teacher reveals the answer'); js(S + ".settings.autofb=true"); click('[data-a=tDone]')
    d = js("JSON.stringify(APP.S.eng)"); q.wait_for_timeout(250); q.reload(); q.wait_for_timeout(500); ok(js("JSON.stringify(APP.S.eng)") == d and scr() == 'c5-fix', 'Refresh restores the screen, tasks and answers')
    # ── відвідуваність під час уроку
    done = js("JSON.stringify(APP.S.eng.done)"); sid = js("APP.eng.addStudent('Ira')"); ok(js(f"['warmup','vocab','discovery','reading'].every(s=>APP.eng.queue(s).every(t=>t.sid!=='{sid}')) && APP.eng.queue('grammar').filter(t=>t.sid==='{sid}').length===2 && APP.eng.queue('speaking').filter(t=>t.sid==='{sid}').length===1"), 'Joining: tasks only from the unfinished part'); ok(js("['invite','ready','messages','reality'].every(k=>L42K.partInfo(k).done)"), 'Joining: finished chapters stay completed')
    dan = js("APP.eng.active().find(s=>s.name==='Dan').id"); js(f"APP.eng.setActive('{dan}',false)"); ok(js(f"APP.eng.stages.every(s=>APP.eng.queue(s.id).every(t=>t.sid!=='{dan}'))") and js("JSON.stringify(APP.S.eng.done)") == done and scr() == 'c5-fix', 'Leaving: unfinished tasks disappear, answers and chapter stay'); js(f"APP.eng.setActive('{dan}',true);APP.eng.setActive('{sid}',false);L42K.rerender()")
    x = js("APP.eng.totals().total"); js("APP.eng.addExtra('grammar',APP.eng.active()[0].id)"); ok(js("APP.eng.totals().total") == x, 'Optional tasks are not part of the required progress'); js("L42K.rerender()")
    n = 0; r2 = False
    while scr() == 'c5-fix' and n < 14: r2 = r2 or q.locator('.merge').count() == 1; click('[data-a=tDone]'); n += 1
    ok(scr() == 'c5-go' and n == 9 and r2, 'Practice: 8 tasks left + 1 optional, Round 2 included')
    # ── необов’язкові екрани
    go('c4-hunt'); q.locator('.chk1').nth(1).click(); ok('Found it' not in txt(), 'Grammar Hunt: a wrong part'); 
    for i in range(5): key('a'); ok('Found it' in txt(), f'Grammar Hunt: target {i + 1}'); key('ArrowRight')
    go('c5-who')
    for i in range(5): ok(q.locator('.toon').count() == 1 and js("document.querySelector('.rvbox').hidden"), f'Who Did It? {i + 1}: answer hidden'); key('ArrowRight')
    go('c5-time'); key('a'); ok('Having finished her new design' in txt(), 'Timeline Challenge')
    # ── Рішення й Speaking
    go('c6-cafe'); key('ArrowRight'); key('ArrowRight'); ok('Inspired by today’s experience' in txt(), 'Café: three lines'); key('ArrowRight'); ok(scr() == 'c6-decide', 'Help Them Decide')
    for i in range(3):
        for o in 'ABC': click(f'[data-a=chSet][data-o={o}]')
        ok(js("document.querySelector('.po.me p').textContent.length") > 20, f'Decision {i + 1}: every option has a consequence, nothing is marked wrong'); key('ArrowRight')
    ok(scr() == 'c6-cards' and 'Being interested in' in txt(), 'Speaking: grammar starter'); ok(js("[...document.querySelectorAll('.spk .rvbox')].every(b=>b.hidden)"), 'Speaking: follow-up, peer question and example are hidden'); click('[data-a=speakT]'); ok(js("L42K.T.running && L42K.T.total===25"), 'Speaking timer: 25 seconds')
    n = 0
    while scr() == 'c6-cards' and n < 9: click('[data-a=tDone]'); n += 1
    ok(n == 5 and scr() == 'c6-go', 'Speaking: five cards'); go('c7-brief')
    # ── Breakout
    ok(js("JSON.stringify([1,2,3,4,5,6,7,8,9].map(n=>L42K.sizesFor(n,'teams')))") == '[[1],[2],[3],[2,2],[2,3],[3,3],[2,2,3],[2,3,3],[3,3,3]]', 'Breakout: recommended teams for 1–9 students'); go('c7-teams'); ok(js("L42K.teams().length") == 2, 'Breakout: five students → two teams'); click('[data-a=cardSet][data-t="1"][data-c=vet]'); ok(js("L42K.teams()[0].card") == 'vet', 'Breakout: the teacher assigns a card'); click('[data-a=boCards]'); ok(js("new Set(L42K.teams().map(t=>t.card)).size") == 2, 'Breakout: random cards are different')
    for f in ('solo', 'pairs', 'teams'): click(f'[data-a=boFormat][data-f={f}]'); ok(js("L42K.teams().flatMap(t=>t.members).length") == 5, f'Breakout: {f}: everybody has a place')
    click('[data-a=boFormat][data-f=solo]'); ok(q.locator('.short').count() == 1, 'Breakout: five solo presentations → a time warning'); click('[data-a=boFormat][data-f=teams]'); click('[data-a=boMove][data-d="1"]'); ok(js("L42K.teams().map(t=>t.members.length).join()") == '1,4', 'Breakout: a student moves to another team'); click('[data-a=boShuffle]'); js("(()=>{const t=L42K.teams();t[0].card='game';t[1].card='photo'})()")
    ctx.grant_permissions(['clipboard-read', 'clipboard-write']); go('c7-work'); clip = lambda: q.evaluate('navigator.clipboard.readText()'); q.locator('textarea[data-k=m]').fill('Testing a new game, Alex noticed bugs.'); click('[data-a=wDec][data-i="1"]'); q.locator('.fd .inp').fill('Because he is creative'); click('[data-a=wNotes]'); q.wait_for_timeout(150); c = clip(); ok('Testing a new game' in c and 'Keep other options open.' in c and 'Because he is creative' in c, 'Copy Team Notes'); click('[data-a=wCopy]'); q.wait_for_timeout(150); c = clip(); ok('MORNING (V-ing)' in c and 'mission.html?' in c and 'Testing a new game, Alex noticed several bugs' not in c, 'Copy team card: events without the model answer'); murl = c[c.index('http'):].strip()
    click('.tbtns [data-a=tToggle]'); q.wait_for_timeout(1300); ok(js("L42K.T.running && L42K.T.left<240"), 'Preparation timer starts'); click('.tbtns [data-a=tToggle]'); ok(not js("L42K.T.running"), 'Timer: Pause'); click('.tbtns [data-a=tToggle]'); ok(js("L42K.T.running"), 'Timer: Resume'); click('.tbtns [data-a=tReset]'); ok(js("L42K.T.left") == 240, 'Timer: Reset'); js("L42K.timerSet(1,'Preparation');L42K.timerStart()"); q.wait_for_timeout(1600); ok(scr() == 'c7-work' and js("L42K.S().notes[1].m.length") > 10, 'Timer at zero: nothing is skipped or erased')
    go('c7-present'); ok('Testing a new game, Alex noticed bugs.' in txt() and js("[...document.querySelectorAll('.pr-r .rvbox')].every(b=>b.hidden)"), 'Presentations: team notes are shown, the example is hidden')
    while scr() == 'c7-present': click('[data-a=pDone]')
    ok(scr() == 'c8-chat' and js("L42K.partInfo('mission').done"), 'All teams → The Next Step')
    m = ctx.new_page(); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(murl); m.wait_for_timeout(300); tx = m.evaluate('document.body.innerText'); ok('Morning' in tx and 'He tested a new game.' in tx and 'Anna' not in tx and 'We think game development' not in tx, 'Student page: events without names and model answers'); m.locator('textarea').first.fill('Our note'); m.reload(); m.wait_for_timeout(200); ok(m.locator('textarea').first.input_value() == 'Our note', 'Student page: notes survive a refresh'); m.set_viewport_size({'width': 390, 'height': 844}); ok(m.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'Student page: fits a phone'); m.goto(BASE + 'mission.html'); ok(m.locator('.career').count() == 6, 'Student page without parameters: choose a card'); m.close()
    # ── фінал
    for i in range(3): key('ArrowRight')
    ok(scr() == 'c8-reflect', 'Final Reflection'); q.locator('.rf').nth(2).click(); ok(js("document.querySelector('.refl .rvbox').hidden"), 'Reflection: example is hidden'); q.locator('[data-a=rfDone]').nth(0).click(); ok(js("Object.keys(L42K.S().refl.done).length") == 1, 'Reflection: who has already spoken'); key('ArrowRight'); ok(scr() == 'c8-end' and js("L42K.chaptersDone()") == 8, 'The Ending: 8 of 8 chapters'); click('[data-a=finishLesson]'); ok(js(S + '.completed') and not js("!!L42K.S().clock.at"), 'Finish Lesson marks the lesson as completed'); go('c1-chat'); ok(js(S + '.completed') and js("L42K.chaptersDone()") == 8, 'Reviewing earlier screens does not lower progress')
    # ── групи
    go('setup'); q.locator('[data-a=suGroup][data-g="645"]').click(); q.wait_for_timeout(600); ok(js(S + '.group') == '645' and not js(S + '.completed') and js("APP.eng.totals().done") == 0, 'Group 645 has its own clean progress'); q.locator('[data-a=suGroup][data-g="633"]').click(); q.wait_for_timeout(600); ok(js(S + '.completed') and js("APP.eng.active()[0].name") == 'Anna', 'Group 633 is still completed')
    # ── Game Zone
    go('gz'); ok(q.locator('a[href="https://odissey1505.github.io/alias-game/"]').count() == 1 and 'Add Kahoot link' in txt(), 'Game Zone: Alias link, Kahoot link is configurable'); ok(q.request.get(BASE + 'docs/kahoot-lesson-42.xlsx').status == 200, 'Kahoot import file exists')
    click('[data-a=kSet]'); q.locator('#kU').fill('https://example.com'); click('#kOk'); ok(not js(S + '.settings.kahoot'), 'Kahoot: a wrong link is not accepted'); q.locator('#kU').fill('https://kahoot.it/challenge/123'); click('#kOk'); ok(q.locator('a[href="https://kahoot.it/challenge/123"]').count() == 1, 'Kahoot: the link opens from the card')
    click('[data-g=quiz]')
    for i in range(15): click('[data-a=qPick][data-k="0"]' if i else '[data-a=qPick][data-k="1"]'); q.locator('[data-a=qMv][data-d="1"]').click()
    ok('14 / 15' in txt('.tk.empty'), 'Quick Quiz: score 14 / 15')
    # ── панель учителя, 7 учнів, ×0
    for t in ('now', 'tasks', 'bank', 'session'): js(f"L42K.openPanel('{t}')"); ok(len(txt('#panel')) > 80, f'Teacher panel: {t}')
    key('Escape'); js("L42K.ACT.restartLesson()"); click('#cOk'); q.wait_for_timeout(700); ok(js("APP.eng.totals().done") == 0 and js(S + '.group') == '633' and js("APP.eng.active()[0].name") == 'Anna', 'Reset asks first, keeps the group and the names')
    def walk():
        path = [scr()]
        for i in range(140):
            if q.locator('#view [data-a=tDone]').count(): click('#view [data-a=tDone]')
            else: key('ArrowRight')
            if scr() != path[-1]: path.append(scr())
            if scr() == 'gz': break
        return path
    js("L42K.S().settings.motion=false;APP.eng.setCount(7)"); go('setup'); click('[data-a=suStart]'); path = walk(); ok(path.count('c3-more') == 1 and path.count('c4-more') == 1 and js("APP.eng.stages.every(s=>APP.eng.queue(s.id).length===0)") and js("APP.eng.active().every(s=>APP.eng.studentStats(s.id).reduce((a,x)=>a+x.done,0)===7)"), '7 students: Quick Check and Reading Detective appear, everybody has 7 answers')
    js("L42K.ACT.restartLesson()"); click('#cOk'); q.wait_for_timeout(700); js("APP.eng.setCount(1);APP.eng.stages.forEach(s=>APP.eng.setMult(s.id,0))"); go('setup'); click('[data-a=suStart]'); path = walk(); ok(all(x in path for x in ('c1-chat', 'c3-leo', 'c3-mia', 'c3-sophie', 'c3-subject', 'c4-1', 'c4-5', 'c6-cafe', 'c7-work', 'c8-end')) and not any(x in path for x in ('c1-warm', 'c2-help', 'c5-fix', 'c6-cards')), '×0 skips only individual practice; story and grammar rules stay')
    # ── немає файлів
    p2 = ctx.new_page(); p2.on('pageerror', lambda e: errs.append(str(e)))
    for g in ('**/*.mp4', '**/img/**'): p2.route(g, lambda r: r.abort())
    p2.goto(BASE + 'lesson-42.html'); p2.wait_for_timeout(400); p2.evaluate("L42K.S().started=true;L42K.go('c1-video1')"); p2.wait_for_timeout(900); ok(p2.locator('.vp.off').count() == 1 and 'Leo enters' in p2.evaluate("document.querySelector('.vp').innerText"), 'Missing video → scene description'); p2.evaluate("L42K.go('c7-teams')"); p2.wait_for_timeout(700); ok(p2.locator('.noimg').count() >= 6, 'Missing photos → calm cards with a description'); p2.close()
    # ── розміри
    js("APP.eng.setCount(5);APP.eng.applyPreset('balanced')"); bad = []
    for w, h in ((1920, 1000), (1440, 810), (1366, 650), (820, 1180), (390, 844)):
        q.set_viewport_size({'width': w, 'height': h})
        for sc in js("L42K.SCREENS.map(s=>s.id)"):
            for st in range(3 if sc in ('c3-leo', 'c3-mia', 'c3-sophie', 'c3-subject') else 1):
                js(f"L42K.S().line['{sc}']={st}"); go(sc); q.wait_for_timeout(30)
                if js("document.documentElement.scrollWidth>innerWidth || document.querySelector('#stage').scrollWidth>document.querySelector('#stage').clientWidth+1"): bad.append((w, sc, st))
    ok(not bad, f'No horizontal overflow on 5 screen sizes {bad}')
    b.close()
real = [e for e in errs if 'Failed to load resource' not in e]
ok(not real, f'No page errors {real[:3]}')
print(f'\nLesson 42: {sum(res)} PASS, {len(res) - sum(res)} FAIL')
