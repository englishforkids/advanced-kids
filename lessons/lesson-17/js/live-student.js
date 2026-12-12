/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · STUDENT INTERACTION MODE — сторінка учня (join.html)
   Не містить змісту уроку й відповідей: усе приходить від учителя
   (підписані повідомлення), приватне — зашифроване.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.LESSON_CONFIG || {}, K = window.AKLive;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = new URLSearchParams(location.search);
const Net = K.makeNet(CFG, 'ak-l17');
const box = document.getElementById('stuBody');
let room = (qs.get('room') || '').replace(/\D/g, '').slice(0, 6), key = (qs.get('k') || '').replace(/[^0-9a-f]/gi, '').toLowerCase().slice(0, 20);
let trust = null, lastTs = 0, st = null, me = null, dh = null, aes = null, myPub = null, myFp = '', alias = null, sent = {}, msg = '';
try { me = JSON.parse(sessionStorage.getItem('l17me-' + room) || 'null'); } catch (e) { /* */ }
const led = s => { document.getElementById('stuLed').className = 'led ' + (s === 'live' || s === 'local' ? 'on' : s === 'off' ? 'bad' : 'warn'); document.getElementById('stuConn').textContent = K.STATUS[s] || s; };

function form(err) {
  box.innerHTML = `<div class="panel"><div class="kick">Lesson 17 · Join the lesson</div><div class="h-l">📱 Who’s Controlling the Scroll?</div>${err ? `<p class="warn mt">${esc(err)}</p>` : ''}
    <label class="small mt" style="display:block">Room code<input type="text" id="jRoom" inputmode="numeric" value="${esc(room)}" placeholder="1234"></label>
    ${key ? '' : '<label class="small mt" style="display:block">Teacher key (6 characters on the teacher’s screen)<input type="text" id="jKey" maxlength="6" placeholder="A1B2C3"></label>'}
    <button class="btn big pri mt2" id="jGo" style="width:100%">Join ▶</button></div>`;
  document.getElementById('jGo').onclick = () => { room = (document.getElementById('jRoom').value || '').replace(/\D/g, ''); const jk = document.getElementById('jKey'); if (jk) key = (jk.value || '').trim().toLowerCase(); if (!room || !key) { form('Enter the room code and the teacher key.'); return; } try { me = JSON.parse(sessionStorage.getItem('l17me-' + room) || 'null'); } catch (e) { /* */ } connect(); };
}
async function verify(m) {
  try { if (m.t !== 'sig' || !m.pk || !m.sig) return null; const fp = await K.fpOf(m.pk); if (key.length >= 20 ? fp !== key : !fp.startsWith(key)) return null;
    if (!trust) trust = await K.importPub(m.pk, K.ECDSA, ['verify']);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, trust, K.unb64(m.sig), K.enc(m.body))) return null;
    const o = JSON.parse(m.body); if (o.ts < lastTs - 5000) return null; lastTs = Math.max(lastTs, o.ts); return o; } catch (e) { return null; }
}
async function act(obj) { if (!aes) return; const env = await K.seal(aes, obj); Net.send({ t: 'act', spk: myPub, env }); }
async function myKeys() {
  /* стабільний ключ пристрою: після оновлення сторінки вчитель впізнає учня */
  let j = null; try { j = JSON.parse(sessionStorage.getItem('l17dev') || 'null'); } catch (e) { /* */ }
  if (j) { try { dh = await crypto.subtle.importKey('jwk', j.priv, K.ECDH, false, ['deriveKey']); myPub = j.pub; myFp = await K.fpOf(myPub); return; } catch (e) { /* */ } }
  const kp = await crypto.subtle.generateKey(K.ECDH, true, ['deriveKey']); dh = kp.privateKey;
  const pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  myPub = { x: pub.x, y: pub.y }; myFp = await K.fpOf(myPub);
  try { sessionStorage.setItem('l17dev', JSON.stringify({ pub: myPub, priv })); } catch (e) { /* */ }
}
async function connect() {
  if (!K.canCrypto()) { box.innerHTML = '<div class="panel warn">Open this link via https (GitHub Pages).</div>'; return; }
  document.getElementById('stuRoom').textContent = 'Room ' + room;
  await myKeys();
  box.innerHTML = '<div class="panel">Connecting…</div>';
  await Net.connect({ room, role: 'student', localOnly: !K.configured(CFG), onStatus: led, onEvent: async m => {
    if (!m.from || m.from.role !== 'teacher') return; const o = await verify(m); if (!o) return;
    if (o.t === 'end') { st = null; box.innerHTML = '<div class="panel c"><div style="font-size:3rem">📵</div><p class="h-m">The teacher closed the room. Thank you!</p></div>'; return; }
    if (o.t === 'state') {
      const prevView = st && st.screen && st.screen.id; st = o;
      if (!aes && o.tpk) aes = await K.derive(dh, await K.importPub(o.tpk, K.ECDH, []));
      if (me && !sent.claimed) { sent.claimed = true; act({ a: 'claim', sid: me.sid }); }
      render();
    }
    if (o.t === 'priv' && aes && o.to === myFp) { let p; try { p = await K.unseal(aes, o.env); } catch (e) { return; }
      if (p.t === 'claim') { if (p.ok) { me = { sid: p.sid, name: p.name, av: p.av }; try { sessionStorage.setItem('l17me-' + room, JSON.stringify(me)); } catch (e) { /* */ } msg = ''; } else { me = null; msg = p.msg; } render(); }
      if (p.t === 'alias') { alias = p; render(); } }
  } });
  Net.send({ t: 'hello' }); setInterval(() => Net.send({ t: 'hello' }), 12000); render();
}
const line = l => `<div class="sline ${me && l.rd === me.sid ? 'myline' : ''}"><b>${esc(l.who)}:</b> ${esc(l.t)}${l.rdName ? ` <span class="tiny">📢 ${esc(l.rdName)}</span>` : ''}${me && l.rd === me.sid ? '<div class="tiny">🎙 Your line — read it aloud!</div>' : ''}</div>`;
function render() {
  const ae = document.activeElement; if (ae && box.contains(ae) && /TEXTAREA|INPUT/.test(ae.tagName)) return;
  if (!st) { box.innerHTML = '<div class="panel"><p>Connecting to the teacher…</p><p class="small">If nothing happens, check the room code and the teacher key.</p></div>'; return; }
  let h = `<div class="panel tight shdr"><div class="kick">${esc(st.screen.ch)}</div><b>${esc(st.screen.t)}</b>${me ? `<div class="row0 mt0"><span class="pav">${esc(me.av || '🙂')}</span><span class="small">You are <b>${esc(me.name)}</b></span><span class="grow"></span><span class="chip" title="Who is in control?">🛡 Mia ${st.ctl}%</span></div>` : ''}</div>`;
  if (!me) { h += `<div class="panel"><div class="h-m">Who are you?</div>${msg ? `<p class="warn mt">${esc(msg)}</p>` : ''}<div class="opts mt">${st.cls.map(c => `<button class="opt" data-claim="${c.id}" ${c.claimed ? 'disabled' : ''}>${esc(c.av)} ${esc(c.name)}${c.claimed ? ' · taken' : ''}</button>`).join('')}</div></div>`; box.innerHTML = h; bind(); return; }
  if (st.lines && st.lines.length) h += `<div class="panel tight slines">${st.lines.slice(-4).map(line).join('')}</div>`;
  if (st.nextReader && st.nextReader === me.sid) h += `<div class="panel tight nextme">📢 Get ready — <b>you read the next line!</b></div>`;
  if (st.ask) { const mine = st.ask.who.includes(me.sid), names = st.ask.who.map(id => (st.cls.find(c => c.id === id) || {}).name).filter(Boolean);
    h += `<div class="panel ${mine ? 'mine' : ''}"><div class="kick">${mine ? '🎙 Your turn to answer!' : names.length ? '🎙 ' + esc(names.join(' & ')) + ' answer' + (names.length > 1 ? '' : 's') : 'Question'}</div><p class="h-m">${esc(st.ask.q)}</p>${st.ask.hint ? `<p class="small">💬 ${esc(st.ask.hint)}</p>` : ''}${st.ask.ans ? `<div class="ans mt">${esc(st.ask.ans)}</div>` : ''}</div>`; }
  if (st.board) h += `<div class="panel"><div class="kick">Match the phrase with its meaning</div>${st.board.items.map(it => `<div class="sline"><b>${it.n}.</b> ${esc(it.ctx)}${st.board.rev ? `<div class="small">→ <b>${esc(it.w)}</b> = ${esc(it.k)} · 🇺🇦 ${esc(it.ua)}</div>` : ''}</div>`).join('')}
    <div class="mt">${st.board.means.map(m => `<div class="small"><b>${esc(m.L)}</b> — ${esc(m.t)}</div>`).join('')}</div>${st.board.rev ? '' : '<p class="small mt">Say your answer: “1 is …”</p>'}</div>`;
  if (st.ending) h += `<div class="panel c"><div class="kick">${esc(st.ending.title)}</div><p>${esc(st.ending.msg[0])}</p><div class="h-l">${esc(st.ending.msg[1])}</div></div>`;
  const v = st.view || {};
  if (v.kind === 'task') {
    const t = v.task, mine = t.sid === me.sid, owner = (st.cls.find(c => c.id === t.sid) || {}).name || 'another player';
    if (mine) {
      const s = sent['t' + t.id];
      h += `<div class="panel mine"><div class="kick">Your task${t.from ? ' · ' + esc(t.from) + '’s old post' : ''}</div><p class="h-m">${esc(t.q)}</p>${t.s ? `<p class="lead">${esc(t.s)}</p>` : ''}${t.starter ? `<div class="starter">💬 ${esc(t.starter)}</div>` : ''}
        ${t.o ? `<div class="opts mt">${t.o.map((o, j) => `<button class="opt ${s === String(o.i) ? 'sel' : ''}" data-ans="${o.i}">${t.f === 'mcq' ? '<b>' + 'ABCD'[j] + '</b> ' : ''}${esc(o.t)}</button>`).join('')}</div>`
          : `<textarea class="mt" id="ansTxt" rows="2" placeholder="Type your answer (optional — you can also say it)"></textarea><button class="btn pri mt" data-anstxt="1">Send</button>`}
        ${s != null ? '<p class="small mt">✓ Sent to the teacher</p>' : ''}<p class="small mt">Say your answer aloud too! 🎙</p></div>`;
    } else h += `<div class="panel"><div class="kick">🎧 ${esc(owner)}’s turn</div><p>${esc(t.q)}</p>${t.s ? `<p class="small">${esc(t.s)}</p>` : ''}<p class="small">Listen and be ready to help.</p></div>`;
  }
  if (st.vote) {
    const vt = st.vote, my = sent['v' + vt.key];
    h += `<div class="panel"><div class="kick">${vt.quiz ? 'Kahoot · your answer' : 'Vote · one vote'}</div><p class="h-m">${esc(vt.q)}</p>
      <div class="opts mt">${vt.opts.map(o => `<button class="opt ${my === o.id ? 'sel' : ''}" data-vote="${esc(o.id)}" data-key="${esc(vt.key)}" ${vt.closed ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}</div>
      ${vt.closed ? '<p class="small mt">Voting is closed.</p>' : my ? '<p class="small mt">✓ Sent — you can change it until voting closes.</p>' : ''}</div>`;
  }
  if (v.kind === 'team') {
    const t = v.teams.find(x => x.members.includes(me.sid)), P = v.plan;
    if (!t) h += '<div class="panel">You are not in a group yet — wait for your teacher.</div>';
    else {
      const mates = t.members.map(id => (st.cls.find(c => c.id === id) || {}).name).filter(Boolean).join(', ');
      h += `<div class="panel ${v.presenting === t.id ? 'mine' : ''}"><div class="row0"><b class="grow">${esc(t.name)}</b>${v.timer ? `<span class="chip">⏱ ${Math.floor(v.timer.left / 60)}:${String(v.timer.left % 60).padStart(2, '0')}${v.timer.running ? '' : ' ⏸'}</span>` : ''}<span class="chip">${t.decided.filter(Boolean).length}/${P.decide.length}</span></div>
        <p class="small mt0">${esc(mates)}</p>${v.presenting === t.id ? `<p class="h-m">🎤 Your turn! “${esc(P.present)}”</p>` : ''}
        <div class="small mt"><b>Mia has:</b> ${P.has.map(esc).join(' · ')}</div><p class="lead"><b>${esc(P.task)}</b></p>
        ${P.decide.map((d, i) => `<div class="row0 mt0"><span class="grow">${t.decided[i] ? '✅' : '◻️'} ${esc(d)}</span>${v.canDecide && !t.decided[i] ? `<button class="btn xs" data-decide="${i}">Decided</button>` : ''}</div>`).join('')}
        <p class="small mt">⭐ ${esc(P.rule)}</p><div class="gramhelp">${P.lang.map(g => `<span>${esc(g)}</span>`).join('')}</div>
        <p class="tiny mt">No writing required. Everyone speaks.</p></div>`;
    }
  }
  if (v.kind === 'alias') h += v.explainer === me.sid && alias ? `<div class="panel c"><div class="kick">Explain this phrase — don’t say it, don’t translate it!</div><div class="h-xl" style="font-size:2.4rem;margin:.6rem 0">${esc(alias.w || '—')}</div><p class="small">${esc(alias.d || '')}</p></div>` : '<div class="panel c"><p class="h-m">Listen and guess the word! 🎙</p></div>';
  if (v.kind === 'look' && !st.vote && !(st.lines && st.lines.length) && !st.ask && !st.board && !st.ending) h += `<div class="panel c"><div style="font-size:2.6rem">👀</div><p class="h-m">Look at the shared screen.</p></div>`;
  h += `<div class="row0 reacts">${['👏', '🔥', '😂', '😱', '💡', '📵'].map(e => `<button class="btn sm ghost" data-re="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div>`;
  box.innerHTML = h; bind();
}
function bind() {
  box.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { act({ a: 'claim', sid: b.dataset.claim }); b.textContent = 'Checking…'; });
  box.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { const t = st.view.task; const v = t.f === 'tf' ? +b.dataset.ans : +b.dataset.ans; sent['t' + t.id] = b.dataset.ans; act({ a: 'answer', id: t.id, v }); render(); });
  box.querySelectorAll('[data-anstxt]').forEach(b => b.onclick = () => { const t = st.view.task, val = (document.getElementById('ansTxt').value || '').trim(); if (!val) return; sent['t' + t.id] = val; act({ a: 'answer', id: t.id, v: val }); document.activeElement.blur(); render(); });
  box.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { sent['v' + b.dataset.key] = b.dataset.vote; act({ a: 'vote', key: b.dataset.key, v: b.dataset.vote }); render(); });
  box.querySelectorAll('[data-decide]').forEach(b => b.onclick = () => { act({ a: 'decide', i: +b.dataset.decide }); b.textContent = 'Sent…'; });
  box.querySelectorAll('[data-re]').forEach(b => b.onclick = () => act({ a: 'react', e: b.dataset.re }));
}
if (room && key) connect(); else form();
})();
