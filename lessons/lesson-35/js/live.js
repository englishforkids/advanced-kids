/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · LIVE CLASSROOM (необов’язково)
   Supabase Realtime (broadcast + presence) — лише публічний ключ, без таблиць.
   • Учитель — єдине джерело стану. Кожне повідомлення вчителя підписане (ECDSA P-256),
     телефон приймає лише підписане ключем із посилання.
   • Приватне (голоси, відповіді, слово Alias) — зашифроване ECDH P-256 + AES-GCM
     між конкретним учнем і вчителем; інші учасники каналу його не прочитають.
   • Кожну дію учня перевіряє браузер учителя (чий хід, одна відповідь, своя команда).
   • Без налаштованого Supabase — чесний статус «Setup required»; працює лише локальна
     демонстрація між вкладками ЦЬОГО браузера. Teacher Screen Mode працює завжди.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, CFG = A.CFG, esc = A.esc;
const E = () => A.eng, S = () => A.S;
const qs = new URLSearchParams(location.search);
const CH = L.meta.liveChannel;

const configured = () => /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test((CFG.SUPABASE_URL || '').trim()) && !!(CFG.SUPABASE_KEY || '').trim();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);
const canCrypto = () => !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
const fpOf = async pk => hex(await crypto.subtle.digest('SHA-256', enc('P256.' + pk.x + '.' + pk.y))).slice(0, 20);
const rand4 = () => String(Math.floor(1000 + Math.random() * 9000));
const ECDH = { name: 'ECDH', namedCurve: 'P-256' }, ECDSA = { name: 'ECDSA', namedCurve: 'P-256' };
const importPub = (pk, alg, use) => crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pk.x, y: pk.y, ext: true }, alg, false, use);
const derive = (priv, pub) => crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
async function seal(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function unseal(key, e) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(e.iv) }, key, unb64(e.ct)); return JSON.parse(new TextDecoder().decode(pt)); }

/* ── транспорт ── */
const Net = {
  kind: null, status: 'off', ch: null, sb: null, bc: null, me: null, peers: {}, timers: [],
  async connect(o) {
    this.stop(); this.me = { id: o.id || ('c' + Math.random().toString(36).slice(2, 10)), role: o.role, name: o.name || '' };
    this.onEvent = o.onEvent; this.onPeers = o.onPeers || (() => {}); this.onStatus = o.onStatus || (() => {});
    this.set('connecting');
    if (configured()) {
      try {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
        this.sb = createClient(CFG.SUPABASE_URL.trim(), CFG.SUPABASE_KEY.trim(), { auth: { persistSession: false } });
        this.ch = this.sb.channel(CH + '-' + o.room, { config: { presence: { key: this.me.id }, broadcast: { self: false } } });
        this.ch.on('broadcast', { event: 'm' }, ({ payload }) => this.onEvent(payload));
        this.ch.on('presence', { event: 'sync' }, () => { const st = this.ch.presenceState(), list = []; Object.values(st).forEach(v => v[0] && list.push(v[0])); this.onPeers(list); });
        let first = true;
        await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('timeout')), 9000);
          this.ch.subscribe(async st => {
            if (st === 'SUBSCRIBED') { try { await this.ch.track(this.me); } catch (e) { /* */ } this.set('live'); if (first) { first = false; clearTimeout(to); res(); } }
            else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { if (first) { first = false; clearTimeout(to); rej(new Error(st)); } else this.set('reconnecting'); } }); });
        this.kind = 'supabase'; return this.kind;
      } catch (e) { console.warn('Supabase realtime unavailable:', e.message || e); try { this.sb && this.ch && this.sb.removeChannel(this.ch); } catch (_) { /* */ } this.sb = null; this.ch = null; }
    }
    try {
      this.bc = new BroadcastChannel(CH + '-local-' + o.room);
      this.bc.onmessage = ev => { const m = ev.data; if (!m || !m.from) return; this.peers[m.from.id] = Object.assign({}, m.from, { ts: Date.now() }); this.onPeers(Object.values(this.peers)); if (m.t !== '__hb') this.onEvent(m); };
      this.timers.push(setInterval(() => this.send({ t: '__hb' }), 2500));
      this.timers.push(setInterval(() => { const n = Date.now(); let ch = false; for (const k in this.peers) if (n - this.peers[k].ts > 9000) { delete this.peers[k]; ch = true; } if (ch) this.onPeers(Object.values(this.peers)); }, 3000));
      this.send({ t: '__hb' }); this.kind = 'local'; this.set('local'); return 'local';
    } catch (e) { this.kind = 'none'; this.set('off'); return 'none'; }
  },
  set(s) { this.status = s; this.onStatus(s); },
  send(p) { const m = Object.assign({}, p, { from: this.me }); try { if (this.kind === 'supabase' && this.ch) this.ch.send({ type: 'broadcast', event: 'm', payload: m }); else if (this.bc) this.bc.postMessage(m); } catch (e) { /* */ } },
  stop() { this.timers.forEach(clearInterval); this.timers = []; if (this.ch) { try { this.sb.removeChannel(this.ch); } catch (e) { /* */ } } if (this.bc) { try { this.bc.close(); } catch (e) { /* */ } } this.kind = null; this.ch = null; this.bc = null; this.peers = {}; this.status = 'off'; }
};
const STATUS = { live: 'Live Classroom connected', local: 'Setup required — local demo (tabs in this browser only)', reconnecting: 'Reconnecting…', connecting: 'Connecting…', off: 'Offline' };

/* ════════════ ВЧИТЕЛЬ ════════════ */
const T = { on: false, room: null, peers: [], keys: null, fp: '', claims: {}, aes: {}, tally: {} };
async function teacherKeys() {
  if (T.keys) return T.keys; if (!canCrypto()) return null;
  try {
    let st = null; try { st = JSON.parse(localStorage.getItem('lesson35-tkeys') || 'null'); } catch (e) { /* */ }
    if (!st) {
      const s = await crypto.subtle.generateKey(ECDSA, true, ['sign', 'verify']), d = await crypto.subtle.generateKey(ECDH, true, ['deriveKey']);
      st = { sPriv: await crypto.subtle.exportKey('jwk', s.privateKey), sPub: await crypto.subtle.exportKey('jwk', s.publicKey), dPriv: await crypto.subtle.exportKey('jwk', d.privateKey), dPub: await crypto.subtle.exportKey('jwk', d.publicKey) };
      try { localStorage.setItem('lesson35-tkeys', JSON.stringify(st)); } catch (e) { /* */ }
    }
    T.keys = { sign: await crypto.subtle.importKey('jwk', st.sPriv, ECDSA, false, ['sign']), sPub: { x: st.sPub.x, y: st.sPub.y },
      dh: await crypto.subtle.importKey('jwk', st.dPriv, ECDH, false, ['deriveKey']), dPub: { x: st.dPub.x, y: st.dPub.y } };
    T.fp = await fpOf(T.keys.sPub); return T.keys;
  } catch (e) { console.warn('crypto unavailable', e); return null; }
}
async function sendSigned(p) { if (!T.keys) return; const body = JSON.stringify(Object.assign({ ts: Date.now() }, p)); const sig = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, T.keys.sign, enc(body))); Net.send({ t: 'sig', body, sig, pk: T.keys.sPub }); }
async function aesFor(spk) { const fp = await fpOf(spk); if (!T.aes[fp]) T.aes[fp] = await derive(T.keys.dh, await importPub(spk, ECDH, [])); return { fp, key: T.aes[fp] }; }
async function sendPrivate(sid, obj) {
  const fp = Object.keys(T.claims).find(k => T.claims[k].sid === sid); if (!fp) return;
  const env = await seal(T.aes[fp], obj); sendSigned({ t: 'priv', to: fp, env });
}
/* публічний стан: лише те, що можна бачити всім (жодних відповідей) */
function publicState() {
  const sc = A.cur(), sub = A.sub(sc.id);
  const claimed = new Set(Object.values(T.claims).map(c => c.sid));
  const st = { t: 'state', screen: { id: sc.id, t: sc.t, stage: (L.stages.find(x => x.id === sc.st) || {}).name }, tpk: T.keys.dPub,
    cls: E().active().map(s => ({ id: s.id, name: s.name, claimed: claimed.has(s.id) })), view: { kind: 'look' } };
  const keyFor = { 's1-warm': ['warmup', 'warm'], 's2-repair': ['vocab', 'vocab'] };
  let tk = keyFor[sc.id];
  if (sc.log) tk = ['reading', 'log-' + sc.log];
  if (sc.mission) { const nm = ({ 1: ['Story', 'Grammar', 'Speaking', 'Decision', 'Restore'], 5: ['Story', 'Grammar', 'The Deal', 'Restore'] }[sc.mission] || ['Story', 'Grammar', 'Speaking', 'Restore'])[sub];
    if (nm === 'Grammar') tk = ['grammar', 'g-m' + sc.mission];
    if (nm === 'Speaking' || nm === 'The Deal') tk = ['speaking', 's-m' + sc.mission];
    if (nm === 'Decision') st.view = { kind: 'choice', key: 'portal', q: L.missions[0].decision.q, opts: L.missions[0].decision.opts.map(o => ({ id: o.id, n: o.t })) };
    if (nm === 'Speaking' && sc.mission === 2) st.view = { kind: 'choice', key: 'ability', q: 'Choose one ability.', opts: L.missions[1].abilities.map(a => ({ id: a.id, n: a.n })) };
    if (nm === 'The Deal') st.view = { kind: 'choice', key: 'deal', q: 'The system asks you to give up your virtual powers.', opts: [{ id: 'accept', n: 'ACCEPT THE DEAL' }, { id: 'refuse', n: 'REFUSE THE DEAL' }] };
  }
  if (tk && st.view.kind === 'look') { const c = S().eng.cur[tk[1]]; const t = c && E().task(tk[0], c.tid);
    if (t && !E().isDone(tk[0], t.id)) st.view = { kind: 'task', st: tk[0], id: t.id, sid: c.sid, f: t.f, q: t.q, s: t.s || '', o: t.f === 'mcq' ? t.o : null, starter: t.starter || '' }; }
  if (sc.id === 's7-vote') { const v = A.voteState(); if (v.phase === 'open') st.view = { kind: 'vote', opts: A.voteOptions().map(o => ({ id: o.id, n: o.n })), voted: Object.keys(v.votes) }; else st.view = { kind: 'look', msg: v.phase === 'confirmed' ? 'Final reality: ' + (S().story.final || {}).name : 'Wait for the vote to open.' }; }
  if (sc.id === 's7-worlds' || sc.id === 's7-builder') st.view = { kind: 'build', worlds: L.worlds.map(w => ({ id: w.id, n: w.n })), steps: L.builder.map(b => ({ id: b.id, h: b.h, starter: b.starter })),
    teams: A.teams().map(t => ({ id: t.id, name: t.name, members: t.members, world: t.world, worldName: t.worldName, notes: t.notes })) };
  if (sc.id === 's8-reflect') st.view = { kind: 'choice', key: 'reflect', q: 'Choose one question and give a short answer.', opts: L.reflection.qs.map((q, i) => ({ id: String(i), n: q })) };
  if (sc.id === 's9-zone' && (S().games || {}).tab === 'alias') { const a = S().games.alias || {}; st.view = { kind: 'alias', explainer: a.explainer || null }; }
  return st;
}
let pubT = null;
function publish() { if (!T.on || !T.keys) return; clearTimeout(pubT); pubT = setTimeout(() => { sendSigned(publicState()); aliasPush(); paintDock(); }, 120); }
function aliasPush() { if (!T.on) return; const a = (S().games || {}).alias; if (!a || !a.explainer) return; const w = A.aliasWord(); sendPrivate(a.explainer, { t: 'alias', w: w || '', d: w ? (L.vocab.find(v => v.w === w) || {}).d : '' }); }
async function onTeacherMsg(m) {
  if (!m || !m.from || m.from.role !== 'student') return;
  if (m.t === 'hello') { publish(); return; }
  if (m.t !== 'act' || !m.spk || !m.env) return;
  let r; try { r = await aesFor(m.spk); } catch (e) { return; }
  let p; try { p = await unseal(r.key, m.env); } catch (e) { return; }
  const claim = T.claims[r.fp];
  if (p.a === 'claim') {
    const s = E().byId(p.sid); if (!s || !s.active) return;
    const here = new Set((T.peers || []).map(x => x.id));
    const taken = Object.entries(T.claims).find(([fp, c]) => c.sid === p.sid && fp !== r.fp && here.has(c.conn));
    if (taken) { sendPrivate2(r.fp, { t: 'claim', ok: false, msg: 'This name is already taken on another device. Ask your teacher.' }); return; }
    Object.keys(T.claims).forEach(fp => { if (T.claims[fp].sid === p.sid || fp === r.fp) delete T.claims[fp]; });
    T.claims[r.fp] = { sid: p.sid, seen: Date.now(), conn: m.from.id }; sendPrivate2(r.fp, { t: 'claim', ok: true, sid: p.sid, name: s.name }); publish(); return;
  }
  if (!claim) return;
  claim.seen = Date.now();
  const sid = claim.sid, sc = A.cur();
  if (p.a === 'react') { floatEmoji(p.e); return; }
  if (p.a === 'answer') { const st = publicState().view; if (st.kind !== 'task' || st.sid !== sid || st.id !== p.id) return;
    const u = (S().ui.t[st.st + ':' + st.id] = S().ui.t[st.st + ':' + st.id] || {}); const val = st.f === 'mcq' && st.o ? st.o[+p.v] : String(p.v || '').slice(0, 200);
    if (val == null) return; u.live = { name: E().nameOf(sid), val }; if (st.f === 'mcq') { u.pick = +p.v; u.att = true; } A.save(); soft(); return; }
  if (p.a === 'choice') { const v = publicState().view; if (v.kind !== 'choice' || v.key !== p.key || !v.opts.some(o => o.id === p.v)) return; (T.tally[p.key] = T.tally[p.key] || {})[sid] = p.v; soft(); return; }
  if (p.a === 'vote') { if (sc.id !== 's7-vote') return; if (A.liveVote(sid, p.v)) soft(); return; }
  if (p.a === 'world' && (sc.id === 's7-worlds' || sc.id === 's7-builder')) { if (A.liveWorld(sid, p.v)) soft(); return; }
  if (p.a === 'note' && (sc.id === 's7-worlds' || sc.id === 's7-builder')) { if (A.liveNote(sid, p.k, p.v)) soft(); return; }
}
async function sendPrivate2(fp, obj) { const env = await seal(T.aes[fp], obj); sendSigned({ t: 'priv', to: fp, env }); }
let softT = null; function soft() { clearTimeout(softT); softT = setTimeout(() => { const ae = document.activeElement; if (ae && /INPUT|TEXTAREA/.test(ae.tagName)) { paintDock(); return; } A.draw(); publish(); }, 200); }
function floatEmoji(e) { if (!/^[\p{Extended_Pictographic}‍️]{1,8}$/u.test(e || '')) return; const s = document.createElement('span'); s.textContent = e; s.style.right = Math.random() * 40 + 'px'; document.getElementById('reacts').appendChild(s); setTimeout(() => s.remove(), 3100); }
const joinURL = () => location.href.split('?')[0].split('#')[0] + '?role=student&room=' + T.room + (T.fp ? '&k=' + T.fp : '');
async function start() {
  const k = await teacherKeys(); if (!k) { A.toast('This page needs https (GitHub Pages) for the live room'); return; }
  T.room = T.room || S().liveRoom || rand4(); S().liveRoom = T.room; A.save();
  const kind = await Net.connect({ room: T.room, id: 't-' + T.fp.slice(0, 8), role: 'teacher', name: 'teacher', onEvent: onTeacherMsg, onPeers: l => { T.peers = l; paintDock(); paintPanel(); }, onStatus: () => { paintDock(); paintPanel(); } });
  T.on = kind !== 'none'; publish(); A.draw();
  A.toast(kind === 'supabase' ? 'Live Classroom connected — share the link or code' : kind === 'local' ? 'Setup required: Supabase is not configured — local demo only' : 'The live room could not start');
}
function stop() { sendSigned({ t: 'end' }); setTimeout(() => Net.stop(), 300); T.on = false; T.claims = {}; T.peers = []; paintDock(); A.draw(); }
function students() { return (T.peers || []).filter(p => p && p.role === 'student'); }
function paintDock() {
  const d = document.getElementById('liveDock'); if (!d) return;
  d.classList.toggle('on', T.on && !document.body.classList.contains('focus'));
  if (!T.on) return;
  const st = Net.status, claimed = Object.values(T.claims).map(c => E().nameOf(c.sid));
  d.innerHTML = `<div class="panel tight"><div class="row"><span class="led ${st === 'live' ? 'on' : st === 'off' ? 'bad' : ''}"></span><b class="grow">Room ${esc(T.room)}</b><button class="btn xs" data-a="liveOpen">⚙</button></div>
    <div class="tiny mt">${esc(STATUS[st] || st)} · ${students().length} device${students().length === 1 ? '' : 's'}</div>${claimed.length ? `<div class="row mt">${claimed.map(n => `<span class="chip ok" style="font-size:.72rem">${esc(n)}</span>`).join('')}</div>` : ''}</div>`;
}
function paintPanel() { const el = document.getElementById('lvStatus'); if (el) el.innerHTML = statusLine(); }
function statusLine() { if (!T.on) return '<b>Teacher Screen Mode</b> — everything works on your shared screen.'; return `${Net.status === 'live' ? '<span style="color:var(--ok)">● Connected (Supabase Realtime)</span>' : `<span style="color:var(--gold)">● ${esc(STATUS[Net.status] || Net.status)}</span>`} · ${students().length} device(s) · ${Object.keys(T.claims).length} linked to students`; }
async function open() {
  if (!configured()) {
    A.modal(`<div class="row"><h2 class="h-m grow">📡 Live Classroom</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
      <div class="warn mt"><b>Live Classroom requires configuration.</b> Add your Supabase project URL and publishable key in <code>window.LESSON_CONFIG</code> at the top of <code>lesson-35.html</code> (see README). Never use the service-role key.</div>
      <p class="mt">Teacher Screen Mode is fully functional without it.</p>
      <p class="small">For testing only, you can open a local demo: it connects tabs of <b>this</b> browser, not real student devices.</p>
      <div class="row mt"><button class="btn" id="lvDemo">Open local demo</button></div>`, { label: 'Live Classroom' });
    document.getElementById('lvDemo').onclick = async () => { await start(); open2(); };
    return;
  }
  open2();
}
async function open2() {
  await teacherKeys(); T.room = T.room || S().liveRoom || rand4();
  const url = T.on ? joinURL() : '';
  A.modal(`<div class="row"><h2 class="h-m grow">📡 Live Classroom <span class="chip">optional</span></h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="small">Students join on their own device with the code, choose their name from your class list and see only their own task. Only you change the scene. No accounts; only names you typed are shared.</p>
    <div class="row mt2" style="align-items:flex-start;gap:1.4rem"><div class="grow"><div class="small">Room code</div><div class="h-xl" style="font-size:3rem">${esc(T.room)}</div>
      <div class="small mt">Teacher key <b style="color:var(--gold2);letter-spacing:.12em">${esc((T.fp || '').slice(0, 6).toUpperCase())}</b> (students who type the code instead of using the link need it)</div>
      ${url ? `<div class="small mt" style="word-break:break-all">${esc(url)}</div>` : ''}<div class="small mt" id="lvStatus">${statusLine()}</div>
      <p class="tiny mt">🔐 Your messages are signed with a key that never leaves this browser; private answers are encrypted between each device and you.</p></div>
      ${url ? `<img alt="QR code with the student link" width="170" height="170" style="border-radius:14px;background:#fff" src="https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=8&data=${encodeURIComponent(url)}" onerror="this.remove()">` : ''}</div>
    <div class="row mt2">${T.on ? '<button class="btn bad" id="lvStop">⏹ Stop room</button>' : '<button class="btn pri" id="lvStart">▶ Start live room</button>'}${url ? '<button class="btn" id="lvCopy">📋 Copy link</button>' : ''}<button class="btn ghost" id="lvNew" ${T.on ? 'disabled' : ''}>New code</button></div>
    ${canCrypto() ? '' : '<p class="warn mt">This page is not on https, so messages cannot be signed. Open it from GitHub Pages.</p>'}`, { label: 'Live Classroom' });
  const g = id => document.getElementById(id);
  if (g('lvStart')) g('lvStart').onclick = async () => { g('lvStart').disabled = true; g('lvStart').textContent = 'Connecting…'; await start(); open2(); };
  if (g('lvStop')) g('lvStop').onclick = () => { stop(); open2(); };
  if (g('lvCopy')) g('lvCopy').onclick = () => A.copy(joinURL(), 'Link copied — paste it into the Zoom chat');
  if (g('lvNew')) g('lvNew').onclick = () => { T.room = rand4(); S().liveRoom = T.room; A.save(); open2(); };
}
/* підрахунок рішень з пристроїв (видно лише вчителю) */
function tally(key) { const t = T.tally[key]; if (!T.on || !t || !Object.keys(t).length) return ''; const c = {}; Object.values(t).forEach(v => { c[v] = (c[v] || 0) + 1; }); return `<div class="info mt tch">📱 From devices: ${Object.entries(c).map(([k, n]) => `<b>${esc(k)}</b> × ${n}`).join(' · ')}</div>`; }

/* ════════════ СТОРІНКА УЧНЯ ════════════ */
function studentApp() {
  document.body.classList.add('student');
  const box = document.getElementById('stuBody');
  let room = (qs.get('room') || '').replace(/\D/g, '').slice(0, 6), key = (qs.get('k') || '').replace(/[^0-9a-f]/gi, '').toLowerCase().slice(0, 20);
  let trust = null, lastTs = 0, st = null, me = null, dh = null, aes = null, myPub = null, priv = { alias: null }, sent = {}, msg = '';
  const led = s => { document.getElementById('stuLed').className = 'led ' + (s === 'live' || s === 'local' ? 'on' : s === 'off' ? 'bad' : ''); document.getElementById('stuConn').textContent = STATUS[s] || s; };
  try { me = JSON.parse(sessionStorage.getItem('l35me') || 'null'); } catch (e) { /* */ }
  function form(err) {
    box.innerHTML = `<div class="panel"><div class="h-l">🌀 Join the simulator</div>${err ? `<p class="warn mt">${esc(err)}</p>` : ''}
      <label class="small mt" style="display:block">Room code<input type="text" id="jRoom" inputmode="numeric" value="${esc(room)}" placeholder="1234"></label>
      ${key ? '' : '<label class="small mt" style="display:block">Teacher key (6 characters on the teacher’s screen)<input type="text" id="jKey" maxlength="6" placeholder="A1B2C3"></label>'}
      <button class="btn big pri mt2" id="jGo" style="width:100%">Join ▶</button></div>`;
    document.getElementById('jGo').onclick = () => { room = (document.getElementById('jRoom').value || '').replace(/\D/g, ''); const jk = document.getElementById('jKey'); if (jk) key = (jk.value || '').trim().toLowerCase(); if (!room || !key) { form('Enter the room code and the teacher key.'); return; } connect(); };
  }
  async function verify(m) {
    try { if (m.t !== 'sig' || !m.pk || !m.sig) return null; const fp = await fpOf(m.pk); if (key.length >= 20 ? fp !== key : !fp.startsWith(key)) return null;
      if (!trust) trust = await importPub(m.pk, ECDSA, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, trust, unb64(m.sig), enc(m.body))) return null;
      const o = JSON.parse(m.body); if (o.ts < lastTs - 5000) return null; lastTs = Math.max(lastTs, o.ts); return o; } catch (e) { return null; }
  }
  async function act(obj) { if (!aes) return; const env = await seal(aes, obj); Net.send({ t: 'act', spk: myPub, env }); }
  async function connect() {
    if (!canCrypto()) { box.innerHTML = '<div class="panel warn">Open this link via https (GitHub Pages).</div>'; return; }
    document.getElementById('stuRoom').textContent = 'Room ' + room;
    const kp = await crypto.subtle.generateKey(ECDH, true, ['deriveKey']); dh = kp.privateKey; const j = await crypto.subtle.exportKey('jwk', kp.publicKey); myPub = { x: j.x, y: j.y };
    box.innerHTML = '<div class="panel">Connecting…</div>';
    await Net.connect({ room, role: 'student', onStatus: led, onEvent: async m => {
      if (!m.from || m.from.role !== 'teacher') return; const o = await verify(m); if (!o) return;
      if (o.t === 'end') { st = null; box.innerHTML = '<div class="panel">The teacher closed the room. Thank you! 🌀</div>'; return; }
      if (o.t === 'state') { st = o; if (!aes && o.tpk) aes = await derive(dh, await importPub(o.tpk, ECDH, [])); if (me && !sent.claimed) { sent.claimed = true; act({ a: 'claim', sid: me.sid }); } render(); }
      if (o.t === 'priv' && aes && o.to === await fpOf(myPub)) { let p; try { p = await unseal(aes, o.env); } catch (e) { return; }
        if (p.t === 'claim') { if (p.ok) { me = { sid: p.sid, name: p.name }; try { sessionStorage.setItem('l35me', JSON.stringify(me)); } catch (e) { /* */ } msg = ''; } else { me = null; msg = p.msg; } render(); }
        if (p.t === 'alias') { priv.alias = p; render(); } }
    } });
    Net.send({ t: 'hello' }); setInterval(() => Net.send({ t: 'hello' }), 15000); render();
  }
  function render() {
    const ae = document.activeElement; if (ae && box.contains(ae) && /TEXTAREA|INPUT/.test(ae.tagName)) return;
    if (!st) { box.innerHTML = '<div class="panel"><p>Connecting to the teacher…</p><p class="small">If nothing happens, check the room code and the teacher key.</p></div>'; return; }
    let h = `<div class="panel tight"><div class="kick">${esc(st.screen.stage || '')}</div><b>${esc(st.screen.t)}</b>${me ? `<div class="small">You are <b>${esc(me.name)}</b></div>` : ''}</div>`;
    if (!me) { h += `<div class="panel"><div class="h-m">Who are you?</div>${msg ? `<p class="warn mt">${esc(msg)}</p>` : ''}<div class="opts mt">${st.cls.map(c => `<button class="opt" data-claim="${c.id}" ${c.claimed ? 'disabled style="opacity:.5"' : ''}>${esc(c.name)}${c.claimed ? ' · taken' : ''}</button>`).join('')}</div></div>`; box.innerHTML = h; bind(); return; }
    const v = st.view || {};
    if (v.kind === 'look') h += `<div class="panel c"><div style="font-size:3rem">👀</div><p class="h-m">${esc(v.msg || 'Look at the shared screen.')}</p></div>`;
    if (v.kind === 'task') { if (v.sid === me.sid) { h += `<div class="panel"><div class="kick">Your task</div><p class="h-m">${esc(v.q)}</p>${v.s ? `<p class="lead">${esc(v.s)}</p>` : ''}${v.starter ? `<div class="starter">💬 ${esc(v.starter)}</div>` : ''}
        ${v.o ? `<div class="opts mt">${v.o.map((o, i) => `<button class="opt ${sent['t' + v.id] === String(i) ? 'sel' : ''}" data-ans="${i}">${esc(o)}</button>`).join('')}</div>` : `<textarea class="mt" id="ansTxt" rows="2" placeholder="Type your answer (optional — you can also say it)"></textarea><button class="btn pri mt" data-anstxt="1">Send</button>`}
        ${sent['t' + v.id] != null ? '<p class="small mt">✓ Sent to the teacher</p>' : ''}<p class="small mt">Say your answer aloud too!</p></div>`; }
      else h += `<div class="panel">Listen — it’s another player’s turn. 🎧</div>`; }
    if (v.kind === 'choice') h += `<div class="panel"><div class="kick">Your choice</div><p class="h-m">${esc(v.q)}</p><div class="opts mt">${v.opts.map(o => `<button class="opt ${sent['c' + v.key] === o.id ? 'sel' : ''}" data-choice="${esc(o.id)}" data-key="${esc(v.key)}">${esc(o.n)}</button>`).join('')}</div></div>`;
    if (v.kind === 'vote') h += `<div class="panel"><div class="kick">Private vote · one vote</div><p class="h-m">Choose your reality</p><div class="opts mt">${v.opts.map(o => `<button class="opt ${sent.vote === o.id ? 'sel' : ''}" data-vote="${esc(o.id)}">${esc(o.n)}</button>`).join('')}</div>${sent.vote ? '<p class="small mt">✓ Vote sent (you can change it until voting closes)</p>' : ''}</div>`;
    if (v.kind === 'build') { const t = v.teams.find(x => x.members.includes(me.sid));
      if (!t) h += '<div class="panel">You are not in a team yet.</div>';
      else h += `<div class="panel"><div class="kick">${esc(t.name)} · your reality</div><div class="opts two mt">${v.worlds.map(w => `<button class="opt ${t.world === w.id ? 'sel' : ''}" data-world="${w.id}">${esc(w.n)}</button>`).join('')}</div>
        ${v.steps.map(s => `<label class="small mt" style="display:block"><b>${esc(s.h)}</b> — ${esc(s.starter)}<textarea rows="2" data-note="${s.id}" maxlength="220">${esc(t.notes[s.id] || '')}</textarea></label>`).join('')}
        <button class="btn pri mt" data-savenotes="1" style="width:100%">💾 Send to the teacher’s screen</button><p class="tiny mt">Writing is optional — you can prepare everything orally.</p></div>`; }
    if (v.kind === 'alias') { h += v.explainer === me.sid && priv.alias ? `<div class="panel c"><div class="kick">Explain this word — don’t say it!</div><div class="h-xl" style="font-size:2.6rem;margin:.6rem 0">${esc(priv.alias.w || '—')}</div><p class="small">${esc(priv.alias.d || '')}</p></div>` : `<div class="panel c"><p class="h-m">Listen and guess the word! 🎙</p></div>`; }
    h += `<div class="row" style="justify-content:center">${['👏', '🔥', '😂', '🎉', '💡', '🌀'].map(e => `<button class="btn sm ghost" data-re="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div>`;
    box.innerHTML = h; bind();
  }
  function bind() {
    box.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { act({ a: 'claim', sid: b.dataset.claim }); b.textContent = 'Checking…'; });
    box.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { const v = st.view; sent['t' + v.id] = b.dataset.ans; act({ a: 'answer', id: v.id, v: b.dataset.ans }); render(); });
    box.querySelectorAll('[data-anstxt]').forEach(b => b.onclick = () => { const v = st.view, val = (document.getElementById('ansTxt').value || '').trim(); if (!val) return; sent['t' + v.id] = val; act({ a: 'answer', id: v.id, v: val }); render(); });
    box.querySelectorAll('[data-choice]').forEach(b => b.onclick = () => { sent['c' + b.dataset.key] = b.dataset.choice; act({ a: 'choice', key: b.dataset.key, v: b.dataset.choice }); render(); });
    box.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { sent.vote = b.dataset.vote; act({ a: 'vote', v: b.dataset.vote }); render(); });
    box.querySelectorAll('[data-world]').forEach(b => b.onclick = () => act({ a: 'world', v: b.dataset.world }));
    box.querySelectorAll('[data-savenotes]').forEach(b => b.onclick = () => { box.querySelectorAll('[data-note]').forEach(t => act({ a: 'note', k: t.dataset.note, v: t.value })); b.textContent = '✓ Sent'; });
    box.querySelectorAll('[data-re]').forEach(b => b.onclick = () => act({ a: 'react', e: b.dataset.re }));
  }
  if (room && key) connect(); else form();
}

A.live = {
  get on() { return T.on; }, configured, open, publish, paintDock, aliasPush, tally, sendPrivate,
  boot() { if (qs.get('view') === 'alias') { A.aliasPrivate(); return true; } if (qs.get('role') === 'student') { studentApp(); return true; } return false; }
};
A.act.live = () => open();
})();
