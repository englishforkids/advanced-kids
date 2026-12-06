/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · ЕТАП 7 — BREAKOUT MISSION: CREATE YOUR PERFECT REALITY
   команди · ролі · світи · Reality Builder · таймер · презентації · голосування
   Zoom-кімнати вчитель відкриває сам (інтеграції із Zoom немає).
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, R = A.R;
const E = () => A.eng, S = () => A.S;

/* ── команди ── */
function sizesFor(mode, n) {
  if (n <= 0) return [];
  if (mode === 'solo') return Array(n).fill(1);
  if (mode === 'pairs') { if (n === 1) return [1]; const a = Array(Math.floor(n / 2)).fill(2); if (n % 2) a[a.length - 1] = 3; return a; }
  return (L.defaultGroups[Math.min(8, n)] || [n]).slice();
}
function bo() {
  if (!S().bo) S().bo = { mode: 'teams', assign: 'auto', teams: [], present: 0, peerOn: true, sel: null, rev: {} };
  return S().bo;
}
function rolesFor(n) {
  const ids = L.roles.map(r => r.id);
  if (n <= 1) return [ids];
  if (n === 2) return [['rule', 'ability'], ['past', 'present']];
  if (n === 3) return [['rule'], ['ability'], ['past', 'present']];
  const out = Array.from({ length: n }, () => []); ids.forEach((r, i) => out[i % n].push(r)); return out;
}
function rebuild() {
  const b = bo(), act = E().active().map(s => s.id), sizes = sizesFor(b.mode, act.length);
  const old = b.teams;
  let k = 0;
  b.teams = sizes.map((n, i) => { const prev = old[i] || {}; const members = act.slice(k, k + n); k += n;
    return { id: 't' + (i + 1), name: prev.name || 'Team ' + (i + 1), members, world: prev.world || null, worldName: prev.worldName || '', notes: prev.notes || {} }; });
  if (b.sel && !b.teams.find(t => t.id === b.sel)) b.sel = null;
}
A.syncTeams = function () {
  const b = bo();
  if (b.assign === 'auto' || !b.teams.length) { rebuild(); A.save(); return; }
  /* manual: неактивні лишаються в історії, нові учні — у найменшу команду */
  const act = new Set(E().active().map(s => s.id));
  const inTeam = new Set(b.teams.flatMap(t => t.members));
  E().active().forEach(s => { if (!inTeam.has(s.id)) { const t = b.teams.slice().sort((x, y) => x.members.filter(m => act.has(m)).length - y.members.filter(m => act.has(m)).length)[0]; t.members.push(s.id); } });
  A.save();
};
const teams = () => { if (!bo().teams.length) rebuild(); return bo().teams; };
const activeMembers = t => t.members.filter(id => (E().byId(id) || {}).active);
const roleMap = t => { const m = activeMembers(t), rs = rolesFor(m.length); const out = {}; m.forEach((id, i) => { out[id] = rs[i] || []; }); return out; };
const roleName = id => (L.roles.find(r => r.id === id) || {}).n;
const worldOf = t => t.world ? L.worlds.find(w => w.id === t.world) : null;
const realityName = t => t.worldName || (worldOf(t) ? worldOf(t).n : t.name);
const selTeam = () => { const b = bo(); const ts = teams(); return ts.find(t => t.id === b.sel) || ts[0]; };
A.teams = teams; A.realityName = realityName;

const head = (kick, title, extra) => `<div class="shead"><div class="grow"><span class="kick">${kick}</span><h2 class="h-l">${title}</h2></div>${extra || ''}</div>`;
const teamTabs = () => teams().length > 1 ? `<div class="mtabs" role="tablist">${teams().map(t => `<button class="btn sm ${selTeam().id === t.id ? 'on' : ''}" data-a="boSel" data-id="${t.id}" role="tab" aria-selected="${selTeam().id === t.id}">${esc(t.name)}${t.world ? ' · ' + worldOf(t).ic : ''}</button>`).join('')}</div>` : '';
const timerPanel = () => `<div class="panel tight"><div class="row" style="justify-content:space-between"><span class="kick">Breakout timer</span>
  <div class="phases">${L.mission.schedule.map(p => `<button class="${(S().ui.boPhase || 'prep') === p.id ? 'cur' : ''}" data-a="boPhase" data-v="${p.id}" data-s="${p.sec}">${esc(p.n)} ${p.sec / 60}′</button>`).join('')}</div></div>
  <div class="mt">${A.timerHTML('breakout')}</div><p class="tiny">Keeps time even if this tab loses focus. A gentle signal appears at the end. Zoom rooms are not closed automatically.</p></div>`;

/* ── тексти для Zoom ── */
function missionText(t) {
  const rm = t ? roleMap(t) : {};
  const lines = ['THE GLITCH IN REALITY — BREAKOUT MISSION', 'CREATE YOUR PERFECT REALITY', ''];
  if (t) { lines.push('Team: ' + t.name + (t.world ? ' · World: ' + realityName(t) : '')); lines.push(''); }
  lines.push('YOUR MISSION'); L.mission.steps.forEach((s, i) => lines.push((i + 1) + '. ' + s)); lines.push('');
  lines.push('FOUR IDEAS'); L.builder.forEach((b, i) => lines.push((i + 1) + '. ' + b.h + ' (' + L.timelines[b.k].cond + '): ' + b.starter)); lines.push('Steps 3 and 4: use the SAME past event.'); lines.push('');
  if (t) { lines.push('ROLES'); Object.entries(rm).forEach(([id, rs]) => lines.push('• ' + E().nameOf(id) + ' — ' + rs.map(roleName).join(' + '))); lines.push(''); }
  lines.push('Preparation time: 4 minutes. Writing is optional. Everyone speaks!');
  return lines.join('\n');
}
function presentationText(t) {
  const n = t.notes || {}; const nm = realityName(t);
  return ['Welcome to our world!', 'Our reality is called ' + nm + '.', n.rule || 'Everyone can... as long as...', n.ability || 'Supposing we could..., we would...', n.past || 'If people had..., they could have...', n.present || 'If people had..., we would... now.', n.why ? 'Choose our reality because ' + n.why : 'Choose our reality because...'].join('\n');
}
Object.assign(A.act, {
  boSel: el => { bo().sel = el.dataset.id; A.save(); A.draw(); },
  boMode: el => { bo().mode = el.dataset.v; rebuild(); A.save(); A.draw(); },
  boAssign: el => { bo().assign = el.dataset.v; if (el.dataset.v === 'auto') rebuild(); A.save(); A.draw(); },
  boRebuild: () => { rebuild(); A.save(); A.draw(); A.toast('Teams rebuilt'); },
  boAddTeam: () => { const b = bo(); const n = b.teams.length + 1; b.teams.push({ id: 't' + Date.now().toString(36), name: 'Team ' + n, members: [], world: null, worldName: '', notes: {} }); b.assign = 'manual'; A.save(); A.draw(); },
  boDelTeam: el => { const b = bo(); const t = b.teams.find(x => x.id === el.dataset.id); if (!t || b.teams.length <= 1) return; const to = b.teams.find(x => x.id !== t.id); to.members.push(...t.members); b.teams = b.teams.filter(x => x.id !== t.id); A.save(); A.draw(); },
  copyMission: el => { const t = el.dataset.id ? teams().find(x => x.id === el.dataset.id) : null; A.copy(missionText(t), 'Mission copied — paste it into the Zoom chat'); },
  copyAllMissions: () => A.copy(teams().map(missionText).join('\n\n────────\n\n'), 'All team missions copied'),
  copyPres: el => { const t = teams().find(x => x.id === el.dataset.id); if (t) A.copy(presentationText(t), 'Presentation copied'); },
  world: el => { const t = selTeam(); t.world = el.dataset.v; A.save(); A.sfx('tick'); A.draw(); },
  boPhase: el => { S().ui.boPhase = el.dataset.v; A.tReset('breakout', +el.dataset.s); A.draw(); },
  boRev: el => { const r = bo().rev; r[el.dataset.k] = !r[el.dataset.k]; A.save(); A.draw(); },
  boPres: el => { bo().present = +el.dataset.v; A.tReset('present', 45); A.save(); A.draw(); },
  boPeer: () => { bo().peerOn = !bo().peerOn; A.save(); A.draw(); }
});
Object.assign(A.inp, {
  teamName: el => { const t = teams().find(x => x.id === el.dataset.id); if (t) { t.name = el.value.slice(0, 30) || t.name; A.save(); } },
  worldName: el => { const t = selTeam(); t.worldName = el.value.slice(0, 40); A.save(); },
  note: el => { const t = teams().find(x => x.id === el.dataset.id); if (t) { t.notes[el.dataset.k] = el.value.slice(0, 220); A.save(); } },
  moveMember: el => { const b = bo(); const sid = el.dataset.sid; b.teams.forEach(t => { t.members = t.members.filter(m => m !== sid); }); const to = b.teams.find(t => t.id === el.value); if (to) to.members.push(sid); b.assign = 'manual'; A.save(); A.draw(); }
});

/* ════════ 7.1 BRIEFING ════════ */
R['s7-brief'] = {
  steps: () => 2,
  render() {
    const st = A.sub('s7-brief'), M = L.mission;
    return `<div class="scene">${A.bg('world-custom', 'strong')}
      ${head('Stage 7 · Breakout Mission', 'Create Your Perfect Reality', `<button class="btn sm tch" data-a="copyMission">📋 Copy Mission for Zoom</button>`)}
      <div class="steps">${['Briefing', 'Your mission & ICQs'].map((n, i) => `<button class="${st === i ? 'cur' : ''}" data-a="sub" data-id="s7-brief" data-v="${i}">${i + 1}. ${n}</button>`).join('')}</div>
      ${st === 0 ? `<div class="g2 wide"><div class="panel holo"><div class="kick">Mission briefing</div>${M.brief.map(x => `<p class="lead">${esc(x)}</p>`).join('')}</div>
          <div class="col">${L.builder.map((b, i) => `<div class="bstep" style="--c:${L.timelines[b.k].color}"><div class="h"><span class="no">${i + 1}</span>${esc(b.h)}</div><div class="small">${A.tl(b.k, true)} ${esc(b.starter)}</div></div>`).join('')}</div></div>`
      : `<div class="g2"><div class="panel"><div class="kick">YOUR MISSION</div><ol class="lead" style="padding-left:1.3rem">${M.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
          <div class="panel"><div class="kick">Check you understand</div><div class="ccq mt" style="--c:var(--cy)">${M.icq.map((q, i) => `<div class="cq"><b>${esc(q[0])}</b><span class="a">${bo().rev['icq' + i] ? esc(q[1]) : `<button class="btn xs" data-a="boRev" data-k="icq${i}">Reveal</button>`}</span></div>`).join('')}</div></div></div>
        <div class="row mt2"><button class="btn big pri" data-a="goto" data-id="s7-teams">BREAKOUT SETUP →</button></div>`}</div>`;
  }
};

/* ════════ 7.2 BREAKOUT ROOM SETUP ════════ */
R['s7-teams'] = {
  render() {
    const b = bo(), ts = teams();
    return `<div class="scene">${A.bg('world-custom', 'soft')}
      ${head('Stage 7 · Breakout Mission', 'Breakout Room Setup', `<button class="btn sm" data-a="copyAllMissions">📋 Copy all missions</button>`)}
      <div class="panel tight tch"><div class="row">
        <span class="small">Mode</span>${['solo', 'pairs', 'teams'].map(m => `<button class="btn sm ${b.mode === m ? 'on' : ''}" data-a="boMode" data-v="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}
        <span class="small" style="margin-left:1rem">Assignment</span>${['auto', 'manual'].map(m => `<button class="btn sm ${b.assign === m ? 'on' : ''}" data-a="boAssign" data-v="${m}">${m === 'auto' ? 'Automatic' : 'Manual'}</button>`).join('')}
        <button class="btn sm ghost" data-a="boRebuild">↺ Rebuild</button>${b.assign === 'manual' ? '<button class="btn sm ghost" data-a="boAddTeam">＋ Team</button>' : ''}</div>
        <p class="tiny mt">Default for ${E().active().length} students: ${sizesFor('teams', E().active().length).map(n => n === 1 ? 'solo' : n === 2 ? 'pair' : 'team of ' + n).join(' + ')}. Open the Zoom breakout rooms yourself.</p></div>
      <div class="teams mt">${ts.map(t => { const rm = roleMap(t); return `<div class="team"><div class="row"><input type="text" value="${esc(t.name)}" data-in="teamName" data-id="${t.id}" aria-label="Team name" style="font-weight:800">${b.assign === 'manual' && ts.length > 1 ? `<button class="btn xs ghost tch" data-a="boDelTeam" data-id="${t.id}" aria-label="Remove team">✕</button>` : ''}</div>
        <div class="mt">${t.members.map(id => { const s = E().byId(id); if (!s) return ''; return `<div class="mem" style="${s.active ? '' : 'opacity:.45'}"><b class="grow">${esc(s.name)}</b><span class="small">${(rm[id] || []).map(roleName).join(' + ') || (s.active ? '' : 'inactive')}</span>
          ${b.assign === 'manual' ? `<select class="tch" data-in="moveMember" data-sid="${id}" style="width:auto;min-height:32px;padding:.1rem .3rem" aria-label="Move ${esc(s.name)}">${ts.map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}</div>`; }).join('') || '<p class="small">No students yet.</p>'}</div>
        <button class="btn xs mt" data-a="copyMission" data-id="${t.id}">📋 Copy mission</button></div>`; }).join('')}</div>
      <div class="panel tight mt"><div class="kick">Group roles — everyone speaks</div><div class="row mt">${L.roles.map(r => `<span class="chip">${A.tl(r.k, true)} ${esc(r.n)}</span>`).join('')}</div>
        <p class="tiny">2 students → two roles each · 3 students → one student combines Time Traveller + Reality Analyst · 4 → one role each.</p></div>
      <div class="g2 mt">${timerPanel()}<div class="row" style="align-items:flex-end"><button class="btn big pri" data-a="goto" data-id="s7-worlds">CHOOSE YOUR WORLD →</button></div></div></div>`;
  }
};

/* ════════ 7.3 CHOOSE YOUR WORLD ════════ */
R['s7-worlds'] = {
  render() {
    const t = selTeam();
    return `<div class="scene">${A.bg(t.world ? worldOf(t).img : 'world-custom', 'soft')}
      ${head('Stage 7 · Breakout Mission', 'Choose Your World', `<span class="chip">${esc(t.name)}</span>`)}
      ${teamTabs()}
      <div class="worlds">${L.worlds.map(w => `<button class="world ${t.world === w.id ? 'sel' : ''}" data-a="world" data-v="${w.id}" aria-pressed="${t.world === w.id}">${A.pic(w.img, w.n)}<span class="inf"><span style="font-size:1.6rem">${w.ic}</span><div class="h-m">${esc(w.n)}</div><div class="small">${esc(w.d)}</div></span></button>`).join('')}</div>
      <div class="g2 mt2"><label class="panel tight"><span class="kick">Your world’s name (optional)</span><input class="mt" type="text" data-in="worldName" value="${esc(t.worldName)}" maxlength="40" placeholder="${esc(t.world ? worldOf(t).n : 'e.g. Pixel Paradise')}"></label>
        <div class="row" style="align-items:flex-end"><button class="btn big pri" data-a="goto" data-id="s7-builder">REALITY BUILDER →</button></div></div></div>`;
  }
};

/* ════════ 7.4 REALITY BUILDER ════════ */
R['s7-builder'] = {
  render() {
    const t = selTeam(), w = worldOf(t), rm = roleMap(t);
    const by = {}; Object.entries(rm).forEach(([id, rs]) => rs.forEach(r => { by[r] = (by[r] || []).concat(E().nameOf(id)); }));
    return `<div class="scene">${A.bg(w ? w.img : 'world-custom', 'soft')}
      ${head('Stage 7 · Breakout Mission', 'Reality Builder', `<span class="chip">${esc(t.name)} · ${w ? w.ic + ' ' + esc(realityName(t)) : 'no world yet'}</span><button class="btn sm" data-a="cheat">📘 Cheat Sheet</button>`)}
      ${teamTabs()}
      <div class="g2 wide"><div class="col">
        ${L.builder.map((b, i) => { const c = L.timelines[b.k].color, kh = 'h' + t.id + b.id, ke = 'e' + t.id + b.id; return `<div class="bstep" style="--c:${c}">
          <div class="h"><span class="no">${i + 1}</span>${esc(b.h)} ${A.tl(b.k, true)}<span class="small" style="margin-left:auto">${esc((by[b.id] || []).join(', '))}${by[b.id] ? ' · ' + esc(b.role) : ''}</span></div>
          <p class="lead" style="margin:.4rem 0">${esc(b.q)}</p><div class="starter">💬 ${esc(b.starter)}</div>
          ${i === 3 ? '<p class="small mt">⚠ Use the <b>same past event</b> as in Step 3.</p>' : ''}
          <div class="row mt"><button class="btn xs" data-a="boRev" data-k="${kh}">💡 Hint</button><button class="btn xs" data-a="boRev" data-k="${ke}">👁 Example</button></div>
          ${bo().rev[kh] ? `<div class="hintb">${esc(b.hint)}</div>` : ''}${bo().rev[ke] ? `<div class="reveal"><div class="ans">${esc(b.ex)}</div></div>` : ''}
          <textarea class="mt" rows="1" data-in="note" data-id="${t.id}" data-k="${b.id}" maxlength="220" placeholder="Team notes (optional)" aria-label="Notes for step ${i + 1}">${esc(t.notes[b.id] || '')}</textarea></div>`; }).join('')}
        <label class="panel tight"><span class="kick">Choose our reality because… (optional)</span><input class="mt" type="text" data-in="note" data-id="${t.id}" data-k="why" value="${esc(t.notes.why || '')}" maxlength="140" placeholder="…life would be one big adventure!"></label>
      </div>
      <div class="col">${timerPanel()}
        <div class="panel tight"><div class="kick">Word Bank</div>${Object.entries(L.wordBank).map(([k, v]) => `<div class="small mt"><b>${esc(k)}</b></div><div class="wb mt">${v.map(x => `<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div>
        <div class="panel tight"><div class="kick">Team members</div>${Object.entries(rm).map(([id, rs]) => `<div class="row mt"><b class="grow">${esc(E().nameOf(id))}</b><span class="small">${rs.map(roleName).join(' + ')}</span></div>`).join('') || '<p class="small">—</p>'}
          <div class="row mt"><button class="btn sm" data-a="copyPres" data-id="${t.id}">📋 Copy Presentation</button><button class="btn sm" data-a="copyMission" data-id="${t.id}">📋 Copy Mission for Zoom</button></div></div>
        <p class="tiny">Writing is optional — teams can prepare everything orally.</p>
        <div class="row"><button class="btn sm ghost" data-a="goto" data-id="s7-examples">Example presentations (hidden)</button><button class="btn big pri" data-a="goto" data-id="s7-present">PRESENT →</button></div></div></div></div>`;
  }
};

/* ════════ 7.5 EXAMPLES (приховані) ════════ */
R['s7-examples'] = {
  render() {
    return `<div class="scene">${A.bg('world-game', 'soft')}
      ${head('Stage 7 · Optional', 'Example Presentations', '<span class="chip">hidden by default</span>')}
      <div class="g2">${L.mission.examples.map((x, i) => `<div class="panel"><div class="row"><b class="h-s grow">${esc(x.h)}</b><button class="btn sm" data-a="boRev" data-k="ex${i}">${bo().rev['ex' + i] ? 'Hide' : '👁 Show'}</button></div>
        ${bo().rev['ex' + i] ? `<ul class="tpl mt" style="padding-left:1.1rem">${x.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : '<p class="small mt">Show this only if a team gets stuck.</p>'}</div>`).join('')}</div>
      <div class="row mt2"><button class="btn" data-a="goto" data-id="s7-builder">◀ Back to the Reality Builder</button><button class="btn pri" data-a="goto" data-id="s7-present">PRESENT →</button></div></div>`;
  }
};

/* ════════ 7.6 PRESENT YOUR REALITY ════════ */
R['s7-present'] = {
  render() {
    const ts = teams(), i = Math.min(bo().present || 0, ts.length - 1), t = ts[i], w = worldOf(t), n = t.notes || {};
    const fill = [null, 'Our reality is called ' + realityName(t) + '.', n.rule, n.ability, n.past, n.present, n.why ? 'Choose our reality because ' + n.why : null];
    if (!A.S.timers.present) A.tReset('present', 45);
    return `<div class="scene">${A.bg(w ? w.img : 'world-custom', 'soft')}
      ${head('Stage 7 · Breakout Mission', 'Present Your Reality', ts.length > 1 ? `<div class="row">${ts.map((x, j) => `<button class="btn sm ${j === i ? 'on' : ''}" data-a="boPres" data-v="${j}">${esc(x.name)}</button>`).join('')}</div>` : '')}
      <div class="g2 wide"><div class="col">
        <div class="stage-present">${w ? A.pic(w.img, w.n) : ''}<div class="inf"><div class="kick">${esc(t.name)} presents</div><div class="h-xl" style="font-size:clamp(2rem,4vw,3.4rem)">${esc(realityName(t))}</div>${w ? `<span class="chip">${w.ic} ${esc(w.n)}</span>` : ''}
          <div class="small mt">${activeMembers(t).map(id => esc(E().nameOf(id))).join(' · ')}</div></div></div>
        <div class="panel"><div class="kick">Presentation template · 40–50 seconds</div><ul class="tpl" style="padding-left:1.1rem">${L.mission.template.map((x, j) => `<li class="${fill[j] ? 'fill' : ''}">${esc(fill[j] || x)}</li>`).join('')}</ul></div></div>
        <div class="col"><div class="panel tight"><div class="kick">Team timer</div><div class="mt">${A.timerHTML('present', { presets: [40, 50, 60] })}</div></div>
          <div class="panel tight"><div class="row"><span class="kick grow">Audience mission</span><button class="btn xs tch" data-a="boPeer">${bo().peerOn ? 'Hide peer questions' : 'Show peer questions'}</button></div>
            <ol class="small" style="padding-left:1.1rem">${L.mission.audience.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
            ${bo().peerOn ? `<div class="kick mt">Possible peer questions</div>${L.mission.peerQs.map(q => `<div class="starter" style="display:block">${esc(q)}</div>`).join('')}` : ''}</div>
          <div class="row">${i < ts.length - 1 ? `<button class="btn pri" data-a="boPres" data-v="${i + 1}">Next team ▶</button>` : `<button class="btn big pri" data-a="goto" data-id="s7-vote">CHOOSE YOUR REALITY →</button>`}</div></div></div></div>`;
  }
};

/* ════════ 7.7 FINAL VOTE ════════ */
function vote() { if (!S().vote) S().vote = { phase: 'idle', round: 1, opts: null, votes: {}, showLive: false, history: [] }; return S().vote; }
A.voteState = vote;
function voteOptions() {
  const all = [{ id: 'original', n: 'Original Reality', world: null }].concat(teams().map(t => ({ id: t.id, n: realityName(t), world: t.world, team: t.name })));
  const v = vote(); return v.opts ? all.filter(o => v.opts.includes(o.id)) : all;
}
A.voteOptions = voteOptions;
function tally() { const v = vote(), o = voteOptions(), c = {}; o.forEach(x => { c[x.id] = 0; }); Object.entries(v.votes).forEach(([sid, id]) => { if (c[id] != null && (E().byId(sid) || {}).active) c[id]++; }); return c; }
R['s7-vote'] = {
  render() {
    const v = vote(), opts = voteOptions(), c = tally(), total = Object.values(c).reduce((a, b) => a + b, 0);
    const max = Math.max(0, ...Object.values(c)), top = opts.filter(o => c[o.id] === max && max > 0);
    const showRes = v.phase === 'closed' || v.phase === 'confirmed' || v.showLive;
    const fin = S().story.final;
    return `<div class="scene">${A.bg('last-save-point', 'strong')}
      ${head('Stage 7 · Final Reality Vote', 'CHOOSE YOUR REALITY', `<span class="chip">One final decision${v.round > 1 ? ' · run-off' : ''}</span>`)}
      <div class="g2 wide"><div class="col">
        <div class="panel vote"><div class="kick">${v.phase === 'idle' ? 'Options' : 'Results'} ${showRes ? `· ${total} vote${total === 1 ? '' : 's'}` : ''}</div>
          ${opts.map(o => { const p = total ? Math.round(c[o.id] / total * 100) : 0; return `<div class="vo"><b>${o.id === 'original' ? '🏠' : (L.worlds.find(w => w.id === o.world) || { ic: '✨' }).ic} ${esc(o.n)}${o.team ? `<div class="tiny">${esc(o.team)}</div>` : ''}</b>
            <div class="vbar"><i style="width:${showRes ? p : 0}%"></i></div><span class="mono">${showRes ? c[o.id] + ' · ' + p + '%' : ''}</span></div>`; }).join('')}
          ${!showRes && v.phase === 'open' ? `<p class="small">Totals are hidden until voting closes.</p>` : ''}</div>
        ${fin ? `<div class="banner" style="--c:var(--gold)">✦ Final reality: ${esc(fin.name)}</div><div class="row mt"><button class="btn big gold" data-a="goto" data-id="s8-ending">SEE THE ENDING →</button></div>` : ''}
      </div>
      <div class="col tch">
        <div class="panel tight"><div class="kick">Teacher controls</div><div class="row mt">
          ${v.phase === 'idle' ? '<button class="btn pri" data-a="vStart">▶ Start Voting</button>' : ''}
          ${v.phase === 'open' ? '<button class="btn pri" data-a="vClose">■ Close Voting</button>' : ''}
          ${v.phase === 'closed' && top.length === 1 ? '<button class="btn gold" data-a="vConfirm">✓ Confirm Result</button>' : ''}
          ${v.phase === 'closed' && top.length > 1 ? `<button class="btn gold" data-a="vRunoff">⚖ Run-off Vote (${top.length} tied)</button>` : ''}
          ${v.phase === 'closed' && max === 0 ? '<span class="small">No votes yet — reopen voting.</span><button class="btn" data-a="vStart">Reopen</button>' : ''}
          <button class="btn ghost" data-a="vReset">↺ Reset Voting</button></div>
          <label class="row small mt"><input type="checkbox" data-in="vLive" ${v.showLive ? 'checked' : ''}> Show live totals while voting</label></div>
        ${v.phase === 'open' || v.phase === 'closed' ? `<div class="panel tight"><div class="kick">One vote per student ${A.live && A.live.on ? '· devices vote privately' : ''}</div>
          <div class="vgrid mt">${E().active().map(s => `<b>${esc(s.name)}</b><div class="opts2">${opts.map(o => `<button class="btn xs ${v.votes[s.id] === o.id ? 'on' : ''}" data-a="vSet" data-sid="${s.id}" data-v="${o.id}">${esc(o.n)}</button>`).join('')}</div>`).join('')}</div>
          <p class="tiny mt">${Object.keys(v.votes).filter(id => (E().byId(id) || {}).active).length}/${E().active().length} voted · votes can be edited until you confirm.</p></div>` : ''}
      </div></div></div>`;
  }
};
Object.assign(A.act, {
  vStart: () => { const v = vote(); v.phase = 'open'; A.save(); A.draw(); A.live && A.live.publish && A.live.publish(); },
  vClose: () => { const v = vote(); v.phase = 'closed'; A.save(); A.sfx('unlock'); A.draw(); A.live && A.live.publish && A.live.publish(); },
  vSet: el => { const v = vote(); if (v.phase === 'confirmed') return; v.votes[el.dataset.sid] = el.dataset.v; A.save(); A.draw(); },
  vRunoff: () => { const v = vote(), c = tally(), max = Math.max(...Object.values(c)); v.history.push({ round: v.round, votes: Object.assign({}, v.votes) }); v.opts = voteOptions().filter(o => c[o.id] === max).map(o => o.id); v.votes = {}; v.round++; v.phase = 'open'; A.save(); A.toast('Run-off vote started'); A.draw(); A.live && A.live.publish && A.live.publish(); },
  vConfirm: () => { const v = vote(), c = tally(), max = Math.max(...Object.values(c)); const win = voteOptions().find(o => c[o.id] === max); if (!win) return;
    v.phase = 'confirmed'; v.result = win.id; S().story.final = { id: win.id, name: win.id === 'original' ? 'Original Reality' : win.n, world: win.world || null, team: win.team || null };
    S().endingPreview = null; S().ui.sub['s8-ending'] = 0; A.save(); A.sfx('unlock'); A.flash('FINAL REALITY SELECTED', '#F5B942'); A.draw(); A.live && A.live.publish && A.live.publish(); },
  vReset: () => A.confirm('Reset the vote and the final result?', 'Reset vote', () => { S().vote = null; S().story.final = null; A.save(); A.draw(); A.live && A.live.publish && A.live.publish(); })
});
A.inp.vLive = el => { vote().showLive = el.checked; A.save(); A.draw(); };
A.liveVote = (sid, optId) => { const v = vote(); if (v.phase !== 'open') return false; if (!voteOptions().some(o => o.id === optId)) return false; v.votes[sid] = optId; A.save(); return true; };
A.liveNote = (sid, key, val) => { const t = teams().find(x => x.members.includes(sid)); if (!t || !['rule', 'ability', 'past', 'present', 'why'].includes(key)) return false; t.notes[key] = String(val || '').replace(/\s+/g, ' ').slice(0, 220); A.save(); return true; };
A.liveWorld = (sid, w) => { const t = teams().find(x => x.members.includes(sid)); if (!t || !L.worlds.some(x => x.id === w)) return false; t.world = w; A.save(); return true; };
A.teamOf = sid => teams().find(x => x.members.includes(sid)) || null;
A.missionText = missionText;
})();
