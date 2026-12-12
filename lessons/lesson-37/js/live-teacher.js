/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · LIVE STUDENT MODE — сторона вчителя (необов’язково)
   Вчитель — єдине джерело стану. Учні отримують лише публічний стан
   (без правильних відповідей і Teacher Notes) + своє завдання.
   Транспорт — Supabase Realtime (broadcast + presence) того самого проєкту,
   лише публічний ключ. Повідомлення вчителя підписані (ECDSA P-256), дії
   учнів зашифровані (ECDH + AES-GCM); кожну дію перевіряє браузер учителя.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, CFG = A.CFG, esc = A.esc, K = window.AKLive;
const E = () => A.eng, S = () => A.S;
const Net = K.makeNet(CFG, L.meta.liveChannel);
const T = { on: false, room: null, peers: [], keys: null, fp: '', claims: {}, aes: {}, tally: {}, kicked: {} };
const rand4 = () => String(Math.floor(1000 + Math.random() * 9000));

async function teacherKeys() {
  if (T.keys) return T.keys; if (!K.canCrypto()) return null;
  try {
    let st = null; try { st = JSON.parse(localStorage.getItem('lesson37-tkeys') || 'null'); } catch (e) { /* */ }
    if (!st) {
      const s = await crypto.subtle.generateKey(K.ECDSA, true, ['sign', 'verify']), d = await crypto.subtle.generateKey(K.ECDH, true, ['deriveKey']);
      st = { sPriv: await crypto.subtle.exportKey('jwk', s.privateKey), sPub: await crypto.subtle.exportKey('jwk', s.publicKey), dPriv: await crypto.subtle.exportKey('jwk', d.privateKey), dPub: await crypto.subtle.exportKey('jwk', d.publicKey) };
      try { localStorage.setItem('lesson37-tkeys', JSON.stringify(st)); } catch (e) { /* */ }
    }
    T.keys = { sign: await crypto.subtle.importKey('jwk', st.sPriv, K.ECDSA, false, ['sign']), sPub: { x: st.sPub.x, y: st.sPub.y },
      dh: await crypto.subtle.importKey('jwk', st.dPriv, K.ECDH, false, ['deriveKey']), dPub: { x: st.dPub.x, y: st.dPub.y } };
    T.fp = await K.fpOf(T.keys.sPub); return T.keys;
  } catch (e) { console.warn('crypto unavailable', e); return null; }
}
async function sendSigned(p) { if (!T.keys) return; const body = JSON.stringify(Object.assign({ ts: Date.now() }, p)); const sig = K.b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, T.keys.sign, K.enc(body))); Net.send({ t: 'sig', body, sig, pk: T.keys.sPub }); }
async function aesFor(spk) { const fp = await K.fpOf(spk); if (!T.aes[fp]) T.aes[fp] = await K.derive(T.keys.dh, await K.importPub(spk, K.ECDH, [])); return { fp, key: T.aes[fp] }; }
async function sendPrivateFp(fp, obj) { if (!T.aes[fp]) return; const env = await K.seal(T.aes[fp], obj); sendSigned({ t: 'priv', to: fp, env }); }

/* ── що бачить учень (публічно; жодних відповідей) ── */
function chatLines() {
  const sc = A.cur(), st = A.step();
  const map = { 'c2-chat': [L.c2.chat, 0], 'c3-idea': [L.c3.chat, 10], 'c7-profile': [L.c7.call, 40], 'c8-mission': [L.c8.chat, 60],
    'c4-back': [L.chars.map(w => ({ who: w, t: A.branch(w).back })).concat(L.c4.final), 20] };
  const m = map[sc.id]; if (!m) return [];
  const shown = m[0].slice(0, Math.min(m[0].length, st + 1));
  return shown.slice(-4).map((l, j) => { const i = shown.length - Math.min(4, shown.length) + j; const r = S().set.roles ? A.reader(l.who, m[1] + i) : null; return { who: (L.cast[l.who] || {}).name || '', t: l.t, rd: r ? r.id : null, rdName: r ? r.name : '' }; });
}
function voteView() {
  const sc = A.cur(), st = A.step();
  const V = (key, q, opts, extra) => Object.assign({ key, q, opts, closed: !!A.vote(key).closed || !!S().liveLock, res: S().liveShowRes ? A.voteTotals(key) : null }, extra || {});
  if (sc.id === 'c2-who') return [V('who', L.c2.who.q, L.c2.who.opts.map(o => ({ id: o.id, t: o.name + ' — ' + o.title })))];
  if (sc.id === 'c3-pick' && st < 4) { const w = L.chars[st]; return [V('pick-' + w, L.cast[w].name + ': ' + L.branches[w].ask, L.branches[w].opts.map((o, i) => ({ id: o.id, t: 'AB'[i] + '. ' + o.label })))]; }
  if (sc.id === 'c6-pre') return L.c6.predict.map((q, i) => V('pred' + (i + 1), q, L.chars.map(w => ({ id: w, t: L.cast[w].name }))));
  if (sc.id === 'c8-vote' && !S().final) return [V('final', L.c8.vote.q, A.teams().map(t => ({ id: t.id, t: t.name })))];
  if (sc.id === 'zone') {
    const g = S().games || {};
    if (g.tab === 'wyr') { const w = g.w || { i: 0 }, r = L.games.wyr[w.i]; return [V('wyr' + w.i, 'Would you rather…?', [{ id: 'a', t: 'A. ' + r.a }, { id: 'b', t: 'B. ' + r.b }])]; }
    if (g.tab === 'kahoot' && g.k && g.k.started && g.k.i < L.games.kahoot.length) { const q = L.games.kahoot[g.k.i]; return [{ key: 'quiz' + g.k.i, q: q.q, opts: q.o.map((t, j) => ({ id: String(j), t: 'ABCD'[j] + '. ' + t })), closed: !!g.k.shown, quiz: true }]; }
  }
  return [];
}
function teamView() {
  const sc = A.cur();
  if (!['c8-teams', 'c8-planner', 'c8-present'].includes(sc.id)) return null;
  const t = S().timer;
  return { teams: A.teams().map(tm => ({ id: tm.id, name: tm.name, members: tm.members, plan: tm.plan, confirmed: tm.confirmed })),
    slots: L.c8.slots, budget: L.c8.budget, help: L.c8.help, example: L.c8.example, vocab: L.vocab.map(v => ({ w: v.w, simple: v.simple })),
    timer: t && t.label === 'Breakout' ? { left: A.tLeft(t), running: !!t.running } : null, canEdit: sc.id === 'c8-planner' && !S().liveLock };
}
function publicState() {
  const sc = A.cur(), claimed = new Set(Object.values(T.claims).map(c => c.sid));
  const ch = L.chapters.find(c => c.id === sc.ch) || {};
  const out = { t: 'state', screen: { id: sc.id, t: sc.t, ch: ch.name || '' }, tpk: T.keys.dPub, clock: A.clockOf() || '', boredom: A.boredom(),
    cls: E().active().map(s => ({ id: s.id, name: s.name, claimed: claimed.has(s.id) })), lines: chatLines(), votes: voteView(), task: A.liveTaskView(), team: teamView() };
  if (sc.id === 'c8-vote' && S().final) out.booked = { text: L.c8.vote.booked, winners: S().final.winners.map(id => (A.teams().find(t => t.id === id) || {}).name) };
  if (sc.id === 'c9-complete') out.done = { big: L.c9.big, q: L.c9.reflection };
  if (sc.id === 'c4-focus' || sc.id === 'c4-create') out.words = L.vocab.filter(v => v.group === (sc.id === 'c4-focus' ? 'focus' : 'create')).map(v => ({ w: v.w, simple: v.simple, icon: v.icon }));
  return out;
}
let pubT = null;
function publish() { if (!T.on || !T.keys) return; clearTimeout(pubT); pubT = setTimeout(() => { sendSigned(publicState()); paintDock(); }, 160); }

async function onMsg(m) {
  if (!m || !m.from || m.from.role !== 'student') return;
  if (m.t === 'hello') { publish(); return; }
  if (m.t !== 'act' || !m.spk || !m.env) return;
  let r; try { r = await aesFor(m.spk); } catch (e) { return; }
  if (T.kicked[r.fp]) { sendPrivateFp(r.fp, { t: 'kick' }); return; }
  let p; try { p = await K.unseal(r.key, m.env); } catch (e) { return; }
  if (p.a === 'claim') {
    const s = E().byId(p.sid); if (!s || !s.active) { sendPrivateFp(r.fp, { t: 'claim', ok: false, msg: 'This name is not in today’s class list.' }); return; }
    const here = new Set((T.peers || []).map(x => x.id));
    const taken = Object.entries(T.claims).find(([fp, c]) => c.sid === p.sid && fp !== r.fp && here.has(c.conn));
    if (taken) { sendPrivateFp(r.fp, { t: 'claim', ok: false, msg: 'This name is already used on another device. Ask your teacher.' }); return; }
    Object.keys(T.claims).forEach(fp => { if (T.claims[fp].sid === p.sid || fp === r.fp) delete T.claims[fp]; });
    T.claims[r.fp] = { sid: p.sid, seen: Date.now(), conn: m.from.id };
    sendPrivateFp(r.fp, { t: 'claim', ok: true, sid: p.sid, name: s.name }); publish(); soft(); return;
  }
  const claim = T.claims[r.fp]; if (!claim) return;
  claim.seen = Date.now(); claim.conn = m.from.id;
  const sid = claim.sid;
  if (S().liveLock && p.a !== 'react') return;
  if (p.a === 'vote') {
    const v = voteView().find(x => x.key === p.key); if (!v || v.closed || !v.opts.some(o => o.id === p.v)) return;
    if (v.quiz) { (T.tally[p.key] = T.tally[p.key] || {})[sid] = p.v; soft(); return; }
    if (p.key === 'final') { if (A.liveFinalVote(sid, p.v)) soft(); return; }
    if (A.liveVote(p.key, sid, p.v)) soft(); return;
  }
  if (p.a === 'answer') { if (A.liveAnswer(p.st, sid, p.id, p.v)) soft(); return; }
  if (p.a === 'plan') { const tv = teamView(); if (!tv || !tv.canEdit) return; if (A.livePlan(sid, p.k, p.slot, p.act)) soft(); return; }
}
let softT = null;
function soft() { clearTimeout(softT); softT = setTimeout(() => { const ae = document.activeElement; if (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) { paintDock(); publish(); return; } A.draw(); }, 180); }
const joinURL = () => new URL('join.html', location.href.split('?')[0].split('#')[0]).href + '?room=' + T.room + (T.fp ? '&k=' + T.fp : '');

async function start(localOnly) {
  const k = await teacherKeys(); if (!k) { A.toast('Live Mode needs https (GitHub Pages) or localhost'); return; }
  T.room = T.room || S().liveRoom || rand4(); S().liveRoom = T.room; S().mode = 'live'; A.save();
  const kind = await Net.connect({ room: T.room, localOnly, id: 't-' + T.fp.slice(0, 8), role: 'teacher', name: 'teacher', onEvent: onMsg,
    onPeers: l => { T.peers = l; paintDock(); paintPanel(); }, onStatus: () => { paintDock(); paintPanel(); } });
  T.on = kind !== 'none'; T.kind = kind; publish(); A.draw();
  A.toast(kind === 'supabase' ? 'Live room connected — share the link, code or QR' : kind === 'local' ? 'Supabase not configured — local demo between tabs only' : 'The live room could not start');
}
function stop() { sendSigned({ t: 'end' }); setTimeout(() => Net.stop(), 300); T.on = false; T.claims = {}; T.peers = []; S().mode = 'teacher'; A.save(); paintDock(); A.draw(); }
const devices = () => (T.peers || []).filter(p => p && p.role === 'student');
function connected() { const here = new Set(devices().map(p => p.id)), out = {}; Object.values(T.claims).forEach(c => { if (here.has(c.conn)) out[c.sid] = true; }); return out; }
function responses() {
  const v = voteView(); let n = 0; v.forEach(x => { n += x.quiz ? Object.keys(T.tally[x.key] || {}).length : Object.keys(A.vote(x.key).ballots || {}).length; });
  const tv = A.liveTaskView(); if (tv && A.taskLive[tv.st] && A.taskLive[tv.st].tid === tv.id) n++;
  return n;
}
function paintDock() {
  const d = document.getElementById('liveDock'); if (!d) return;
  d.classList.toggle('on', T.on && !document.body.classList.contains('focus'));
  if (!T.on) return;
  const st = Net.status, con = connected(), open = !!(d.querySelector('details') && d.querySelector('details').open);
  d.innerHTML = `<details class="dock"><summary><span class="led ${st === 'live' ? 'on' : st === 'off' ? 'bad' : 'warn'}"></span>📡 Room ${esc(T.room)} · ${Object.keys(con).length}/${E().active().length} · ${responses()} responses</summary>
    <div class="in"><div class="tiny">${esc(K.STATUS[st] || st)} · ${esc(A.cur().t)}${S().liveLock ? ' · 🔒 answers locked' : ''}</div>
    <div class="row mt0" style="gap:.3rem">${E().active().map(s => `<span class="chip ${con[s.id] ? 'ok' : 'off'}" title="${con[s.id] ? 'connected' : 'not connected'}">${esc(s.name)}</span>`).join('')}</div>
    <div class="row mt0" style="gap:.3rem"><button class="btn xs" data-a="live">⚙ Session</button><button class="btn xs" data-a="lvLock">${S().liveLock ? '🔓 Unlock' : '🔒 Lock'} answers</button><button class="btn xs" data-a="lvRes">${S().liveShowRes ? 'Hide' : 'Show'} results</button></div></div></details>`;
  if (open) d.querySelector('details').open = true;
}
function paintPanel() { const el = document.getElementById('lvStatus'); if (el) el.innerHTML = statusLine(); const el2 = document.getElementById('lvPeople'); if (el2) el2.innerHTML = people(); }
function statusLine() { if (!T.on) return '<b>Teacher Only Mode</b> — everything works on your shared screen.'; return `${Net.status === 'live' ? '<span style="color:#1D8A5A;font-weight:800">● Connected (Supabase Realtime)</span>' : `<span style="color:#B07D00;font-weight:800">● ${esc(K.STATUS[Net.status] || Net.status)}</span>`} · ${devices().length} device(s) · ${Object.keys(connected()).length} linked to students · current activity: <b>${esc(A.cur().t)}</b> · ${responses()} responses`; }
function people() {
  const con = connected();
  return E().active().map(s => { const fp = Object.keys(T.claims).find(k => T.claims[k].sid === s.id); const tm = A.teamOf && S().teams.length ? A.teamOf(s.id) : null;
    return `<div class="row nw" style="padding:.25rem 0;border-bottom:1px dashed rgba(16,24,40,.12)"><span class="led ${con[s.id] ? 'on' : fp ? 'warn' : 'bad'}"></span><b class="grow">${esc(s.name)}</b><span class="tiny">${con[s.id] ? 'connected' : fp ? 'reconnecting…' : 'not joined'}${tm ? ' · ' + esc(tm.name) : ''}</span>${fp ? `<button class="btn xs" data-a="lvKick" data-fp="${fp}">Remove</button>` : ''}</div>`; }).join('');
}
async function open() {
  if (!K.configured(CFG)) {
    A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.8rem">📡 Live Student Mode</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
      <div class="warnbox mt" style="color:var(--navy)"><b>Live Student Mode requires configuration.</b> Add your Supabase project URL and publishable key in <code>js/config.js</code> (see README). Never use the service-role key.</div>
      <p class="sup">Teacher Only Mode is fully functional without it. For the breakout, use the separate Saturday Planner link (one student per room shares the screen and copies the plan into the Zoom chat).</p>
      <p class="small">For testing only: a local demo connects tabs of <b>this</b> browser — not real student devices.</p>
      <div class="row mt"><button class="btn" id="lvDemo">Open local demo</button></div>`, { label: 'Live Mode' });
    document.getElementById('lvDemo').onclick = async () => { await start(true); open2(); };
    return;
  }
  open2();
}
async function open2() {
  await teacherKeys(); T.room = T.room || S().liveRoom || rand4();
  const url = T.on ? joinURL() : '';
  A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.8rem">📡 Live Student Mode <span class="chip">optional</span></h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="small">Students open the link (or scan the QR code), choose their name and see the current activity: votes, their own task, their team’s planner. Only you move the lesson forward.</p>
    <div class="row mt" style="align-items:flex-start;gap:1.4rem"><div class="grow"><div class="small">Session code</div><div class="h-hero" style="font-size:3.4rem;color:var(--navy)">${esc(T.room)}</div>
      <div class="small">Teacher key <b style="letter-spacing:.12em">${esc((T.fp || '').slice(0, 6).toUpperCase())}</b> (needed only if a student types the code instead of using the link)</div>
      ${url ? `<div class="small mt" style="word-break:break-all">${esc(url)}</div>` : ''}<div class="small mt" id="lvStatus">${statusLine()}</div></div>
      ${url ? `<img alt="QR code with the student link" width="180" height="180" style="border-radius:14px;background:#fff" src="https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=8&data=${encodeURIComponent(url)}" onerror="this.replaceWith(Object.assign(document.createElement('p'),{textContent:'QR unavailable — share the link.'}))">` : ''}</div>
    <div class="row mt">${T.on ? '<button class="btn bad" id="lvStop">⏹ End session</button>' : '<button class="btn pri" id="lvStart">▶ Create session</button>'}${url ? '<button class="btn" id="lvCopy">📋 Copy join link</button>' : ''}<button class="btn" id="lvNew" ${T.on ? 'disabled' : ''}>New code</button></div>
    ${T.on ? `<div class="row mt"><button class="btn sm pri" data-a="lvPush">▶ Start activity (send current screen)</button><button class="btn sm" data-a="lvLock">${S().liveLock ? '🔓 Unlock answers' : '🔒 Lock answers'}</button><button class="btn sm" data-a="lvRes">${S().liveShowRes ? 'Hide results' : 'Show results'} on devices</button><button class="btn sm" data-a="lvResetVote">↺ Reset voting (this screen)</button><button class="btn sm" data-a="goto" data-id="c8-teams">👥 Assign teams</button><button class="btn sm" data-a="goto" data-id="c8-planner">📊 Team progress</button></div>
      <div class="kick mt">Connected students</div><div id="lvPeople">${people()}</div>` : ''}
    <p class="tiny mt">🔐 Your messages are signed with a key that never leaves this browser; answers and votes are encrypted between each device and you. Correct answers and Teacher Notes are never sent to students. Each lesson and each session use their own channel.</p>
    ${K.canCrypto() ? '' : '<p class="warnbox" style="color:var(--navy)">This page is not on https, so messages cannot be signed. Open it from GitHub Pages.</p>'}`, { label: 'Live Mode' });
  const g = id => document.getElementById(id);
  if (g('lvStart')) g('lvStart').onclick = async () => { g('lvStart').disabled = true; g('lvStart').textContent = 'Connecting…'; await start(false); open2(); };
  if (g('lvStop')) g('lvStop').onclick = () => A.confirm('End the live session?', () => { stop(); }, { yes: 'End session', sub: 'Students’ devices will show “session ended”. Lesson progress stays.' });
  if (g('lvCopy')) g('lvCopy').onclick = () => A.copy(joinURL(), 'Join link copied — paste it into the Zoom chat');
  if (g('lvNew')) g('lvNew').onclick = () => { T.room = rand4(); S().liveRoom = T.room; A.save(); open2(); };
}
A.act.live = () => open();
A.act.lvPush = () => { publish(); A.toast('Current activity sent to students'); };
A.act.lvLock = () => { S().liveLock = !S().liveLock; A.save(); publish(); paintDock(); A.toast(S().liveLock ? 'Answers locked' : 'Answers unlocked'); if (document.getElementById('lvStatus')) open2(); };
A.act.lvRes = () => { S().liveShowRes = !S().liveShowRes; A.save(); publish(); paintDock(); if (document.getElementById('lvStatus')) open2(); };
A.act.lvResetVote = () => { voteView().forEach(v => { if (v.quiz) delete T.tally[v.key]; else A.voteReset(v.key); }); publish(); A.draw(); A.toast('Voting reset'); };
A.act.lvKick = el => { const fp = el.dataset.fp; T.kicked[fp] = true; delete T.claims[fp]; sendPrivateFp(fp, { t: 'kick' }); publish(); paintPanel(); };
function tally(key) { const t = T.tally[key]; if (!T.on || !t || !Object.keys(t).length) return ''; const c = {}; Object.values(t).forEach(v => { c[v] = (c[v] || 0) + 1; }); return `<div class="livebox c">📱 From devices: ${Object.entries(c).map(([k, n]) => `<b>${'ABCD'[+k] || esc(k)}</b> × ${n}`).join(' · ')}</div>`; }

A.live = { get on() { return T.on; }, get room() { return T.room; }, joinURL, open, stop, publish, paintDock, tally, connected };
/* після оновлення сторінки — відновлюємо кімнату, якщо вона була відкрита */
if (S().mode === 'live' && S().liveRoom) setTimeout(() => start(!K.configured(CFG)), 700);
})();
