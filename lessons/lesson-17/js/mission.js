/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · ЕКРАНИ 18–20: Breakout «Save Mia’s Afternoon»,
   презентації команд, фінал «Who Won?», Quick Exit
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng, S = () => A.S, SCR = A.SCR;
const step = () => A.step();
const NAMES = 'ABCDEFGHIJ';
const MI = L.mission, ND = MI.decide.length;

/* ═════════════ КОМАНДИ (Solo / Pairs / Teams) ═════════════ */
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const newTeam = (i, members) => ({ id: NAMES[i] || 'T' + i, name: (S().teamMode === 'solo' ? 'Player ' : S().teamMode === 'pairs' ? 'Pair ' : 'Team ') + (NAMES[i] || i + 1), members, decided: Array(ND).fill(false), words: {}, presented: false });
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
  return `${t.name} — ${memberNames(t).replace(/\p{Extended_Pictographic}\s?/gu, '')}\nSAVE MIA’S AFTERNOON\nMia has: ${MI.has.map(h => h.icon + ' ' + h.t).join(', ')} — and ${MI.minutes} minutes.\n${MI.task}\n` +
    MI.decide.map((d, i) => `${i + 1}) ${d}`).join('\n') + `\n${MI.rule}\nUseful language: ${MI.lang.join(' / ')}\nTime: ${Math.round(MI.prep / 60)} minutes · Then 30 seconds: “${MI.present}” · No writing required.`;
}
A.act.copySheet = el => { const t = teams().find(x => x.id === el.dataset.t); A.copy(sheetText(t), t.name + ' sheet copied — paste it into the Zoom chat'); };
A.act.copyAll = () => A.copy(teams().map(sheetText).join('\n\n────────────\n\n'), 'All sheets copied');
A.act.teamsRnd = () => { buildTeams(true); A.draw(); };
A.act.teamsOrd = () => { buildTeams(false); A.draw(); };
document.addEventListener('change', e => {
  const el = e.target; if (el.dataset.a2 !== 'moveMem') return;
  const ts = S().teams, id = el.dataset.id;
  ts.forEach(t => { t.members = t.members.filter(m => m !== id); });
  if (el.value === '+') ts.push(newTeam(ts.length, [id])); else ts.find(t => t.id === el.value).members.push(id);
  S().teams = ts.filter(t => t.members.length); S().teams.forEach((t, i) => { t.id = NAMES[i]; t.name = t.name.replace(/\S+$/, NAMES[i]); });
  A.save(); A.draw();
});

/* ═════════════ 18 · BREAKOUT · SAVE MIA’S AFTERNOON ═════════════ */
const hasRow = () => `<div class="hasrow">${MI.has.map((h, i) => `<span class="has" style="--i:${i}"><b>${h.icon}</b>${esc(h.t)}</span>`).join('')}<span class="has clock"><b>⏱</b>${MI.minutes} MINUTES</span></div>`;
SCR.mission = {
  steps: () => 1,
  render() {
    const st = step(), ts = teams(), mode = S().teamMode;
    const brief = `<div class="g2"><div class="panel"><div class="kick">Mia has…</div>${hasRow()}
        <h2 class="h-m mt">${esc(MI.task)}</h2><ol class="decide4">${MI.decide.map(d => `<li>${esc(d)}</li>`).join('')}</ol>
        <div class="rule">⭐ ${esc(MI.rule)}</div></div>
      <div class="panel"><div class="kick">Useful language</div><div class="langs">${MI.lang.map(l => `<span>${esc(l)}</span>`).join('')}</div>
        <div class="kick mt">Today’s phrases</div><div class="wchips">${L.coreVocab.filter(A.isOpen).map(id => `<span class="wc">${esc(A.vocabOf(id).w)}</span>`).join('')}</div>
        <p class="tiny mt">No writing required — optional keywords only.</p></div></div>`;
    if (st === 0) return `${A.head('Stage 5 · Breakout Mission', MI.title)}${brief}
      <div class="panel mt"><div class="row"><h2 class="h-m grow">👥 ${mode === 'solo' ? 'Solo' : mode === 'pairs' ? 'Pairs' : 'Teams'}</h2>
        <span class="tch row">${[['teams', 'Teams'], ['pairs', 'Pairs'], ['solo', 'Solo']].map(([k, n]) => `<button class="btn xs ${mode === k ? 'on' : ''}" data-a="teamMode" data-m="${k}">${n}</button>`).join('')}
        <button class="btn xs" data-a="teamsRnd">🎲 Random</button><button class="btn xs" data-a="teamsOrd">↺ In order</button><button class="btn xs" data-a="copyAll">📋 Copy all sheets</button></span></div>
        <div class="teamgrid">${ts.map(t => `<div class="team"><div class="row"><b class="h-s grow">${esc(t.name)}</b><button class="btn xs tch" data-a="copySheet" data-t="${t.id}">📋 Copy</button></div>
          <div class="members">${t.members.map(id => { const s = E().byId(id); return s && s.active ? `<span class="mem">${esc(s.av)} ${esc(s.name)}<select class="sel xs tch" data-a2="moveMem" data-id="${s.id}" aria-label="Move ${esc(s.name)}">${ts.map(o => `<option value="${o.id}" ${o.id === t.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}<option value="+">New group</option></select></span>` : ''; }).join('')}</div></div>`).join('')}</div>
        <p class="tiny mt">${A.live && A.live.on ? '📡 Students see their group and the plan on their devices.' : '📺 Copy each sheet into the Zoom chat, then open Breakout Rooms.'} Press Next to start the timer view.</p></div>`;
    return `${A.head('Stage 5 · Breakout Mission', MI.title)}
      <div class="brk-top">${A.timerBox('mission', MI.prep, { big: true })}
        <div class="tprog">${ts.map(t => `<div class="tp-card ${t.decided.every(Boolean) ? 'ready' : ''}"><b>${esc(t.name)}</b><span class="tiny">${esc(memberNames(t))}</span>
          <span class="pips">${t.decided.map((d, i) => `<button class="pip ${d ? 'ok' : ''}" data-a="mDec" data-t="${t.id}" data-i="${i}" title="${esc(MI.decide[i])}">${d ? '✓' : i + 1}</button>`).join('')}</span></div>`).join('')}</div></div>
      ${hasRow()}<div class="g2 mt"><div class="panel tight"><ol class="decide4">${MI.decide.map(d => `<li>${esc(d)}</li>`).join('')}</ol><div class="rule">⭐ ${esc(MI.rule)}</div></div>
        <div class="panel tight"><div class="langs">${MI.lang.map(l => `<span>${esc(l)}</span>`).join('')}</div></div></div>
      <details class="tch mt"><summary class="small">Example plan (Teacher Notes)</summary><ul class="small">${MI.example.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  },
  bgClass: () => 'deep'
};
A.act.mDec = el => { const t = S().teams.find(x => x.id === el.dataset.t); const i = +el.dataset.i; t.decided[i] = !t.decided[i]; if (t.decided[i]) A.sfx('ok'); if (t.decided.every(Boolean)) A.banner(t.name + ': plan ready!', 'ok'); A.save(); A.draw(); };
/* Live: учень позначає пункт плану своєї команди */
A.liveDecide = (sid, i) => { const t = S().teams.find(x => x.members.includes(sid)); if (!t || i < 0 || i >= ND || t.decided[i]) return false; t.decided[i] = true; A.save(); return true; };

/* ═════════════ 18b · PRESENTATIONS · 30 SECONDS EACH ═════════════ */
SCR.present = {
  steps: () => Math.max(0, teams().length - 1),
  render() {
    const ts = teams(), i = Math.min(step(), ts.length - 1), t = ts[i];
    if (!t) return A.doneBox('No groups yet.');
    const words = L.coreVocab;
    return `${A.head('Stage 5 · Presentations', 'Our plan for Mia is…')}
      <div class="pres"><div class="pres-main panel"><div class="row"><span class="chip">${i + 1}/${ts.length}</span><h2 class="h-l grow">${esc(t.name)}</h2>${A.timerBox('present' + t.id, MI.talk, { big: true })}</div>
        <p class="lead">${esc(memberNames(t))}</p>
        <div class="bigquote">“${esc(MI.present)}”</div>
        <div class="checks">${MI.decide.map((d, j) => `<button class="chk ${t.decided[j] ? 'on' : ''}" data-a="mDec" data-t="${t.id}" data-i="${j}">${t.decided[j] ? '✓' : '○'} ${esc(d)}</button>`).join('')}</div></div>
      <div class="panel tight"><div class="kick">Phrases we heard · tap to tick</div><div class="wchips">${words.map(w => `<button class="wc ${t.words[w] ? 'on' : ''}" data-a="mWord" data-t="${t.id}" data-w="${w}">${esc(A.vocabOf(w).w)}</button>`).join('')}</div>
        <p class="small mt">${Object.keys(t.words).length} phrase${Object.keys(t.words).length === 1 ? '' : 's'} ${Object.keys(t.words).length >= 3 ? '⭐ goal reached!' : '· goal: 3'}</p></div></div>`;
  },
  bgClass: () => 'deep'
};
A.act.mWord = el => { const t = S().teams.find(x => x.id === el.dataset.t); if (t.words[el.dataset.w]) delete t.words[el.dataset.w]; else { t.words[el.dataset.w] = 1; A.sfx('tick'); } A.save(); A.draw(); };

/* ═════════════ 19 · FINAL · WHO WON? ═════════════ */
const F = L.final;
SCR.final = {
  steps: () => 3,
  gate: st => st === 2 && S().final !== 'leave' ? { hard: true, msg: 'Mia needs a decision: vote CHECK NOW or LEAVE IT.' } : null,
  render() {
    const st = step(), f = S().final;
    if (st >= 2) A.unlock(L.vocab.map(v => v.id));
    const board = `<div class="board">${F.board.map((b, i) => `<div class="brd ea" style="--i:${i}"><span>${b.icon}</span><small>${esc(b.t)}</small><b>${esc(b.v)}</b></div>`).join('')}</div>`;
    const lock = `<div class="lockscr calm"><div class="lk-time">5:30</div><div class="lk-date">Homework time is over</div>
      <div class="nstack">${st >= 2 ? A.ncard({ icon: '🔔', app: 'PING!', t: 'New message' }, A.animNow ? 'new' : '') : ''}</div></div>`;
    let txt = A.head('Stage 5 · Final Story', 'Who Won?') + board;
    if (st >= 1) txt += `<div class="sysmsg ea">📱 ${esc(F.down)}</div>`;
    if (st === 2 && f !== 'leave') {
      txt += `<div class="decide panel mt"><div class="kick">🔔 PING! · class vote</div><h2 class="h-m">What should Mia do?</h2>${A.voteBox('final:' + (S().ui.finalRound || 0), F.opts.map(o => ({ id: o.id, l: o.l, t: o.t, icon: o.icon })), { hideCounts: false })}
        <div class="row mt tch"><span class="small">Or pick:</span>${F.opts.map(o => `<button class="btn sm" data-a="fPick" data-v="${o.id}">${o.icon} ${esc(o.t)}</button>`).join('')}</div>
        ${f === 'check' ? `${A.dlg(F.check, 1)}<div class="row mt"><button class="btn pri" data-a="fAgain">↺ Choose again</button></div>` : ''}</div>`;
    }
    if (f === 'leave' && st >= 2) {
      txt += `<div class="restored ea"><b>CONTROL RESTORED ✅</b></div>${A.dlg(F.leave, st >= 3 ? 2 : 1)}`;
      if (st >= 3) txt += `<div class="finalmsg ea"><p>${esc(F.message[0])}</p><h2 class="h-l">${esc(F.message[1])}</h2></div>`;
    }
    return `<div class="split"><div class="sc-visual">${A.phone(lock, { time: '5:30', cls: (st >= 2 && f !== 'leave' && A.animNow ? 'ring ' : '') + (st >= 1 ? 'down' : ''), label: 'Mia’s phone, face down on the desk' })}${f === 'leave' && st >= 2 ? A.castStrip(['mia', 'leo']) : ''}</div><div class="sc-text">${txt}</div></div>`;
  },
  reset() { S().final = null; S().ui.finalRound = 0; Object.keys(S().votes).filter(k => /^final:/.test(k)).forEach(k => delete S().votes[k]); },
  bgClass: () => S().final === 'leave' ? 'warm' : ''
};
A.voteHooks.final = k => { const lead = A.voteLeaders(k, F.opts); if (lead.length === 1) setFinal(lead[0].id); };
function setFinal(v) { S().final = v; if (v === 'leave') { A.sfx('end'); A.banner('CONTROL RESTORED ✅', 'ok'); } else A.sfx('bad'); A.save(); A.draw(); }
A.act.fPick = el => { const k = 'final:' + (S().ui.finalRound || 0), v = A.vote(k); v.closed = true; v.result = el.dataset.v; setFinal(el.dataset.v); };
A.act.fAgain = () => { S().ui.finalRound = (S().ui.finalRound || 0) + 1; S().final = null; A.save(); A.draw(); };

/* ═════════════ 20 · QUICK EXIT ═════════════ */
const X = L.exit;
SCR.exit = {
  steps: () => 0,
  render() {
    return `<div class="narrow c">${A.head('Quick Exit', X.q)}
      ${A.voteBox('exit', X.opts.map(o => ({ id: o.id, l: o.l, t: o.t, icon: o.icon })), { hideCounts: false })}
      <div class="complete ea"><div class="kick">Lesson 17</div><h1 class="h-xl">CORE LESSON<br>COMPLETE ✅</h1>
        <div class="ctlfinal"><span>FEED</span><div class="ctlbar"><i style="width:${A.control()}%"></i></div><span>MIA ${A.control()}%</span></div>
        <button class="btn big pri mt2" data-a="zone">🎮 ENTER GAME ZONE</button></div></div>`;
  },
  bgClass: () => 'warm'
};
})();
