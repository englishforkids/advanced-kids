/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · CHAPTER 8 — BREAKOUT MISSION: DESIGN THE ULTIMATE SATURDAY
   8.1 місія · 8.2 правила · 8.3 команди · 8.4 планувальник (огляд / імпорт /
   робочий простір) · 8.6 презентації · 8.7 фінальне голосування
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, P = window.AKPlanner;
const S = () => A.S, E = () => A.eng;
const SL = L.c8.slots, BUD = L.c8.budget;
const vocabHelp = () => L.vocab.map(v => ({ w: v.w, simple: v.simple }));

/* ═════════════ КОМАНДИ ═════════════ */
function build(mode) {
  const act = E().active().map(s => s.id), n = act.length;
  let sizes;
  if (mode === 'solo') sizes = act.map(() => 1);
  else if (mode === 'pairs') { sizes = []; let left = n; while (left > 0) { if (left === 3) { sizes.push(3); left = 0; } else { sizes.push(Math.min(2, left)); left -= 2; } } }
  else sizes = A.teamPlan(n);
  let k = 0; const teams = [];
  sizes.forEach((sz, i) => { teams.push({ id: 't' + (i + 1) + '-' + Date.now().toString(36).slice(-3), name: L.c8.teamNames[i] || 'Team ' + (i + 1), members: act.slice(k, k + sz), plan: {}, confirmed: false }); k += sz; });
  S().teams = teams; S().teamMode = mode; S().teamsConfirmed = false; A.save();
}
A.teams = () => { if (!S().teams.length) build(S().teamMode || 'teams'); syncMembers(); return S().teams; };
/* відсутні учні — поза командами; нові — у найменшу команду */
function syncMembers() {
  const act = new Set(E().active().map(s => s.id)); const inT = new Set();
  S().teams.forEach(t => { t.members = t.members.filter(id => act.has(id)); t.members.forEach(id => inT.add(id)); });
  E().active().forEach(s => { if (!inT.has(s.id) && S().teams.length) { const sm = S().teams.slice().sort((a, b) => a.members.length - b.members.length)[0]; sm.members.push(s.id); } });
}
A.teamOf = sid => A.teams().find(t => t.members.includes(sid)) || null;
A.planText = t => P.text(t.name, t.plan, SL, BUD);
const teamById = id => S().teams.find(t => t.id === id);

/* ═════════════ 8.1 · A NEW MISSION ═════════════ */
A.SCR['c8-mission'] = {
  steps: () => L.c8.chat.length,
  render(st) {
    const card = st >= L.c8.chat.length, m = L.c8.mission;
    return `<div class="scr"><div class="row nw w-l" style="gap:1.4rem;align-items:center">
      <div class="col" style="flex:1;gap:.4rem">${L.c8.chat.slice(0, Math.min(st + 1, L.c8.chat.length)).map((l, i) => A.msg(l, 60 + i)).join('')}</div>
      ${card ? `<div class="card light rv c" style="flex:1"><div class="kick">${esc(m.title)}</div><h2 class="h-1">DESIGN THE ULTIMATE SATURDAY</h2>
        <p class="lead">${esc(m.text)}</p><div class="h-q coins" style="justify-content:center;font-size:var(--t-h1)"><span class="coin" style="font-size:1.4em">c</span> ${esc(m.coins)}</div><p class="lead" style="font-weight:700">${esc(m.spend)}</p></div>` : ''}</div></div>`;
  }
};

/* ═════════════ 8.2 · MISSION RULES ═════════════ */
A.SCR['c8-rules'] = {
  render() {
    const shown = S().ui.icqN || 0;
    return `<div class="scr"><div class="row nw w-l" style="gap:1.2rem;align-items:stretch">
      <div class="card light" style="flex:1.2"><div class="kick">Mission rules</div><ol class="rules mt0">${L.c8.rules.map((r, i) => `<li style="animation-delay:${i * 70}ms">${esc(r)}</li>`).join('')}</ol></div>
      <div class="col" style="flex:1;gap:.8rem"><div class="card"><div class="kick">Your goals</div><div class="col mt0">${L.c8.goals.map(([a, b], i) => `<div class="row nw"><span style="font-size:1.8rem">${SL[i].icon}</span><b class="lead" style="width:5.5em">${esc(a)}</b><span class="lead hl">${esc(b)}</span></div>`).join('')}</div></div>
        <div class="card"><div class="row"><span class="kick grow">ICQ</span><button class="btn sm" data-a="icqMore" ${shown >= L.c8.icq.length ? 'disabled' : ''}>Next question ▸</button>${shown ? '<button class="btn sm" data-a="icqReset">↺</button>' : ''}</div>
          <div class="col mt0">${L.c8.icq.slice(0, shown).map((q, i) => `<div class="row nw rv"><span class="grow sup" style="color:var(--white)">${esc(q.q)}</span>${A.isRev('i8' + i) || S().set.answers ? `<b style="color:var(--ok)">${esc(q.a)}</b>` : A.revBtn('i8' + i, 'Answer', 'xs')}</div>`).join('') || '<span class="small">Open the questions one by one.</span>'}</div></div></div></div></div>`;
  },
  answerKey: () => L.c8.icq.map(q => `${esc(q.q)} — <b>${esc(q.a)}</b>`).join('<br>')
};
A.act.icqMore = () => { S().ui.icqN = Math.min(L.c8.icq.length, (S().ui.icqN || 0) + 1); A.save(); A.draw(); };
A.act.icqReset = () => { S().ui.icqN = 0; A.save(); A.draw(); };

/* ═════════════ 8.3 · TEAM SETUP ═════════════ */
const plannerURL = t => new URL('planner.html', location.href.split('?')[0].split('#')[0]).href + (t ? '?team=' + encodeURIComponent(t.name) : '');
A.SCR['c8-teams'] = {
  render() {
    const teams = A.teams(), mv = S().ui.move, live = A.live && A.live.on;
    const t = S().timer, tl = t && t.label === 'Breakout' ? A.tLeft(t) : 180;
    return `<div class="scr"><div class="w-l col" style="gap:.8rem">
      <div class="row"><div class="grow"><div class="kick">Team setup · ${E().active().length} students</div><h2 class="h-1">Who’s in which team?</h2></div>
        <div class="seg">${[['solo', 'SOLO'], ['pairs', 'PAIRS'], ['teams', 'TEAMS']].map(([k, l]) => `<button class="${S().teamMode === k ? 'on' : ''}" data-a="tmMode" data-m="${k}">${l}</button>`).join('')}</div></div>
      ${mv ? `<div class="warnbox">Moving <b>${esc(E().nameOf(mv))}</b> — click the team you want to move them to. <button class="btn xs" data-a="tmMoveCancel">Cancel</button></div>` : '<p class="tiny">Click a student to move them to another team. Click a team name to rename it.</p>'}
      <div class="teams">${teams.map(tm => `<div class="team" ${mv ? `data-a="tmDrop" data-id="${tm.id}" style="cursor:pointer;border-color:var(--yellow)"` : ''}>
        <div class="row nw"><input class="tn grow" data-tn="${tm.id}" value="${esc(tm.name)}" aria-label="Team name" maxlength="32"><span class="chip">${tm.members.length}</span>${teams.length > 1 ? `<button class="btn xs" data-a="tmRemove" data-id="${tm.id}" aria-label="Remove team">✕</button>` : ''}</div>
        <div class="mem">${tm.members.map(sid => `<span class="chip ${mv === sid ? 'mv' : ''}" data-a="tmMove" data-sid="${sid}" role="button" tabindex="0">${esc(E().nameOf(sid))}</span>`).join('') || '<span class="tiny">empty</span>'}</div>
        ${live ? `<div class="tiny mt0">📱 ${tm.members.filter(s => A.live.connected()[s]).length}/${tm.members.length} on devices</div>` : ''}</div>`).join('')}</div>
      <div class="row"><button class="btn sm" data-a="tmAdd">＋ Add team</button><button class="btn sm" data-a="tmRandom">🔀 Randomize teams</button><button class="btn sm" data-a="tmReset">↺ Reset teams</button>
        <span class="grow"></span><button class="btn sm" data-a="tmCopyIns">📋 Copy breakout instructions</button><button class="btn sm" data-a="tmCopyLink">🔗 Copy planner link</button><button class="btn sm" data-a="tmQR">▦ Show QR code</button></div>
      <div class="row card tight" style="justify-content:center"><span class="kick">Breakout timer</span><b style="font-size:2rem;font-variant-numeric:tabular-nums" ${t && t.label === 'Breakout' ? 'data-tmirror' : ''}>${A.fmt(tl)}</b>
        <button class="btn sm" data-a="bkStart">${t && t.label === 'Breakout' ? (t.running ? 'Running…' : 'Resume') : 'Start 03:00'}</button><button class="btn sm" data-a="tPause">Pause</button><button class="btn sm" data-a="tResume">Resume</button><button class="btn sm" data-a="tReset">Reset</button><button class="btn sm" data-a="tAdd" data-s="30">+30 s</button><button class="btn sm" data-a="tAdd" data-s="60">+1 min</button>
        <span class="grow"></span><button class="btn pri" data-a="tmConfirm">${S().teamsConfirmed ? '✓ Teams confirmed · Open planner ▶' : 'Confirm teams & open planner ▶'}</button></div></div></div>`;
  },
  after() { document.querySelectorAll('[data-tn]').forEach(i => { i.onchange = () => { const t = teamById(i.dataset.tn); if (t) { t.name = i.value.trim() || t.name; A.save(); } }; i.onclick = e => e.stopPropagation(); }); },
  nextLabel: () => 'Open planner ▶',
  onNext() { A.act.tmConfirm(); return true; }
};
A.act.tmMode = el => { build(el.dataset.m); A.draw(); };
A.act.tmMove = (el, ev) => { if (ev) ev.stopPropagation(); S().ui.move = S().ui.move === el.dataset.sid ? null : el.dataset.sid; A.save(); A.draw(); };
A.act.tmMoveCancel = () => { S().ui.move = null; A.save(); A.draw(); };
A.act.tmDrop = el => { const sid = S().ui.move; if (!sid) return; S().teams.forEach(t => { t.members = t.members.filter(x => x !== sid); }); teamById(el.dataset.id).members.push(sid); S().ui.move = null; A.save(); A.draw(); };
A.act.tmAdd = () => { const i = S().teams.length; S().teams.push({ id: 't' + (i + 1) + '-' + Date.now().toString(36).slice(-3), name: L.c8.teamNames[i] || 'Team ' + (i + 1), members: [], plan: {}, confirmed: false }); A.save(); A.draw(); };
A.act.tmRemove = el => { const t = teamById(el.dataset.id); if (!t) return; const rest = S().teams.filter(x => x !== t); t.members.forEach(sid => { rest.slice().sort((a, b) => a.members.length - b.members.length)[0].members.push(sid); }); S().teams = rest; A.save(); A.draw(); };
A.act.tmRandom = () => { const ids = E().active().map(s => s.id); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } const sizes = S().teams.map(t => t.members.length); let k = 0; S().teams.forEach((t, i) => { t.members = ids.slice(k, k + sizes[i]); k += sizes[i]; }); if (k < ids.length) S().teams[S().teams.length - 1].members.push(...ids.slice(k)); A.save(); A.sfx('whoosh'); A.draw(); };
A.act.tmReset = () => A.confirm('Reset teams?', () => { build(S().teamMode || 'teams'); A.draw(); }, { sub: 'Team plans are cleared too.', yes: 'Reset' });
A.act.tmConfirm = () => { S().teamsConfirmed = true; A.save(); A.go('c8-planner'); };
A.act.bkStart = () => { const t = S().timer; if (t && t.label === 'Breakout') { A.timerResume(); } else A.timerStart(180, 'Breakout'); A.draw(); };
const instructions = () => `SATURDAY PLANNER — Lesson 37\n${L.c8.rules.map((r, i) => (i + 1) + '. ' + r).join('\n')}\nMorning — Get moving · Afternoon — Get creative · Evening — Recharge\n\nTeams:\n${A.teams().map(t => `• ${t.name}: ${t.members.map(E().nameOf).join(', ')}`).join('\n')}\n\nPlanner: ${plannerURL()}\nWhen you finish, press “Copy plan” and paste the text into the Zoom chat.`;
A.act.tmCopyIns = () => A.copy(instructions(), 'Breakout instructions copied — paste them into the Zoom chat');
A.act.tmCopyLink = () => {
  const live = A.live && A.live.on;
  A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.7rem">🔗 Planner links</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    ${live ? `<div class="okbox" style="color:var(--navy)">📡 Live Student Mode is on — students can plan together on their own devices from the join link: <b>${esc(A.live.joinURL())}</b> <button class="btn xs" data-a="copyTxt" data-t="${esc(A.live.joinURL())}">Copy</button></div>` : '<p class="small">Without Live Mode, one student in each breakout room opens the planner, shares their screen and copies the plan text into the Zoom chat at the end.</p>'}
    <div class="col mt">${A.teams().map(t => `<div class="row nw"><b style="width:12em">${esc(t.name)}</b><code class="grow" style="font-size:.85rem;word-break:break-all">${esc(plannerURL(t))}</code><button class="btn xs" data-a="copyTxt" data-t="${esc(plannerURL(t))}">Copy</button></div>`).join('')}</div>`, { label: 'Planner links' });
};
A.act.copyTxt = el => A.copy(el.dataset.t, 'Copied');
A.act.tmQR = () => {
  const live = A.live && A.live.on, url = live ? A.live.joinURL() : plannerURL();
  A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.7rem">▦ ${live ? 'Join the live room' : 'Open the Saturday Planner'}</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="row mt" style="align-items:flex-start;gap:1.5rem"><img alt="QR code for ${esc(url)}" width="260" height="260" style="border-radius:16px;background:#fff" src="https://api.qrserver.com/v1/create-qr-code/?size=520x520&margin=10&data=${encodeURIComponent(url)}" onerror="this.replaceWith(Object.assign(document.createElement('p'),{textContent:'QR code is unavailable offline — use the link instead.'}))">
    <div class="grow"><p class="sup">${live ? 'Students scan the code, choose their name and plan with their team on their own devices.' : 'One student per breakout room scans or opens the link and shares their screen.'}</p><code style="word-break:break-all">${esc(url)}</code><div class="row mt"><button class="btn sm" data-a="copyTxt" data-t="${esc(url)}">Copy link</button></div></div></div>`, { label: 'QR code' });
};

/* ═════════════ 8.4 · INTERACTIVE SATURDAY PLANNER (вчитель) ═════════════ */
A.SCR['c8-planner'] = {
  render() {
    const teams = A.teams(), open = S().ui.plTeam && teamById(S().ui.plTeam), live = A.live && A.live.on;
    const t = S().timer, timerTxt = t && t.label === 'Breakout' ? A.fmt(A.tLeft(t)) : null;
    if (open) {
      return `<div class="scr top"><div class="row w-xl"><button class="btn sm" data-a="plClose">← All teams</button><span class="grow"></span>${open.members.map(sid => `<span class="chip">${esc(E().nameOf(sid))}</span>`).join('')}</div>
        ${P.render({ slots: SL, budget: BUD, team: open.name, plan: open.plan, confirmed: open.confirmed, timer: timerTxt, help: L.c8.help, example: L.c8.example, vocab: vocabHelp(), ui: S().ui.plUi || {}, copy: true })}</div>`;
    }
    return `<div class="scr top"><div class="row w-xl"><div class="grow"><div class="kick">Breakout Rooms · ${live ? '📡 live sync' : 'Teacher Only Mode'}</div><h2 class="h-1">Saturday Planner</h2></div>
        ${timerTxt ? `<span class="chip y" style="font-size:1.3rem">⏱ <span data-tmirror>${timerTxt}</span></span>` : `<button class="btn sm" data-a="bkStart">⏱ Start 03:00</button>`}
        <button class="btn sm" data-a="tmCopyLink">🔗 Planner links</button><button class="btn sm" data-a="tmQR">▦ QR</button><button class="btn sm y" data-a="plImport">⬇ Import a plan</button></div>
      <div class="plans">${teams.map(tm => { const r = P.calc(tm.plan, SL, BUD); return P.card(tm.name, tm.plan, SL, BUD, {
        badge: `<span class="chip ${tm.confirmed ? 'ok' : r.over ? '' : 'y'}">${tm.confirmed ? '✓ Confirmed' : r.over ? '⚠ Over budget' : 'In progress'}</span>`,
        foot: `<div class="row mt0"><span class="tiny grow">${tm.members.map(E().nameOf).map(esc).join(', ')}</span><button class="btn xs" data-a="plOpen" data-id="${tm.id}">✎ Open planner</button></div>` }); }).join('')}</div>
      <p class="tiny c">${live ? 'Students’ choices appear here in real time.' : 'Each room opens the planner link, plans together and pastes the plan text into the Zoom chat → Import a plan. Or open a team’s planner here and click their choices.'}</p></div>`;
  },
  after() { bindPlanner(); },
  onPrev() { if (S().ui.plTeam) { A.act.plClose(); return true; } return false; },
  nextLabel: () => 'Presentations ▶',
  onNext() { if (S().ui.plTeam) { A.act.plClose(); return true; } return false; },
  teacherExtra: () => `<p class="tiny">Planner test cases: climbing + pizza + movie night = 100 · park + photo + sunset = 0 · climbing + T-shirts + dinner = 130 (blocked, save 30).</p>`
};
function bindPlanner() {
  const root = document.getElementById('view');
  root.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => plAct(b.dataset.pa, b));
}
function plAct(a, b) {
  const tm = teamById(S().ui.plTeam); const ui = S().ui.plUi = S().ui.plUi || {};
  if (a === 'help' || a === 'voc' || a === 'ex') { ui[a] = !ui[a]; A.save(); A.draw(); return; }
  if (!tm) return;
  if (a === 'pick') { tm.plan = P.pick(tm.plan, b.dataset.slot, b.dataset.act); tm.confirmed = false; A.sfx('tick'); }
  if (a === 'reset') { tm.plan = {}; tm.confirmed = false; }
  if (a === 'confirm') { if (!P.calc(tm.plan, SL, BUD).canConfirm) return; tm.confirmed = true; ui.editing = false; A.sfx('ok'); }
  if (a === 'edit') { tm.confirmed = false; }
  if (a === 'copy') { A.copy(A.planText(tm), 'Plan copied'); return; }
  A.save(); A.draw();
}
A.act.plOpen = el => { S().ui.plTeam = el.dataset.id; S().ui.plUi = {}; A.save(); A.draw(); };
A.act.plClose = () => { S().ui.plTeam = null; A.save(); A.draw(); };
A.act.plImport = () => {
  const teams = A.teams();
  A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.7rem">⬇ Import a team plan</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="small">Paste the text a team copied from the planner (from the Zoom chat).</p><textarea id="plTxt" rows="7" placeholder="THE WEEKEND WARRIORS&#10;Morning: Try indoor climbing — 50 coins&#10;…"></textarea>
    <div class="row mt"><label class="small">Team <select id="plTeamSel" style="padding:.4rem;border-radius:8px">${teams.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}<option value="__auto">match by team name</option></select></label><span class="grow"></span><button class="btn pri" id="plDo">Import</button></div><div id="plMsg"></div>`, { label: 'Import plan' });
  document.getElementById('plDo').onclick = () => {
    const r = P.parse(document.getElementById('plTxt').value, SL), msg = document.getElementById('plMsg');
    if (!r) { msg.innerHTML = '<div class="warnbox" style="color:var(--navy)">Could not find a plan in this text.</div>'; return; }
    let sel = document.getElementById('plTeamSel').value, tm = teamById(sel);
    if (sel === '__auto') tm = teams.find(t => r.team && t.name.toLowerCase() === r.team.toLowerCase());
    if (!tm) { msg.innerHTML = '<div class="warnbox" style="color:var(--navy)">No team with that name — choose the team from the list.</div>'; return; }
    tm.plan = r.plan; tm.confirmed = P.calc(tm.plan, SL, BUD).canConfirm; A.save(); A.closeModal(); A.toast(`Imported: ${tm.name}`); A.draw();
  };
};

/* ═════════════ 8.6 · PRESENTATION TIME ═════════════ */
const PARTS = ['Morning', 'Afternoon', 'Evening'];
function parts(tm) {
  const m = tm.members.map(E().nameOf), n = m.length;
  if (!n) return [];
  if (n === 1) return [[m[0], 'the whole day']];
  if (n === 2) return [[m[0], 'morning + afternoon'], [m[1], 'evening + total']];
  return m.map((nm, i) => [nm, i < 3 ? PARTS[i].toLowerCase() : 'why our Saturday is amazing']);
}
A.SCR['c8-present'] = {
  render() {
    const teams = A.teams(), i = Math.min(S().present.team || 0, teams.length - 1), tm = teams[i];
    if (!tm) return '<div class="scr"><p>No teams yet.</p></div>';
    return `<div class="scr"><div class="row w-xl"><div class="grow"><div class="kick">Presentation time · team ${i + 1} of ${teams.length}</div><h2 class="h-q">${esc(L.c8.present.instructions.join(' '))}</h2></div></div>
      <div class="row nw w-xl" style="gap:1.2rem;align-items:flex-start">
        <div class="col" style="flex:1.1;align-items:center">${P.card(tm.name, tm.plan, SL, BUD, { badge: tm.confirmed ? '<span class="chip ok">✓</span>' : '<span class="chip">draft</span>' })}
          <div class="row">${parts(tm).map(([nm, p]) => `<span class="chip y">🎙 ${esc(nm)} — ${esc(p)}</span>`).join('')}</div></div>
        <div class="col" style="flex:1">
          <div class="row">${A.revBtn('prT', 'Show presentation template')}${A.revBtn('prE', 'Show example')}<button class="btn sm" data-a="prTimer">⏱ Start presentation timer</button></div>
          ${A.isRev('prT') ? `<div class="card light rv"><div class="kick">Presentation template</div><ul class="sup" style="color:var(--navy);margin:.3rem 0;padding-left:1.2rem">${L.c8.present.template.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
          ${A.isRev('prE') ? `<div class="card light rv"><div class="kick">Example presentation</div>${L.c8.present.example.map(x => `<p class="sup" style="color:var(--navy);margin:.3rem 0">${A.hl(x)}</p>`).join('')}</div>` : ''}
          <div class="row"><button class="btn" data-a="prMove" data-d="-1" ${i ? '' : 'disabled'}>◀ Previous team</button><button class="btn" data-a="prEdit" data-id="${tm.id}">✎ Edit plan</button><button class="btn pri" data-a="prMove" data-d="1" ${i < teams.length - 1 ? '' : 'disabled'}>Next team ▶</button></div></div></div></div>`;
  },
  nextLabel: () => { const n = A.teams().length, i = S().present.team || 0; return i < n - 1 ? 'Next team ▶' : 'Final vote ▶'; },
  onNext() { const n = A.teams().length, i = S().present.team || 0; if (i < n - 1) { S().present.team = i + 1; A.save(); A.draw(); return true; } return false; },
  onPrev() { const i = S().present.team || 0; if (i > 0) { S().present.team = i - 1; A.save(); A.draw(); return true; } return false; }
};
A.act.prMove = el => { S().present.team = Math.max(0, Math.min(A.teams().length - 1, (S().present.team || 0) + +el.dataset.d)); A.save(); A.draw(); };
A.act.prTimer = () => { const n = Math.max(1, A.teams().length); A.timerStart(Math.max(30, Math.round(105 / n / 5) * 5), 'Presentation'); };
A.act.prEdit = el => { S().ui.plTeam = el.dataset.id; S().ui.plUi = {}; A.save(); A.go('c8-planner'); };

/* ═════════════ 8.7 · THE FINAL VOTE ═════════════ */
A.SCR['c8-vote'] = {
  render() {
    const teams = A.teams(), key = 'final', v = A.vote(key), t = A.voteTotals(key), f = S().final;
    const lead = A.voteLeaders(key, teams.map(x => x.id));
    return `<div class="scr"><div class="row w-xl"><div class="grow"><div class="kick">The final vote · one vote each</div><h2 class="h-q">${esc(L.c8.vote.q)}</h2></div>
        <span class="chip">🗳 ${A.voteSum(key)}</span>${f ? '' : `<button class="btn sm tch" data-a="voteReset" data-k="${key}">Reset votes</button><button class="btn sm pri" data-a="fvClose">🔒 Close voting · show winner</button>`}</div>
      ${f ? `<div class="booked">${esc(L.c8.vote.booked)}</div>` : ''}
      <div class="plans">${teams.map(tm => P.card(tm.name, tm.plan, SL, BUD, { win: f && f.winners.includes(tm.id),
        badge: `<span class="chip ${f && f.winners.includes(tm.id) ? 'ok' : 'y'}" style="font-size:1.1rem">${f && f.winners.includes(tm.id) ? '🏆 ' : ''}${t[tm.id] || 0} vote${(t[tm.id] || 0) === 1 ? '' : 's'}</span>`,
        foot: `${f ? (f.awards && Object.entries(f.awards).filter(([, id]) => id === tm.id).map(([a]) => `<div class="chip mt0">🏅 ${esc(a)}</div>`).join('')) || '' : `<div class="row mt0"><button class="btn sm pri" data-a="fvAdd" data-id="${tm.id}">＋ Vote</button><button class="btn sm tch" data-a="fvAdd" data-id="${tm.id}" data-d="-1">−</button></div>`}` })).join('')}</div>
      ${S().ui.fvTie && !f ? `<div class="card tight rv row" style="justify-content:center"><b>🤝 It’s a tie between ${lead.map(id => esc(teamById(id).name)).join(' & ')}!</b><button class="btn sm y" data-a="fvShared">Shared win</button><button class="btn sm" data-a="fvRevote">↺ Vote again</button></div>` : ''}
      ${f ? `<div class="row w-l" style="justify-content:center">${A.msg({ who: 'ethan', t: L.c8.vote.ethan }, 70)}</div>` : `<div class="row">${A.revBtn('awards', 'Optional awards')}</div>`}
      ${A.isRev('awards') && !f ? `<div class="card tight rv row">${L.c8.vote.awards.map(a => `<label class="small">🏅 ${esc(a)} <select data-award="${esc(a)}" style="padding:.3rem;border-radius:8px;background:var(--navy2);color:var(--white)"><option value="">—</option>${teams.map(tm => `<option value="${tm.id}" ${(S().ui.awards || {})[a] === tm.id ? 'selected' : ''}>${esc(tm.name)}</option>`).join('')}</select></label>`).join('')}</div>` : ''}</div>`;
  },
  after() { document.querySelectorAll('[data-award]').forEach(s => s.onchange = () => { S().ui.awards = S().ui.awards || {}; S().ui.awards[s.dataset.award] = s.value; A.save(); }); },
  nextLabel: () => S().final ? 'Saturday Saved ▶' : 'Close voting ▶',
  onNext() { if (!S().final) { A.act.fvClose(); return true; } return false; }
};
A.act.fvAdd = el => { A.voteAdd('final', el.dataset.id, el.dataset.d ? +el.dataset.d : 1); A.draw(); };
function book(winners) {
  S().final = { winners, awards: Object.assign({}, S().ui.awards || {}), plan: winners.map(id => { const t = teamById(id); return { name: t.name, plan: t.plan }; }) };
  A.vote('final').closed = true; S().ui.fvTie = false; A.save();
  A.markDone('breakout'); A.confetti(); A.draw();
}
A.act.fvClose = () => {
  const teams = A.teams(), lead = A.voteLeaders('final', teams.map(t => t.id));
  if (!lead.length) { A.toast('No votes yet — vote first.'); return; }
  if (lead.length > 1) { S().ui.fvTie = true; A.save(); A.sfx('bad'); A.draw(); return; }
  book(lead);
};
A.act.fvShared = () => book(A.voteLeaders('final', A.teams().map(t => t.id)));
A.act.fvRevote = () => { A.voteReset('final'); S().ui.fvTie = false; A.save(); A.draw(); };

/* Live: зміна плану з пристрою учня (лише своя команда) */
A.livePlan = (sid, a, slot, act) => {
  const tm = A.teamOf(sid); if (!tm) return false;
  if (a === 'pick') { if (!SL.some(s => s.id === slot && s.acts.some(x => x.id === act))) return false; tm.plan = P.pick(tm.plan, slot, act); tm.confirmed = false; }
  else if (a === 'reset') { tm.plan = {}; tm.confirmed = false; }
  else if (a === 'confirm') { if (!P.calc(tm.plan, SL, BUD).canConfirm) return false; tm.confirmed = true; }
  else if (a === 'edit') { tm.confirmed = false; }
  else return false;
  A.save(); return true;
};
A.liveFinalVote = (sid, id) => { if (S().final || !A.teams().some(t => t.id === id)) return false; return A.liveVote('final', sid, id); };
})();
