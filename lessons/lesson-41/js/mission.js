/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · СТОРІНКА КОМАНДИ для Zoom Breakout Rooms
   mission.html?team=1&char=leo&size=2&min=4
   Без імен учнів, відповідей і зразків. Нотатки лишаються лише в цьому браузері.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L41, M = L.mission, IM = window.L41_CONFIG.MEDIA.images;
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s)), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search), team = (q.get('team') || '').replace(/\D/g, '').slice(0, 2);
let c = M.chars.find(x => x.id === q.get('char')) || null, tab = '', total = Math.round(Math.max(1, Math.min(30, +q.get('min') || 4)) * 60), left = total, run = null, end = 0;
const key = () => 'l41-mission:' + (team || '-') + ':' + c.id, load = () => { try { return JSON.parse(localStorage.getItem(key()) || '{}') || {}; } catch (e) { return {}; } };
const mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 2800); };
const pic = id => `<img class="ph" src="${IM[id].src}" alt="${esc(IM[id].alt)}" onerror="this.remove()">`;
function pick() { $('#mp').innerHTML = `<h1>Who will you help?</h1><div class="chars">${M.chars.map(x => `<article class="chr"><button class="chr-i" data-c="${x.id}">${pic(x.id)}<span><b>${L.cast[x.id].name}</b><em>${esc(x.t)}</em></span></button><p>${esc(x.p)}</p></article>`).join('')}</div>`; $$('[data-c]').forEach(b => { b.onclick = () => { c = M.chars.find(x => x.id === b.dataset.c); draw(); }; }); }
const tick = () => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#tv').textContent = mm(left); $('#tb').style.width = 100 * left / total + '%'; if (!left) { clearInterval(run); run = null; toast('Time’s up. Get ready to present!'); $('#tgo').textContent = 'Start'; } };
const extra = () => tab === 'v' ? `<div class="chips">${L.words.map(w => `<span class="chip" title="${esc(w.rdef)}">${esc(w.w)}</span>`).join('')}</div>` : tab === 'u' ? `<div class="gh">${L.useful.map(u => `<div><h3>${esc(u[0])}</h3>${u[1].map(x => `<p>${esc(x)}</p>`).join('')}</div>`).join('')}</div>` : tab === 'p' ? `<div class="rvbox hint"><div class="tplx">${M.template.map(x => `<p>${esc(x)}</p>`).join('')}</div></div>` : '';
function draw() {
  if (!c) return pick(); const n = load();
  $('#mp').innerHTML = `<header class="mp-h"><h1>${esc(M.title)}</h1><b class="tk-name">${team ? 'Team ' + esc(team) : 'Your team'}</b></header>
    <div class="mp-c"><figure>${pic(c.id)}</figure><div><h2>${L.cast[c.id].name} — ${esc(c.t)}</h2><dl class="facts"><div><dt>Interests</dt><dd>${c.i.map(x => `<span>${esc(x)}</span>`).join('')}</dd></div><div><dt>Values</dt><dd>${c.v.map(x => `<span class="v">${esc(x)}</span>`).join('')}</dd></div></dl><p class="lead">${esc(c.p)} <b>${esc(c.m)}</b></p></div></div>
    <div class="tbig"><div class="tface"><span class="tl">Preparation</span><b id="tv">${mm(left)}</b><i><em id="tb" style="width:${100 * left / total}%"></em></i></div><div class="tbtns"><button class="btn pri" id="tgo">${run ? 'Pause' : left < total && left ? 'Resume' : 'Start'}</button><button class="btn ghost" id="trs">Reset</button><button class="btn ghost" id="tad">+30 s</button></div></div>
    <div class="plans">${M.plan.map(x => `<article class="plan p-${x.k}"><header><b>${x.t}</b><em>${esc(x.s)}</em></header><p class="big">${esc(x.q)}</p><p class="st">${esc(x.st)}</p><textarea data-k="${x.k}" rows="2" maxlength="600" placeholder="Notes are optional" aria-label="${x.t}">${esc(n[x.k] || '')}</textarea></article>`).join('')}</div>
    <p class="chal"><span><b>Language Challenge</b> ${esc(M.challenge)}</span></p>
    <div class="row wrap">${[['v', 'Vocabulary'], ['u', 'Useful Language'], ['p', 'Presentation plan']].map(([k, t]) => `<button class="rv ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}<button class="btn ghost sm" id="cp">Copy Team Plan</button></div>${extra()}`;
  $$('[data-t]').forEach(b => { b.onclick = () => { tab = tab === b.dataset.t ? '' : b.dataset.t; draw(); }; });
  $$('[data-k]').forEach(t => { t.oninput = () => { const v = load(); v[t.dataset.k] = t.value; try { localStorage.setItem(key(), JSON.stringify(v)); } catch (e) { /* */ } }; });
  $('#tgo').onclick = () => { if (run) { clearInterval(run); run = null; } else if (left) { end = Date.now() + left * 1000; run = setInterval(tick, 500); } draw(); };
  $('#trs').onclick = () => { clearInterval(run); run = null; left = total; draw(); };
  $('#tad').onclick = () => { left += 30; end += 30000; total = Math.max(total, left); draw(); };
  $('#cp').onclick = () => { const v = load(), t = `Team ${team || '?'} — ${L.cast[c.id].name}\n` + M.plan.map(x => `${x.t}: ${(v[x.k] || '').trim() || '—'}`).join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied. Paste it in the Zoom chat.')).catch(() => window.prompt('Copy your team plan:', t)); };
}
draw();
})();
