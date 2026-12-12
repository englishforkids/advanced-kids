/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · SATURDAY PLANNER — спільний компонент
   Працює в трьох місцях: урок (вчитель), planner.html (окреме посилання
   для Zoom Breakout Rooms), join.html (Live Student Mode, спільний план команди).
   Логіка бюджету: Spent = Morning + Afternoon + Evening; Remaining = 100 − Spent.
   Новий вибір у категорії замінює попередній; повторне натискання — без змін.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SLOT_IDS = ['morning', 'afternoon', 'evening'];

function find(slots, slotId, actId) { const s = slots.find(x => x.id === slotId); return s ? s.acts.find(a => a.id === actId) || null : null; }
function calc(plan, slots, budget) {
  budget = budget || 100; plan = plan || {};
  const items = SLOT_IDS.map(id => ({ slot: slots.find(s => s.id === id), act: find(slots, id, plan[id]) }));
  const spent = items.reduce((n, x) => n + (x.act ? x.act.c : 0), 0);
  const complete = items.every(x => x.act);
  return { items, spent, remaining: budget - spent, over: Math.max(0, spent - budget), complete, canConfirm: complete && spent <= budget, budget };
}
/* новий вибір замінює попередній у тій самій категорії (без подвійного списання) */
function pick(plan, slotId, actId) { const p = Object.assign({}, plan || {}); if (SLOT_IDS.includes(slotId)) p[slotId] = actId; return p; }

const coin = '<span class="coin" aria-hidden="true">c</span>';
function render(o) {
  /* o: { slots, budget, team, plan, confirmed, timer:{text}, readonly, help:{...}, example:[...], vocab:[{w,simple}], ui:{help,voc,ex}, canEdit } */
  const r = calc(o.plan, o.slots, o.budget), ui = o.ui || {};
  if (o.confirmed && !ui.editing) return summary(o, r);
  return `<div class="pl">
    <div class="col" style="gap:.8rem">
      <div class="row"><div class="grow"><div class="kick">Saturday Planner · Get moving → Get creative → Recharge</div><h2 class="h-1">${esc(o.team || 'Our team')}</h2></div>
        ${o.timer ? `<span class="chip y" style="font-size:1.2rem">⏱ <span data-tmirror>${esc(o.timer)}</span></span>` : ''}</div>
      <div class="pl-slots">${o.slots.map(s => `<section class="pl-slot" aria-label="${esc(s.name)}"><h4>${s.icon} ${esc(s.name)} <small>— ${esc(s.goal)}</small></h4>
        <div class="pl-acts">${s.acts.map(a => `<button class="pl-act ${o.plan && o.plan[s.id] === a.id ? 'sel' : ''}" data-pa="pick" data-slot="${s.id}" data-act="${a.id}" ${o.readonly ? 'disabled' : ''} aria-pressed="${!!(o.plan && o.plan[s.id] === a.id)}">
          <span class="e" aria-hidden="true">${a.icon}</span><b>${esc(a.t)}</b><span class="pr">${a.c ? a.c + ' ' + coin : 'FREE'}</span></button>`).join('')}</div></section>`).join('')}</div>
      <div class="row"><button class="btn sm ${ui.help ? 'y' : ''}" data-pa="help">🆘 NEED HELP?</button><button class="btn sm ${ui.voc ? 'y' : ''}" data-pa="voc">📖 Vocabulary help</button><button class="btn sm ${ui.ex ? 'y' : ''}" data-pa="ex">💬 Example conversation</button></div>
      ${ui.help ? `<div class="card light rv"><div class="helpgrid">${Object.entries(o.help || {}).map(([h, l]) => `<div><h5>${esc(h)}</h5><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div>` : ''}
      ${ui.voc ? `<div class="card light rv"><div class="helpgrid">${(o.vocab || []).map(v => `<div><b>${esc(v.w)}</b><div class="tiny">${esc(v.simple)}</div></div>`).join('')}</div></div>` : ''}
      ${ui.ex ? `<div class="card light rv"><div class="kick">Example conversation</div><div class="col mt0" style="gap:.25rem">${(o.example || []).map(([w, t]) => `<div><b>Student ${esc(w)}:</b> ${esc(t)}</div>`).join('')}</div></div>` : ''}
    </div>
    <aside class="pl-sum" aria-live="polite">
      <div class="kick">Selected plan</div>
      <div class="bud"><div><b>${r.budget}</b><span>Total budget</span></div><div><b>${r.spent}</b><span>Spent coins</span></div><div class="${r.over ? 'over' : ''}"><b>${r.remaining}</b><span>Remaining</span></div></div>
      ${r.items.map(x => `<div class="line"><span class="s">${esc(x.slot.name)}</span><span class="grow">${x.act ? x.act.icon + ' ' + esc(x.act.t) : '<i style="opacity:.55">not chosen yet</i>'}</span><b>${x.act ? (x.act.c ? x.act.c : 'free') : ''}</b></div>`).join('')}
      ${r.over ? `<div class="overmsg">Oops! You’re over budget.<br>You need to save ${r.over} coins.<br>Change one activity!</div>` : r.complete ? '<div class="okbox" style="color:var(--navy)">✓ Ready! You don’t have to spend all your coins.</div>' : `<div class="tiny">Choose one activity for each part of the day.</div>`}
      ${o.readonly ? '' : `<button class="btn pri" data-pa="confirm" ${r.canConfirm ? '' : 'disabled'} style="width:100%">✅ CONFIRM OUR SATURDAY</button>
      <div class="row"><button class="btn sm" data-pa="reset">↺ Reset plan</button>${o.copy ? '<button class="btn sm" data-pa="copy">📋 Copy plan</button>' : ''}</div>`}
      <div class="tiny">Use at least two new expressions. Everyone speaks!</div>
    </aside></div>`;
}
function summary(o, r) {
  return `<div class="col" style="align-items:center;gap:1rem;width:100%">${card(o.team, o.plan, o.slots, o.budget)}
    <div class="row" style="justify-content:center">${o.readonly ? '' : '<button class="btn" data-pa="edit">✎ Edit plan</button>'}${o.copy ? '<button class="btn y" data-pa="copy">📋 Copy plan text (for the Zoom chat)</button>' : ''}</div>
    <p class="sup c">Get ready to present: everyone speaks · use at least two new expressions.</p></div>`;
}
function card(team, plan, slots, budget, extra) {
  const r = calc(plan, slots, budget);
  return `<div class="plancard ${extra && extra.win ? 'win' : ''}" style="width:min(640px,100%)"><div class="row"><h3 class="grow">${esc(team || '')}</h3>${extra && extra.badge ? extra.badge : ''}</div>
    ${r.items.map(x => `<div class="pr"><span class="s">${esc(x.slot.name)}</span><span>${x.act ? x.act.icon + ' ' + esc(x.act.t) : '—'}</span><b>${x.act ? x.act.c + ' coins' : ''}</b></div>`).join('')}
    <div class="tot"><span>Total: ${r.spent}/${r.budget} coins</span><span>Remaining: ${r.remaining} coins</span></div>${extra && extra.foot ? extra.foot : ''}</div>`;
}
/* текст плану для чату Zoom + машинний рядок для імпорту */
function text(team, plan, slots, budget) {
  const r = calc(plan, slots, budget);
  const lines = [String(team || 'Our team').toUpperCase(), ''];
  r.items.forEach(x => lines.push(`${x.slot.name[0] + x.slot.name.slice(1).toLowerCase()}: ${x.act ? x.act.t + ' — ' + x.act.c + ' coins' : '—'}`));
  lines.push('', `Total: ${r.spent}/${r.budget} coins`, `Remaining: ${r.remaining} coins`);
  lines.push('#L37PLAN ' + JSON.stringify({ t: team, p: plan }));
  return lines.join('\n');
}
function parse(str, slots) {
  if (!str) return null;
  const m = /#L37PLAN\s+(\{.*\})/.exec(str);
  if (m) { try { const o = JSON.parse(m[1]); const plan = {}; SLOT_IDS.forEach(id => { if (o.p && find(slots, id, o.p[id])) plan[id] = o.p[id]; }); return { team: String(o.t || '').slice(0, 40), plan }; } catch (e) { /* */ } }
  /* резерв: за назвами активностей у тексті */
  const plan = {}; const low = str.toLowerCase();
  slots.forEach(s => { const hit = s.acts.filter(a => low.includes(a.t.toLowerCase())).sort((a, b) => b.t.length - a.t.length)[0]; if (hit) plan[s.id] = hit.id; });
  const first = str.split('\n').map(x => x.trim()).find(Boolean) || '';
  return Object.keys(plan).length ? { team: first.length < 40 && !/:/.test(first) ? first : '', plan } : null;
}
window.AKPlanner = { calc, pick, render, card, text, parse, SLOT_IDS };
})();
