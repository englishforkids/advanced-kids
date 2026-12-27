/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · СТОРІНКА КОМАНДИ для Zoom Breakout Rooms
   mission.html?team=1&card=game&size=2&min=4
   Без імен учнів і зразків відповідей. Нотатки лишаються лише в цьому браузері.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L42, M = L.mission, IM = window.L42_CONFIG.MEDIA.images, GF = { ing: 'V-ing', v3: 'V3', hav: 'Having + V3' };
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s)), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => esc(s).replace(/\[\[(ing|v3|hav)(?:\.\w+)?:(.+?)\]\]/g, '<span class="g g-$1">$2</span>'), tag = g => `<span class="ft ft-${g}">${GF[g]}</span>`;
const q = new URLSearchParams(location.search), team = (q.get('team') || '').replace(/\D/g, '').slice(0, 2), size = Math.max(1, Math.min(6, +q.get('size') || 3));
let c = M.cards.find(x => x.id === q.get('card')) || null, tab = '', total = Math.round(Math.max(1, Math.min(30, +q.get('min') || 4)) * 60), left = total, run = null, end = 0;
const key = () => 'l42-mission:' + (team || '-') + ':' + c.id, load = () => { try { return JSON.parse(localStorage.getItem(key()) || '{}') || {}; } catch (e) { return {}; } }, store = v => { try { localStorage.setItem(key(), JSON.stringify(v)); } catch (e) { /* */ } };
const mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 2800); };
const pic = id => `<img class="ph" src="${IM[id].src}" alt="${esc(IM[id].alt)}" onerror="this.remove()">`;
const role = i => size === 1 ? [['You', 'All three sentences and the final decision']] : size === 2 ? [['Student 1', 'V-ing and V3; checks the subjects'], ['Student 2', 'Having + V3 and the final decision']] : M.roles.slice(0, Math.min(4, size)).map((r, j) => [r[0], size > 3 && j === 2 ? 'presents the Having + V3 sentence' : r[1]]);
function pick() { $('#mp').innerHTML = `<h1>Choose your Career Card</h1><div class="careers">${M.cards.map(x => `<article class="career"><button class="ca-i" data-c="${x.id}">${pic(x.img)}<span><b>${esc(x.job)}</b><em>${x.n}, ${x.age}</em></span></button></article>`).join('')}</div>`; $$('[data-c]').forEach(b => { b.onclick = () => { c = M.cards.find(x => x.id === b.dataset.c); draw(); }; }); }
const tick = () => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#tv').textContent = mm(left); $('#tb').style.width = 100 * left / total + '%'; if (!left) { clearInterval(run); run = null; toast('Time’s up. Get ready to present!'); $('#tgo').textContent = 'Start'; } };
const extra = () => tab === 'v' ? `<div class="chips">${L.words.map(w => `<span class="chip ${c.v.includes(w.id) ? 'hot' : ''}">${esc(w.w)} <em>${esc(w.def)}</em></span>`).join('')}</div>` : tab === 'g' ? `<div class="sheet3">${L.sheet.map(x => `<article class="sh sh-${x.g}">${tag(x.g)}<b>${esc(x.m)}</b><p class="big">${fmt(x.ex)}</p><em>${esc(x.x)}</em></article>`).join('')}</div><p class="goldl"><span><b>Golden Rule</b> ${esc(L.subject.rule)}</span></p>` : '';
function draw() {
  if (!c) return pick(); const n = load(), ev = { m: c.m, a: c.a, e: c.e };
  $('#mp').innerHTML = `<header class="mp-h"><h1>${esc(M.title)}</h1><b class="tk-name">${team ? 'Team ' + esc(team) : 'Your team'}</b></header>
    <div class="mp-c"><figure>${pic(c.img)}</figure><div><h2>${esc(c.job)}</h2><p class="lead"><b>${c.n}, ${c.age}.</b> ${esc(c.intro)}</p><div class="roles">${role().map(r => `<span><b>${esc(r[0])}</b> <em>${esc(r[1])}</em></span>`).join('')}</div></div></div>
    <div class="tbig"><div class="tface"><span class="tl">Preparation</span><b id="tv">${mm(left)}</b><i><em id="tb" style="width:${100 * left / total}%"></em></i></div><div class="tbtns"><button class="btn pri" id="tgo">${run ? 'Pause' : left < total && left ? 'Resume' : 'Start'}</button><button class="btn ghost" id="trs">Reset</button><button class="btn ghost" id="tad">+30 s</button></div></div>
    <p class="lead">Make one sentence from each pair. Say it aloud; writing is optional.</p>
    <div class="day3">${M.parts.map(p => `<article class="dayc d-${p.g}"><header><b>${p.t}</b>${tag(p.g)}</header>${ev[p.k].map(x => `<p>${esc(x)}</p>`).join('')}<textarea data-k="${p.k}" rows="2" maxlength="600" placeholder="Notes are optional" aria-label="${p.t}">${esc(n[p.k] || '')}</textarea></article>`).join('')}</div>
    <div class="fd"><b>${esc(c.q)}</b><div class="row wrap">${M.decision.map((x, i) => `<button class="btn ${n.d === i ? 'pri' : 'ghost'} sm" data-d="${i}">${esc(x)}</button>`).join('')}<input class="inp" data-k="w" value="${esc(n.w || '')}" placeholder="Why?" maxlength="600" aria-label="Why?"></div></div>
    <div class="row wrap">${[['v', 'Vocabulary'], ['g', 'Grammar Reference']].map(([k, t]) => `<button class="rv ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}<button class="btn ghost sm" id="cp">Copy Team Notes</button></div>${extra()}`;
  $$('[data-t]').forEach(b => { b.onclick = () => { tab = tab === b.dataset.t ? '' : b.dataset.t; draw(); }; });
  $$('[data-k]').forEach(t => { t.oninput = () => { const v = load(); v[t.dataset.k] = t.value; store(v); }; });
  $$('[data-d]').forEach(b => { b.onclick = () => { const v = load(); v.d = v.d === +b.dataset.d ? null : +b.dataset.d; store(v); draw(); }; });
  $('#tgo').onclick = () => { if (run) { clearInterval(run); run = null; } else if (left) { end = Date.now() + left * 1000; run = setInterval(tick, 500); } draw(); };
  $('#trs').onclick = () => { clearInterval(run); run = null; left = total; draw(); };
  $('#tad').onclick = () => { left += 30; end += 30000; total = Math.max(total, left); draw(); };
  $('#cp').onclick = () => { const v = load(), t = `Team ${team || '?'}: ${c.job}, ${c.n}\n` + M.parts.map(p => `${p.t} (${p.f}): ${(v[p.k] || '').trim() || '—'}`).join('\n') + `\nFinal decision: ${v.d != null ? M.decision[v.d] : '—'}\nWhy: ${(v.w || '').trim() || '—'}`; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied. Paste it in the Zoom chat.')).catch(() => window.prompt('Copy your team notes:', t)); };
}
draw();
})();
