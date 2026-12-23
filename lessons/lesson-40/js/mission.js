/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · STUDENT WORKSPACE для Zoom Breakout Rooms
   mission.html?team=1&zone=creative&size=2&min=4
   Без імен учнів, відповідей і зразка. Нотатки лишаються лише в цьому браузері.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const Z = window.L40Z, M = Z.mission, V = window.L40V, IM = window.L40_CONFIG.MEDIA.images;
const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search), team = (q.get('team') || '').replace(/\D/g, '').slice(0, 2), size = Math.max(1, Math.min(12, +q.get('size') || 2));
let zone = Z.zones.find(z => z.id === q.get('zone')) || null, tab = 'q', total = Math.round(Math.max(1, Math.min(30, +q.get('min') || 4)) * 60), left = total, run = null, end = 0;
const key = () => 'l40-mission:' + (team || '-') + ':' + (zone ? zone.id : '-');
const load = () => { try { return localStorage.getItem(key()) || ''; } catch (e) { return ''; } };
const mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function toast(t) { const d = document.createElement('div'); d.className = 'toast ok'; d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 2800); }
const pic = z => `<div class="art" id="zp">${window.LOFT.room(z.id, z.t)}</div>`;
function photo(z) { const m = IM['zone-' + z.id], im = new Image(); im.onload = () => { const e = $('#zp'); if (e) e.innerHTML = `<img class="ph" src="${m.src}" alt="${esc(m.alt)}">`; }; im.src = m.src; }
function pick() { $('#mp').innerHTML = `<h1>Which zone is yours?</h1><div class="zgrid">${Z.zones.map(z => `<div class="zc" style="--zc:${window.LOFT.accent(z.id)}"><button class="zc-b" data-z="${z.id}"><span class="zc-i"><div class="art">${window.LOFT.room(z.id, z.t)}</div></span><span class="zc-t"><b>${esc(z.t)}</b></span><span class="zc-d">${esc(z.d)}</span></button></div>`).join('')}</div>`; document.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { zone = Z.zones.find(z => z.id === b.dataset.z); draw(); }; }); }
const body = () => tab === 'q' ? `<ol class="qs">${M.questions.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="muted">${size === 1 ? 'Speaking only: no slides, no drawings, no long texts. Prepare a 45-second talk.' : esc(M.note)}</p>`
  : tab === 'v' ? `<div class="wv">${zone.words.map(w => { const v = V.byWord(w); return `<div><b>${esc(v.w)}</b><span>${esc(v.def)}</span></div>`; }).join('')}</div>`
  : tab === 'g' ? `<div class="wv">${M.grammar.map(g => `<div><b>${esc(g.k)}</b><span>${esc(g.x)}</span></div>`).join('')}</div><p>Try to use:</p><ul>${M.challenge.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<div class="phr">${M.language.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
const tick = () => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); const t = $('#tv'); if (t) t.textContent = mm(left); const b = $('#tb'); if (b) b.style.width = 100 * left / total + '%'; if (!left) { clearInterval(run); run = null; toast('Time’s up — get ready to present!'); $('.tbig').classList.add('zero'); $('#tgo').textContent = 'Start'; } };
function draw() {
  if (!zone) return pick();
  $('#mp').innerHTML = `<header class="mp-h"><h1>${esc(M.title)}</h1><b>${team ? 'Team ' + esc(team) : 'Your team'}</b></header><div class="wg"><div class="w-l"><div class="w-i">${pic(zone)}</div><h2>${esc(zone.t)}</h2><p>${esc(zone.d)}</p>
      <div class="tbig"><div class="tface"><span class="tl">Preparation</span><b id="tv">${mm(left)}</b><i><em id="tb" style="width:${100 * left / total}%"></em></i></div><div class="tbtns"><button class="btn pri" id="tgo">${run ? 'Pause' : left < total && left ? 'Resume' : 'Start'}</button><button class="btn ghost" id="trs">Reset</button><button class="btn ghost" id="tad">+30 s</button></div></div></div>
    <div class="w-r"><p class="lead">${esc(M.instruction)}</p><div class="seg">${[['q', 'Questions'], ['v', 'Vocabulary'], ['g', 'Grammar'], ['l', 'Useful Language']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div><div class="w-body">${body()}</div>
      <label class="lab">Notes (optional, only on this device)<textarea id="nt" rows="4" placeholder="Our zone is called…">${esc(load())}</textarea></label><button class="btn ghost sm" id="cp">Copy my notes</button></div></div>`;
  photo(zone);
  document.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tab = b.dataset.t; draw(); }; });
  $('#tgo').onclick = () => { if (run) { clearInterval(run); run = null; } else if (left) { end = Date.now() + left * 1000; run = setInterval(tick, 500); } draw(); };
  $('#trs').onclick = () => { clearInterval(run); run = null; left = total; draw(); };
  $('#tad').onclick = () => { left += 30; end += 30000; total = Math.max(total, left); draw(); };
  $('#nt').oninput = e => { try { localStorage.setItem(key(), e.target.value.slice(0, 1200)); } catch (x) { /* */ } };
  $('#cp').onclick = () => { const t = `Team ${team || '?'} · ${zone.t}\n${$('#nt').value}`; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied — paste it in the Zoom chat')).catch(() => { $('#nt').select(); toast('Press Ctrl+C to copy'); }); };
}
draw();
})();
