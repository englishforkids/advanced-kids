/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · СТОРІНКА МІСІЇ ДЛЯ ZOOM BREAKOUT ROOMS
   mission.html?team=A&photo=inventor&size=2
   Без імен учнів, без відповідей і зразків. Нотатки зберігаються лише
   в цьому браузері (localStorage) і нікуди не надсилаються.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const M = window.L39M.mission, V = window.L39M.vocab, MEDIA = window.L39_CONFIG.MEDIA;
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = new URLSearchParams(location.search);
const team = (qs.get('team') || '').replace(/[^A-J]/g, '').slice(0, 1);
const size = Math.max(1, Math.min(6, parseInt(qs.get('size') || '2', 10) || 2));
let photo = M.photos.find(p => p.id === qs.get('photo')) || null;
let tab = 'mission', left = (size === 1 ? 3 : 3) * 60, total = left, run = null;
const notesKey = 'l39-mission-notes:' + (team || '-') + ':' + (photo ? photo.id : '-');

function img(id) {
  const m = MEDIA.images[id];
  const fb = `<div class="fb" role="img" aria-label="${esc(m ? m.alt : id)}"><span class="fbk">FLOW · PHOTO DESK</span><p>${esc(m ? m.scene : id)}</p></div>`;
  if (!m) return fb;
  return `<img src="${esc(m.src)}" alt="${esc(m.alt)}" onerror="this.outerHTML=this.dataset.fb" data-fb="${esc(fb)}">`;
}
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function toast(t) { const d = document.createElement('div'); d.className = 'toast ok'; d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 2600); }

function pickScreen() {
  $('#mp').innerHTML = `<header class="mp-top"><h1 class="mast"><span>FLOW</span><small>MAGAZINE</small></h1><span class="kick">The 60-Second Article</span></header>
    <h2 class="mp-sit">Which photo did your team get?</h2><div class="pgrid">${M.photos.map(p => `<button class="pcard" style="border:0;text-align:left;color:inherit" data-p="${p.id}">${img(p.img)}<span style="display:block;padding:10px 12px"><b>${esc(p.title)}</b></span></button>`).join('')}</div>`;
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { photo = M.photos.find(p => p.id === b.dataset.p); draw(); });
}
function body() {
  if (tab === 'mission') return `<ol class="reqs sm">${M.reqs.map((r, i) => `<li><i>${i + 1}</i><span>${esc(i === 5 && size === 1 ? 'Present your story in 30–45 seconds.' : i === 6 && size === 1 ? 'Speak clearly — it’s your own story!' : r)}</span></li>`).join('')}</ol><p class="note">${esc(M.note)}</p>`;
  if (tab === 'questions') return `<ol class="gq">${M.guiding.map(q => `<li>${esc(q)}</li>`).join('')}</ol>`;
  if (tab === 'vocab') return `<div class="vtab" style="grid-template-columns:1fr">${V.map(v => `<details class="vrow"><summary><b>${esc(v.w)}</b></summary><div class="vd" style="padding-left:16px"><p>${esc(v.def)}</p><p class="ex">“${esc(v.ex)}”</p></div></details>`).join('')}</div>`;
  if (tab === 'grammar') return `<div class="gh"><div><b class="ga">ACTIVE · -ing</b>${M.grammarHelp.active.map(x => `<span>${esc(x)}</span>`).join('')}</div><div><b class="gp">PASSIVE · V3</b>${M.grammarHelp.passive.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>
    <p class="muted sm">Active: the person DOES the action → -ing. Passive: something RECEIVES the action → V3.</p>`;
  return `${size > 1 ? `<div class="roles">${M.roles.map(r => `<div class="role"><b>${esc(r.r)}</b><span>${esc(r.d)}</span></div>`).join('')}</div>` : ''}<span class="kick">Optional sentence starters</span><div class="chips">${M.starters.map(x => `<span class="chip st">${esc(x)}</span>`).join('')}</div>`;
}
function draw() {
  if (!photo) return pickScreen();
  const tabs = [['mission', 'Mission'], ['questions', 'Guiding questions'], ['vocab', 'Vocabulary'], ['grammar', 'Grammar'], ['roles', size > 1 ? 'Roles' : 'Starters']];
  let notes = ''; try { notes = localStorage.getItem(notesKey) || ''; } catch (e) { /* */ }
  $('#mp').innerHTML = `<header class="mp-top"><h1 class="mast"><span>FLOW</span><small>MAGAZINE</small></h1><div><span class="kick">${esc(M.title)}</span><div class="mp-team">${team ? 'Team ' + esc(team) : 'Your team'}</div></div></header>
    <div class="mp-grid"><div><figure class="mp-ph">${img(photo.img)}<figcaption>${esc(photo.title)}</figcaption></figure><p class="mp-sit">${esc(photo.situation)}</p><p class="lead" style="font-size:1.1em">${esc(M.instruction)}</p></div>
      <div class="mp-side"><div class="tbig"><div class="tface"><span class="tl">Preparation</span><b id="tv">${mmss(left)}</b><i><em id="tb" style="width:${100 * left / total}%"></em></i></div>
        <div class="tbtns"><button class="btn pri" id="tgo">${run ? 'Pause' : (left < total && left > 0 ? 'Resume' : 'Start')}</button><button class="btn ghost" id="trs">Reset</button><button class="btn ghost" id="tad">+1 min</button></div></div>
        <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-t="${k}">${esc(l)}</button>`).join('')}</div>
        <div class="tabbody">${body()}</div>
        <label class="lab notes">Notes (optional · only on this device)<textarea id="notes" rows="3" placeholder="Title? Key ideas? Who says what?">${esc(notes)}</textarea></label>
        <div class="row wrap"><button class="btn ghost sm" id="copy">Copy instructions</button></div></div></div>`;
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  $('#tgo').onclick = () => { if (run) { clearInterval(run); run = null; } else if (left > 0) { run = setInterval(tick, 1000); } draw(); };
  $('#trs').onclick = () => { clearInterval(run); run = null; left = total; draw(); };
  $('#tad').onclick = () => { left += 60; total = Math.max(total, left); draw(); };
  $('#notes').oninput = e => { try { localStorage.setItem(notesKey, e.target.value.slice(0, 600)); } catch (x) { /* */ } };
  $('#copy').onclick = () => {
    const t = [`FLOW MAGAZINE — ${M.title}${team ? ' · Team ' + team : ''}`, `Photo: ${photo.title} — ${photo.situation}`, '', M.instruction, ...M.reqs.map((r, i) => `${i + 1}. ${r}`), '', M.note].join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied ✓')).catch(() => toast('Select the text and copy it manually'));
  };
}
function tick() {
  left = Math.max(0, left - 1);
  const v = $('#tv'), b = $('#tb'); if (v) v.textContent = mmss(left); if (b) b.style.width = (100 * left / total) + '%';
  if (!left) { clearInterval(run); run = null; toast('Time’s up — get ready to present!'); const tb = $('.tbig'); if (tb) tb.classList.add('zero'); const g = $('#tgo'); if (g) g.textContent = 'Start'; }
}
draw();
})();
