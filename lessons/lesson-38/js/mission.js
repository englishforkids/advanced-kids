/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · СТОРІНКА МІСІЇ ДЛЯ BREAKOUT-КІМНАТ (mission.html)
   Лише фото, інструкції, мовні вимоги, підказки, словник і таймер.
   Без офіційних історій, нотаток вчителя й даних інших команд.
   ?m=<photo id>&t=<team letter>&n=<team size>&p=<prep minutes>[&print=1]
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const CFG = window.L38_CONFIG, M = window.L38M;
const q = new URLSearchParams(location.search);
const allowed = M.photos.map(p => p.id);
const photo = allowed.includes(q.get('m')) ? q.get('m') : 'pool-party';
const team = /^[A-J]$/.test(q.get('t') || '') ? q.get('t') : '';
const size = Math.max(1, Math.min(6, parseInt(q.get('n'), 10) || 0)) || 0;
const prep = Math.max(1, Math.min(10, parseInt(q.get('p'), 10) || M.prepMin));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const meta = CFG.MEDIA.images[photo];
const isPool = photo === 'pool-party';
const roles = size ? M.roles[Math.min(4, size)].concat(size > 4 ? Array(size - 4).fill('Add one funny detail to the story.') : []) : [];
let left = prep * 60, run = null;
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

document.title = 'The Photo Challenge — Mission' + (team ? ' · Team ' + team : '');
document.getElementById('app').innerHTML = `
  <header><span class="kick"><b>38</b>THE PHOTO CHALLENGE · FINAL ROUND</span><h1>${esc(M.title)}</h1><p class="sub">${esc(M.subtitle)}${team ? ` · <b>TEAM ${team}</b>` : ''}</p></header>
  <main>
    <figure class="mph"><img src="${esc(meta.src)}" alt="${esc(meta.alt)}"></figure>
    <section class="mp">
      <p class="lead">${M.lead.map(esc).join('<br>')}</p>
      <ol class="steps">${M.steps.map(s => `<li><b>${esc(s.t)}</b><span>${s.q.map(esc).join(' ')}</span></li>`).join('')}</ol>
      <p class="final">★ ${esc(M.final)}</p>
      <p class="note">${esc(M.note)}</p>
      <h2>LANGUAGE CHALLENGE <small>for the whole team</small></h2>
      <div class="reqs">${M.req.map(r => `<label class="req ${r.c}"><input type="checkbox"><span><b>${esc(r.t)}</b><em>${esc(r.ex)}</em></span></label>`).join('')}</div>
      ${roles.length ? `<h2>WHO SAYS WHAT?</h2><ol class="roles">${roles.map((r, i) => `<li><b>Speaker ${i + 1}</b> ${esc(r)}</li>`).join('')}</ol>` : ''}
      <div class="timer"><b id="tv">${mmss(left)}</b><button id="tb">Start ${prep}-minute timer</button><button id="tr">Reset</button></div>
      <div class="btns"><button id="hb">GIVE US A HINT</button><button id="sb">Sentence starters</button><button id="vb">Lesson 37 words</button><button id="ub">UA</button></div>
      <div id="out" aria-live="polite"></div>
    </section>
  </main>
  <footer>Everyone speaks · about 1 minute to present · ${prep} minutes to prepare</footer>`;
const mimg = document.querySelector('.mph img');
mimg.addEventListener('error', () => { mimg.parentNode.innerHTML = `<div class="fb"><p>${esc(meta.scene)}</p></div>`; });
const out = document.getElementById('out');
const show = html => { out.innerHTML = html; };
document.getElementById('hb').onclick = () => { const list = isPool ? M.hints : M.hintsAlt; show(`<p class="hint">💡 ${esc(list[Math.floor(Math.random() * list.length)])}</p>`); };
document.getElementById('sb').onclick = () => show(`<h3>DESCRIBE THE PHOTO</h3><p class="chips">${(isPool ? M.describe : M.describeAlt).map(x => `<span>${esc(x)}</span>`).join('')}</p><h3>CREATE YOUR STORY</h3><p class="chips">${M.story.map(x => `<span>${esc(x)}</span>`).join('')}</p>`);
document.getElementById('vb').onclick = () => show(`<h3>LESSON 37 · FLOW &amp; FUN</h3>${M.vocab.map(v => `<p class="w"><b>${esc(v.w)}</b> — ${esc(v.en)} <i>${esc(v.ex)}</i></p>`).join('')}`);
document.getElementById('ub').onclick = () => show(`<p lang="uk">${esc(M.leadUa)}</p>${M.steps.map((s, i) => `<p lang="uk">${i + 1}. ${esc(s.ua)}</p>`).join('')}<p lang="uk">${esc(M.finalUa)} ${esc(M.noteUa)}</p>${M.req.map(r => `<p lang="uk">• ${esc(r.ua)}</p>`).join('')}<p lang="uk">${esc(M.reqNoteUa)}</p>`);
const tv = document.getElementById('tv'), tb = document.getElementById('tb');
tb.onclick = () => { if (run) { clearInterval(run); run = null; tb.textContent = 'Resume'; return; }
  run = setInterval(() => { left = Math.max(0, left - 1); tv.textContent = mmss(left); tv.classList.toggle('warn', left <= 30); if (!left) { clearInterval(run); run = null; tb.textContent = 'Time’s up — get ready to present!'; } }, 1000); tb.textContent = 'Pause'; };
document.getElementById('tr').onclick = () => { clearInterval(run); run = null; left = prep * 60; tv.textContent = mmss(left); tv.classList.remove('warn'); tb.textContent = `Start ${prep}-minute timer`; };
if (q.get('print') === '1') { const im = document.querySelector('.mph img'); const go = () => setTimeout(() => window.print(), 300); if (im && !im.complete) { im.addEventListener('load', go); im.addEventListener('error', go); } else go(); }
})();
