/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · РОЗДІЛИ 6–7: Three Impossible Situations, звіти, результати,
   фінальне голосування, три фінали, Mission Complete
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng, S = () => A.S, SCR = A.SCR;
const step = () => A.step();
const SETS = { A: L.situations.filter(s => s.set === 'A'), B: L.situations.filter(s => s.set === 'B') };
const NAMES = 'ABCDEFGHIJ';

/* ═════════════ КОМАНДИ ═════════════ */
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function buildTeams(random) {
  const act = E().active().map(s => s.id);
  const ids = random ? shuffle(act) : act;
  const n = ids.length, mode = S().teamMode;
  let groups = [];
  if (mode === 'solo') groups = ids.map(i => [i]);
  else if (mode === 'pairs') { for (let i = 0; i < n; i += 2) groups.push(ids.slice(i, i + 2)); if (groups.length > 1 && groups[groups.length - 1].length === 1) groups[groups.length - 2].push(groups.pop()[0]); }
  else { const k = A.autoTeamCount(n, 'teams'); groups = Array.from({ length: k }, () => []); ids.forEach((id, i) => groups[i % k].push(id));
    /* для 5 учнів: 3 + 2 (Team A більша) */ groups.sort((a, b) => b.length - a.length); }
  S().teams = groups.filter(g => g.length).map((g, i) => ({ id: NAMES[i], name: 'Team ' + NAMES[i], set: i % 2 ? 'B' : 'A', members: g, idx: 0, decided: [false, false, false], ready: false, reported: false, notes: {} }));
  S().report.team = 0; A.save();
}
A.buildTeams = buildTeams;
/* зміна відвідуваності: нових — у найменшу команду; ті, хто пішов, лишаються в історії, але не рахуються */
function syncTeams() {
  if (!S().teams.length) return;
  const act = new Set(E().active().map(s => s.id));
  const inTeam = new Set(S().teams.flatMap(t => t.members));
  E().active().forEach(s => { if (!inTeam.has(s.id)) { const t = S().teams.slice().sort((a, b) => activeCount(a) - activeCount(b))[0]; t.members.push(s.id); } });
  S().teams.forEach(t => { t.members = t.members.filter(id => E().byId(id)); });
  A.save();
  return act;
}
A.syncTeams = syncTeams;
const activeCount = t => t.members.filter(id => (E().byId(id) || {}).active).length;
const teams = () => { if (!S().teams.length) buildTeams(); return S().teams; };
A.teams = teams;
const sitsOf = t => SETS[t.set];
A.sitsOf = sitsOf;
const memberNames = t => t.members.map(id => E().byId(id)).filter(s => s && s.active).map(s => s.name).join(', ') || '—';

/* ═════════════ КАРТКА СИТУАЦІЇ ═════════════ */
function sitCard(sit, t, opt) {
  opt = opt || {};
  const u = A.u('sit', (t ? t.id : '') + sit.id);
  return `<article class="sit ${opt.mini ? 'mini' : ''}" ${A.bg(sit.img)} aria-label="Situation ${sit.n}: ${esc(sit.title)}">
    <div class="sit-in"><div class="row"><span class="chip">Situation ${sit.n}/3</span>${t ? `<span class="chip">${esc(t.name)}</span>` : ''}${t && t.decided[sit.n - 1] ? '<span class="chip ok">✓ Decision made</span>' : ''}</div>
    <h2 class="h-l">${esc(sit.title)}</h2>
    ${opt.mini ? '' : sit.text.map(p => `<p>${A.hl(p)}</p>`).join('')}
    ${opt.mini || !sit.lists ? '' : `<div class="lists">${sit.lists.map(([h, l]) => `<div><div class="kick">${esc(h)}</div><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`}
    <div class="sit-q"><span class="kick">Main question</span><p class="h-m">${esc(sit.q)}</p>${!opt.mini && sit.opts ? `<div class="sopts">${sit.opts.map(o => `<span>${esc(o)}</span>`).join('')}</div>` : ''}${!opt.mini && sit.optNote ? `<p class="small">${esc(sit.optNote)}</p>` : ''}</div>
    ${opt.mini ? '' : `<div class="row mt"><button class="btn sm" data-a="sitT" data-k="${(t ? t.id : '') + sit.id}" data-f="disc">💬 Discussion</button><button class="btn sm" data-a="sitT" data-k="${(t ? t.id : '') + sit.id}" data-f="gram">🧩 Grammar Help</button><button class="btn sm" data-a="sitT" data-k="${(t ? t.id : '') + sit.id}" data-f="voc">📖 Vocabulary Help</button></div>
      ${u.disc ? `<ul class="disc">${sit.disc.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
      ${u.gram ? `<div class="gramhelp">${sit.gram.map(g => `<span>${esc(g)}</span>`).join('')}</div>` : ''}
      ${u.voc ? `<div class="wchips">${(sit.words || []).map(w => `<button class="wc on" data-a="word" data-w="${w}">${esc(A.vocabOf(w).w)}</button>`).join('')}</div>` : ''}
      <details class="tch mt"><summary class="small">Possible answers (Teacher Notes)</summary><ul class="small">${sit.ans.map(a => `<li>${esc(a)}</li>`).join('')}</ul></details>`}
    </div></article>`;
}
A.sitCard = sitCard;
A.act.sitT = el => { const u = A.u('sit', el.dataset.k); u[el.dataset.f] = !u[el.dataset.f]; A.save(); A.draw(); };

function sheetText(t) {
  return `${t.name} — ${memberNames(t)}\nTHREE IMPOSSIBLE SITUATIONS · Think together. Make a choice. Defend it.\n` +
    L.c6.mission.map((m, i) => `${i + 1}. ${m}`).join('\n') + '\nTime: 5 minutes · No writing required · Everyone must speak.\n\n' +
    sitsOf(t).map(s => `SITUATION ${s.n}: ${s.title.toUpperCase()}\n${s.text.join(' ')}${s.lists ? '\n' + s.lists.map(([h, l]) => h + ': ' + l.join(' ')).join('\n') : ''}\nQuestion: ${s.q}${s.opts ? '\n' + s.opts.join('\n') : ''}\nGrammar help: ${s.gram.join(' / ')}`).join('\n\n') +
    '\n\nTry to use: one First Conditional, one Second Conditional, one Third or Mixed Conditional and three game words.';
}
A.act.copySheet = el => { const t = teams().find(x => x.id === el.dataset.t); A.copy(sheetText(t), t.name + ' sheet copied — paste it into the Zoom chat'); };
A.act.copyAll = () => A.copy(teams().map(sheetText).join('\n\n────────────\n\n'), 'All team sheets copied');

/* ═════════════ 6.1 THE FINAL CHALLENGE ═════════════ */
const NC = L.c6.intro.length;
SCR['c6-challenge'] = {
  steps: () => NC,
  render() {
    const st = step();
    return `<div class="narrow">${A.head('Chapter 6 · Breakout Mission', 'The Final Challenge')}${A.dlg(L.c6.intro, Math.min(NC, st + 1))}
      ${st >= NC ? `<div class="titlecard"><div class="kick blink">⚠ Emergency challenge</div><h1 class="h-xl">Three Impossible<br>Situations</h1><p class="lead">Think together. Make a choice. Defend it.</p></div>` : ''}</div>`;
  }
};

/* ═════════════ 6.2 MISSION INSTRUCTIONS + КОМАНДИ ═════════════ */
SCR['c6-teams'] = {
  steps: () => 0,
  render() {
    const ts = teams();
    return `${A.head('Chapter 6 · Mission Instructions', 'Your mission')}
      <div class="g2"><div class="panel"><ol class="mission">${L.c6.mission.map(m => `<li>${esc(m)}</li>`).join('')}</ol>
        <div class="rules">${L.c6.rules.map(r => `<span>${esc(r)}</span>`).join('')}</div>
        <div class="kick mt2">ICQs</div>${A.icqList('b', L.c6.icq)}</div>
      <div class="panel"><div class="kick">Team goals (supportive, not compulsory)</div><ul class="goals">${L.c6.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div></div>
      <div class="panel mt"><div class="row"><h2 class="h-m grow">👥 Teams</h2>
        <span class="tch row">${[['teams', 'Teams'], ['pairs', 'Pairs'], ['solo', 'Solo']].map(([k, n]) => `<button class="btn xs ${S().teamMode === k ? 'on' : ''}" data-a="teamMode" data-m="${k}">${n}</button>`).join('')}
        <button class="btn xs" data-a="teamsRnd">🎲 Random</button><button class="btn xs" data-a="teamsOrd">↺ In order</button><button class="btn xs" data-a="copyAll">📋 Copy all sheets</button></span></div>
        <div class="teamgrid">${ts.map(t => `<div class="team"><div class="row"><b class="h-s grow">${esc(t.name)}</b><span class="chip">Situations ${t.set}1–${t.set}3</span><button class="btn xs tch" data-a="copySheet" data-t="${t.id}">📋 Copy sheet</button></div>
          <div class="members">${t.members.map(id => { const s = E().byId(id); return s ? `<span class="mem ${s.active ? '' : 'off'}">${esc(s.av)} ${esc(s.name)}<select class="sel xs tch" data-a2="moveMem" data-id="${s.id}" aria-label="Move ${esc(s.name)} to another team">${ts.map(o => `<option value="${o.id}" ${o.id === t.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}<option value="+">New team</option></select></span>` : ''; }).join('')}</div>
          <div class="tiny">${sitsOf(t).map(s => esc(s.title)).join(' · ')}</div></div>`).join('')}</div>
        <p class="tiny mt">${A.live && A.live.on ? '📡 Live Mode: each student sees only their team’s three situations.' : '📺 Broadcast Mode: copy each team’s sheet into the Zoom chat before opening Breakout Rooms.'}</p></div>`;
  }
};
A.act.teamsRnd = () => { buildTeams(true); A.draw(); };
A.act.teamsOrd = () => { buildTeams(false); A.draw(); };
document.addEventListener('change', e => {
  const el = e.target; if (el.dataset.a2 !== 'moveMem') return;
  const ts = S().teams, id = el.dataset.id;
  ts.forEach(t => { t.members = t.members.filter(m => m !== id); });
  if (el.value === '+') { const i = ts.length; ts.push({ id: NAMES[i] || ('T' + i), name: 'Team ' + (NAMES[i] || i + 1), set: i % 2 ? 'B' : 'A', members: [id], idx: 0, decided: [false, false, false], ready: false, reported: false, notes: {} }); }
  else ts.find(t => t.id === el.value).members.push(id);
  S().teams = ts.filter(t => t.members.length); S().teams.forEach((t, i) => { t.id = NAMES[i]; t.name = 'Team ' + NAMES[i]; });
  A.save(); A.draw();
});

/* ═════════════ 6.2 BREAKOUT ═════════════ */
SCR['c6-breakout'] = {
  steps: () => 0,
  render() {
    const ts = teams(), vt = S().viewTeam && ts.find(t => t.id === S().viewTeam) || ts[0];
    const allDone = ts.every(t => t.decided.every(Boolean));
    const sit = sitsOf(vt)[vt.idx];
    return `${A.head('Chapter 6 · Breakout Rooms', 'Three Impossible Situations')}
      <div class="brk-top">${A.timerBox('breakout', 300, { big: true })}
        <div class="tprog">${ts.map(t => `<button class="tp-card ${t.id === vt.id ? 'on' : ''} ${t.ready ? 'ready' : ''}" data-a="viewTeam" data-t="${t.id}">
          <b>${esc(t.name)}</b><span class="tiny">${esc(memberNames(t))}</span><span class="pips">${t.decided.map((d, i) => `<i class="${d ? 'ok' : ''}" title="Situation ${i + 1}">${d ? '✓' : i + 1}</i>`).join('')}</span>
          <span class="chip ${t.ready ? 'ok' : ''}">${t.ready ? '✓ Ready' : t.decided.filter(Boolean).length + '/3'}</span></button>`).join('')}</div></div>
      ${allDone ? `<div class="titlecard sm"><h2 class="h-l">CHALLENGE COMPLETE!</h2><p class="lead">Get ready to share your decisions.</p></div>` : ''}
      <div class="sitnav row"><button class="btn sm" data-a="sitPrev" ${vt.idx === 0 ? 'disabled' : ''}>◀ Previous</button><span class="chip">Situation ${vt.idx + 1}/3</span><button class="btn sm" data-a="sitNext" ${vt.idx >= 2 ? 'disabled' : ''}>Next ▶</button>
        <span class="grow"></span><button class="btn sm ${vt.decided[vt.idx] ? 'ok' : 'pri'}" data-a="decide" data-t="${vt.id}">${vt.decided[vt.idx] ? '✓ Decision made (undo)' : '✅ We’ve made our decision'}</button>
        <button class="btn sm tch ${vt.ready ? 'ok' : ''}" data-a="teamReady" data-t="${vt.id}">${vt.ready ? '✓ Team ready' : 'Mark team ready'}</button></div>
      ${sitCard(sit, vt)}
      <details class="mt"><summary class="small">📝 Optional short notes (secondary)</summary><textarea rows="2" data-field="note:${vt.id}:${vt.idx}" placeholder="Optional — no writing required" style="width:100%">${esc(vt.notes[vt.idx] || '')}</textarea></details>`;
  }
};
const vTeam = () => { const ts = teams(); return S().viewTeam && ts.find(t => t.id === S().viewTeam) || ts[0]; };
A.act.viewTeam = el => { S().viewTeam = el.dataset.t; A.save(); A.draw(); };
A.act.sitPrev = () => { const t = vTeam(); t.idx = Math.max(0, t.idx - 1); A.save(); A.draw(); };
A.act.sitNext = () => { const t = vTeam(); t.idx = Math.min(2, t.idx + 1); A.save(); A.draw(); };
A.act.decide = el => { const t = teams().find(x => x.id === el.dataset.t); t.decided[t.idx] = !t.decided[t.idx]; if (t.decided[t.idx]) { A.sfx('xp'); if (t.idx < 2) t.idx++; } if (t.decided.every(Boolean)) { t.ready = true; A.banner(t.name + ': challenge complete!', 'ok'); } A.save(); A.draw(); };
A.act.teamReady = el => { const t = teams().find(x => x.id === el.dataset.t); t.ready = !t.ready; A.save(); A.draw(); };
document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.field; if (!f || !f.startsWith('note:')) return;
  const [, tid, i] = f.split(':'); const t = teams().find(x => x.id === tid); if (t) { t.notes[i] = e.target.value.slice(0, 300); A.save(); }
});
/* дії з пристроїв (Live) */
A.liveDecide = (sid, i) => { const t = teams().find(x => x.members.includes(sid)); if (!t || i < 0 || i > 2) return false; t.decided[i] = true; if (t.decided.every(Boolean)) t.ready = true; A.save(); return true; };
A.liveReady = sid => { const t = teams().find(x => x.members.includes(sid)); if (!t) return false; t.ready = true; A.save(); return true; };

/* ═════════════ 6.3 SHARE YOUR DECISIONS ═════════════ */
const NR = L.c6.report.length;
SCR['c6-report'] = {
  steps: () => NR,
  render() {
    const st = step(), ts = teams();
    if (st < NR) return `<div class="narrow">${A.head('Chapter 6 · Team Reports', 'Share Your Decisions')}${A.dlg(L.c6.report, st + 1)}</div>`;
    const t = ts[Math.min(S().report.team || 0, ts.length - 1)];
    const ex = L.c6.examples[t.set];
    return `${A.head('Chapter 6 · Team Reports', t.name + ' reports', 'Each team has up to two minutes. Everyone speaks.')}
      <div class="row tabs2">${ts.map((x, i) => `<button class="btn sm ${x.id === t.id ? 'on' : ''}" data-a="repTeam" data-i="${i}">${esc(x.name)} ${x.reported ? '✓' : ''}</button>`).join('')}<span class="grow"></span>${A.timerBox('report', 120)}</div>
      <div class="small mt0">👥 ${esc(memberNames(t))}</div>
      <div class="minis">${sitsOf(t).map(s => sitCard(s, t, { mini: true })).join('')}</div>
      <div class="g2 mt"><div class="panel"><div class="kick">Presentation template</div><ol class="tpl">${L.c6.template.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
        <div class="panel"><div class="kick">Peer questions (optional)</div><ul class="peerq">${L.c6.peer.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <details class="tch mt"><summary class="small">Example report (Teacher Notes)</summary>${ex.map((x, i) => `<p class="small"><b>Student ${t.set === 'B' && i === 2 ? 1 : i + 1}:</b> ${esc(x)}</p>`).join('')}</details></div></div>
      <div class="row mt"><button class="btn ${t.reported ? 'ok' : 'pri'}" data-a="reported" data-t="${t.id}">${t.reported ? '✓ Report given (undo)' : '✅ Report given'}</button></div>`;
  }
};
A.act.repTeam = el => { S().report.team = +el.dataset.i; const t = S().timers.report; if (t) { t.running = false; t.left = t.dur; } A.save(); A.draw(); };
A.act.reported = el => { const t = teams().find(x => x.id === el.dataset.t); t.reported = !t.reported; if (t.reported) { A.sfx('xp'); const i = teams().indexOf(t); if (i < teams().length - 1) S().report.team = i + 1; } A.save(); A.draw(); };

/* ═════════════ 6.4 RESULTS ═════════════ */
const NRE = L.c6.resultsEnd.length;
const SIT_OPTS = L.situations.map(s => ({ id: s.id, t: s.title }));
SCR['c6-results'] = {
  steps: () => NRE,
  render() {
    const st = step();
    const xp = A.missionXP(L.xp[4]);
    if (st === 0) return `${A.head('Chapter 6 · The Challenge Results', L.c6.resultsQ, 'Optional reflection vote — no team wins.')}
      ${A.voteBox('results', SIT_OPTS)}<div class="row mt"><button class="btn sm ghost tch" data-a="skipResults">⏭ Skip this screen</button></div>`;
    return `<div class="narrow"><div class="achv"><div class="medal" aria-hidden="true">🏆</div><div><div class="kick">Achievement</div><h2 class="h-l">IMPOSSIBLE MADE POSSIBLE</h2><p class="lead">+${xp} Team XP</p></div></div>${A.dlg(L.c6.resultsEnd, st)}</div>`;
  }
};
A.act.skipResults = () => A.setStep(1);

/* ═════════════ 7.1 PORTALS ═════════════ */
SCR['c7-portals'] = {
  steps: () => L.c7.portals.length - 1,
  render() {
    return `<div class="split"><div class="sc-visual">${A.castStrip(['leo', 'mia', 'gm'])}<div class="portals-art" aria-hidden="true">${L.c7.options.map(o => `<span>${o.icon}</span>`).join('')}</div></div>
      <div class="sc-text">${A.head('Chapter 7 · The Final Choice', 'The Future of Reality')}${A.dlg(L.c7.portals, step() + 1)}</div></div>`;
  }
};

/* ═════════════ 7.2 CHOOSE YOUR ENDING ═════════════ */
const ENDOPTS = L.c7.options;
function hybridPool() {
  return Object.entries(S().feat).filter(([, r]) => r === 'keep').map(([id]) => {
    const t = E().task('speaking', id), v = A.vote('feat:' + id), k = A.voteCount('feat:' + id, 'keep'), r = A.voteCount('feat:' + id, 'remove');
    return { id, t, keep: k, pct: k + r ? k / (k + r) : 1 };
  }).sort((a, b) => b.pct - a.pct || b.keep - a.keep);
}
function hybridState() {
  const pool = hybridPool();
  const chosen = S().hybrid;
  if (chosen) return { chosen, pool, tie: null };
  if (pool.length <= 3) return { chosen: null, pool, tie: null, auto: pool.map(p => p.id) };
  const third = pool[2], tied = pool.filter(p => p.pct === third.pct && p.keep === third.keep);
  const sure = pool.filter(p => p.pct > third.pct || (p.pct === third.pct && p.keep > third.keep));
  if (sure.length + tied.length <= 3) return { chosen: null, pool, auto: sure.concat(tied).map(p => p.id) };
  return { chosen: null, pool, sure: sure.map(p => p.id), tied: tied.map(p => p.id), need: 3 - sure.length };
}
A.hybridFeatures = () => { const h = hybridState(); return h.chosen || h.auto || (h.sure || []).concat(S().hybridTmp || []); };
A.hybridResolved = () => { const h = hybridState(); return !!(h.chosen || h.auto); };
SCR['c7-choose'] = {
  steps: () => 0,
  onNext() { if (!S().ending) { A.toast('Close the vote and confirm the ending first.'); return true; } A.go('c7-ending'); return true; },
  render() {
    const v = A.vote('ending'), lead = v.closed ? A.voteLeaders('ending', ENDOPTS.map(o => ({ id: o.id }))) : [];
    const rk = 'ending-r', rv = S().votes[rk];
    let decision = '';
    if (v.closed && !S().ending) {
      if (lead.length === 1) decision = confirmBtn(lead[0].id);
      else if (lead.length > 1) {
        const rlead = rv && rv.closed ? A.voteLeaders(rk, lead.map(l => ({ id: l.id }))) : [];
        decision = `<div class="warn mt">It’s a tie between ${lead.map(l => '<b>' + esc(ENDOPTS.find(o => o.id === l.id).name) + '</b>').join(' and ')}.</div>
          <div class="panel mt"><div class="kick">Run-off vote</div>${A.voteBox(rk, lead.map(l => { const o = ENDOPTS.find(x => x.id === l.id); return { id: o.id, l: o.l, t: o.name, icon: o.icon }; }))}
          ${rlead.length === 1 ? confirmBtn(rlead[0].id) : ''}</div>
          <div class="row mt tch"><span class="small">Or decide transparently:</span>${lead.map(l => `<button class="btn sm" data-a="endPick" data-v="${l.id}">${esc(ENDOPTS.find(o => o.id === l.id).name)}</button>`).join('')}</div>`;
      } else decision = `<div class="warn mt">No votes recorded. Reopen the vote or choose:</div><div class="row mt tch">${ENDOPTS.map(o => `<button class="btn sm" data-a="endPick" data-v="${o.id}">${esc(o.name)}</button>`).join('')}</div>`;
    }
    if (S().ending) decision = `<div class="ok-box mt">Final reality: <b>${esc(ENDOPTS.find(o => o.id === S().ending).name)}</b> <button class="btn sm pri" data-a="goto" data-id="c7-ending">▶ Show the ending</button> <button class="btn xs ghost tch" data-a="endReset">Change</button></div>`;
    const showHybrid = (lead.length === 1 && lead[0].id === 'hybrid') || S().ending === 'hybrid' || (lead.some(l => l.id === 'hybrid'));
    return `${A.head('Chapter 7 · The Final Choice', L.c7.q, 'Each player has one vote.')}
      <div class="endcards">${ENDOPTS.map(o => `<div class="endc ${v.closed && lead.length === 1 && lead[0].id === o.id ? 'win' : ''}" ${A.bg(o.img)}><div class="endc-in"><span class="eicon" aria-hidden="true">${o.icon}</span><b class="vl">${o.l}</b><h3 class="h-m">${esc(o.name)}</h3><p class="small">${esc(o.d)}</p></div></div>`).join('')}</div>
      ${A.voteBox('ending', ENDOPTS.map(o => ({ id: o.id, l: o.l, t: o.name, icon: o.icon })))}
      ${decision}
      ${showHybrid ? hybridPanel() : ''}`;
  }
};
function confirmBtn(id) { const o = ENDOPTS.find(x => x.id === id); return `<div class="row mt"><span class="lead grow">Result: <b>${o.icon} ${esc(o.name)}</b></span><button class="btn pri tch" data-a="endPick" data-v="${id}">✓ Confirm ending</button></div>`; }
function hybridPanel() {
  const h = hybridState();
  const name = id => { const t = E().task('speaking', id); return t ? t.icon + ' ' + t.name : id; };
  let body = '';
  if (h.chosen) { const more = h.chosen.length < 3 ? L.banks.speaking.filter(t => !h.chosen.includes(t.id) && (S().feat[t.id] || t.pin)) : [];
    body = `<div class="fsum">${h.chosen.map(id => `<span class="chip ok">${esc(name(id))}</span>`).join('') || '<span class="small">No features — normal life.</span>'}</div>${more.length ? `<div class="row tch"><span class="small">Add (supplementary vote):</span>${more.map(t => `<button class="btn xs" data-a="hybAdd" data-t="${t.id}">＋ ${esc(t.icon + ' ' + t.name)}</button>`).join('')}</div>` : ''}<button class="btn xs ghost tch mt" data-a="hybReset">Change selection</button>`; }
  else if (h.auto) {
    body = `<div class="fsum">${h.auto.length ? h.auto.map(id => `<span class="chip ok">${esc(name(id))}</span>`).join('') : '<span class="small">No features were approved in Chapter 5.</span>'}</div>`;
    if (h.auto.length < 3) {
      const extra = L.banks.speaking.filter(t => !h.auto.includes(t.id) && (S().feat[t.id] || t.pin));
      body += `<p class="small mt">Fewer than three features were approved. Keep only these, or hold a quick supplementary show of hands and add features:</p>
        <div class="row tch">${extra.filter(t => !h.auto.includes(t.id)).map(t => `<button class="btn xs" data-a="hybAdd" data-t="${t.id}">＋ ${esc(t.icon + ' ' + t.name)}</button>`).join('')}</div>
        <div class="row mt tch"><button class="btn xs ok" data-a="hybKeep">✓ Keep these ${h.auto.length}</button></div>`;
    }
  } else { const tmp = S().hybridTmp || []; body = `<div class="fsum">${h.sure.concat(tmp).map(id => `<span class="chip ok">${esc(name(id))}</span>`).join('') || '<span class="small">—</span>'}</div><p class="small mt">Several features are tied for the last place${h.need > 1 ? 's' : ''} — quick class choice (${tmp.length}/${h.need}):</p><div class="row tch">${h.tied.map(id => `<button class="btn xs ${tmp.includes(id) ? 'on' : ''}" data-a="hybTie" data-t="${id}">${tmp.includes(id) ? '✓ ' : ''}${esc(name(id))}</button>`).join('')}</div>`; }
  return `<div class="panel mt"><div class="kick">Hybrid Reality · features from Chapter 5</div>${body}</div>`;
}
A.act.endPick = el => { if (el.dataset.v === 'hybrid' && !A.hybridResolved()) { A.toast('First choose which features to keep (see the Hybrid Reality panel).'); return; } S().ending = el.dataset.v; const v = A.vote('ending'); if (!v.closed) v.closed = true; v.result = el.dataset.v; A.save(); A.sfx('end'); A.draw(); };
A.act.endReset = () => { S().ending = null; A.save(); A.draw(); };
A.act.hybReset = () => { S().hybrid = null; A.save(); A.draw(); };
A.act.hybKeep = () => { S().hybrid = hybridState().auto.slice(); A.save(); A.draw(); };
A.act.hybAdd = el => { const cur = (S().hybrid || hybridState().auto || []).slice(); if (!cur.includes(el.dataset.t) && cur.length < 3) cur.push(el.dataset.t); S().hybrid = cur; A.save(); A.draw(); };
A.act.hybTie = el => { const h = hybridState(); let cur = (S().hybridTmp || []).slice(); const id = el.dataset.t; cur = cur.includes(id) ? cur.filter(x => x !== id) : cur.concat(id); if (cur.length >= h.need) { S().hybrid = h.sure.concat(cur.slice(0, h.need)); S().hybridTmp = null; } else S().hybridTmp = cur; A.save(); A.draw(); };

/* ═════════════ 7.2 ENDING ═════════════ */
SCR['c7-ending'] = {
  steps: () => { const e = S().ending; return e ? L.c7.endings[e].lines.length : 0; },
  bg: () => S().ending ? L.c7.endings[S().ending].img : 'final-portals',
  render() {
    const e = S().ending;
    if (!e) return `<div class="narrow"><div class="panel c"><p class="lead">🌐 The class has not chosen a reality yet.</p></div><button class="btn" data-a="goto" data-id="c7-choose">◀ Back to the vote</button></div>`;
    const en = L.c7.endings[e], st = step();
    const feats = e === 'hybrid' ? A.hybridFeatures() : [];
    return `<div class="ending e-${e}"><div class="titlecard"><div class="kick">Ending</div><h1 class="h-xl">${esc(en.title)}</h1></div>
      ${e === 'hybrid' ? `<div class="fsum c">${feats.length ? feats.map(id => { const t = E().task('speaking', id); return `<span class="chip ok big">${t.icon} ${esc(t.name)}</span>`; }).join('') : '<span class="small">Normal life — no extra features were kept.</span>'}</div>` : ''}
      <div class="narrow">${st ? A.dlg(en.lines, st) : '<p class="lead c">▸ Next</p>'}</div></div>`;
  }
};

/* ═════════════ 7.3 MISSION COMPLETE ═════════════ */
SCR['c7-complete'] = {
  steps: () => 0,
  render() {
    const seen = A.wordsSeen().length;
    const lp = A.stageProgress('listening'), gp = A.stageProgress('grammar'), sp = A.stageProgress('speaking');
    const types = new Set(); Object.entries(S().eng.done.grammar || {}).forEach(([tid, v]) => { if (v.res !== 'skip') types.add(E().task('grammar', tid).k); });
    const reviewed = Object.keys(S().tabsSeen || {}).length;
    const ts = teams(), dec = ts.reduce((n, t) => n + t.decided.filter(Boolean).length, 0);
    const listenDone = A.vote('gist').closed && !lp.pending;
    const ach = [
      [seen === 16, '🗺️', 'World Explorer', 'All 16 words encountered'],
      [listenDone, '📡', 'Signal Received', 'Listening completed'],
      [gp.assigned > 0 && !gp.pending && gp.completed > 0, '🔧', 'System Fixer', 'All repair modules done'],
      [sp.completed > 0 && !sp.pending, '⚙', 'Rule Maker', 'World settings decided'],
      [ts.length && dec === ts.length * 3, '🏆', 'Impossible Made Possible', 'All breakout situations decided'],
      [!!S().ending, '🌐', 'Reality Masters', 'Final reality chosen']
    ];
    const end = S().ending ? ENDOPTS.find(o => o.id === S().ending) : null;
    return `<div class="complete"><div class="titlecard"><div class="kick">Lesson 36</div><h1 class="h-xl">Mission Complete</h1>${ach[5][0] ? '<p class="lead gold">Achievement unlocked: REALITY MASTERS</p>' : ''}</div>
      <div class="stats">
        ${stat('📖', 'Vocabulary encountered', seen + '/16')}${stat('🎧', 'Listening', listenDone ? 'Completed' : lp.completed + '/' + lp.assigned + ' questions')}
        ${stat('🧩', 'Conditional types practised', types.size + '/4' + (reviewed ? ' · reviewed ' + reviewed + '/4' : ''))}${stat('🗣', 'Speaking tasks completed', (A.stageProgress('warmup').completed + sp.completed) + '')}
        ${stat('👥', 'Breakout challenges', dec + '/' + ts.length * 3)}${stat('🌐', 'Final reality', end ? end.icon + ' ' + end.name : '—')}
        ${stat('⭐', 'Total Team XP', A.totalXP() + ' / 500 · Level ' + A.level())}</div>
      <div class="achs">${ach.filter(a => a[0]).map(a => `<div class="ach"><span>${a[1]}</span><b>${esc(a[2])}</b><span class="tiny">${esc(a[3])}</span></div>`).join('') || '<p class="small">Complete the missions to unlock achievements.</p>'}</div>
      <div class="panel mt"><div class="kick">Quick reflection (optional)</div><p class="h-m">${esc(L.c7.reflection)}</p>
        <div class="row">${E().active().map(s => `<button class="btn xs ${S().reflect[s.id] ? 'ok' : ''}" data-a="reflect" data-id="${s.id}">${esc(s.av)} ${esc(s.name)} ${S().reflect[s.id] ? '✓' : ''}</button>`).join('')}</div></div>
      <p class="tagline">${esc(L.c7.tagline)}</p>
      <div class="row c mt"><button class="btn big pri" data-a="goto" data-id="zone">🎮 Enter the Game Zone</button></div></div>`;
  }
};
const stat = (i, l, v) => `<div class="stat"><span class="si">${i}</span><div><div class="tiny">${esc(l)}</div><b>${esc(v)}</b></div></div>`;
A.act.reflect = el => { S().reflect[el.dataset.id] = !S().reflect[el.dataset.id]; A.save(); A.draw(); };
})();
