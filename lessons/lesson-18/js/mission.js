/* ════════════════════════════════════════════════════════════════════
   LESSON 18 · RUMOUR CONTROL UNIT (breakout) · OFFICIAL REPORTS ·
   CASE CLOSED · TODAY YOU UNLOCKED
   Режими груп: Solo / Pairs / Teams (типово Teams). Кейси A–D по колу.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng, S = () => A.S, SCR = A.SCR;
const step = () => A.step();
const NAMES = 'ABCDEFGHIJ';
const MI = L.mission;
const caseOf = t => MI.cases.find(c => c.id === t.caseId) || MI.cases[0];
A.caseOf = caseOf;
const prepDur = () => S().lite ? MI.prepLite : MI.prep;

/* ═════════════ ГРУПИ (Solo / Pairs / Teams) ═════════════ */
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const label = () => S().teamMode === 'solo' ? 'Player ' : S().teamMode === 'pairs' ? 'Pair ' : 'Team ';
const newTeam = (i, members) => ({ id: NAMES[i] || 'T' + i, name: label() + (i + 1), members, caseId: MI.cases[i % MI.cases.length].id, checks: [false, false, false, false], presented: false });
function buildTeams(random) {
  const act = E().active().map(s => s.id);
  const ids = random ? shuffle(act) : act;
  const n = ids.length, mode = S().teamMode;
  let groups = [];
  if (mode === 'solo') groups = ids.map(i => [i]);
  else if (mode === 'pairs') { for (let i = 0; i < n; i += 2) groups.push(ids.slice(i, i + 2)); if (groups.length > 1 && groups[groups.length - 1].length === 1) groups[groups.length - 2].push(groups.pop()[0]); }
  else { const k = A.autoTeamCount(n, 'teams'); groups = Array.from({ length: k }, () => []); ids.forEach((id, i) => groups[i % k].push(id)); groups.sort((a, b) => b.length - a.length); }
  S().teams = groups.filter(g => g.length).map((g, i) => newTeam(i, g));
  S().report.team = 0; A.save();
}
A.buildTeams = buildTeams;
/* новий учень → у найменшу групу; хто пішов — лишається в історії, але не рахується */
function syncTeams() {
  if (!S().teams.length) return;
  const inTeam = new Set(S().teams.flatMap(t => t.members));
  E().active().forEach(s => { if (!inTeam.has(s.id)) { const t = S().teams.slice().sort((a, b) => activeCount(a) - activeCount(b))[0]; t.members.push(s.id); } });
  S().teams.forEach(t => { t.members = t.members.filter(id => E().byId(id)); });
  A.save();
}
A.syncTeams = syncTeams;
const activeCount = t => t.members.filter(id => (E().byId(id) || {}).active).length;
const teams = () => { if (!S().teams.length) buildTeams(); return S().teams.filter(t => activeCount(t)); };
A.teams = teams;
const memberNames = t => t.members.map(id => E().byId(id)).filter(s => s && s.active).map(s => s.av + ' ' + s.name).join(', ') || '—';
A.memberNames = memberNames;

function sheetText(t) {
  const c = caseOf(t);
  return `🚨 RUMOUR CONTROL UNIT — ${t.name} (${memberNames(t).replace(/\p{Extended_Pictographic}\s?/gu, '')})\nCASE ${c.id}: ${c.t.toUpperCase()}\nThe rumour: “${c.rumour}”\n\nThe original messages:\n` +
    c.msgs.map(([w, m]) => `${(L.cast[w] || {}).name}: “${m}”`).join('\n') + (c.gloss ? `\n(${c.gloss})` : '') +
    `\n\nYOUR MISSION:\n${MI.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nVerbs: ${L.verbs.map(v => v.v).join(' · ')}\nStart: “${MI.start} …” · No long writing — talk!`;
}
A.act.copySheet = el => { const t = teams().find(x => x.id === el.dataset.t); A.copy(sheetText(t), t.name + ' case copied — paste it into the Zoom chat'); };
A.act.copyAll = () => A.copy(teams().map(sheetText).join('\n\n────────────\n\n'), 'All cases copied');
A.act.teamsRnd = () => { buildTeams(true); A.draw(); };
A.act.teamsOrd = () => { buildTeams(false); A.draw(); };
A.act.caseCyc = el => { const t = S().teams.find(x => x.id === el.dataset.t); const i = MI.cases.findIndex(c => c.id === t.caseId); t.caseId = MI.cases[(i + 1) % MI.cases.length].id; A.save(); A.draw(); };
document.addEventListener('change', e => {
  const el = e.target; if (el.dataset.a2 !== 'moveMem') return;
  const ts = S().teams, id = el.dataset.id;
  ts.forEach(t => { t.members = t.members.filter(m => m !== id); });
  if (el.value === '+') ts.push(newTeam(ts.length, [id])); else ts.find(t => t.id === el.value).members.push(id);
  S().teams = ts.filter(t => t.members.length); S().teams.forEach((t, i) => { t.id = NAMES[i]; t.name = label() + (i + 1); });
  A.save(); A.draw();
});

const caseCard = (c, opt) => `<div class="casefile ${opt && opt.cls ? opt.cls : ''}"><div class="cf-h"><span class="cf-i">${c.icon}</span><div><span class="kick">Case ${c.id}</span><b class="h-s">${esc(c.t)}</b></div></div>
  <div class="cf-r">🚨 Rumour: “${esc(c.rumour)}”</div>
  <div class="cf-msgs">${c.msgs.map(([w, m]) => `<div class="cf-m">${A.av(w, 'sm')}<span><b style="color:${(L.cast[w] || {}).c}">${esc((L.cast[w] || {}).name)}</b> “${esc(m)}”</span></div>`).join('')}</div>
  ${c.gloss ? `<div class="tiny">📝 ${esc(c.gloss)}</div>` : ''}
  ${opt && opt.teacher ? `<details class="tch mt0"><summary class="tiny">🔒 Real situation & sample report</summary><p class="small mt0"><b>Really:</b> ${esc(c.real)}</p><ul class="small">${c.sample.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}</div>`;
A.caseCard = caseCard;

/* ═════════════ 6 · RUMOUR CONTROL UNIT ═════════════ */
SCR.mission = {
  steps: () => 2,                                 /* 0 місія + ICQ · 1 групи й кейси · 2 таймер */
  render() {
    const st = step(), ts = teams(), mode = S().teamMode;
    A.timer('mission', prepDur());
    if (st === 0) {
      const iq = S().ui.icq = S().ui.icq || {};
      return `${A.head('Stage 6 · Investigation · Breakout Mission', '🚨 ' + MI.title)}<div class="g2">
        <div class="panel"><p class="lead">${esc(MI.story)}</p><div class="kick mt">Your mission</div><ol class="msteps">${MI.steps.map((s, i) => `<li class="ea" style="--i:${i}">${esc(s)}</li>`).join('')}</ol></div>
        <div class="panel"><div class="kick">Quick check · before you go</div>${MI.icq.map((q, i) => `<button class="icq ${iq[i] ? 'on' : ''}" data-a="icq" data-i="${i}"><span>${esc(q.q)}</span><b>${iq[i] ? '→ ' + esc(q.a) : '?'}</b></button>`).join('')}
          <div class="kick mt">Reporting verbs</div><div class="vstrip">${L.verbs.map(v => `<span style="--c:${v.c}">${v.icon} ${esc(v.v)}</span>`).join('')}</div>
          <div class="kick mt">Example report (Lesson case)</div><div class="small"><i>Leo said that Mia wanted to spend less time online. Max admitted that he had misunderstood him. Mia denied that she wanted everyone to quit.</i></div></div></div>`;
    }
    if (st === 1) return `${A.head('Stage 6 · Investigation · Breakout Mission', 'Groups & case files')}
      <div class="panel"><div class="row"><h2 class="h-m grow">👥 ${mode === 'solo' ? 'Solo' : mode === 'pairs' ? 'Pairs' : 'Teams'}</h2>
        <span class="tch row">${[['teams', 'Teams'], ['pairs', 'Pairs'], ['solo', 'Solo']].map(([k, n]) => `<button class="btn xs ${mode === k ? 'on' : ''}" data-a="teamMode" data-m="${k}">${n}</button>`).join('')}
        <button class="btn xs" data-a="teamsRnd">🎲 Random</button><button class="btn xs" data-a="teamsOrd">↺ In order</button><button class="btn xs" data-a="copyAll">📋 Copy all cases</button></span></div>
        <div class="teamgrid">${ts.map(t => { const c = caseOf(t); return `<div class="team"><div class="row"><b class="h-s grow">${esc(t.name)}</b><button class="btn xs tch" data-a="caseCyc" data-t="${t.id}" title="Change case">${c.icon} Case ${c.id} ⟳</button><button class="btn xs tch" data-a="copySheet" data-t="${t.id}">📋 Copy</button></div>
          <div class="small">${esc(c.t)}</div>
          <div class="members">${t.members.map(id => { const s = E().byId(id); return s && s.active ? `<span class="mem">${esc(s.av)} ${esc(s.name)}<select class="sel xs tch" data-a2="moveMem" data-id="${s.id}" aria-label="Move ${esc(s.name)}">${ts.map(o => `<option value="${o.id}" ${o.id === t.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}<option value="+">New group</option></select></span>` : ''; }).join('')}</div></div>`; }).join('')}</div>
        <p class="tiny mt">${A.live && A.live.on ? '📡 Students see their group and their case on their devices.' : '📺 Copy each case into the Zoom chat, then open Breakout Rooms.'} Next → the timer.</p></div>`;
    return `${A.head('Stage 6 · Investigation · Breakout Mission', 'Breakout rooms')}
      <div class="brk-top">${A.timerBox('mission', prepDur(), { big: true })}
        <div class="tprog">${ts.map(t => `<div class="tp-card ${t.checks.slice(1, 3).every(Boolean) ? 'ready' : ''}"><b>${esc(t.name)} · ${caseOf(t).icon} Case ${caseOf(t).id}</b><span class="tiny">${esc(memberNames(t))}</span></div>`).join('')}</div></div>
      <div class="g2 mt"><div class="panel tight"><div class="kick">Your mission</div><ol class="msteps sm">${MI.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
        <div class="panel tight"><div class="kick">Case files</div><div class="caserow">${ts.map(t => caseCard(caseOf(t), { cls: 'mini', teacher: true })).join('')}</div></div></div>`;
  },
  bgClass: () => 'deep'
};
A.act.icq = el => { const iq = S().ui.icq = S().ui.icq || {}; iq[el.dataset.i] = !iq[el.dataset.i]; A.sfx('tick'); A.save(); A.draw(); };

/* ═════════════ 6 · OFFICIAL REPORTS · ≈ 30 s each ═════════════ */
SCR.reports = {
  steps: () => Math.max(0, teams().length - 1),
  render() {
    const ts = teams(), i = Math.min(step(), ts.length - 1), t = ts[i];
    if (!t) return A.doneBox('No groups yet.');
    const c = caseOf(t);
    return `${A.head('Stage 6 · Investigation', 'Official Reports 🕵️')}
      <div class="tstatus">${ts.map((x, j) => `<button class="btn sm ${x.presented ? 'ok' : j === i ? 'on' : ''}" data-a="tPres" data-t="${x.id}">${esc(x.name.toUpperCase())} ${x.presented ? '✓' : ''}</button>`).join('')}</div>
      <div class="pres"><div class="pres-main panel"><div class="row"><span class="chip">${i + 1}/${ts.length}</span><h2 class="h-l grow">${esc(t.name)}</h2>${A.timerBox('rep' + t.id, MI.talk, { big: true })}</div>
        <p class="lead">${esc(memberNames(t))}</p>
        <div class="bigquote">${c.icon} Case ${c.id} · ${esc(c.t)} — “${esc(MI.start)} …”</div>
        <div class="checks">${MI.checks.map((d, j) => `<button class="chk ${t.checks[j] ? 'on' : ''}" data-a="tChk" data-t="${t.id}" data-i="${j}">${t.checks[j] ? '✓' : '○'} ${esc(d)}</button>`).join('')}</div>
        <div class="row mt"><button class="btn ${t.presented ? 'ok' : 'pri'}" data-a="tPres" data-t="${t.id}">${t.presented ? '✓ ' + esc(t.name) + ' complete' : esc(t.name.toUpperCase()) + ' ✓'}</button></div></div>
      ${caseCard(c, { teacher: true })}</div>`;
  },
  bgClass: () => 'deep'
};
A.act.tChk = el => { const t = S().teams.find(x => x.id === el.dataset.t); const i = +el.dataset.i; t.checks[i] = !t.checks[i]; if (t.checks[i]) A.sfx('tick'); A.save(); A.draw(); };
A.act.tPres = el => { const t = S().teams.find(x => x.id === el.dataset.t); t.presented = !t.presented; if (t.presented) { A.sfx('ok'); A.banner(t.name + ' ✓', 'ok'); } A.save(); A.draw(); };

/* ═════════════ 7 · CASE CLOSED ═════════════ */
const F = L.final;
SCR.final = {
  steps: () => F.lines.length,
  render() {
    const st = step(), closed = st >= F.lines.length;
    const chat = `<div class="pchat"><div class="pc-h">${A.av('leo', 'sm')}<div><b>Leo</b><span>online</span></div></div><div class="pc-body">${F.lines.slice(0, Math.min(F.lines.length, st + 1)).map((l, i) => A.pmsg(l, i === st && A.animNow && !closed)).join('')}</div></div>`;
    let txt = A.head('Stage 7 · Case Closed', 'Back to Mia and Leo');
    if (!closed) txt += A.dlg(F.lines, st + 1);
    else txt += `<div class="closed ea"><div class="stamp">CASE CLOSED ✅</div><div class="versions">${F.closed.map((x, i) => `<span class="ea" style="--i:${i}">${esc(x)}</span>`).join('')}</div>
      <p class="lead mt">${esc(F.message[0])}</p><h2 class="h-l glow2">${esc(F.message[1])}</h2></div>`;
    return `<div class="split"><div class="sc-visual">${A.phone(chat, { time: '16:12', label: 'Mia and Leo’s chat' })}${closed ? A.castStrip(['mia', 'leo']) : ''}</div><div class="sc-text">${txt}</div></div>`;
  },
  after() { if (step() >= F.lines.length && A.animNow) A.sfx('end'); },
  bgClass: () => step() >= F.lines.length ? 'warm' : ''
};

/* ═════════════ 7 · TODAY YOU UNLOCKED ═════════════ */
const SU = L.summary;
SCR.summary = {
  steps: () => 0,
  render() {
    return `<div class="narrow">${A.head('Stage 7 · Case Closed', 'Today You Unlocked 🔓')}
      <div class="unl">
        <div class="ucard ea" style="--i:0"><div class="kick">Reported speech</div><p class="lead">“${esc(SU.rs.d)}”</p><p class="h-m okc">→ ${esc(SU.rs.r)}</p></div>
        <div class="ucard ea" style="--i:1"><div class="kick">Backshift · one step back</div>${SU.backshift.map(([a, b]) => `<div class="qh-r"><span>${esc(a)}</span><i>→</i><b>${esc(b)}</b></div>`).join('')}</div>
        <div class="ucard ea" style="--i:2"><div class="kick">Reporting verbs</div><div class="vstrip">${L.verbs.map(v => `<span style="--c:${v.c}">${v.icon} ${esc(v.v)}</span>`).join('')}</div></div>
      </div>
      <div class="complete ea"><h1 class="h-xl">CORE MISSION<br>COMPLETE ✅</h1>
        <div class="ctlfinal"><span>RUMOUR</span><div class="ctlbar"><i style="width:${A.control()}%"></i></div><span>TRUTH ${A.control()}%</span></div>
        <button class="btn big pri mt2" data-a="zone">🎮 GO TO GAME ZONE →</button></div></div>`;
  },
  bgClass: () => 'warm'
};
})();
