/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · STUDENT LIVE MODE — сторінка учня (join.html)
   Не містить змісту уроку й відповідей: усе приходить від учителя
   (підписані повідомлення), приватне — зашифроване.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.LESSON_CONFIG || {}, K = window.AKLive;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = new URLSearchParams(location.search);
const Net = K.makeNet(CFG, 'ak-l36');
const box = document.getElementById('stuBody');
let room = (qs.get('room') || '').replace(/\D/g, '').slice(0, 6), key = (qs.get('k') || '').replace(/[^0-9a-f]/gi, '').toLowerCase().slice(0, 20);
let trust = null, lastTs = 0, st = null, me = null, dh = null, aes = null, myPub = null, myFp = '', alias = null, sent = {}, msg = '', sitIdx = 0, help = {};
try { me = JSON.parse(sessionStorage.getItem('l36me-' + room) || 'null'); } catch (e) { /* */ }
const led = s => { document.getElementById('stuLed').className = 'led ' + (s === 'live' || s === 'local' ? 'on' : s === 'off' ? 'bad' : 'warn'); document.getElementById('stuConn').textContent = K.STATUS[s] || s; };

function form(err) {
  box.innerHTML = `<div class="panel"><div class="kick">Lesson 36 · Student Live Mode</div><div class="h-l">🎮 The Game That Became Real</div>${err ? `<p class="warn mt">${esc(err)}</p>` : ''}
    <label class="small mt" style="display:block">Room code<input type="text" id="jRoom" inputmode="numeric" value="${esc(room)}" placeholder="1234"></label>
    ${key ? '' : '<label class="small mt" style="display:block">Teacher key (6 characters on the teacher’s screen)<input type="text" id="jKey" maxlength="6" placeholder="A1B2C3"></label>'}
    <button class="btn big pri mt2" id="jGo" style="width:100%">Join ▶</button></div>`;
  document.getElementById('jGo').onclick = () => { room = (document.getElementById('jRoom').value || '').replace(/\D/g, ''); const jk = document.getElementById('jKey'); if (jk) key = (jk.value || '').trim().toLowerCase(); if (!room || !key) { form('Enter the room code and the teacher key.'); return; } try { me = JSON.parse(sessionStorage.getItem('l36me-' + room) || 'null'); } catch (e) { /* */ } connect(); };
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
  let j = null; try { j = JSON.parse(sessionStorage.getItem('l36dev') || 'null'); } catch (e) { /* */ }
  if (j) { try { dh = await crypto.subtle.importKey('jwk', j.priv, K.ECDH, false, ['deriveKey']); myPub = j.pub; myFp = await K.fpOf(myPub); return; } catch (e) { /* */ } }
  const kp = await crypto.subtle.generateKey(K.ECDH, true, ['deriveKey']); dh = kp.privateKey;
  const pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  myPub = { x: pub.x, y: pub.y }; myFp = await K.fpOf(myPub);
  try { sessionStorage.setItem('l36dev', JSON.stringify({ pub: myPub, priv })); } catch (e) { /* */ }
}
async function connect() {
  if (!K.canCrypto()) { box.innerHTML = '<div class="panel warn">Open this link via https (GitHub Pages).</div>'; return; }
  document.getElementById('stuRoom').textContent = 'Room ' + room;
  await myKeys();
  box.innerHTML = '<div class="panel">Connecting…</div>';
  await Net.connect({ room, role: 'student', localOnly: !K.configured(CFG), onStatus: led, onEvent: async m => {
    if (!m.from || m.from.role !== 'teacher') return; const o = await verify(m); if (!o) return;
    if (o.t === 'end') { st = null; box.innerHTML = '<div class="panel c"><div style="font-size:3rem">🏁</div><p class="h-m">The teacher closed the room. Thank you, player!</p></div>'; return; }
    if (o.t === 'state') {
      const prevView = st && st.screen && st.screen.id; st = o;
      if (!aes && o.tpk) aes = await K.derive(dh, await K.importPub(o.tpk, K.ECDH, []));
      if (me && !sent.claimed) { sent.claimed = true; act({ a: 'claim', sid: me.sid }); }
      if (prevView !== o.screen.id) { help = {}; }
      render();
    }
    if (o.t === 'priv' && aes && o.to === myFp) { let p; try { p = await K.unseal(aes, o.env); } catch (e) { return; }
      if (p.t === 'claim') { if (p.ok) { me = { sid: p.sid, name: p.name, tag: p.tag, av: p.av }; try { sessionStorage.setItem('l36me-' + room, JSON.stringify(me)); } catch (e) { /* */ } msg = ''; } else { me = null; msg = p.msg; } render(); }
      if (p.t === 'alias') { alias = p; render(); } }
  } });
  Net.send({ t: 'hello' }); setInterval(() => Net.send({ t: 'hello' }), 12000); render();
}
const line = l => `<div class="sline ${me && l.rd === me.sid ? 'myline' : ''}"><b>${esc(l.who)}:</b> ${esc(l.t)}${l.rdTag ? ` <span class="tiny">📢 @${esc(l.rdTag)}</span>` : ''}${me && l.rd === me.sid ? '<div class="tiny">🎙 Your line — read it aloud!</div>' : ''}</div>`;
function render() {
  const ae = document.activeElement; if (ae && box.contains(ae) && /TEXTAREA|INPUT/.test(ae.tagName)) return;
  if (!st) { box.innerHTML = '<div class="panel"><p>Connecting to the teacher…</p><p class="small">If nothing happens, check the room code and the teacher key.</p></div>'; return; }
  let h = `<div class="panel tight shdr"><div class="kick">${esc(st.screen.ch)}</div><b>${esc(st.screen.t)}</b>${me ? `<div class="row0 mt0"><span class="pav">${esc(me.av || '🎮')}</span><span class="small">You are <b>${esc(me.name)}</b> · @${esc(me.tag || '')}</span><span class="grow"></span><span class="chip">LV ${st.lv} · ${st.xp} XP</span></div>` : ''}</div>`;
  if (!me) { h += `<div class="panel"><div class="h-m">Who are you?</div>${msg ? `<p class="warn mt">${esc(msg)}</p>` : ''}<div class="opts mt">${st.cls.map(c => `<button class="opt" data-claim="${c.id}" ${c.claimed ? 'disabled' : ''}>${esc(c.av)} ${esc(c.name)} <span class="tiny">@${esc(c.tag)}</span>${c.claimed ? ' · taken' : ''}</button>`).join('')}</div></div>`; box.innerHTML = h; bind(); return; }
  if (st.lines && st.lines.length) h += `<div class="panel tight slines">${st.lines.slice(-4).map(line).join('')}</div>`;
  if (st.nextReader && st.nextReader === me.sid) h += `<div class="panel tight nextme">📢 Get ready — <b>you read the next line!</b></div>`;
  if (st.event) h += `<div class="panel"><div class="kick">${esc(st.event.icon)} ${esc(st.event.loc)}</div><div class="h-m">${esc(st.event.title)}</div><p>${esc(st.event.text)}</p></div>`;
  if (st.ending) h += `<div class="panel c"><div class="kick">Ending</div><div class="h-l">${esc(st.ending.title)}</div>${st.ending.feats.length ? `<p>${st.ending.feats.map(esc).join(' · ')}</p>` : ''}</div>`;
  const v = st.view || {};
  if (v.kind === 'task') {
    const t = v.task, mine = t.sid === me.sid, owner = (st.cls.find(c => c.id === t.sid) || {}).name || 'another player';
    if (t.f === 'feature') h += `<div class="panel"><div class="kick">Game feature ${mine ? '· you lead the discussion!' : '· led by ' + esc(owner)}</div><div class="h-m">${esc(t.icon)} ${esc(t.name)}</div><p>${esc(t.desc)}</p><p><b>${esc(t.q)}</b></p>${mine && t.starter ? `<div class="starter">💬 ${esc(t.starter)}</div>` : ''}</div>`;
    else if (mine) {
      const s = sent['t' + t.id];
      h += `<div class="panel mine"><div class="kick">Your task</div><p class="h-m">${esc(t.q)}</p>${t.s ? `<p class="lead">${esc(t.s)}</p>` : ''}${t.starter ? `<div class="starter">💬 ${esc(t.starter)}</div>` : ''}
        ${t.o ? `<div class="opts mt">${t.o.map((o, j) => `<button class="opt ${s === String(o.i) ? 'sel' : ''}" data-ans="${o.i}">${t.f === 'mcq' ? '<b>' + 'ABCD'[j] + '</b> ' : ''}${esc(o.t)}</button>`).join('')}</div>`
          : `<textarea class="mt" id="ansTxt" rows="2" placeholder="Type your answer (optional — you can also say it)"></textarea><button class="btn pri mt" data-anstxt="1">Send</button>`}
        ${s != null ? '<p class="small mt">✓ Sent to the teacher</p>' : ''}<p class="small mt">Say your answer aloud too! 🎙</p></div>`;
    } else h += `<div class="panel"><div class="kick">🎧 ${esc(owner)}’s turn</div><p>${esc(t.q)}</p>${t.s ? `<p class="small">${esc(t.s)}</p>` : ''}<p class="small">Listen and be ready to help.</p></div>`;
  }
  if (st.vote) {
    const vt = st.vote, my = sent['v' + vt.key];
    h += `<div class="panel"><div class="kick">${vt.boss ? 'Final Boss · your answer' : 'Private vote · one vote'}</div><p class="h-m">${esc(vt.q)}</p>
      <div class="opts mt">${vt.opts.map(o => `<button class="opt ${my === o.id ? 'sel' : ''}" data-vote="${esc(o.id)}" data-key="${esc(vt.key)}" ${vt.closed ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}</div>
      ${vt.closed ? '<p class="small mt">Voting is closed.</p>' : my ? '<p class="small mt">✓ Sent — you can change it until voting closes.</p>' : ''}</div>`;
  }
  if (v.kind === 'team') {
    const t = v.teams.find(x => x.members.includes(me.sid));
    if (!t) h += '<div class="panel">You are not in a team yet — wait for your teacher.</div>';
    else {
      sitIdx = Math.min(Math.max(0, sitIdx), 2); const s = t.sits[sitIdx];
      h += `<div class="panel"><div class="row0"><b class="grow">${esc(t.name)}</b>${v.timer ? `<span class="chip">⏱ ${Math.floor(v.timer.left / 60)}:${String(v.timer.left % 60).padStart(2, '0')}${v.timer.running ? '' : ' ⏸'}</span>` : ''}<span class="chip ${t.ready ? 'ok' : ''}">${t.decided.filter(Boolean).length}/3</span></div>
        <div class="row0 mt0"><button class="btn sm" data-sit="-1" ${sitIdx ? '' : 'disabled'}>◀</button><span class="grow c small">Situation ${sitIdx + 1}/3</span><button class="btn sm" data-sit="1" ${sitIdx < 2 ? '' : 'disabled'}>▶</button></div>
        <div class="h-m mt">${esc(s.title)} ${t.decided[sitIdx] ? '✓' : ''}</div>${s.text.map(p => `<p>${esc(p)}</p>`).join('')}
        ${s.lists ? s.lists.map(([hh, l]) => `<div class="small"><b>${esc(hh)}:</b> ${l.map(esc).join(' ')}</div>`).join('') : ''}
        <p class="lead"><b>${esc(s.q)}</b></p>${s.opts ? s.opts.map(o => `<div class="small">${esc(o)}</div>`).join('') : ''}${s.optNote ? `<div class="tiny">${esc(s.optNote)}</div>` : ''}
        <div class="row0 mt"><button class="btn xs" data-help="disc">💬 Discussion</button><button class="btn xs" data-help="gram">🧩 Grammar Help</button><button class="btn xs" data-help="voc">📖 Words</button></div>
        ${help.disc ? `<ul class="small">${s.disc.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}${help.gram ? `<div class="gramhelp">${s.gram.map(g => `<span>${esc(g)}</span>`).join('')}</div>` : ''}${help.voc ? `<div class="small">${s.words.map(esc).join(' · ')}</div>` : ''}
        ${v.canDecide ? `<button class="btn pri mt" data-decide="${sitIdx}" style="width:100%" ${t.decided[sitIdx] ? 'disabled' : ''}>${t.decided[sitIdx] ? '✓ Decision made' : '✅ We’ve made our decision'}</button>
          ${t.decided.every(Boolean) ? `<p class="ok-box mt c"><b>CHALLENGE COMPLETE!</b><br>Get ready to share your decisions.</p>` : ''}<button class="btn sm ghost mt" data-ready="1" ${t.ready ? 'disabled' : ''}>${t.ready ? '✓ Team ready' : 'Our team is ready'}</button>` : ''}
        <p class="tiny mt">No writing required. Everyone must speak.</p></div>`;
    }
  }
  if (v.kind === 'alias') h += v.explainer === me.sid && alias ? `<div class="panel c"><div class="kick">Explain this word — don’t say it!</div><div class="h-xl" style="font-size:2.4rem;margin:.6rem 0">${esc(alias.w || '—')}</div><p class="small">${esc(alias.d || '')}</p></div>` : '<div class="panel c"><p class="h-m">Listen and guess the word! 🎙</p></div>';
  if (v.kind === 'look' && !st.vote && !(st.lines && st.lines.length) && !st.event && !st.ending) h += `<div class="panel c"><div style="font-size:2.6rem">👀</div><p class="h-m">Look at the shared screen.</p></div>`;
  h += `<div class="row0 reacts">${['👏', '🔥', '😂', '🎉', '💡', '🎮'].map(e => `<button class="btn sm ghost" data-re="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div>`;
  box.innerHTML = h; bind();
}
function bind() {
  box.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { act({ a: 'claim', sid: b.dataset.claim }); b.textContent = 'Checking…'; });
  box.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { const t = st.view.task; const v = t.f === 'tf' ? +b.dataset.ans : +b.dataset.ans; sent['t' + t.id] = b.dataset.ans; act({ a: 'answer', id: t.id, v }); render(); });
  box.querySelectorAll('[data-anstxt]').forEach(b => b.onclick = () => { const t = st.view.task, val = (document.getElementById('ansTxt').value || '').trim(); if (!val) return; sent['t' + t.id] = val; act({ a: 'answer', id: t.id, v: val }); document.activeElement.blur(); render(); });
  box.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { sent['v' + b.dataset.key] = b.dataset.vote; act({ a: 'vote', key: b.dataset.key, v: b.dataset.vote }); render(); });
  box.querySelectorAll('[data-sit]').forEach(b => b.onclick = () => { sitIdx += +b.dataset.sit; help = {}; render(); });
  box.querySelectorAll('[data-help]').forEach(b => b.onclick = () => { help[b.dataset.help] = !help[b.dataset.help]; render(); });
  box.querySelectorAll('[data-decide]').forEach(b => b.onclick = () => { act({ a: 'decide', i: +b.dataset.decide }); b.textContent = 'Sent…'; });
  box.querySelectorAll('[data-ready]').forEach(b => b.onclick = () => { act({ a: 'ready' }); b.textContent = 'Sent…'; });
  box.querySelectorAll('[data-re]').forEach(b => b.onclick = () => act({ a: 'react', e: b.dataset.re }));
}
if (room && key) connect(); else form();
})();
