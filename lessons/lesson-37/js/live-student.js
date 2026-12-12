/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · LIVE STUDENT MODE — сторінка учня (join.html)
   Не містить змісту уроку й відповідей: усе приходить від учителя
   (підписані повідомлення), дії учня — зашифровані. Учень не може
   сам перейти до наступного етапу.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.LESSON_CONFIG || {}, K = window.AKLive, P = window.AKPlanner;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = new URLSearchParams(location.search);
const Net = K.makeNet(CFG, 'ak-l37');
const box = document.getElementById('stuBody');
let room = (qs.get('room') || '').replace(/\D/g, '').slice(0, 6), key = (qs.get('k') || '').replace(/[^0-9a-f]/gi, '').toLowerCase().slice(0, 20);
let trust = null, lastTs = 0, st = null, me = null, dh = null, aes = null, myPub = null, myFp = '', sent = {}, msg = '', ui = {}, kicked = false;
try { me = JSON.parse(sessionStorage.getItem('l37me-' + room) || 'null'); } catch (e) { /* */ }
const led = s => { document.getElementById('stuLed').className = 'led ' + (s === 'live' || s === 'local' ? 'on' : s === 'off' ? 'bad' : 'warn'); document.getElementById('stuConn').textContent = K.STATUS[s] || s; if (s === 'live' || s === 'local') { Net.send({ t: 'hello' }); if (me) { sent.claimed = false; } } };

function form(err) {
  box.innerHTML = `<div class="card"><div class="kick">Lesson 37 · Live Student Mode</div><div class="h-1">☀️ The Boring Saturday Challenge</div>${err ? `<p class="warnbox mt">${esc(err)}</p>` : ''}
    <label class="small mt" style="display:block">Session code<input type="text" id="jRoom" inputmode="numeric" value="${esc(room)}" placeholder="1234" style="width:100%;padding:.7rem;border-radius:12px;border:1px solid var(--line2);background:rgba(255,249,242,.08);font-size:1.3rem"></label>
    ${key ? '' : '<label class="small mt" style="display:block">Teacher key (6 characters on the teacher’s screen)<input type="text" id="jKey" maxlength="6" placeholder="A1B2C3" style="width:100%;padding:.7rem;border-radius:12px;border:1px solid var(--line2);background:rgba(255,249,242,.08);font-size:1.3rem"></label>'}
    <button class="btn big pri mt2" id="jGo" style="width:100%">Join ▶</button></div>`;
  document.getElementById('jGo').onclick = () => { room = (document.getElementById('jRoom').value || '').replace(/\D/g, ''); const jk = document.getElementById('jKey'); if (jk) key = (jk.value || '').trim().toLowerCase(); if (!room || !key) { form('Enter the session code and the teacher key.'); return; } try { me = JSON.parse(sessionStorage.getItem('l37me-' + room) || 'null'); } catch (e) { /* */ } connect(); };
}
async function verify(m) {
  try { if (m.t !== 'sig' || !m.pk || !m.sig) return null; const fp = await K.fpOf(m.pk); if (key.length >= 20 ? fp !== key : !fp.startsWith(key)) return null;
    if (!trust) trust = await K.importPub(m.pk, K.ECDSA, ['verify']);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, trust, K.unb64(m.sig), K.enc(m.body))) return null;
    const o = JSON.parse(m.body); if (o.ts < lastTs - 5000) return null; lastTs = Math.max(lastTs, o.ts); return o; } catch (e) { return null; }
}
async function act(obj) { if (!aes) return; const env = await K.seal(aes, obj); Net.send({ t: 'act', spk: myPub, env }); }
async function myKeys() {
  let j = null; try { j = JSON.parse(sessionStorage.getItem('l37dev') || 'null'); } catch (e) { /* */ }
  if (j) { try { dh = await crypto.subtle.importKey('jwk', j.priv, K.ECDH, false, ['deriveKey']); myPub = j.pub; myFp = await K.fpOf(myPub); return; } catch (e) { /* */ } }
  const kp = await crypto.subtle.generateKey(K.ECDH, true, ['deriveKey']); dh = kp.privateKey;
  const pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  myPub = { x: pub.x, y: pub.y }; myFp = await K.fpOf(myPub);
  try { sessionStorage.setItem('l37dev', JSON.stringify({ pub: myPub, priv })); } catch (e) { /* */ }
}
async function connect() {
  if (!K.canCrypto()) { box.innerHTML = '<div class="card warnbox">Open this link via https (GitHub Pages).</div>'; return; }
  document.getElementById('stuRoom').textContent = 'Lesson 37 · Session ' + room;
  await myKeys();
  box.innerHTML = '<div class="card">Connecting…</div>';
  await Net.connect({ room, role: 'student', localOnly: !K.configured(CFG), onStatus: led, onEvent: async m => {
    if (!m.from || m.from.role !== 'teacher') return; const o = await verify(m); if (!o) return;
    if (o.t === 'end') { st = null; box.innerHTML = '<div class="card c"><div style="font-size:3rem">🌇</div><p class="h-1">The session has ended. Thank you!</p><p class="sup">Time flies when you’re having fun.</p></div>'; return; }
    if (o.t === 'state') {
      const prev = st && st.screen && st.screen.id; st = o;
      if (!aes && o.tpk) aes = await K.derive(dh, await K.importPub(o.tpk, K.ECDH, []));
      if (me && !sent.claimed) { sent.claimed = true; act({ a: 'claim', sid: me.sid }); }
      if (prev !== o.screen.id) ui = {};
      render();
    }
    if (o.t === 'priv' && aes && o.to === myFp) { let p; try { p = await K.unseal(aes, o.env); } catch (e) { return; }
      if (p.t === 'claim') { if (p.ok) { me = { sid: p.sid, name: p.name }; try { sessionStorage.setItem('l37me-' + room, JSON.stringify(me)); } catch (e) { /* */ } msg = ''; } else { me = null; msg = p.msg; } render(); }
      if (p.t === 'kick') { kicked = true; me = null; try { sessionStorage.removeItem('l37me-' + room); } catch (e) { /* */ } box.innerHTML = '<div class="card c"><p class="h-1">The teacher removed this device from the session.</p></div>'; } }
  } });
  Net.send({ t: 'hello' }); setInterval(() => Net.send({ t: 'hello' }), 12000); render();
}

/* ── вигляд ── */
function render() {
  if (kicked) return;
  const ae = document.activeElement; if (ae && box.contains(ae) && /TEXTAREA|INPUT/.test(ae.tagName)) return;
  if (!st) { box.innerHTML = '<div class="card"><p>Connecting to the teacher…</p><p class="small">If nothing happens, check the session code and the teacher key.</p></div>'; return; }
  let h = `<div class="card tight"><div class="row nw"><div class="grow"><div class="kick">${esc(st.screen.ch)}</div><b>${esc(st.screen.t)}</b></div>${st.clock ? `<span class="chip">🕒 ${esc(st.clock)}</span>` : ''}<span class="chip">😴 ${st.boredom}%</span></div>
    ${me ? `<div class="small mt0">You are <b style="color:var(--yellow)">${esc(me.name)}</b></div>` : ''}</div>`;
  if (!me) {
    h += `<div class="card"><div class="h-1" style="font-size:1.6rem">Who are you?</div>${msg ? `<p class="warnbox mt">${esc(msg)}</p>` : ''}<div class="stu-opts mt">${st.cls.map(c => `<button data-claim="${c.id}" ${c.claimed ? 'disabled' : ''}>👤 ${esc(c.name)}${c.claimed ? ' · taken' : ''}</button>`).join('')}</div></div>`;
    box.innerHTML = h; bind(); return;
  }
  if (st.lines && st.lines.length) h += `<div class="col">${st.lines.map(l => `<div class="stu-line ${l.rd === me.sid ? 'mine' : ''}"><b>${esc(l.who)}:</b> ${esc(l.t)}${l.rdName ? ` <span class="tiny" style="color:#555">📢 ${esc(l.rdName)}</span>` : ''}${l.rd === me.sid ? '<div class="small" style="color:#C0561E;font-weight:800">🎙 Your line — read it aloud!</div>' : ''}</div>`).join('')}</div>`;
  if (st.words) h += `<div class="card"><div class="kick">New expressions</div><div class="col mt0">${st.words.map(w => `<div><b>${esc(w.icon)} ${esc(w.w)}</b><div class="small">${esc(w.simple)}</div></div>`).join('')}</div></div>`;
  (st.votes || []).forEach(v => {
    const my = sent['v' + v.key];
    h += `<div class="card"><div class="kick">${v.quiz ? 'Quiz · your answer' : 'Vote · one vote each'}</div><p class="h-q" style="font-size:1.35rem">${esc(v.q)}</p>
      <div class="stu-opts mt0">${v.opts.map(o => `<button class="${my === o.id ? 'sel' : ''}" data-vote="${esc(o.id)}" data-key="${esc(v.key)}" ${v.closed ? 'disabled' : ''}>${esc(o.t)}${v.res ? ` <span class="chip" style="margin-left:auto">${v.res[o.id] || 0}</span>` : ''}</button>`).join('')}</div>
      ${v.closed ? '<p class="small mt0">Voting is closed.</p>' : my ? '<p class="small mt0">✓ Sent — you can change it until voting closes.</p>' : ''}</div>`;
  });
  const t = st.task;
  if (t) {
    const mine = t.sid === me.sid, owner = (st.cls.find(c => c.id === t.sid) || {}).name || 'another student', s = sent['t' + t.id];
    if (!mine) h += `<div class="card"><div class="kick">🎧 ${esc(owner)}’s turn</div><p class="lead">${esc(t.q || '')}</p><p class="small">Listen and be ready to help.</p></div>`;
    else {
      h += `<div class="card" style="border-color:var(--yellow)"><div class="kick">⭐ Your turn!</div><p class="h-q" style="font-size:1.4rem">${t.who ? `<b>${esc(t.who)}:</b> ` : ''}${esc(t.q || '')}</p>`;
      if (t.o) h += `<div class="stu-opts mt0">${t.o.map((o, j) => `<button class="${s === String(o.i) ? 'sel' : ''}" data-ans="${esc(o.i)}" ${t.res === 'right' || t.locked ? 'disabled' : ''}>${t.f === 'mcq' ? '<b>' + 'ABC'[j] + '</b> ' : ''}${esc(o.t)}</button>`).join('')}</div>`;
      else if (t.f === 'gap') h += `${t.bank ? `<div class="wordbank mt0">${t.bank.map(w => `<button data-ans="${esc(w)}" class="${s === w ? 'sel' : ''}" ${t.res === 'right' || t.locked ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>` : ''}<div class="typein mt0"><input type="text" id="ansTxt" placeholder="…or type the missing words"><button class="btn pri" data-anstxt="1">Send</button></div>`;
      else if (t.f === 'speak') h += `<div class="kick mt0">Try to use</div><div class="use mt0">${(t.use || []).map(u => `<span>${esc(u)}</span>`).join('')}</div><button class="btn sm mt" data-tog="sup">🧩 Speaking support</button>${ui.sup ? `<div class="row mt0">${(t.sup || []).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}<button class="btn y mt" data-ans="ready" ${s ? 'disabled' : ''}>✋ I’m ready to answer</button>`;
      else if (t.f === 'q') h += `<button class="btn sm" data-tog="sup">🧩 Speaking support</button>${ui.sup ? `<div class="row mt0">${(t.sup || []).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}`;
      if (t.res === 'right') h += '<div class="okbox mt">✓ Correct! Well done.</div>'; else if (t.res === 'wrong') h += '<div class="warnbox mt">Not quite — try again!</div>'; else if (s != null) h += '<p class="small mt">✓ Sent to the teacher</p>';
      h += `<p class="small mt">🎙 Say your answer aloud too!</p></div>`;
    }
  }
  if (st.team) {
    const tm = st.team.teams.find(x => x.members.includes(me.sid));
    if (!tm) h += '<div class="card">You are not in a team yet — wait for your teacher.</div>';
    else {
      const timer = st.team.timer ? Math.floor(st.team.timer.left / 60) + ':' + String(st.team.timer.left % 60).padStart(2, '0') + (st.team.timer.running ? '' : ' ⏸') : null;
      h += `<div class="card tight"><b>${esc(tm.name)}</b> · ${tm.members.map(id => esc((st.cls.find(c => c.id === id) || {}).name || '')).join(', ')}${st.team.canEdit ? '' : ' <span class="tiny">· the planner opens when your teacher says so</span>'}</div>`;
      h += `<div id="plBox">${P.render({ slots: st.team.slots, budget: st.team.budget, team: tm.name, plan: tm.plan, confirmed: tm.confirmed, timer, help: st.team.help, example: st.team.example, vocab: st.team.vocab, ui, readonly: !st.team.canEdit })}</div>`;
    }
  }
  if (st.booked) h += `<div class="card c"><div class="booked" style="font-size:2rem">${esc(st.booked.text)}</div><p class="lead">🏆 ${st.booked.winners.map(esc).join(' & ')}</p></div>`;
  if (st.done) h += `<div class="card c"><div class="h-1 grad">${esc(st.done.big)}</div><p class="lead">${esc(st.done.q)}</p><p class="small">Answer in the Zoom chat.</p></div>`;
  if (!h.includes('stu-line') && !(st.votes || []).length && !st.task && !st.team && !st.booked && !st.done && !st.words) h += `<div class="card c"><div style="font-size:2.6rem">👀</div><p class="h-q" style="font-size:1.3rem">Look at the shared screen.</p></div>`;
  box.innerHTML = h; bind();
}
function bind() {
  box.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { act({ a: 'claim', sid: b.dataset.claim }); b.textContent = 'Checking…'; });
  box.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { sent['v' + b.dataset.key] = b.dataset.vote; act({ a: 'vote', key: b.dataset.key, v: b.dataset.vote }); render(); });
  box.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { const t = st.task; let v = b.dataset.ans; if (t.f === 'mcq') v = +v; sent['t' + t.id] = String(b.dataset.ans); act({ a: 'answer', st: t.st, id: t.id, v }); render(); });
  box.querySelectorAll('[data-anstxt]').forEach(b => b.onclick = () => { const t = st.task, val = (document.getElementById('ansTxt').value || '').trim(); if (!val) return; sent['t' + t.id] = val; act({ a: 'answer', st: t.st, id: t.id, v: val }); document.activeElement.blur(); render(); });
  box.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => { ui[b.dataset.tog] = !ui[b.dataset.tog]; render(); });
  box.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => {
    const a = b.dataset.pa;
    if (a === 'help' || a === 'voc' || a === 'ex') { ui[a] = !ui[a]; render(); return; }
    if (a === 'pick') act({ a: 'plan', k: 'pick', slot: b.dataset.slot, act: b.dataset.act });
    else if (a === 'reset' || a === 'confirm' || a === 'edit') act({ a: 'plan', k: a });
    b.style.opacity = '.6';
  });
}
if (room && key) connect(); else form();
})();
