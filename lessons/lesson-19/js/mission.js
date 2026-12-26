/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · СТОРІНКА КОМАНДИ для Zoom Breakout Rooms
   mission.html?team=1&card=late&min=4&roles=1
   Без імен учнів і без зразків відповідей. Нотатки лишаються лише в цьому браузері.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L19, M = L.mission;
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s)), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search), team = (q.get('team') || '').replace(/\D/g, '').slice(0, 2), roles = q.get('roles') === '1';
let c = M.cards.find(x => x.id === q.get('card')) || null, tab = '', total = Math.round(Math.max(1, Math.min(30, +q.get('min') || 4)) * 60), left = total, run = null, end = 0;
const key = () => 'l19-mission:' + (team || '-') + ':' + c.id, load = () => { try { return JSON.parse(localStorage.getItem(key()) || '{}') || {}; } catch (e) { return {}; } };
const mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 2800); };
function pick() { $('#mp').innerHTML = `<h1>${esc(M.title)}</h1><p class="lead">Which mission card did your team get?</p><div class="mpick">${M.cards.map(x => `<button class="mcard" data-c="${x.id}"><div><b>${esc(x.t)}</b><p>${esc(x.s)}</p></div></button>`).join('')}</div>`; $$('[data-c]').forEach(b => { b.onclick = () => { c = M.cards.find(x => x.id === b.dataset.c); draw(); }; }); }
const tick = () => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#tv').textContent = mm(left); $('#tb').style.width = 100 * left / total + '%'; if (!left) { clearInterval(run); run = null; toast('Time’s up. Get ready to present!'); $('#tgo').textContent = 'Start'; } };
const extra = () => tab === 'u' ? `<div class="phr big">${M.useful.map(x => `<span>${esc(x)}</span>`).join('')}</div>`
  : tab === 'p' ? `<div class="rvbox hint"><div class="tplx">${M.template.map(x => `<p>${esc(x)}</p>`).join('')}</div></div>`
  : tab === 'r' ? `<div class="rvbox hint"><p><b>${esc(L.cast[c.say[0]].name)}:</b> “${esc(c.say[1])}”</p><p>→ ${esc(L.cast[c.say[0]].name)} said that… <span class="muted">(I → he / she · am → was · will → would · can → could)</span></p></div>`
  : tab === 'v' ? `<div class="chips">${L.words.map(w => `<span class="chip" title="${esc(w.def)}">${esc(w.w)}</span>`).join('')}</div>` : '';
function draw() {
  if (!c) return pick(); const n = load();
  $('#mp').innerHTML = `<header class="mp-h"><h1>${esc(M.title)}</h1><b class="tk-name">${team ? 'Team ' + esc(team) : 'Your team'}</b></header>
    <div class="mcard big"><div><b>${esc(c.t)}</b><p>${esc(c.s)}</p><p class="mc-q">${esc(c.q)}</p></div></div>
    <div class="tbig"><div class="tface"><span class="tl">Preparation</span><b id="tv">${mm(left)}</b><i><em id="tb" style="width:${100 * left / total}%"></em></i></div><div class="tbtns"><button class="btn pri" id="tgo">${run ? 'Pause' : left < total && left ? 'Resume' : 'Start'}</button><button class="btn ghost" id="trs">Reset</button><button class="btn ghost" id="tad">+30 s</button></div></div>
    <ol class="qs">${M.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    ${roles ? `<p class="roles">${M.roles.map(r => `<span><em>${esc(r[0])}</em> ${esc(r[1])}</span>`).join('')}</p>` : ''}
    <div class="mp-n">${[['a1', 'Advice 1'], ['a2', 'Advice 2'], ['rep', 'Leo / Mia said that…']].map(([k, l]) => `<label class="lab">${l}<textarea data-k="${k}" rows="2" maxlength="500" placeholder="Notes are optional">${esc(n[k] || '')}</textarea></label>`).join('')}</div>
    <div class="row wrap">${[['u', 'Useful expressions'], ['r', 'Reported speech help'], ['p', 'Presentation plan'], ['v', 'Vocabulary']].map(([k, t]) => `<button class="rv ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}<button class="btn ok sm" id="cp">Ready to present · copy notes</button></div>${extra()}`;
  $$('[data-t]').forEach(b => { b.onclick = () => { tab = tab === b.dataset.t ? '' : b.dataset.t; draw(); }; });
  $$('[data-k]').forEach(t => { t.oninput = () => { const v = load(); v[t.dataset.k] = t.value; try { localStorage.setItem(key(), JSON.stringify(v)); } catch (e) { /* */ } }; });
  $('#tgo').onclick = () => { if (run) { clearInterval(run); run = null; } else if (left) { end = Date.now() + left * 1000; run = setInterval(tick, 500); } draw(); };
  $('#trs').onclick = () => { clearInterval(run); run = null; left = total; draw(); };
  $('#tad').onclick = () => { left += 30; end += 30000; total = Math.max(total, left); draw(); };
  $('#cp').onclick = () => { const v = load(), t = `Team ${team || '?'} — ${c.t}\nAdvice 1: ${(v.a1 || '').trim() || '—'}\nAdvice 2: ${(v.a2 || '').trim() || '—'}\nReported: ${(v.rep || '').trim() || '—'}`; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied. Paste it in the Zoom chat — you are ready!')).catch(() => window.prompt('Copy your notes:', t)); };
}
draw();
})();
