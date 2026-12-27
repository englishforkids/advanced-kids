import sys, json; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
log = []; R = []
ids = json.load(open(os.path.join(SHOTS, 'ids.json')))
def ok(c, m): R.append(('PASS' if c else 'FAIL', m)); print(('PASS ' if c else 'FAIL ') + m)
LESSONS = [1, 11, 14, 16, 23, 29, 31, 33, 35, 17, 13, 20, 34, 38, 39, 40, 41, 42]
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p = new_page(b, log, storage=STATE)
    p.goto(BASE + '/teacher/#/dashboard'); p.wait_for_selector('.hello')
    for n in LESSONS:
        pkt = p.evaluate("""async ([n, gid]) => {
          const L = (await AKDB.select('lessons','id,number,title,page_url',{number:n}))[0];
          const st = await AKCore.getGroupStudents(gid);
          const roster = st.map((s,i)=>({id:s.id, name: s.name.replace(/\\W/g,'') + 'X', avatar:s.avatar, present: i!==4, status: i===4?'absent':'present'}));
          const s = await AKCore.createLessonSession({groupId: gid, lessonId: L.id, roster, settings:{preset:'balanced', mult:AKCore.PRESETS.balanced}});
          const reg = Object.assign({model:'compatible', key:null}, AK_LESSON_REGISTRY[n]||{});
          const pkt = {v:1, sessionId:s.id, groupId:gid, groupNumber:'TEST-1', groupColor:'#5FE3B3', lessonId:L.id, lessonNo:n, lessonTitle:L.title, mode:'new', rev:s.rev, startedAt:s.started_at, roster, settings:{preset:'balanced', mult:AKCore.PRESETS.balanced}, reg};
          AKCore.savePacket(pkt); return {url: L.page_url, id: s.id, model: reg.model, key: reg.key, names: roster.filter(r=>r.present).map(r=>r.name), absent: roster.filter(r=>!r.present).map(r=>r.name)};
        }""", [n, ids['gt']])
        q = ctx.new_page(); q.on('pageerror', lambda e: log.append(('pageerror', str(e))))
        q.goto(f"{BASE}/{pkt['url']}?ak={pkt['id']}"); q.wait_for_timeout(2500)
        q.keyboard.press('ArrowRight'); q.wait_for_timeout(400); q.keyboard.press('ArrowRight'); q.wait_for_timeout(2500)
        seen = q.evaluate("""(k) => { const vals=[...document.querySelectorAll('input')].map(i=>i.value).join(' ');
            let st=''; try{ st = k ? (localStorage.getItem(k)||'') : '' }catch(e){}
            let eng=''; try{ eng = window.APP && APP.eng ? APP.eng.active().map(s=>s.name).join(' ') : '' }catch(e){}
            return document.body.innerText + ' ' + vals + ' ' + st + ' ' + eng; }""", pkt['key'])
        bar = q.evaluate("!!(document.querySelector('#ak-bridge') && document.querySelector('#ak-bridge').shadowRoot.querySelector('.bar'))")
        q.wait_for_function("(()=>{const h=document.querySelector('#ak-bridge'); const s=h&&h.shadowRoot.querySelector('#sv'); return s && s.dataset.s==='saved'})()", timeout=15000)
        q.wait_for_timeout(1800)
        haslocal = q.evaluate("k => !!(k && localStorage.getItem(k))", pkt['key'])
        saved = p.evaluate("async id => { const s = await AKDB.rpc('teacher_get_session',{p_session:id}); return {state: !!s.lesson_state} }", pkt['id'])
        if pkt['model'] in ('engine', 'config', 'seed'):
            names_ok = all(nm in seen for nm in pkt['names'])
            absent_ok = pkt['model'] == 'seed' or not any(a in seen for a in pkt['absent'])
            ok(bar and names_ok and absent_ok, f"Lesson {n} [{pkt['model']}]: present names passed into the lesson{'' if pkt['model']=='seed' else ', absent excluded'}; panel shown")
        else:
            ok(bar, f"Lesson {n} [compatible]: panel shown, lesson works as before")
        if haslocal: ok(saved['state'], f"Lesson {n}: lesson state autosaved to the cloud")
        else: print(f"     info: lesson {n} has not written its own state yet (key {pkt['key']}) — nothing to autosave")
        q.close()
        p.evaluate("id => AKDB.rpc('teacher_finish_session',{p_session:id, p_opts:{mark_completed:false, save_attendance:false, save_results:false, unlock_practice:true}})", pkt['id'])
    b.close()
print('ERRORS:', [l for l in log if l[0]=='pageerror'][:10])
json.dump(R, open(os.path.join(SHOTS, 'r5.json'), 'w'))
