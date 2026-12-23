/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · Stage 7 · HANGOUT BUILDER
   $10,000 · рівно 3 зони · без дублікатів · бюджет не буває від’ємним.
   Уся логіка — у BUILD (чисті функції, перевіряється тестами).
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L40K;
const { L, ZD, CFG, eng, VIEWS, ACT, $, $$, esc, money, icon, img, revealBtn, revealBox, toast, modal, closeModal, confirmBox, save, rerender, sfx, readerChip } = K;
const { taskShell, speech, ccq } = K.shared;
const S = () => K.S();
const zone = id => ZD.zones.find(z => z.id === id);
const BUILD = {
  MAX: CFG.ZONES_REQUIRED, BUDGET: CFG.BUDGET,
  cost: ids => ids.reduce((a, id) => a + (zone(id) ? zone(id).price : 0), 0),
  left: ids => CFG.BUDGET - BUILD.cost(ids),
  /* null — можна додати; інакше причина простою англійською */
  why: (ids, id) => { if (ids.includes(id)) return null; if (ids.length >= BUILD.MAX) return 'Three zones chosen'; if (zone(id).price > BUILD.left(ids)) return 'Not enough budget'; return null; },
  toggle: (ids, id) => ids.includes(id) ? ids.filter(x => x !== id) : (zone(id) && !BUILD.why(ids, id) ? ids.concat(id) : ids),
  valid: ids => ids.length === BUILD.MAX && new Set(ids).size === ids.length && ids.every(id => zone(id)) && BUILD.left(ids) >= 0
};
const zoneImg = (id, o) => img('zone-' + id, o);
const recsFor = id => Object.entries(S().recs).filter(([sid, a]) => a.includes(id) && eng.byId(sid)).map(([sid]) => eng.nameOf(sid));
const locked = () => !!S().plan && !S().editing;

function budgetBar(ids) {
  const left = BUILD.left(ids);
  return `<div class="budget" aria-live="polite"><div class="bg-n"><span>Budget left</span><b>${money(left)}</b></div>
    <div class="bg-bar">${ids.map(id => `<i style="width:${100 * zone(id).price / CFG.BUDGET}%"><span>${esc(zone(id).t)}</span></i>`).join('')}</div>
    <div class="bg-c"><b>${ids.length}<small>/3</small></b><span>zones</span></div></div>`;
}
function talkStrip() {
  const c = eng.current('speaking'), sm = eng.stageSummary('speaking');
  if (!c) return `<div class="talk done"><p>${sm.ok ? 'Everyone has spoken. Make the final decision together!' : 'Discuss together: which three zones are the best?'}</p><span class="talk-c">${sm.short ? `<em class="warnt sm">${sm.short} question(s) missing</em>` : ''}${(S().eng.hist.speaking || []).length ? `<button class="btn ghost sm" data-a="tUndo" data-st="speaking">${icon('undo')}<span>Previous</span></button>` : ''}${BUILD.valid(S().sel) ? `<button class="btn ok" data-a="bReview"><span>Review the plan</span>${icon('next')}</button>` : ''}</span></div>`;
  eng.markShown('speaking');
  const k = 'speaking:' + c.t.id;
  return `<div class="talk"><div class="talk-q"><b class="tk-name">${esc(c.name)}</b><p>${esc(c.t.q)}</p></div>
    <div class="talk-c"><span class="tk-n">${sm.done + 1} / ${sm.done + sm.left}</span>${revealBtn(k + ':a', 'Example', 'bulb', { cls: 'xs', hot: 'a' })}<button class="btn ghost sm" data-a="tUndo" data-st="speaking" ${(S().eng.hist.speaking || []).length ? '' : 'disabled'} aria-label="Previous question">${icon('prev')}</button><button class="btn ok sm" data-a="tDone" data-st="speaking">${icon('check')}<span>Next student</span></button><button class="btn ghost sm" data-a="tSkip" data-st="speaking">Skip</button></div>
    ${revealBox(k + ':a', `<p>${esc(c.t.pa)}</p>`, 'ans')}</div>`;
}
VIEWS['s7-zones'] = {
  render: () => {
    const s = S(), ids = s.sel, c = eng.current('speaking'), lock = locked();
    return `<section class="scr build"><div class="b-head"><h1>Choose three zones</h1>${budgetBar(ids)}</div>
      ${talkStrip()}
      ${lock ? `<div class="lockbar">${icon('lock')}<span>The plan is confirmed.</span><button class="btn ghost sm" data-a="bEdit">${icon('edit')}<span>Edit Selection</span></button></div>` : ''}
      <div class="zgrid">${ZD.zones.map(z => { const on = ids.includes(z.id), why = lock && !on ? 'Plan confirmed' : BUILD.why(ids, z.id), r = recsFor(z.id), mine = c && (s.recs[c.sid] || []).includes(z.id);
        return `<div class="zc ${on ? 'on' : ''} ${why ? 'off' : ''}" style="--zc:${K.LOFT.accent(z.id)}"><button class="zc-b" data-a="zPick" data-z="${z.id}" aria-pressed="${on}" ${lock || why ? 'aria-disabled="true"' : ''}>
          <span class="zc-i">${zoneImg(z.id, { eager: true })}</span><span class="zc-t"><b>${esc(z.t)}</b><em>${money(z.price)}</em></span><span class="zc-d">${esc(z.d)}</span>
          ${on ? `<span class="zc-ok">${icon('check')}</span>` : ''}${why ? `<span class="zc-why">${esc(why)}</span>` : ''}</button>
          <button class="zrec ${mine ? 'on' : ''}" data-a="zRec" data-z="${z.id}" ${c ? '' : 'disabled'} aria-label="${c ? esc(c.name) + ' recommends ' + esc(z.t) : 'Recommendations'}" title="${c ? esc(c.name) + ' recommends this zone' : esc(r.join(', '))}">${icon('heart')}<b>${r.length || ''}</b></button></div>`; }).join('')}</div>
      <div class="b-foot"><span class="muted">${BUILD.valid(ids) ? 'Three zones, ' + money(BUILD.cost(ids)) + ' in total.' : ids.length < 3 ? `Choose ${3 - ids.length} more zone${ids.length === 2 ? '' : 's'}.` : ''}</span>
        ${ids.length ? `<button class="btn ghost sm" data-a="bReset">${icon('reset')}<span>Reset Selection</span></button>` : ''}
        <details class="useful"><summary>${icon('msg')} Useful Language</summary><div class="phr">${L.builder.language.map(x => `<span>${esc(x)}</span>`).join('')}</div></details>
        <details class="useful tch"><summary>${icon('help')} Instruction check</summary>${ccq('bicq', L.builder.icq, 'ICQ')}</details></div></section>`; },
  nextLabel: () => 'Review plan'
};
function startEdit() { const s = S(); s.editing = true; save(); }
Object.assign(ACT, {
  zPick: el => { const s = S(), id = el.dataset.z; if (locked()) return toast('The plan is confirmed. Press “Edit Selection” to change it.', 'warn');
    const why = BUILD.why(s.sel, id); if (why) { sfx('no'); return toast(why === 'Not enough budget' ? `Not enough budget: ${zone(id).t} costs ${money(zone(id).price)}, but you have ${money(BUILD.left(s.sel))}.` : 'You already have three zones. Remove one first.', 'warn'); }
    s.sel = BUILD.toggle(s.sel, id); save(); sfx(s.sel.includes(id) ? 'ok' : 'tick'); rerender(); const b = $(`[data-a="zPick"][data-z="${id}"]`); if (b) b.focus({ preventScroll: true }); },
  zRec: el => { const s = S(), c = eng.current('speaking'); if (!c) return; const a = s.recs[c.sid] = s.recs[c.sid] || [], id = el.dataset.z, i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); save(); sfx('ping'); rerender(); },
  bReview: () => K.go('s7-confirm'),
  bEdit: () => { startEdit(); K.go('s7-zones'); },
  bReset: () => { const s = S(), f = () => { s.sel = []; if (s.plan) s.editing = true; save(); rerender(); }; if (s.plan) confirmBox('Reset the selection?', 'The plan is already confirmed. The class will choose the zones again. Team notes stay.', 'Reset Selection', () => { f(); K.go('s7-zones'); }); else f(); },
  bConfirm: () => { const s = S(); if (!BUILD.valid(s.sel)) return toast('Choose exactly three zones first', 'warn');
    const lost = (s.teams || []).filter(t => t.zone && !s.sel.includes(t.zone));
    if (lost.length) return reassignDialog(lost);
    confirmPlan(); }
});
function confirmPlan() { const s = S(); s.plan = s.sel.slice(); s.editing = false; if (s.marks.builder === 'skipped') delete s.marks.builder; save(); sfx('stamp'); setTimeout(() => sfx('win'), 350); rerender(); }
/* зона команди зникла з плану → вчитель вирішує; нотатки команди не видаляються */
function reassignDialog(lost) {
  const s = S();
  const m = modal(`<h2>Some teams need a new zone</h2><p>You removed a zone that already belongs to a team. Choose a new zone for each team. <b>Their notes are kept.</b></p>
    ${lost.map(t => `<label class="lab">Team ${t.id} (${t.members.map(id => esc(eng.nameOf(id))).join(', ')}) — now: ${esc(zone(t.zone).t)}<select data-t="${t.id}">${s.sel.map(id => `<option value="${id}">${esc(zone(id).t)}</option>`).join('')}<option value="">Decide later</option></select></label>`).join('')}
    <div class="row end"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" id="raOk">Confirm Plan</button></div>`, { label: 'Reassign teams' });
  $$('select', m).forEach((x, i) => { x.value = s.sel.find(id => !(s.teams || []).some(t => t.zone === id)) || s.sel[i % 3]; });
  $('#raOk', m).onclick = () => { $$('select', m).forEach(x => { const t = s.teams.find(q => String(q.id) === x.dataset.t); if (t) t.zone = x.value || null; }); closeModal(); confirmPlan(); };
}
VIEWS['s7-confirm'] = {
  render: () => {
    const s = S(), ids = locked() ? s.plan : s.sel, ok = BUILD.valid(ids), lock = locked();
    if (!ok) return `<section class="scr"><div class="tk empty"><h2>Choose three zones first</h2><p class="muted">You have ${ids.length} of 3.</p><button class="btn pri" data-a="goto" data-s="s7-zones">${icon('prev')}<span>Back to the zones</span></button></div></section>`;
    return `<section class="scr confirm ${lock ? 'locked' : ''}"><div class="cf-m"><h1>${lock ? 'Project plan confirmed' : 'Is this our final plan?'}</h1><div class="cf-loft ${lock ? 'drop' : ''}">${K.loft({ lights: true, zones: ids, labels: false })}</div></div>
      <div class="cf-s"><ul class="bill">${ids.map(id => `<li><span class="bi">${zoneImg(id, { eager: true })}</span><b>${esc(zone(id).t)}</b><em>${money(zone(id).price)}</em></li>`).join('')}
        <li class="tot"><b>Total cost</b><em>${money(BUILD.cost(ids))}</em></li><li class="rem"><b>Remaining budget</b><em>${money(BUILD.left(ids))}</em></li></ul>
        ${lock ? `${speech('leo', L.bridges.plan.t, 'b-plan', { cls: 'mini', cut: 'cut-leo-present' })}<div class="row wrap"><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button><button class="btn ghost" data-a="bEdit">${icon('edit')}<span>Edit Selection</span></button></div>`
          : `<p class="say-it">“Our final decision is…” ${readerChip('plan', 'Say it')}</p><div class="row wrap"><button class="btn pri xl" data-a="bConfirm">${icon('check')}<span>Confirm Plan</span></button><button class="btn ghost" data-a="goto" data-s="s7-zones">${icon('edit')}<span>Edit Selection</span></button></div>`}</div></section>`; }
};
K.BUILD = BUILD; K.zone = zone; K.zoneImg = zoneImg;
})();
