/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · STUDENT INTERACTION MODE — сторона вчителя (необов’язково)
   Вчитель — єдине джерело стану. Учні отримують лише публічний стан
   (без відповідей до Reveal і без Teacher Notes) + свої приватні дані.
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
    let st = null; try { st = JSON.parse(localStorage.getItem('lesson17-tkeys') || 'null'); } catch (e) { /* */ }
    if (!st) {
      const s = await crypto.subtle.generateKey(K.ECDSA, true, ['sign', 'verify']), d = await crypto.subtle.generateKey(K.ECDH, true, ['deriveKey']);
      st = { sPriv: await crypto.subtle.exportKey('jwk', s.privateKey), sPub: await crypto.subtle.exportKey('jwk', s.publicKey), dPriv: await crypto.subtle.exportKey('jwk', d.privateKey), dPub: await crypto.subtle.exportKey('jwk', d.publicKey) };
      try { localStorage.setItem('lesson17-tkeys', JSON.stringify(st)); } catch (e) { /* */ }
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
    case 'opening': return st <= 4 ? L.opening.line1.concat(st >= 4 ? L.opening.line2 : []) : [];
    case 'ep1': return pick(L.ep1.lines, st + 1);
    case 'ep2': return L.ep2.start.concat(st >= 3 ? pick(L.ep2.lines, st - 2) : []);
    case 'choice': { const c = S().choice; return L.choice.ask.concat(c && st >= 1 ? L.choice.react[c] : [], c && st >= 2 ? L.choice.after : []); }
    case 'ep3': return st >= 3 ? pick(L.ep3.lines, st - 2) : [];
    case 'micro': return pick(L.micro.lines, st + 1);
    case 'listen': return L.listening.intro;
    case 'final': { const f = S().final; return st >= 2 && f === 'check' ? L.final.check : st >= 2 && f === 'leave' ? pick(L.final.leave, st >= 3 ? 2 : 1) : []; }
    default: return [];
  }
}
const taskKeyFor = sc => ({ recall: 'recall', prac1: 'v1', prac2: 'v2', prac3: 'v3', speak: 'speaking' })[sc.id] || (sc.id === 'listen-tf' && A.step() === 0 ? 'listening' : null);
function taskView(st, key) {
  const c = S().eng.cur[key]; if (!c) return null; const t = E().task(st, c.tid); if (!t || E().isDone(st, t.id)) return null;
  const u = A.u(st, t.id);
  const v = { st, id: t.id, sid: c.sid, f: t.f, q: A.plain(t.q || ''), starter: u.hint && t.starter ? t.starter : '',
    s: t.recall ? 'Explain the highlighted phrase.' : t.whoSaid ? 'Who said it? Then explain the phrase.' : t.explain && t.f === 'mcq' ? 'Choose the phrase. Then explain why.' : t.explain ? 'Explain the situation. Use a new phrase.' : t.f === 'tf' ? 'True or false? If false, correct it.' : '',
    from: t.recall ? (L.cast[t.who] || {}).name : '' };
  if (t.f === 'mcq') { v.o = A.shuffled(st, t).map(i => ({ i, t: t.o[i] })); }
  if (t.f === 'tf') v.o = [{ i: 1, t: 'True' }, { i: 0, t: 'False' }];
  return v;
}
function askFor(sc, st) {
  const who = k => { const s = A.askWho(k); return s ? [s.id] : []; };
  if (sc.id === 'opening' && st === 5) return { q: L.opening.q1, who: who('open-q1'), hint: L.opening.q1hint };
  if (sc.id === 'opening' && st === 6) return { q: L.opening.q2, who: who('open-q2a').concat(who('open-q2b')), hint: L.opening.q2hint };
  if (sc.id === 'opening' && st === 7) return { q: 'Mission: who is really controlling the scroll?', who: [] };
  if (sc.id === 'listen' && st === 0) return { q: L.listening.predict, who: who('pred-a').concat(who('pred-b')), hint: L.listening.predictHint };
  if (sc.id === 'listen-tf' && st === 1) return { q: L.listening.learnQ, who: [], ans: A.isRev('learn') ? L.listening.learnA : '' };
  return null;
}
function boardFor(sc) {
  const D = L.disc[sc.id]; if (!D) return null; const d = S().disc[sc.id] || {};
  return { items: D.items.map((it, i) => ({ n: i + 1, ctx: it.ctx, w: d.rev ? A.vocabOf(it.v).w : '', k: d.rev ? it.k : '', ua: d.rev ? A.vocabOf(it.v).ua : '' })), means: D.means.map(m => ({ L: m.L, t: m.t })), rev: !!d.rev };
}
function voteView(key, q, opts) { const v = A.vote(key); return { kind: 'vote', key, q, opts: opts.map(o => ({ id: o.id, t: o.t })), closed: !!v.closed }; }
function publicState() {
  const sc = A.cur(), st = A.step();
  const claimed = new Set(Object.values(T.claims).map(c => c.sid));
  const out = { t: 'state', screen: { id: sc.id, t: sc.t, ch: (L.chapters.find(c => c.id === sc.ch) || {}).name || 'Game Zone' }, tpk: T.keys.dPub,
    cls: E().active().map(s => ({ id: s.id, name: s.name, av: s.av, claimed: claimed.has(s.id) })),
    lines: linesFor(sc, st).map(l => { const r = A.readerFor(sc.id, l, false); return { who: (L.cast[l.who] || {}).name || '', t: l.t, rd: r ? r.id : null, rdName: r ? r.name : '' }; }),
    nextReader: (() => { const all = linesFor(sc, st + 1); const l = all.length > linesFor(sc, st).length ? all[all.length - 1] : null; const r = l ? A.readerPreview(sc.id, l) : null; return r ? r.id : null; })(), ctl: A.control(), view: { kind: 'look' } };
  const tk = taskKeyFor(sc);
  if (tk) { const tv = taskView(tk, tk); if (tv) out.view = { kind: 'task', task: tv }; }
  const q = askFor(sc, st); if (q) out.ask = q;
  const b = boardFor(sc); if (b) out.board = b;
  if (sc.id === 'choice' && !S().choice) out.vote = voteView('choice', L.choice.q, L.choice.opts.map(o => ({ id: o.id, t: o.icon + ' ' + o.t })));
  if (sc.id === 'final' && st === 2 && S().final !== 'leave') { const k = 'final:' + (S().ui.finalRound || 0); out.vote = voteView(k, '🔔 PING! What should Mia do?', L.final.opts.map(o => ({ id: o.id, t: o.icon + ' ' + o.t }))); }
  if (sc.id === 'final' && st >= 3 && S().final === 'leave') out.ending = { title: 'CONTROL RESTORED ✅', msg: L.final.message };
  if (sc.id === 'exit') out.vote = voteView('exit', L.exit.q, L.exit.opts.map(o => ({ id: o.id, t: o.icon + ' ' + o.t })));
  if (sc.id === 'mission' || sc.id === 'present') {
    const M = L.mission, run = sc.id === 'mission' && st === 1;
    out.view = { kind: 'team', teams: A.teams().map(t => ({ id: t.id, name: t.name, members: t.members, decided: t.decided })),
      plan: { has: M.has.map(h => h.icon + ' ' + h.t).concat('⏱ ' + M.minutes + ' minutes'), task: M.task, decide: M.decide, rule: M.rule, lang: M.lang, present: M.present },
      timer: run ? { left: A.tLeft(A.timer('mission', M.prep)), running: A.timer('mission', M.prep).running } : null, canDecide: run,
      presenting: sc.id === 'present' ? (A.teams()[Math.min(st, A.teams().length - 1)] || {}).id : null };
  }
  if (sc.id === 'zone') {
    const g = S().games || {};
    if (g.tab === 'alias') out.view = { kind: 'alias', explainer: (g.alias || {}).explainer || null };
    const qv = A.quizView && A.quizView(); if (qv) out.vote = { kind: 'vote', key: 'quiz' + qv.i, q: qv.q, opts: qv.o.map((t, j) => ({ id: String(j), t: '▲◆●■'[j] + ' ' + t })), closed: qv.rev, quiz: true };
  }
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
    sendPrivateFp(r.fp, { t: 'claim', ok: true, sid: p.sid, name: s.name, av: s.av }); publish(); soft(); return;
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
    if (v.quiz) { (T.tally[p.key] = T.tally[p.key] || {})[sid] = p.v; soft(); return; }
    if (A.liveVote(p.key, sid, p.v)) soft(); return;
  }
  if (p.a === 'decide' && pub.view.kind === 'team' && pub.view.canDecide) { if (A.liveDecide(sid, +p.i)) soft(); return; }
}
let softT = null;
function soft() { clearTimeout(softT); softT = setTimeout(() => { const ae = document.activeElement; if (ae && /INPUT|TEXTAREA/.test(ae.tagName)) { paintDock(); publish(); return; } A.draw(); }, 200); }
function floatEmoji(e) { if (!/^[\p{Extended_Pictographic}‍️]{1,8}$/u.test(e || '')) return; const s = document.createElement('span'); s.textContent = e; s.style.right = (20 + Math.random() * 60) + 'px'; document.getElementById('reacts').appendChild(s); setTimeout(() => s.remove(), 3100); }
const joinURL = () => new URL('join.html', location.href.split('?')[0].split('#')[0]).href + '?room=' + T.room + (T.fp ? '&k=' + T.fp : '');

async function start(localOnly) {
  const k = await teacherKeys(); if (!k) { A.toast('Live Mode needs https (GitHub Pages) or localhost'); return; }
  T.room = T.room || S().liveRoom || rand4(); S().liveRoom = T.room; S().mode = 'live'; A.save();
  const kind = await Net.connect({ room: T.room, localOnly, id: 't-' + T.fp.slice(0, 8), role: 'teacher', name: 'teacher', onEvent: onMsg, onPeers: l => { T.peers = l; paintDock(); const sig = Object.keys(connected()).sort().join(','); if (sig !== T.sig) { T.sig = sig; if (A.cur().id === 'setup') soft(); } }, onStatus: () => { paintDock(); paintPanel(); } });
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
      <div class="warn mt"><b>Student devices need configuration.</b> Add your Supabase project URL and publishable key in <code>window.LESSON_CONFIG</code> at the top of <code>lesson-17.html</code> (see README). Never use the service-role key.</div>
      <p class="mt">The lesson works fully through screen sharing without it.</p><p class="small">For testing only: a local demo connects tabs of <b>this</b> browser — not real student devices.</p>
      <div class="row mt"><button class="btn" id="lvDemo">Open local demo</button></div>`, { label: 'Live Mode' });
    document.getElementById('lvDemo').onclick = async () => { await start(true); open2(); };
    return;
  }
  open2();
}
async function open2() {
  await teacherKeys(); T.room = T.room || S().liveRoom || rand4();
  const url = T.on ? joinURL() : '';
  A.modal(`<div class="row"><h2 class="h-m grow">📡 Student devices <span class="chip">optional</span></h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="small">Students open the link (or type the code), choose their name and can vote, answer their own task and react. Only you move the lesson forward. No accounts; only first names are shared.</p>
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
