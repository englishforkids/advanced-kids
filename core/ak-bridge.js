/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS CORE · LESSON BRIDGE — підключення уроку до платформи
   Підключається ОДНИМ рядком першим у <head> сторінки уроку:
     <script src="../../core/ak-bridge.js"></script>
   Що робить:
   • Якщо урок запущено з Teacher Dashboard (Start Lesson / Resume Lesson):
       – перед стартом уроку підставляє імена присутніх учнів і множники групи
         (LESSON_CONFIG.STUDENTS / ROUNDS, збережений стан або AK2TaskEngine);
       – зберігає внутрішній стан уроку в хмару (автозбереження + Resume на іншому пристрої);
       – дає компактну панель: група, статус збереження, учасники (відвідуваність,
         гості, запізнення), оцінювання відповідей, Presentation Mode, Finish Lesson.
   • Якщо урок відкрито напряму — нічого не змінює (сумісний режим), лише
     для викладача з активним входом показує кнопку «Start with a group».
   • Сторінки учнів (?role=student, ?join=…, join.html, ?view=screen) не чіпає.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const qs = new URLSearchParams(location.search);
  if (qs.get('role') === 'student' || qs.has('join') || qs.get('view') === 'screen' || /join\.html$/.test(location.pathname)) return;
  const me = document.currentScript;
  const BASE = me ? me.src.replace(/core\/ak-bridge\.js.*$/, '') : '../../';
  const m = location.pathname.match(/lesson-(\d+)\//);
  const N = m ? +m[1] : 0;
  let ctxId = qs.get('ak');
  try { if (ctxId) sessionStorage.setItem('ak_bridge_ctx:' + N, ctxId); else ctxId = sessionStorage.getItem('ak_bridge_ctx:' + N); } catch (e) { /* */ }
  let P = null;
  try { P = ctxId ? JSON.parse(localStorage.getItem('ak_launch:' + ctxId) || 'null') : null; } catch (e) { P = null; }
  if (P && (P.lessonNo !== N || P.mode === 'done')) P = null;
  const savePacket = () => { try { localStorage.setItem('ak_launch:' + P.sessionId, JSON.stringify(P)); } catch (e) { /* */ } };
  const REG = P ? (P.reg || { model: 'compatible', key: null }) : null;
  const KEY = REG && REG.key;
  const origSet = Storage.prototype.setItem;
  let dirty = false, onLessonSave = null;

  /* ═════════ СИНХРОННО: до запуску скриптів уроку ═════════ */
  if (P) {
    window.AK_BRIDGE_ACTIVE = true;
    const present = () => P.roster.filter(s => s.present);
    if (P.mode === 'new' || P.mode === 'resume') {
      if (KEY) {
        const prev = localStorage.getItem(KEY);
        if (prev) origSet.call(localStorage, 'ak_bak:' + KEY, prev);          // резервна копія попереднього стану
        if (P.mode === 'new') {
          localStorage.removeItem(KEY);
          if (REG.model === 'seed') origSet.call(localStorage, KEY, JSON.stringify({ ...(REG.v ? { v: REG.v } : {}), students: P.roster.map((s, i) => Object.assign(
            { id: 'ak' + (i + 1) + '-' + String(s.id).slice(0, 6), name: String(s.name).slice(0, 24), here: !!s.present, akId: s.id }, REG.gone ? { gone: false } : {})) }));
        } else if (P.lessonState) origSet.call(localStorage, KEY, JSON.stringify(P.lessonState));
      }
      P.needsRoster = P.mode === 'new' && REG.model === 'engine';
      P.mode = 'live'; P.appliedAt = Date.now(); savePacket();
    }
    /* LESSON_CONFIG: імена присутніх і множники групи */
    if (REG.model === 'config' || REG.rounds) {
      let real;
      const patch = cfg => {
        if (!cfg || typeof cfg !== 'object') return cfg;
        if (REG.model === 'config') cfg.STUDENTS = present().map(s => String(s.name).slice(0, 24));
        if (REG.rounds && P.settings && P.settings.mult) {
          const R = {}; Object.entries(REG.rounds).forEach(([canon, k]) => { const v = P.settings.mult[canon]; if (v != null) R[k] = Math.max(1, Math.min(5, v | 0)); });
          cfg.ROUNDS = Object.assign({}, cfg.ROUNDS || {}, R);
        }
        return cfg;
      };
      try {
        Object.defineProperty(window, 'LESSON_CONFIG', { configurable: true, enumerable: true, get: () => real, set: v => { real = patch(v); } });
      } catch (e) { /* урок уже має LESSON_CONFIG — тоді лише сумісний режим */ }
    }
    /* стежимо за збереженням стану уроку */
    if (KEY) Storage.prototype.setItem = function (k, v) {
      origSet.call(this, k, v);
      if (this === window.localStorage && k === KEY) { dirty = true; if (onLessonSave) onLessonSave(); }
    };
  }

  /* ═════════ АСИНХРОННО: після завантаження сторінки ═════════ */
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = BASE + src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const hasTeacherLogin = () => { try { return !!(localStorage.getItem('ak-teacher-auth') || sessionStorage.getItem('ak-teacher-auth')); } catch (e) { return false; } };

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(async () => {
    if (!P) { if (hasTeacherLogin()) unlinkedChip(); return; }
    try { for (const f of ['core/ak-config.js', 'core/ak-db.js', 'core/ak-core.js']) if (!(f.includes('config') ? window.AK_CONFIG && window.AKDB : f.includes('db') ? window.AKDB : window.AKCore)) await load(f); }
    catch (e) { console.warn('[AK bridge] core scripts failed to load', e); }
    const DB = window.AKDB, Core = window.AKCore;
    if (!DB || !Core) return;
    Core.ctx = P;
    start(DB, Core);
  });

  function unlinkedChip() {
    const host = document.createElement('div'); host.id = 'ak-bridge'; document.body.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><div class="bar mini"><a class="b" href="${BASE}teacher/#/launch?lesson=${N}" title="Start this lesson for a group (names, attendance, autosave)">👥 Start with a group</a>
      <button class="b x" type="button" aria-label="Hide">×</button></div>`;
    root.querySelector('.x').onclick = () => host.remove();
  }

  /* ───────── стилі панелі (Shadow DOM — не впливають на урок) ───────── */
  const CSS = `
    :host{all:initial}
    *{box-sizing:border-box; font-family:"Manrope","Space Grotesk",system-ui,sans-serif}
    .bar{position:fixed; z-index:2147483000; display:flex; align-items:center; gap:6px; padding:6px; border-radius:16px; background:rgba(12,19,48,.92);
      border:1px solid rgba(167,139,250,.42); box-shadow:0 14px 34px -16px rgba(0,0,0,.9); color:#E8EBFA; font-size:13px; backdrop-filter:blur(8px); max-width:calc(100vw - 20px); flex-wrap:wrap}
    .bar.bl{left:10px; bottom:10px} .bar.br{right:10px; bottom:10px} .bar.tl{left:10px; top:10px} .bar.tr{right:10px; top:10px}
    .bar.mini{left:10px; bottom:10px}
    .b{all:unset; cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:7px 10px; border-radius:11px; font-weight:800; font-size:12.5px; color:#E8EBFA; white-space:nowrap}
    .b:hover{background:rgba(255,255,255,.1)} .b:focus-visible{outline:2px solid #FFC94A}
    .b.pri{background:linear-gradient(135deg,#4D7CFE,#7C5CFF)} .b.on{background:rgba(255,201,74,.18); color:#FFC94A}
    .g{display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:11px; font-weight:800; font-size:12.5px}
    .dot{width:10px; height:10px; border-radius:50%}
    .sv{font-size:11.5px; font-weight:700; color:#98A3D4; padding:0 6px}
    .sv[data-s=saved]{color:#5FE3B3} .sv[data-s=saving],.sv[data-s=syncing]{color:#FFC94A} .sv[data-s=offline]{color:#FF9F43} .sv[data-s=error]{color:#FF6B4A; cursor:pointer}
    .pop{position:fixed; z-index:2147483001; width:min(380px, calc(100vw - 20px)); max-height:min(70vh, 560px); overflow:auto; padding:14px; border-radius:18px;
      background:#151E45; border:1px solid rgba(167,139,250,.42); box-shadow:0 20px 50px -20px #000; color:#E8EBFA; font-size:14px}
    .pop h3{margin:0 0 10px; font-size:15px; letter-spacing:.04em}
    .row{display:flex; align-items:center; gap:8px; padding:6px 0; border-bottom:1px solid rgba(167,139,250,.18)}
    .row .n{flex:1; font-weight:700; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
    select,input[type=text],textarea{font:inherit; color:#E8EBFA; background:#0C1330; border:1px solid rgba(167,139,250,.42); border-radius:9px; padding:6px 8px}
    textarea{width:100%; min-height:70px}
    input[type=checkbox]{width:18px; height:18px; accent-color:#5FE3B3}
    .btns{display:flex; flex-wrap:wrap; gap:6px; margin-top:10px}
    .btn{all:unset; cursor:pointer; padding:9px 13px; border-radius:11px; font-weight:800; font-size:13px; background:rgba(255,255,255,.08); border:1px solid rgba(167,139,250,.42); text-align:center}
    .btn:hover{background:rgba(255,255,255,.14)} .btn:focus-visible{outline:2px solid #FFC94A}
    .btn.pri{background:linear-gradient(135deg,#4D7CFE,#7C5CFF); border-color:transparent} .btn.ok{background:rgba(95,227,179,.16); border-color:#5FE3B3; color:#5FE3B3}
    .btn.mid{background:rgba(255,201,74,.12); border-color:#FFC94A; color:#FFC94A} .btn.bad{background:rgba(255,107,74,.12); border-color:#FF6B4A; color:#FFB3A3}
    .chips{display:flex; flex-wrap:wrap; gap:6px} .chip{all:unset; cursor:pointer; padding:6px 10px; border-radius:99px; border:1px solid rgba(167,139,250,.42); font-weight:700; font-size:12.5px}
    .chip[aria-pressed=true]{background:#5FE3B3; color:#062016; border-color:#5FE3B3}
    .turn{font-family:"Anton",Impact,sans-serif; font-size:26px; letter-spacing:.02em; margin:8px 0}
    .muted{color:#98A3D4; font-size:12.5px}
    .modal{position:fixed; inset:0; z-index:2147483002; background:rgba(4,6,16,.78); display:grid; place-items:center; padding:12px}
    .card{width:min(560px,100%); max-height:calc(100vh - 24px); overflow:auto; background:linear-gradient(180deg,#151E45,#0C1330); border:1px solid rgba(167,139,250,.42); border-radius:22px; padding:22px; color:#E8EBFA}
    .card h2{font-family:"Anton",Impact,sans-serif; font-weight:400; font-size:34px; margin:0; text-transform:uppercase; letter-spacing:.02em}
    .kv{display:grid; grid-template-columns:auto 1fr; gap:4px 14px; margin:12px 0; font-size:14px} .kv b{text-align:right}
    label.c{display:flex; gap:9px; align-items:center; padding:4px 0; font-weight:600; cursor:pointer}
    .toast{position:fixed; left:50%; transform:translateX(-50%); bottom:70px; z-index:2147483003; background:#252F66; border:1px solid rgba(167,139,250,.42); border-radius:12px; padding:10px 14px; font-weight:700; font-size:13.5px; display:flex; gap:10px; align-items:center}
    .warnbox{background:rgba(255,159,67,.12); border:1px solid #FF9F43; border-radius:12px; padding:10px; margin:8px 0; font-size:13px}
    [hidden]{display:none!important}
    @media (max-width:640px){ .hide-sm{display:none} }`;

  /* ═════════ ПАНЕЛЬ УРОКУ ═════════ */
  function start(DB, Core) {
    const esc = DB.esc;
    const host = document.createElement('div'); host.id = 'ak-bridge'; document.body.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    let corner = localStorage.getItem('ak_bridge_corner') || 'bl';
    let collapsed = localStorage.getItem('ak_bridge_min') === '1';
    let present = !!P.present;
    let lastResult = null, selected = null;
    const evalOn = !(P.settings && P.settings.evaluation === false);
    const started = P.startedAt ? new Date(P.startedAt) : new Date();
    const scored = {};                     // скільки разів оцінено учня (для справедливого вибору)

    root.innerHTML = `<style>${CSS}</style><div class="bar ${corner}" role="toolbar" aria-label="Advanced Kids lesson tools"></div><div id="layer"></div>`;
    const bar = root.querySelector('.bar'), layer = root.querySelector('#layer');
    const toast = (t, action) => { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = `<span>${esc(t)}</span>` + (action ? `<button class="btn" type="button">${esc(action.label)}</button>` : '');
      if (action) d.querySelector('button').onclick = () => { d.remove(); action.fn(); }; layer.appendChild(d); setTimeout(() => d.remove(), action ? 7000 : 3200); };

    const presentList = () => P.roster.filter(s => s.present);
    function drawBar() {
      bar.className = 'bar ' + corner;
      if (collapsed) { bar.innerHTML = `<button class="b" data-a="expand" title="Show lesson tools"><span class="dot" style="background:${P.groupColor || '#A78BFA'}"></span>${P.quick ? 'Quick' : esc(P.groupNumber)}</button>`; }
      else bar.innerHTML = `
        <span class="g"><span class="dot" style="background:${P.groupColor || '#A78BFA'}"></span>${P.quick ? 'Quick Session' : 'Group ' + esc(P.groupNumber)}</span>
        <span class="sv" id="sv" data-s="${DB.status}" role="status" aria-live="polite">${svText(DB.status)}</span>
        <button class="b" data-a="people" title="Participants & attendance">👥 ${presentList().length}/${P.roster.length}</button>
        ${evalOn ? `<button class="b" data-a="score" title="Assess answers">✔ <span class="hide-sm">Assess</span></button>` : ''}
        <button class="b ${present ? 'on' : ''}" data-a="present" title="Presentation Mode — hide private information" aria-pressed="${present}">🎬<span class="hide-sm"> ${present ? 'Presenting' : 'Present'}</span></button>
        <button class="b pri" data-a="finish">Finish Lesson</button>
        <button class="b" data-a="corner" title="Move panel" aria-label="Move panel">⤡</button>
        <button class="b" data-a="min" title="Minimise" aria-label="Minimise">—</button>`;
      bar.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act[b.dataset.a](b));
      const sv = root.querySelector('#sv'); if (sv) sv.onclick = () => { if (DB.status === 'error' || DB.status === 'offline') DB.flush(); };
    }
    const svText = s => ({ saving: 'Saving…', saved: 'All changes saved', offline: 'Offline — changes pending', syncing: 'Syncing…', error: 'Save failed — Retry', idle: 'Not saved yet' }[s] || s);
    DB.on('status', s => { const sv = root.querySelector('#sv'); if (sv) { sv.dataset.s = s.status; sv.textContent = svText(s.status); } });

    const closePop = () => { layer.querySelectorAll('.pop').forEach(p => p.remove()); };
    function pop(html, anchor) {
      closePop();
      const p = document.createElement('div'); p.className = 'pop'; p.innerHTML = html; layer.appendChild(p);
      const r = bar.getBoundingClientRect();
      if (corner[0] === 'b') p.style.bottom = (innerHeight - r.top + 8) + 'px'; else p.style.top = (r.bottom + 8) + 'px';
      if (corner[1] === 'l') p.style.left = '10px'; else p.style.right = '10px';
      p.addEventListener('keydown', e => { if (e.key === 'Escape') { closePop(); anchor && anchor.focus(); } });
      const f = p.querySelector('button, input, select'); if (f) f.focus();
      return p;
    }

    const act = {
      expand() { collapsed = false; localStorage.setItem('ak_bridge_min', '0'); drawBar(); },
      min() { collapsed = true; localStorage.setItem('ak_bridge_min', '1'); closePop(); drawBar(); },
      corner() { corner = { bl: 'br', br: 'tr', tr: 'tl', tl: 'bl' }[corner]; localStorage.setItem('ak_bridge_corner', corner); closePop(); drawBar(); },
      present() { present = !present; P.present = present; savePacket(); try { localStorage.setItem('ak_present', present ? '1' : '0'); } catch (e) { /* */ } closePop(); drawBar(); toast(present ? 'Presentation Mode on — private data hidden' : 'Presentation Mode off'); },
      people(btn) { peoplePanel(btn); },
      score(btn) { scorePanel(btn); },
      finish() { closePop(); finishDialog(); }
    };

    /* ───────── учасники / відвідуваність / гості ───────── */
    function peoplePanel(btn) {
      const draft = P.roster.map(s => ({ ...s }));
      const p = pop(`<h3>TODAY'S PARTICIPANTS</h3><div id="pl"></div>
        <div class="btns"><button class="btn" type="button" id="addG">+ Add Guest</button><button class="btn pri" type="button" id="apply">Apply</button></div>
        <p class="muted">${REG.model === 'engine' ? 'Зміни застосовуються одразу: виконані завдання зберігаються, перераховуються лише майбутні.' : REG.model === 'compatible' ? 'Урок не має списку учнів — зберігається лише відвідуваність.' : 'Урок перезавантажиться зі збереженим станом, щоб оновити список учасників.'}</p>`, btn);
      const draw = () => { p.querySelector('#pl').innerHTML = draft.map((s, i) => `<div class="row"><input type="checkbox" data-c="${i}" ${s.present ? 'checked' : ''} aria-label="${esc(s.name)} present">
        <span class="n">${esc(s.avatar || '')} ${esc(s.name)}${s.guest ? ' <span class="muted">(guest)</span>' : ''}</span>
        <select data-s="${i}" aria-label="Status">${['present', 'late', 'absent', 'excused'].map(k => `<option value="${k}" ${s.status === k ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}</select></div>`).join('');
        p.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { const s = draft[+c.dataset.c]; s.present = c.checked; s.status = c.checked ? (s.status === 'absent' || s.status === 'excused' ? 'late' : s.status) : 'absent'; draw(); });
        p.querySelectorAll('[data-s]').forEach(c => c.onchange = () => { const s = draft[+c.dataset.s]; s.status = c.value; s.present = c.value === 'present' || c.value === 'late'; draw(); }); };
      draw();
      p.querySelector('#addG').onclick = () => { const name = (prompt('Guest name') || '').trim().slice(0, 24); if (!name) return; draft.push({ id: 'guest-' + DB.uuid().slice(0, 8), name, avatar: '🙂', present: true, status: 'present', guest: true }); draw(); };
      p.querySelector('#apply').onclick = () => { applyRoster(draft); closePop(); };
    }

    async function applyRoster(next) {
      const before = new Map(P.roster.map(s => [s.id, s]));
      P.roster = next; savePacket(); drawBar();
      try {
        await Core.updateAttendance(P.sessionId, next.filter(s => !s.guest).map(s => ({ student_id: s.id, status: s.status })), DB.tzParts(new Date(), (window.AK_CONFIG || {}).TIMEZONE).date);
        await Core.saveLessonState(P.sessionId, { active_students: next.map(pack) }, null, true).then(r => { if (r && r.rev) P.rev = r.rev; });
      } catch (e) { toast('Attendance not saved: ' + e.message); }
      // урок
      if (REG.model === 'engine' && window.APP && window.APP.eng) {
        const E = window.APP.eng;
        next.forEach(s => {
          const old = before.get(s.id);
          const st = E.all().find(x => x.akId === s.id);
          if (st) { if (!!st.active !== !!s.present) E.setActive(st.id, s.present); }
          else if (s.present) { const id = E.addStudent(s.name); const ns = id && E.byId(id); if (ns) { E.rename(id, s.name); ns.akId = s.id; } else toast('Maximum number of active students reached'); }
          if (old && st && old.name !== s.name) E.rename(st.id, s.name);
        });
        window.APP.saveNow && window.APP.saveNow(); window.APP.draw && window.APP.draw();
        toast('Participants updated — only future tasks were redistributed');
      } else if ((REG.model === 'config' || REG.model === 'seed') && KEY) {
        try {
          const S = JSON.parse(localStorage.getItem(KEY) || 'null');
          if (S && Array.isArray(S.students)) {
            const flag = S.students.length && 'active' in S.students[0] && !('here' in S.students[0]) ? 'active' : 'here';
            next.forEach((s, i) => {
              let st = S.students.find(x => x.akId === s.id) || S.students.find(x => x.name === (before.get(s.id) || s).name);
              if (!st && s.present) { st = { id: 'ak' + Date.now().toString(36) + i, name: String(s.name).slice(0, 24), akId: s.id }; st[flag] = true; if (REG.gone) st.gone = false; S.students.push(st); }
              if (st) { st[flag] = !!s.present; st.akId = s.id; st.name = String(s.name).slice(0, 24); }
            });
            origSet.call(localStorage, KEY, JSON.stringify(S));
            await flushNow();
            toast('Updating the lesson…'); setTimeout(() => location.reload(), 500);
          }
        } catch (e) { toast('Could not update the lesson list: ' + e.message); }
      } else toast('Attendance saved');
    }
    const pack = s => ({ student_id: s.guest ? null : s.id, guest_id: s.guest ? s.id : null, name: s.name, present: !!s.present, status: s.status, guest: !!s.guest, avatar: s.avatar });

    /* ───────── оцінювання відповідей (компактно, без статистики на екрані) ───────── */
    function curTask() {
      try { if (window.APP && window.APP.cur) { const c = window.APP.cur(); return { id: (c.id || 'screen') + ':' + (window.APP.step ? window.APP.step() : 0), type: stageType(c) }; } } catch (e) { /* */ }
      const st = lessonState() || {};
      return { id: 'screen-' + (st.screen || st.i || 0) + ':' + (st.step || (st.d && st.d[st.i]) || 0), type: 'other' };
    }
    const stageType = c => { const t = ((c && (c.stage || c.id || '')) + '').toLowerCase();
      return /warm/.test(t) ? 'warmup' : /vocab|word|event|inventory/.test(t) ? 'vocab' : /read|story|detail/.test(t) ? 'reading' : /listen|voice|audio/.test(t) ? 'listening' : /gram|repair|rule/.test(t) ? 'grammar' : /speak|vote|break|discuss/.test(t) ? 'speaking' : /game|zone|alias/.test(t) ? 'game' : 'other'; };
    function fairPick() {
      const list = presentList().filter(s => !s.guest); if (!list.length) return null;
      const min = Math.min(...list.map(s => scored[s.id] || 0));
      const pool = list.filter(s => (scored[s.id] || 0) === min);
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function scorePanel(btn) {
      const list = presentList().filter(s => !s.guest);
      if (!list.length) { toast('No students present'); return; }
      if (!selected || !list.find(s => s.id === selected)) selected = (fairPick() || list[0]).id;
      const s = list.find(x => x.id === selected);
      const p = pop(`<div class="chips">${list.map(x => `<button class="chip" type="button" data-s="${x.id}" aria-pressed="${x.id === selected}">${esc(x.name)}</button>`).join('')}
          <button class="chip" type="button" id="rnd" title="Fair random pick">🎲</button></div>
        <div class="turn">${esc(s.name).toUpperCase()}'S TURN</div>
        <div class="btns"><button class="btn ok" data-r="correct" type="button">Correct</button><button class="btn mid" data-r="with_help" type="button">With Help</button>
          <button class="btn bad" data-r="incorrect" type="button">Incorrect</button><button class="btn" data-r="skipped" type="button">Skip</button></div>
        <div class="btns"><button class="btn" id="undo" type="button" ${lastResult ? '' : 'disabled'}>↶ Undo last</button></div>
        <p class="muted">Оцінки бачить лише викладач (в Teacher Dashboard). Вимкнути — у налаштуваннях групи.</p>`, btn);
      p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { selected = b.dataset.s; scorePanel(btn); });
      p.querySelector('#rnd').onclick = () => { const f = fairPick(); if (f) { selected = f.id; scorePanel(btn); } };
      p.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
        const t = curTask();
        const r = Core.recordClassroomResult(P.sessionId, selected, t.id, t.type, b.dataset.r);
        lastResult = { ...r, student: selected };
        scored[selected] = (scored[selected] || 0) + 1;
        const nx = fairPick(); if (nx) selected = nx.id;
        toast('Saved', { label: 'Undo', fn: undo });
        scorePanel(btn);
      });
      p.querySelector('#undo').onclick = undo;
    }
    async function undo() {
      if (!lastResult) return;
      const r = lastResult; lastResult = null; scored[r.student] = Math.max(0, (scored[r.student] || 1) - 1);
      try { await r.done; await Core.undoClassroomResult(r.clientId); toast('Last assessment removed'); } catch (e) { toast('Undo failed: ' + e.message); }
    }

    /* ───────── автозбереження ───────── */
    function lessonState() { if (!KEY) return null; try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
    function snapshot() {
      const st = lessonState();
      const patch = { active_students: P.roster.map(pack), teacher_setup_settings: P.settings || {} };
      if (st) { patch.lesson_state = st; patch.lesson_state_key = KEY; }
      try {
        const A = window.APP;
        if (A && A.cur && A.screens) {
          const c = A.cur(), i = A.screens.findIndex(x => x.id === c.id);
          patch.current_screen = c.id; patch.current_section = c.title || c.name || c.label || c.id;
          const steps = A.SCR && A.SCR[c.id] && A.SCR[c.id].steps ? A.SCR[c.id].steps() : 0;
          patch.current_task = steps ? `${(A.step ? A.step() : 0) + 1} of ${steps + 1}` : null;
          patch.session_progress = Math.round(100 * Math.max(0, i) / Math.max(1, A.screens.length - 1));
          if (A.eng) { const E = A.eng; const done = {}; (A.STAGES || []).forEach(sg => { done[sg.id] = Object.keys((E.state ? E.state.done : (A.S.eng.done || {}))[sg.id] || {}).length; });
            patch.participation_data = { done, students: E.all().map(s => ({ id: s.akId || s.id, name: s.name, active: s.active })) };
            patch.completed_tasks = Object.entries(A.S.eng.done || {}).flatMap(([sg, m]) => Object.keys(m).map(t => sg + ':' + t)); }
        } else if (st) {
          if (st.screen != null) patch.current_screen = String(st.screen);
          else if (st.i != null) patch.current_screen = 'screen ' + (st.i + 1);
          const h = document.querySelector('.screen.on h1, .screen.active h1, section.on h1, .scr.on h2, main h1, h1');
          if (h && h.textContent.trim()) patch.current_section = h.textContent.trim().slice(0, 80);
          if (st.i != null && st.max) patch.session_progress = Math.round(100 * st.i / Math.max(1, st.max));
        }
      } catch (e) { /* лише інформаційні поля */ }
      return patch;
    }
    let conflictShown = false, saveT = null;
    async function save(force) {
      dirty = false;
      try {
        const r = await Core.saveLessonState(P.sessionId, snapshot(), P.rev, force);
        if (r && r.ok) { P.rev = r.rev; savePacket(); }
        else if (r && r.conflict && !conflictShown) {
          conflictShown = true;
          showModal(`<h2 style="font-size:26px">Opened on another device</h2><p>Цей урок зберігався з іншого пристрою чи вкладки. Продовжити тут і зберігати стан звідси?</p>
            <div class="btns"><button class="btn pri" type="button" data-v="take">Use this device</button><button class="btn" type="button" data-v="no">Keep read-only</button></div>`, v => { if (v === 'take') { conflictShown = false; save(true); } });
        } else if (r && r.closed) { toast('This lesson session is already ' + r.status); }
      } catch (e) { /* статус показує DB.on('status') */ }
    }
    onLessonSave = () => { clearTimeout(saveT); saveT = setTimeout(() => save(false), 1500); };
    setInterval(() => { if (dirty) save(false); }, 45000);
    async function flushNow() { clearTimeout(saveT); await save(false); }
    /* закриття вкладки: надійна відправка з keepalive */
    window.addEventListener('pagehide', () => {
      if (!dirty) return;
      try {
        const raw = localStorage.getItem('ak-teacher-auth') || sessionStorage.getItem('ak-teacher-auth');
        const tok = raw && (JSON.parse(raw).access_token || (JSON.parse(raw).currentSession || {}).access_token);
        const CFG = window.AK_CONFIG; if (!tok || !CFG) return;
        fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/' + (CFG.DB_PREFIX == null ? 'ak_' : CFG.DB_PREFIX) + 'teacher_save_session', { method: 'POST', keepalive: true,
          headers: { 'Content-Type': 'application/json', apikey: CFG.SUPABASE_KEY, Authorization: 'Bearer ' + tok },
          body: JSON.stringify({ p_session: P.sessionId, p_rev: P.rev, p_patch: snapshot(), p_force: false }) });
      } catch (e) { /* */ }
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) save(false); });

    /* ───────── модальні вікна ───────── */
    function showModal(html, onPick) {
      const w = document.createElement('div'); w.className = 'modal'; w.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
      layer.appendChild(w);
      w.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; if (onPick && onPick(v, w) === false) return; w.remove(); });
      const f = w.querySelector('button'); if (f) f.focus();
      return w;
    }

    /* ───────── FINISH LESSON ───────── */
    function finishDialog() {
      const pres = presentList().length, total = P.roster.length;
      const mins = Math.max(1, Math.round((Date.now() - started) / 60000));
      let acts = null;
      try { const A = window.APP; if (A && A.eng) { const E = A.eng; let done = 0, tgt = 0;
        (A.STAGES || []).forEach(sg => { E.active().forEach(s => { tgt += E.target(sg.id); done += Math.min(E.target(sg.id), (E.doneOf ? E.doneOf(sg.id, s.id).length : 0)); }); });
        if (tgt) acts = `${done}/${tgt}`; } } catch (e) { /* */ }
      const w = showModal(`<h2>Great job${P.quick ? '' : ', Group ' + esc(P.groupNumber)}!</h2>
        <div class="muted" style="font-weight:700; font-size:15px">Lesson ${P.lessonNo} — ${esc(P.lessonTitle || '')}</div>
        <div class="kv"><span>Students Present</span><b>${pres}/${total}</b>${acts ? `<span>Completed Activities</span><b>${acts}</b>` : ''}<span>Lesson Duration</span><b>${mins} min${P.mode === 'live' && P.appliedAt && P.startedAt && new Date(P.startedAt).toDateString() !== new Date().toDateString() ? ' (since first start)' : ''}</b></div>
        <div>${P.quick ? '' : `<label class="c"><input type="checkbox" id="o1" checked> Mark lesson as completed</label>`}
          <label class="c"><input type="checkbox" id="o2" checked> Save attendance</label>
          <label class="c"><input type="checkbox" id="o3" checked> Save classroom results</label>
          ${P.quick ? '' : `<label class="c"><input type="checkbox" id="o4" checked> Unlock available student practice</label>
          <label class="c"><input type="checkbox" id="o5" checked> Set next lesson automatically</label>`}</div>
        <p class="muted" style="margin:10px 0 4px">Teacher Notes</p><textarea id="notes" placeholder="Private — only you will see this"></textarea>
        <p class="muted">Завершення уроку не означає, що кожен учень уже засвоїв усі слова — персональний прогрес рахується окремо в практиці.</p>
        <div class="btns"><button class="btn pri" type="button" data-v="finish">Save &amp; Finish</button><button class="btn" type="button" data-v="later">Save &amp; Continue Later</button>
          <button class="btn" type="button" data-v="back">Back to Lesson</button></div>`, (v, wrap) => {
        if (v === 'back') return true;
        const g = id => { const x = wrap.querySelector(id); return x ? x.checked : false; };
        const opts = { mark_completed: g('#o1'), save_attendance: g('#o2'), save_results: g('#o3'), unlock_practice: g('#o4'), set_next_auto: g('#o5'),
          notes: wrap.querySelector('#notes').value, pause: v === 'later', summary: { students_present: pres, students_total: total, duration_min: mins, activities: acts } };
        wrap.querySelectorAll('button').forEach(b => { b.disabled = true; });
        (async () => {
          try {
            await flushNow();
            const res = await Core.finishLessonSession(P.sessionId, opts);
            wrap.remove();
            if (v === 'later') { toast('Saved — continue from the dashboard or the group card'); P.mode = 'live'; savePacket(); return afterFinish(res, true); }
            P.mode = 'done'; savePacket();
            afterFinish(res, false);
          } catch (e) { wrap.querySelectorAll('button').forEach(b => { b.disabled = false; }); toast((e.offline ? 'Offline — ' : '') + 'Not saved: ' + e.message + (e.offline ? '. Try again when online.' : '')); }
        })();
        return false;
      });
      return w;
    }
    async function afterFinish(res, paused) {
      const guests = P.roster.filter(s => s.guest);
      if (!paused && guests.length && P.groupId) {
        for (const gs of guests) {
          await new Promise(resolve => showModal(`<h2 style="font-size:24px">Guest: ${esc(gs.name)}</h2><p>Що зробити з цим гостем?</p>
            <div class="btns"><button class="btn" type="button" data-v="keep">Keep as Guest</button><button class="btn pri" type="button" data-v="add">Add to Group ${esc(P.groupNumber)}</button></div>`,
            (v) => { if (v === 'add') DB.rpc('teacher_add_student', { p_group: P.groupId, p_name: gs.name, p_avatar: gs.avatar || null }).then(() => toast(gs.name + ' added to the group')).catch(e => toast(e.message)); resolve(); }));
        }
      }
      const nx = res && res.next;
      showModal(`<h2>${paused ? 'Saved for later' : 'Lesson saved'}</h2>
        ${!paused && res && res.lesson_status === 'completed' ? `<p>✓ Lesson ${P.lessonNo} marked as completed${nx && nx.number ? ` · Next lesson: <b>L${nx.number} — ${esc(nx.title)}</b>` : nx && nx.reason === 'course_completed' ? ' · <b>Course Completed!</b>' : ''}</p>` : ''}
        ${paused ? '<p>Урок лишається In Progress. Продовжити можна з Dashboard або картки групи (Continue Lesson).</p>' : ''}
        <div class="btns"><a class="btn pri" href="${BASE}teacher/#/dashboard">Back to Dashboard</a>${P.groupId ? `<a class="btn" href="${BASE}teacher/#/group/${P.groupId}/progress">Group progress</a>` : ''}
          <button class="btn" type="button" data-v="stay">Stay on this page</button></div>`, v => { if (v === 'stay' && !paused) { host.remove(); } });
    }

    /* ───────── engine-уроки: передати склад і множники в AK2TaskEngine ───────── */
    function applyEngine(tries = 0) {
      const A = window.APP;
      if (!A || !A.eng) { if (tries < 100) setTimeout(() => applyEngine(tries + 1), 100); return; }
      if (!P.needsRoster) return;
      const E = A.eng, list = P.roster.filter(s => s.present);
      try {
        E.setCount(Math.max(1, list.length));
        const act = E.active();
        act.forEach((s, i) => { if (list[i]) { E.rename(s.id, list[i].name); s.akId = list[i].id; } });
        const mult = (P.settings && P.settings.mult) || {};
        let clamped = [];
        (A.STAGES || []).forEach(sg => { const v = mult[sg.id] != null ? mult[sg.id] : mult[(REG.stageMap || {})[sg.id]]; if (v == null) return; const before = v; E.setMultManual(sg.id, Math.max(1, v)); if (E.target(sg.id) < before) clamped.push(sg.name); });
        A.saveNow && A.saveNow(); A.draw && A.draw();
        P.needsRoster = false; savePacket();
        if (list.length > act.length) toast(`Only ${act.length} students fit this lesson — the rest stay as absent`);
        if (clamped.length) toast(`Not enough questions for: ${clamped.join(', ')} — multiplier reduced (no repeats)`);
      } catch (e) { console.warn('[AK bridge] engine roster', e); }
    }

    drawBar();
    if (REG.model === 'engine') applyEngine();
    if (present) { /* у Presentation Mode уроки й так не показують приватних даних платформи */ }
    // перше збереження одразу після старту (щоб Resume працював навіть без змін)
    setTimeout(() => save(false), 2500);
    window.AKBridge = { P, save: () => save(true), finish: finishDialog, applyRoster };
  }
})();
