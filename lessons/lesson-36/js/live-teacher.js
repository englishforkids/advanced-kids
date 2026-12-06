/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · STUDENT LIVE MODE — сторона вчителя (необов’язково)
   Вчитель — єдине джерело стану. Учні отримують лише публічний стан
   (без відповідей і Teacher Notes) + свої приватні дані.
   Учні відкривають join.html — вона НЕ завантажує файли зі змістом і відповідями.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, CFG = A.CFG, esc = A.esc, K = window.AKLive;
const E = () => A.eng, S = () => A.S;
const Net = K.makeNet(CFG, L.meta.liveChannel);
const qs = new URLSearchParams(location.search);
const T = { on: false, room: null, peers: [], keys: null, fp: '', claims: {}, aes: {}, tally: {}, answers: {} };
const rand4 = () => String(Math.floor(1000 + Math.random() * 9000));

async function teacherKeys() {
  if (T.keys) return T.keys; if (!K.canCrypto()) return null;
  try {
    let st = null; try { st = JSON.parse(localStorage.getItem('lesson36-tkeys') || 'null'); } catch (e) { /* */ }
    if (!st) {
      const s = await crypto.subtle.generateKey(K.ECDSA, true, ['sign', 'verify']), d = await crypto.subtle.generateKey(K.ECDH, true, ['deriveKey']);
      st = { sPriv: await crypto.subtle.exportKey('jwk', s.privateKey), sPub: await crypto.subtle.exportKey('jwk', s.publicKey), dPriv: await crypto.subtle.exportKey('jwk', d.privateKey), dPub: await crypto.subtle.exportKey('jwk', d.publicKey) };
      try { localStorage.setItem('lesson36-tkeys', JSON.stringify(st)); } catch (e) { /* */ }
    }
    T.keys = { sign: await crypto.subtle.importKey('jwk', st.sPriv, K.ECDSA, false, ['sign']), sPub: { x: st.sPub.x, y: st.sPub.y },
      dh: await crypto.subtle.importKey('jwk', st.dPriv, K.ECDH, false, ['deriveKey']), dPub: { x: st.dPub.x, y: st.dPub.y } };
    T.fp = await K.fpOf(T.keys.sPub); return T.keys;
  } catch (e) { console.warn('crypto unavailable', e); return null; }
}
async function sendSigned(p) { if (!T.keys) return; const body = JSON.stringify(Object.assign({ ts: Date.now() }, p)); const sig = K.b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, T.keys.sign, K.enc(body))); Net.send({ t: 'sig', body, sig, pk: T.keys.sPub }); }
async function aesFor(spk) { const fp = await K.fpOf(spk); if (!T.aes[fp]) T.aes[fp] = await K.derive(T.keys.dh, await K.importPub(spk, K.ECDH, [])); return { fp, key: T.aes[fp] }; }
async function sendPrivateFp(fp, obj) { if (!T.aes[fp]) return; const env = await K.seal(T.aes[fp], obj); sendSigned({ t: 'priv', to: fp, env }); }
async function sendPrivate(sid, obj) { const fp = Object.keys(T.claims).find(k => T.claims[k].sid === sid); if (fp) sendPrivateFp(fp, obj); }

/* ── що бачить учень (публічно; жодних відповідей) ── */
function linesFor(sc, st) {
  const pick = (arr, n) => arr.slice(0, Math.max(0, Math.min(arr.length, n)));
  switch (sc.id) {
    case 'c1-strange': { const N = L.c1.strange.length; let l = pick(L.c1.strange, st + 1); if (S().branch && st > N) l = l.concat(pick(L.c1.branch[S().branch], st - N)); return l; }
    case 'c1-activated': return pick(L.c1.activated, st);
    case 'c1-warmup': return st ? pick(L.c1.warmupEnd, st) : [];
    case 'c2-events': return st >= 5 ? pick(L.c2.end, st - 4) : [];
    case 'c3-details': return st ? pick(L.listening.end, st) : [];
    case 'c4-console': return pick(L.c4.console, st + 1);
    case 'c4-repair': return st ? pick(L.c4.done, st) : [];
    case 'c5-settings': return pick(L.c5.intro, st + 1);
    case 'c5-vote': return st ? pick(L.c5.end, st) : [];
    case 'c6-challenge': return pick(L.c6.intro, st + 1);
    case 'c6-report': return st < L.c6.report.length ? pick(L.c6.report, st + 1) : [];
    case 'c6-results': return st ? pick(L.c6.resultsEnd, st) : [];
    case 'c7-portals': return pick(L.c7.portals, st + 1);
    case 'c7-ending': return S().ending ? pick(L.c7.endings[S().ending].lines, st) : [];
    default: return [];
  }
}
const taskKeyFor = sc => ({ 'c1-warmup': ['warmup', 'warmup'], 'c3-details': ['listening', 'listening'], 'c4-repair': ['grammar', 'grammar'], 'c5-vote': ['speaking', 'speaking'] })[sc.id]
  || (sc.id === 'c2-events' && A.step() < 5 ? ['vocab', 'vocab-ev' + (A.step() + 1)] : null);
function taskView(st, key) {
  const c = S().eng.cur[key]; if (!c) return null; const t = E().task(st, c.tid); if (!t || E().isDone(st, t.id)) return null;
  const v = { st, id: t.id, sid: c.sid, f: t.f, q: t.q || '', s: t.s || '', starter: t.starter || '' };
  if (t.f === 'mcq') { v.o = A.shuffled(st, t).map(i => ({ i, t: t.o[i] })); }
  if (t.f === 'tf') v.o = [{ i: 1, t: 'True' }, { i: 0, t: 'False' }];
  if (t.f === 'feature') { v.name = t.name; v.icon = t.icon; v.desc = t.desc; v.q = t.q; }
  return v;
}
function voteView(key, q, opts) { const v = A.vote(key); return { kind: 'vote', key, q, opts: opts.map(o => ({ id: o.id, t: o.t })), closed: !!v.closed }; }
function publicState() {
  const sc = A.cur(), st = A.step();
  const claimed = new Set(Object.values(T.claims).map(c => c.sid));
  const out = { t: 'state', screen: { id: sc.id, t: sc.t, ch: (L.chapters.find(c => c.id === sc.ch) || {}).name || 'Game Zone' }, tpk: T.keys.dPub,
    cls: E().active().map(s => ({ id: s.id, name: s.name, tag: s.tag, av: s.av, claimed: claimed.has(s.id) })),
    lines: linesFor(sc, st).map(l => { const r = A.readerFor(sc.id, l, false); return { who: (L.cast[l.who] || {}).name || '', t: l.t, rd: r ? r.id : null, rdTag: r ? r.tag : '' }; }),
    nextReader: (() => { const all = linesFor(sc, st + 1); const l = all.length > linesFor(sc, st).length ? all[all.length - 1] : null; const r = l ? A.readerPreview(sc.id, l) : null; return r ? r.id : null; })(), xp: A.totalXP(), lv: A.level(), view: { kind: 'look' } };
  const tk = taskKeyFor(sc);
  if (tk) { const tv = taskView(tk[0], tk[1]); if (tv) out.view = { kind: 'task', task: tv }; }
  if (sc.id === 'c2-events' && st < 5) { const ev = L.events[st]; out.event = { title: ev.title, loc: ev.loc, icon: ev.icon, text: ev.text }; }
  if (sc.id === 'c1-strange' && st >= L.c1.strange.length && !S().branch) out.vote = voteView('c1', L.c1.decision.q, L.c1.decision.opts);
  if (sc.id === 'c3-gist' && st >= 1) out.vote = voteView('gist', L.listening.gist.q, L.listening.gist.opts.map(o => ({ id: o.id, t: o.id + '. ' + o.t })));
  if (sc.id === 'c5-vote' && st === 0) { const c = S().eng.cur.speaking; if (c) out.vote = voteView('feat:' + c.tid, 'Keep it or remove it?', [{ id: 'keep', t: 'KEEP IT ✅' }, { id: 'remove', t: 'REMOVE IT 🗑' }]); }
  if (sc.id === 'c6-results' && st === 0) out.vote = voteView('results', L.c6.resultsQ, L.situations.map(s => ({ id: s.id, t: s.title })));
  if (sc.id === 'c7-choose' && !S().ending) {
    const rv = S().votes['ending-r'];
    if (rv && !rv.closed && A.vote('ending').closed) out.vote = voteView('ending-r', 'Run-off vote: which reality?', L.c7.options.filter(o => A.voteLeaders('ending', L.c7.options.map(x => ({ id: x.id }))).some(l => l.id === o.id)).map(o => ({ id: o.id, t: o.l + '. ' + o.name })));
    else out.vote = voteView('ending', L.c7.q, L.c7.options.map(o => ({ id: o.id, t: o.l + '. ' + o.name })));
  }
  if (['c6-teams', 'c6-breakout'].includes(sc.id) || (sc.id === 'c6-report' && st >= L.c6.report.length)) {
    out.view = { kind: 'team', teams: A.teams().map(t => ({ id: t.id, name: t.name, members: t.members, decided: t.decided, ready: t.ready,
      sits: A.sitsOf(t).map(s => ({ n: s.n, title: s.title, text: s.text, lists: s.lists || null, q: s.q, opts: s.opts || null, optNote: s.optNote || '', disc: s.disc, gram: s.gram, words: (s.words || []).map(w => A.vocabOf(w).w) })) })),
      timer: sc.id === 'c6-breakout' ? { left: A.tLeft(A.timer('breakout', 300)), running: A.timer('breakout', 300).running } : null, canDecide: sc.id === 'c6-breakout' };
  }
  if (sc.id === 'zone') {
    const g = S().games || {};
    if (g.tab === 'alias') out.view = { kind: 'alias', explainer: (g.alias || {}).explainer || null };
    const bv = A.bossView && A.bossView(); if (bv) out.vote = { kind: 'vote', key: 'boss' + bv.i, q: bv.q, opts: bv.o.map((t, j) => ({ id: String(j), t: 'ABCD'[j] + '. ' + t })), closed: bv.rev, boss: true };
  }
  if (sc.id === 'c7-ending' && S().ending) out.ending = { title: L.c7.endings[S().ending].title, feats: S().ending === 'hybrid' ? A.hybridFeatures().map(id => { const t = E().task('speaking', id); return t.icon + ' ' + t.name; }) : [] };
  return out;
}
let pubT = null;
function publish() { if (!T.on || !T.keys) return; clearTimeout(pubT); pubT = setTimeout(() => { sendSigned(publicState()); aliasPush(); paintDock(); }, 150); }
function aliasPush() { if (!T.on) return; const a = (S().games || {}).alias; if (!a || !a.explainer) return; const w = A.aliasWord && A.aliasWord(); sendPrivate(a.explainer, { t: 'alias', w: w ? w.w : '', d: w ? w.d : '' }); }

async function onMsg(m) {
  if (!m || !m.from || m.from.role !== 'student') return;
  if (m.t === 'hello') { publish(); return; }
  if (m.t !== 'act' || !m.spk || !m.env) return;
  let r; try { r = await aesFor(m.spk); } catch (e) { return; }
  let p; try { p = await K.unseal(r.key, m.env); } catch (e) { return; }
  if (p.a === 'claim') {
    const s = E().byId(p.sid); if (!s || !s.active) { sendPrivateFp(r.fp, { t: 'claim', ok: false, msg: 'This name is not in the class list.' }); return; }
    const here = new Set((T.peers || []).map(x => x.id));
    const taken = Object.entries(T.claims).find(([fp, c]) => c.sid === p.sid && fp !== r.fp && here.has(c.conn));
    if (taken) { sendPrivateFp(r.fp, { t: 'claim', ok: false, msg: 'This name is already taken on another device. Ask your teacher.' }); return; }
    Object.keys(T.claims).forEach(fp => { if (T.claims[fp].sid === p.sid || fp === r.fp) delete T.claims[fp]; });
    T.claims[r.fp] = { sid: p.sid, seen: Date.now(), conn: m.from.id };
    sendPrivateFp(r.fp, { t: 'claim', ok: true, sid: p.sid, name: s.name, tag: s.tag, av: s.av }); publish(); soft(); return;
  }
  const claim = T.claims[r.fp]; if (!claim) return;
  claim.seen = Date.now(); claim.conn = m.from.id;
  const sid = claim.sid, pub = publicState();
  if (p.a === 'react') { floatEmoji(p.e); return; }
  if (p.a === 'answer') {
    const v = pub.view; if (v.kind !== 'task' || v.task.sid !== sid || v.task.id !== p.id) return;   /* лише власник поточного завдання */
    const t = E().task(v.task.st, v.task.id), u = A.u(v.task.st, t.id);
    if (u.liveAt && Date.now() - u.liveAt < 800) return;                                               /* подвійне надсилання */
    u.liveAt = Date.now();
    if ((t.f === 'mcq') && Number.isInteger(+p.v) && t.o[+p.v] != null) { u.pick = +p.v; u.checked = true; u.live = { name: E().nameOf(sid), val: t.o[+p.v] }; }
    else if (t.f === 'tf' && (p.v === 1 || p.v === 0)) { u.pick = p.v === 1; u.checked = true; u.live = { name: E().nameOf(sid), val: p.v ? 'True' : 'False' }; }
    else { const val = String(p.v || '').slice(0, 220); if (!val.trim()) return; u.live = { name: E().nameOf(sid), val }; if (['gap', 'fix', 'transform'].includes(t.f)) u.typed = val; }
    A.save(); soft(); return;
  }
  if (p.a === 'vote') {
    const v = pub.vote; if (!v || v.key !== p.key || v.closed || !v.opts.some(o => o.id === p.v)) return;
    if (v.boss) { (T.tally[p.key] = T.tally[p.key] || {})[sid] = p.v; soft(); return; }
    if (A.liveVote(p.key, sid, p.v)) soft(); return;
  }
  if (p.a === 'decide' && pub.view.kind === 'team' && pub.view.canDecide) { if (A.liveDecide(sid, +p.i)) soft(); return; }
  if (p.a === 'ready' && pub.view.kind === 'team') { if (A.liveReady(sid)) soft(); return; }
}
let softT = null;
function soft() { clearTimeout(softT); softT = setTimeout(() => { const ae = document.activeElement; if (ae && /INPUT|TEXTAREA/.test(ae.tagName)) { paintDock(); publish(); return; } A.draw(); }, 200); }
function floatEmoji(e) { if (!/^[\p{Extended_Pictographic}‍️]{1,8}$/u.test(e || '')) return; const s = document.createElement('span'); s.textContent = e; s.style.right = (20 + Math.random() * 60) + 'px'; document.getElementById('reacts').appendChild(s); setTimeout(() => s.remove(), 3100); }
const joinURL = () => new URL('join.html', location.href.split('?')[0].split('#')[0]).href + '?room=' + T.room + (T.fp ? '&k=' + T.fp : '');

async function start(localOnly) {
  const k = await teacherKeys(); if (!k) { A.toast('Live Mode needs https (GitHub Pages) or localhost'); return; }
  T.room = T.room || S().liveRoom || rand4(); S().liveRoom = T.room; S().mode = 'live'; A.save();
  const kind = await Net.connect({ room: T.room, localOnly, id: 't-' + T.fp.slice(0, 8), role: 'teacher', name: 'teacher', onEvent: onMsg, onPeers: l => { T.peers = l; paintDock(); const sig = Object.keys(connected()).sort().join(','); if (sig !== T.sig) { T.sig = sig; if (A.cur().id === 'lobby') soft(); } }, onStatus: () => { paintDock(); paintPanel(); } });
  T.on = kind !== 'none'; publish(); A.draw();
  A.toast(kind === 'supabase' ? 'Student Live Mode connected — share the link or code' : kind === 'local' ? 'Setup required: Supabase not configured — local demo only' : 'The live room could not start');
}
function stop() { sendSigned({ t: 'end' }); setTimeout(() => Net.stop(), 300); T.on = false; T.claims = {}; T.peers = []; S().mode = 'broadcast'; A.save(); paintDock(); A.draw(); }
const devices = () => (T.peers || []).filter(p => p && p.role === 'student');
function connected() {
  const here = new Set(devices().map(p => p.id)), out = {};
  Object.values(T.claims).forEach(c => { if (here.has(c.conn)) out[c.sid] = true; });
  return out;
}
function paintDock() {
  const d = document.getElementById('liveDock'); if (!d) return;
  d.classList.toggle('on', T.on && !document.body.classList.contains('focus'));
  if (!T.on) return;
  const st = Net.status, con = connected(), open = !!(d.querySelector('details') && d.querySelector('details').open);
  d.innerHTML = `<details class="dock"><summary><span class="led ${st === 'live' ? 'on' : st === 'off' ? 'bad' : 'warn'}"></span>📡 ${esc(T.room)} · ${Object.keys(con).length}/${E().active().length}</summary>
    <div class="panel tight"><div class="row"><b class="grow">Room ${esc(T.room)}</b><button class="btn xs" data-a="live" aria-label="Live settings">⚙</button></div>
    <div class="tiny">${esc(K.STATUS[st] || st)} · ${devices().length} device${devices().length === 1 ? '' : 's'}</div>
    <div class="row0 mt0">${E().active().map(s => `<span class="chip xs ${con[s.id] ? 'ok' : 'off2'}" title="${con[s.id] ? 'connected' : 'not connected'}">${esc(s.av)} ${esc(s.name)}</span>`).join('')}</div></div></details>`;
  if (open) d.querySelector('details').open = true;
}
function paintPanel() { const el = document.getElementById('lvStatus'); if (el) el.innerHTML = statusLine(); }
function statusLine() { if (!T.on) return '<b>Broadcast Mode</b> — everything works on your shared screen.'; return `${Net.status === 'live' ? '<span class="okc">● Connected (Supabase Realtime)</span>' : `<span class="goldc">● ${esc(K.STATUS[Net.status] || Net.status)}</span>`} · ${devices().length} device(s) · ${Object.keys(connected()).length} linked to students`; }
async function open() {
  if (!K.configured(CFG)) {
    A.modal(`<div class="row"><h2 class="h-m grow">📡 Student Live Mode</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
      <div class="warn mt"><b>Student Live Mode requires configuration.</b> Add your Supabase project URL and publishable key in <code>window.LESSON_CONFIG</code> at the top of <code>lesson-36.html</code> (see README). Never use the service-role key.</div>
      <p class="mt">Broadcast Mode is fully functional without it.</p><p class="small">For testing only: a local demo connects tabs of <b>this</b> browser — not real student devices.</p>
      <div class="row mt"><button class="btn" id="lvDemo">Open local demo</button></div>`, { label: 'Live Mode' });
    document.getElementById('lvDemo').onclick = async () => { await start(true); open2(); };
    return;
  }
  open2();
}
async function open2() {
  await teacherKeys(); T.room = T.room || S().liveRoom || rand4();
  const url = T.on ? joinURL() : '';
  A.modal(`<div class="row"><h2 class="h-m grow">📡 Student Live Mode <span class="chip">optional</span></h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="small">Students open the link, choose their name from your class list and see only their own task, their team’s situations and private votes. Only you change the scene. No accounts; only names and gamer tags are shared.</p>
    <div class="row mt2" style="align-items:flex-start;gap:1.4rem"><div class="grow"><div class="small">Room code</div><div class="h-xl" style="font-size:3rem">${esc(T.room)}</div>
      <div class="small mt">Teacher key <b class="goldc" style="letter-spacing:.12em">${esc((T.fp || '').slice(0, 6).toUpperCase())}</b> (needed if a student types the code instead of using the link)</div>
      ${url ? `<div class="small mt" style="word-break:break-all">${esc(url)}</div>` : ''}<div class="small mt" id="lvStatus">${statusLine()}</div>
      <p class="tiny mt">🔐 Your messages are signed with a key that never leaves this browser; answers and votes are encrypted between each device and you. Answer keys are never sent to students.</p></div>
      ${url ? `<img alt="QR code with the student link" width="170" height="170" style="border-radius:14px;background:#fff" src="https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=8&data=${encodeURIComponent(url)}" onerror="this.remove()">` : ''}</div>
    <div class="row mt2">${T.on ? '<button class="btn bad" id="lvStop">⏹ Stop room</button>' : '<button class="btn pri" id="lvStart">▶ Start live room</button>'}${url ? '<button class="btn" id="lvCopy">📋 Copy link</button>' : ''}<button class="btn ghost" id="lvNew" ${T.on ? 'disabled' : ''}>New code</button></div>
    ${K.canCrypto() ? '' : '<p class="warn mt">This page is not on https, so messages cannot be signed. Open it from GitHub Pages.</p>'}`, { label: 'Live Mode' });
  const g = id => document.getElementById(id);
  if (g('lvStart')) g('lvStart').onclick = async () => { g('lvStart').disabled = true; g('lvStart').textContent = 'Connecting…'; await start(false); open2(); };
  if (g('lvStop')) g('lvStop').onclick = () => { stop(); open2(); };
  if (g('lvCopy')) g('lvCopy').onclick = () => A.copy(joinURL(), 'Link copied — paste it into the Zoom chat');
  if (g('lvNew')) g('lvNew').onclick = () => { T.room = rand4(); S().liveRoom = T.room; A.save(); open2(); };
}
function tally(key) { const t = T.tally[key]; if (!T.on || !t || !Object.keys(t).length) return ''; const c = {}; Object.values(t).forEach(v => { c[v] = (c[v] || 0) + 1; }); return `<div class="info mt tch">📱 From devices: ${Object.entries(c).map(([k, n]) => `<b>${'ABCD'[+k] || esc(k)}</b> × ${n}`).join(' · ')}</div>`; }

A.live = {
  get on() { return T.on; }, get room() { return T.room; }, joinURL: () => joinURL(), open, stop, publish, paintDock, aliasPush, tally, connected,
  boot() { if (qs.get('view') === 'alias') { A.aliasPrivate(); return true; } return false; }
};
/* після оновлення сторінки — відновлюємо кімнату, якщо вона була відкрита */
if (S().mode === 'live' && S().liveRoom && !qs.get('view')) setTimeout(() => start(!K.configured(CFG)), 600);
})();
