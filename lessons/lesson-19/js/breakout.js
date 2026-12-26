/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · Scene 7 Save the Saturday! · Scene 8 Share Your Timeline · Scene 9 Back to Saturday
   Zoom Breakout Rooms відкриває вчитель вручну: урок лише готує картки й посилання.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L19K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, rerender, sfx, readerChip } = K;
const { film, scene, ccq, quote, face, voteBox } = K.shared;
const S = () => K.S(), M = L.mission, cardOf = id => M.cards.find(c => c.id === id) || M.cards[0];

/* ═════════ команди: Solo · Pairs · Teams (2–4) ═════════ */
function sizesFor(n, f) {
  if (n <= 0) return [];
  if (f === 'solo') return Array(n).fill(1);
  if (f === 'pairs') { if (n === 1) return [1]; const k = Math.floor(n / 2), s = Array(k).fill(2); if (n % 2) s[k - 1] = 3; return s; }
  if (n <= 3) return [n];
  if (n === 4) return [2, 2];
  const k = Math.ceil(n / 3), b = Math.floor(n / k), x = n % k;
  return Array.from({ length: k }, (_, i) => b + (i >= k - x ? 1 : 0));            /* 5 → 2 + 3 · 8 → 3 + 3 + 2 */
}
const cardAt = i => M.cards[i % M.cards.length].id;
function buildTeams(shuffle) {
  const s = S(), old = s.teams || []; let ids = eng.active().map(x => x.id);
  if (shuffle) for (let i = ids.length - 1; i > 0; i--) { const j = K.rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  let p = 0;
  s.teams = sizesFor(ids.length, s.settings.format).map((n, i) => ({ id: i + 1, members: ids.slice(p, p += n), card: old[i] ? old[i].card : cardAt(i) }));
  s.teamsFormat = s.settings.format; s.presentIdx = 0; save();
}
/* зміна складу: нових учнів додаємо до найменшої команди, відсутніх прибираємо; нотатки команд не чіпаємо */
function teams() {
  const s = S();
  if (!s.teams || s.teamsFormat !== s.settings.format) buildTeams(false);
  const act = new Set(eng.active().map(x => x.id)); let chd = false;
  s.teams.forEach(t => { const m = t.members.filter(id => act.has(id)); if (m.length !== t.members.length) { t.members = m; chd = true; } });
  const placed = new Set(s.teams.flatMap(t => t.members));
  eng.active().forEach(st => { if (!placed.has(st.id)) { chd = true; const t = s.settings.format === 'solo' ? null : s.teams.slice().sort((a, b) => a.members.length - b.members.length)[0]; if (t && t.members.length < 4) t.members.push(st.id); else s.teams.push({ id: Math.max(0, ...s.teams.map(x => x.id)) + 1, members: [st.id], card: cardAt(s.teams.length) }); } });
  const full = s.teams.filter(t => t.members.length); if (full.length !== s.teams.length) { s.teams = full; chd = true; }
  if (chd) save();
  return s.teams;
}
const names = t => t.members.map(id => eng.nameOf(id));
const byId = id => teams().find(t => String(t.id) === String(id));
const status = t => S().presented[t.id] ? ['done', 'Presented'] : S().ready[t.id] ? ['ready', 'Ready to present'] : ['prep', 'Preparing'];
const rolesOf = t => { const n = names(t); if (!S().settings.roles || n.length < 2) return []; return M.roles.map((r, i) => [r[0], n[i % n.length]]); };
const unit = () => ({ solo: 'Student', pairs: 'Pair', teams: 'Team' })[S().settings.format];
function missionUrl(t) { const u = new URL('mission.html', location.href); u.search = new URLSearchParams({ team: t.id, card: t.card, min: S().settings.prepSec / 60, roles: S().settings.roles && t.members.length > 1 ? 1 : 0 }).toString(); return u.href; }
function cardText(t) {
  const c = cardOf(t.card), min = S().settings.prepSec / 60;
  return [`SAVE THE SATURDAY! · ${unit()} ${t.id} · ${min} min`, `Mission card: ${c.t}`, c.s, c.q, '', ...M.steps.map((x, i) => `${i + 1}. ${x}`), '', 'Useful: ' + M.useful.join(' · '),
    ...(rolesOf(t).length ? ['', 'Roles: ' + rolesOf(t).map(r => r[0] + ' — ' + r[1]).join(' · ')] : []), '', 'Presentation:', ...M.template, '', 'Mission page: ' + missionUrl(t)].join('\n');
}
const cardBox = (c, big) => `<div class="mcard ${big ? 'big' : ''}"><span class="mc-i">${icon(c.icon)}</span><div><b>${esc(c.t)}</b><p>${esc(c.s)}</p><p class="mc-q">${esc(c.q)}</p></div></div>`;

VIEWS['s7-brief'] = {
  render: () => `<section class="scr brief"><figure class="br-ph">${img('cover', { eager: true })}</figure><div class="br-b"><span class="kick">Timeline C · Your version</span><h1>${esc(M.title)}</h1><p class="lead">${esc(M.brief)}</p><ol class="qs">${M.steps.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
    <div class="row wrap">${revealBtn('br:icq', 'Instruction check', 'help')}${revealBtn('br:ex', 'Example presentation', 'eye', { hot: 'a' })}<button class="rv" data-a="useful">${icon('msg')}<span>Useful expressions</span></button></div>
    ${revealBox('br:icq', ccq('icq7', M.icq.map((x, i) => i === 3 ? { q: x.q, a: S().settings.prepSec === 240 ? x.a : 'About ' + S().settings.prepSec / 60 + ' minutes.' } : x), 'Quick check'), 'hint')}
    ${revealBox('br:ex', `<p class="big">${esc(M.example)}</p>`, 'ans')}</div></section>`,
  nextLabel: () => 'Teams & cards'
};
ACT.useful = () => modal(`<h2>Useful expressions</h2><div class="phr big">${M.useful.map(x => `<span>${esc(x)}</span>`).join('')}</div><h3>Presentation plan</h3><div class="tplx">${M.template.map(x => `<p>${esc(x)}</p>`).join('')}</div>`, { label: 'Useful expressions' });

VIEWS['s7-teams'] = {
  render: () => { const ts = teams(), f = S().settings.format;
    return `<section class="scr teams"><div class="row between"><h1>Teams & mission cards</h1><div class="row wrap tch"><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="boFormat" data-f="${k}">${t}</button>`).join('')}</div><button class="btn ghost sm" data-a="boShuffle">${icon('shuffle')}<span>Mix</span></button></div></div>
      ${ts.length > 3 ? `<p class="warnt sm">${ts.length} ${unit().toLowerCase()}s: plan shorter presentations (25 s) or more time for Scene 8.</p>` : ''}
      <div class="tgrid">${ts.map(t => { const c = cardOf(t.card), st = status(t), r = rolesOf(t);
        return `<article class="tcard"><header><b>${unit()} ${t.id}</b><span class="tag ${st[0]}">${st[1]}</span></header><ul class="mem">${t.members.map(id => `<li>${esc(eng.nameOf(id))}${ts.length > 1 ? `<span class="tch"><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="-1" aria-label="Move ${esc(eng.nameOf(id))} to the previous team">${icon('prev')}</button><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="1" aria-label="Move ${esc(eng.nameOf(id))} to the next team">${icon('next')}</button></span>` : ''}</li>`).join('')}</ul>
          ${r.length ? `<p class="roles">${r.map(x => `<span><em>${esc(x[0])}</em> ${esc(x[1])}</span>`).join('')}</p>` : ''}
          ${cardBox(c)}<div class="row wrap tch"><label class="lab in">Card <select data-card="${t.id}">${M.cards.map(x => `<option value="${x.id}" ${x.id === t.card ? 'selected' : ''}>${esc(x.t)}</option>`).join('')}</select></label><button class="btn ghost xs" data-a="wCopy" data-t="${t.id}">${icon('copy')}<span>Copy card</span></button></div></article>`; }).join('')}
        ${f !== 'solo' && ts.some(t => t.members.length > 2) ? `<button class="tcard add tch" data-a="boNew">${icon('plus')}<span>New ${unit().toLowerCase()}</span></button>` : ''}</div>
      <div class="row wrap tch"><button class="btn ghost" data-a="wCopyAll">${icon('copy')}<span>Copy all cards for the Zoom chat</span></button><span class="muted sm">Open the Breakout Rooms in Zoom yourself. Each room gets its card and a mission page.</span></div></section>`; },
  bind: root => { $$('select[data-card]', root).forEach(sel => { sel.onchange = () => { const t = byId(sel.dataset.card); if (t) { t.card = sel.value; save(); rerender(); } }; }); },
  nextLabel: () => 'Start the mission'
};
Object.assign(ACT, {
  boFormat: el => { S().settings.format = el.dataset.f; buildTeams(false); rerender(); },
  boShuffle: () => { buildTeams(true); rerender(); },
  boMove: el => { const ts = teams(), i = ts.findIndex(t => t.members.includes(el.dataset.sid)), j = (i + +el.dataset.d + ts.length) % ts.length; if (i === j) return; if (ts[j].members.length >= 4) return toast('A team has 4 students at most', 'warn'); ts[i].members = ts[i].members.filter(x => x !== el.dataset.sid); ts[j].members.push(el.dataset.sid); save(); teams(); rerender(); },
  boNew: () => { const ts = teams(), big = ts.slice().sort((a, b) => b.members.length - a.members.length)[0]; if (big.members.length < 3) return; const sid = big.members.pop(); ts.push({ id: Math.max(...ts.map(t => t.id)) + 1, members: [sid], card: cardAt(ts.length) }); save(); rerender(); },
  wCopy: el => K.copyText(cardText(byId(el.dataset.t)), 'Card copied'),
  wCopyAll: () => { K.copyText(teams().map(t => `${unit()} ${t.id} (${names(t).join(', ')}) — ${cardOf(t.card).t}: ${missionUrl(t)}`).join('\n'), 'Cards copied'); if (location.protocol === 'file:') toast('This page is opened from a file, so the links work only on this computer', 'warn'); }
});

/* ── робочий простір команди (вчитель показує вкладку потрібної кімнати) ── */
let wt = 0;
document.addEventListener('input', e => { const d = e.target.dataset; if (d && d.plan) { const p = S().plans[d.plan] = S().plans[d.plan] || {}; p[d.k] = e.target.value.slice(0, 500); save(); } });
VIEWS['s7-work'] = {
  render: () => { const ts = teams(), t = ts[Math.min(wt, ts.length - 1)], c = cardOf(t.card), p = S().plans[t.id] || {}, r = rolesOf(t);
    if (K.T.label !== 'Preparation' || !K.T.total) K.timerSet(S().settings.prepSec, 'Preparation');
    return `<section class="scr ws"><div class="wtabs" role="tablist">${ts.map((x, i) => { const st = status(x); return `<button role="tab" aria-selected="${x === t}" class="${x === t ? 'on' : ''} ${st[0]}" data-a="wTeam" data-i="${i}"><b>${unit()} ${x.id}</b><span>${esc(cardOf(x.card).t)} · ${st[1]}</span></button>`; }).join('')}</div>
      <div class="ws-top">${cardBox(c, true)}${K.timerPanel('Preparation')}</div>
      <p class="muted">${names(t).map(esc).join(', ')}${r.length ? ' · ' + r.map(x => esc(x[0]) + ': ' + esc(x[1])).join(' · ') : ''}</p>
      <div class="ws-g"><div class="card"><h3>Your steps</h3><ol class="qs">${M.steps.map(q => `<li>${esc(q)}</li>`).join('')}</ol><div class="phr">${M.useful.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>
        <div class="card"><h3>Notes <em class="muted sm">optional</em></h3>${[['a1', 'Advice 1'], ['a2', 'Advice 2'], ['rep', 'Leo / Mia said that…']].map(([k, l]) => `<label class="lab">${l}<textarea data-plan="${t.id}" data-k="${k}" rows="2" maxlength="500">${esc(p[k] || '')}</textarea></label>`).join('')}</div></div>
      <div class="row wrap">${revealBtn('wsrep:' + t.id, 'Reported speech help', 'layers')}${revealBtn('wsmod:' + t.id, 'Model answer', 'eye', { hot: 'a' })}
        <button class="btn ${S().ready[t.id] ? 'ok' : 'pri'}" data-a="wReady" data-t="${t.id}">${icon('check')}<span>${S().ready[t.id] ? 'Ready ✓' : 'Ready to Present'}</span></button>
        <span class="tch row wrap"><button class="btn ghost sm" data-a="wCopy" data-t="${t.id}">${icon('copy')}<span>Copy card</span></button><a class="btn ghost sm" href="${esc(missionUrl(t))}" target="_blank" rel="noopener">${icon('ext')}<span>Mission page</span></a><button class="btn ghost sm" data-a="wEnd">${icon('flag')}<span>End mission</span></button></span></div>
      ${revealBox('wsrep:' + t.id, `<div class="gh2">${quote(c.say[0], c.say[1])}<p>→ ${esc(L.cast[c.say[0]].name)} said that… <span class="muted">(I → he / she · am → was · will → would · can → could)</span></p><p class="muted sm">Or report something from the diaries: “I was worried” → Mia said she had been worried.</p></div>`, 'hint')}
      ${revealBox('wsmod:' + t.id, `<p class="big">${esc(c.model)}</p>`, 'ans')}</section>`; },
  nextLabel: () => 'Presentations'
};
Object.assign(ACT, {
  wTeam: el => { wt = +el.dataset.i; rerender(); },
  wReady: el => { const id = el.dataset.t; S().ready[id] = S().ready[id] ? 0 : Date.now(); save(); sfx('ok'); rerender(); },
  wEnd: () => { K.timerStop(); go('s8-share'); }
});

/* ═════════ SCENE 8 · SHARE YOUR TIMELINE ═════════ */
VIEWS['s8-share'] = {
  render: () => { const s = S(), ts = teams(), i = Math.min(s.presentIdx, ts.length);
    if (i >= ts.length) return `<section class="scr narrow"><div class="tk empty">${icon('award', 'bigok')}<h2>${ts.every(t => s.presented[t.id]) ? 'Every timeline is shared!' : 'Presentations are finished'}</h2><button class="btn pri xl" data-a="next"><span>Back to Saturday</span>${icon('next')}</button><button class="btn ghost sm" data-a="pGo" data-i="${ts.length - 1}">${icon('prev')}<span>Back to the teams</span></button></div></section>`;
    const t = ts[i], c = cardOf(t.card), p = s.plans[t.id] || {}, lab = 'Presenting: ' + unit() + ' ' + t.id, sec = s.settings.format === 'solo' ? 20 : s.settings.presentSec, last = i === ts.length - 1, fq = L.share.follow[i % L.share.follow.length];
    if (K.T.label !== lab) K.timerSet(sec, lab);
    const notes = ['a1', 'a2', 'rep'].map(k => (p[k] || '').trim()).filter(Boolean);
    return `<section class="scr pres"><div class="pr-l">${cardBox(c, true)}${notes.length ? `<ul class="pnotes">${notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${K.timerPanel(lab)}</div>
      <div class="pr-r"><p class="kick">${unit()} ${t.id} · ${i + 1} of ${ts.length}</p><h1>${names(t).map(esc).join(', ')}</h1>
        <div class="tplx">${L.mission.template.map(x => `<p>${esc(x)}</p>`).join('')}</div>
        <h3>Would this solution work?</h3>${voteBox('sol' + t.id, L.share.vote.map(v => ({ id: v[0], e: v[1], t: v[2] })), { cls: 'sol' })}
        <div class="row wrap">${revealBtn('fq:' + t.id, 'Follow-up question', 'msg')}${revealBtn('pm:' + t.id, 'Model answer', 'eye', { hot: 'a' })}</div>
        ${revealBox('fq:' + t.id, `<p class="big">${esc(fq)}</p>`, 'q')}${revealBox('pm:' + t.id, `<p>${esc(c.model)}</p>`, 'ans')}
        <div class="row wrap">${i ? `<button class="btn ghost" data-a="pGo" data-i="${i - 1}">${icon('prev')}<span>Previous</span></button>` : ''}<button class="btn ok" data-a="pDone" data-t="${t.id}">${icon('check')}<span>${last ? 'Finish presentations' : 'Next ' + unit().toLowerCase()}</span></button><button class="btn ghost" data-a="pGo" data-i="${i + 1}">${icon('skip')}<span>Skip</span></button></div></div></section>`; }
};
Object.assign(ACT, {
  pDone: el => { const s = S(); s.presented[el.dataset.t] = Date.now(); s.presentIdx = Math.min(s.presentIdx, teams().length) + 1; K.timerStop(); save(); sfx('win'); rerender(); },
  pGo: el => { S().presentIdx = Math.max(0, +el.dataset.i); K.timerStop(); save(); rerender(); }
});

/* ═════════ SCENE 9 · BACK TO SATURDAY ═════════ */
let rw = null;
VIEWS['s9-rewind'] = {
  render: () => { const still = K.motionOff();
    return `<section class="film rew ${still ? 'still' : 'ani'}"><div class="film-bg">${img('room-evening', { cls: 'bgimg r1', eager: true })}${img('room-morning', { cls: 'bgimg r2', eager: true })}</div><div class="film-in"><div class="clockr" aria-hidden="true">${L.rewind.map((t, i) => `<b style="--n:${i}">${t}</b>`).join('')}</div>
      <div class="cap appc" style="--cc:${L.cast.app.color}"><div class="cap-h">${face('app', 's')}<b>Saturday Replay</b></div><p>${esc(L.appLine)}</p></div>
      <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Back to 09:00</span>${icon('next')}</button>${still ? '' : `<button class="btn glass" data-a="rwAgain">${icon('replay')}<span>Rewind again</span></button>`}</div></div></section>`; },
  bind: root => { clearTimeout(rw); if (!K.motionOff()) { sfx('door'); rw = setTimeout(() => sfx('chime'), 2600); } },
  nextLabel: () => 'Back to 09:00'
};
ACT.rwAgain = () => rerender();
VIEWS['s9-first'] = {
  render: () => { const s = S(), F = L.first, pick = F.o.find(o => o.id === s.firstPick);
    return `<section class="scr narrow first"><div class="row between"><h1>${esc(F.q)}</h1><span class="tag">09:00 · Saturday</span></div>${voteBox('first', F.o, { pick: s.firstPick })}
      <div class="row wrap">${F.o.map(o => `<button class="btn ${s.firstPick === o.id ? 'pri' : 'ghost'} sm" data-a="firstPick" data-o="${o.id}">${icon('check')}<span>Leo chooses ${o.k}</span></button>`).join('')}</div>
      ${pick ? `<div class="react">${quote('leo', pick.r, 'first-r')}</div>` : '<p class="muted">Vote, then choose what Leo does.</p>'}</section>`; },
  next: () => { if (!S().firstPick) { toast('Choose what Leo does first', 'warn'); return false; } }
};
ACT.firstPick = el => { S().firstPick = el.dataset.o; sfx('ok'); save(); rerender(); };
VIEWS['s9-video'] = { render: () => `<section class="scr vid"><h1>Five minutes later…</h1>${K.videoBlock('outro')}<p class="muted sm center">Optional clip · 8 seconds.</p></section>`, bind: root => K.bindVideos(root) };
scene('s9-park', () => L.park, { btn: 'Were we right?' });
VIEWS['s9-pred'] = {
  render: () => { const s = S(), v = s.votes.pred || {}, tot = Object.values(v).reduce((a, b) => a + b, 0);
    return `<section class="scr narrow"><h1>Were your predictions correct?</h1><p class="lead">This morning you answered: <b>${esc(L.vote1.q)}</b></p>
      ${tot ? `<div class="vote ro">${L.vote1.o.map(o => `<div class="vopt"><div class="vmain"><i>${o.k}</i><span>${esc(o.t)}</span><b>${v[o.id] || 0}</b></div><i class="vbar"><em style="width:${100 * (v[o.id] || 0) / tot}%"></em></i></div>`).join('')}</div>` : '<p class="muted">No prediction was saved this time.</p>'}
      <div class="outc">${[['a', 'Timeline A', 'He missed the meeting.'], ['b', 'Timeline B', 'He arrived and played basketball.'], ['c', 'Timeline C', 'He made it — because of his first decision.']].map(x => `<div class="t-${x[0]}"><span class="tbadge t-${x[0]}">${x[1]}</span><p>${x[2]}</p></div>`).join('')}</div>
      <p class="lead">So… did it depend on his next decision? What do you think?</p></section>`; }
};
VIEWS['s9-end'] = {
  render: () => { const s = S(), lab = { done: ['check', 'Done'], part: ['clock', 'Partly'], off: ['skip', 'Turned off (×0)'], skip: ['skip', 'Skipped'], no: ['x', 'Not done'] };
    return `<section class="film fin"><div class="film-bg">${img('park', { cls: 'bgimg', eager: true })}</div><div class="film-in"><p class="hero-k">${icon('check')} Mission Complete</p><h1 class="unl">TIMELINE C UNLOCKED!</h1><p class="lead">You helped Leo create a better Saturday.</p>
      <ul class="ach">${L.achievements.map(a => { const st = K.achievement(a.id); return `<li class="${st}">${icon(lab[st][0])}<b>${esc(a.t)}</b><em>${lab[st][1]}</em></li>`; }).join('')}</ul>
      <p class="fin3">${L.ending.map((x, i) => `<span style="--n:${i}">${esc(x)}</span>`).join(' ')}</p>
      <div class="row wrap"><button class="btn pri xl" data-a="goto" data-s="gz">${icon('gamepad')}<span>Continue to Game Zone</span></button><button class="btn glass" data-a="words">${icon('book')}<span>Review Vocabulary</span></button><button class="btn glass" data-a="grammar">${icon('layers')}<span>Review Grammar</span></button><button class="btn ${s.completed ? 'ok' : 'glass'}" data-a="finishLesson">${icon(s.completed ? 'check' : 'flag')}<span>${s.completed ? 'Lesson finished' : 'Finish Lesson'}</span></button></div></div></section>`; },
  bind: () => { if (!party) { party = true; setTimeout(confetti, 500); } },
  nextLabel: () => 'Game Zone'
};
let party = false;
ACT.finishLesson = () => { const s = S(); if (K.bridgeOn()) { saveNow(); window.AKBridge.finish(); return; } if (!s.completed) { s.completed = true; s.completedAt = Date.now(); saveNow(); sfx('win'); confetti(); toast('Lesson 19 is completed for ' + (s.group ? 'Group ' + s.group : 'this session'), 'ok'); } else toast('Already completed. The progress is saved.'); rerender(); };
function confetti() {
  if (K.motionOff()) return;
  const c = document.createElement('div'); c.className = 'conf'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#fbbf24', '#8b5cf6', '#34d399', '#60a5fa', '#f0abfc'][i % 5]};animation-delay:${(Math.random() * .7).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 900)}deg"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
}
K.teams = teams; K.sizesFor = sizesFor; K.cardText = cardText; K.missionUrl = missionUrl;
})();
