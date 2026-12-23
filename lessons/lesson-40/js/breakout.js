/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · Stage 8 Breakout (Design Your Zone) · Stage 9 Grand Opening
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L40K;
const { L, V, ZD, eng, VIEWS, ACT, $, $$, esc, fmt, money, icon, img, revealBtn, revealBox, toast, modal, closeModal, confirmBox, save, go, rerender, sfx, readerChip, zone, zoneImg, BUILD } = K;
const { speech, ccq } = K.shared;
const S = () => K.S(), M = ZD.mission, BO = L.breakout;

/* ═════════ команди ═════════ */
function sizesFor(n, f) {
  if (n <= 0) return [];
  if (f === 'solo') return Array(n).fill(1);
  if (f === 'pairs') { if (n === 1) return [1]; const k = Math.floor(n / 2), s = Array(k).fill(2); if (n % 2) s[k - 1] = 3; return s; }
  if (n <= 3) return [n];
  const k = Math.ceil(n / 3), b = Math.floor(n / k), x = n % k;
  return Array.from({ length: k }, (_, i) => b + (i >= k - x ? 1 : 0));            /* 5 → 2 + 3 */
}
const zonePool = () => S().plan || (S().sel.length ? S().sel : ZD.zones.map(z => z.id));
const zoneAt = i => { const p = zonePool(); return p[i % p.length]; };
function buildTeams(shuffle) {
  const s = S(); let ids = eng.active().map(x => x.id); const old = s.teams || [];
  if (shuffle) for (let i = ids.length - 1; i > 0; i--) { const j = K.rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  let p = 0;
  s.teams = sizesFor(ids.length, s.settings.format).map((n, i) => ({ id: i + 1, members: ids.slice(p, p += n), zone: old[i] && old[i].zone && zonePool().includes(old[i].zone) ? old[i].zone : zoneAt(i) }));
  s.teamsFormat = s.settings.format; s.presentIdx = 0; save();                     /* нотатки (S.notes) не чіпаємо */
}
function teams() {
  const s = S();
  if (!s.teams || s.teamsFormat !== s.settings.format) buildTeams(false);
  const act = new Set(eng.active().map(x => x.id)); let ch = false;
  s.teams.forEach(t => { const m = t.members.filter(id => act.has(id)); if (m.length !== t.members.length) { t.members = m; ch = true; } });
  const placed = new Set(s.teams.flatMap(t => t.members));
  eng.active().forEach(st => { if (!placed.has(st.id)) { ch = true; const t = s.settings.format === 'solo' ? null : s.teams.slice().sort((a, b) => a.members.length - b.members.length)[0]; if (t) t.members.push(st.id); else s.teams.push({ id: Math.max(0, ...s.teams.map(x => x.id)) + 1, members: [st.id], zone: zoneAt(s.teams.length) }); } });
  const full = s.teams.filter(t => t.members.length); if (full.length !== s.teams.length) { s.teams = full; ch = true; }
  if (ch) save();
  return s.teams;
}
const names = t => t.members.map(id => eng.nameOf(id));
const tZone = t => t.zone && zone(t.zone);
const tName = t => (S().zoneNames[t.id] || '').trim();
function missionUrl(t) { const u = new URL('mission.html', location.href); u.search = new URLSearchParams({ team: t.id, zone: t.zone || '', size: t.members.length, min: S().settings.prepSec / 60 }).toString(); return u.href; }
function missionText(t) {
  const z = tZone(t);
  return [`THE ULTIMATE TEEN HANGOUT · Team ${t.id}`, `Your zone: ${z ? z.t + ' — ' + z.d : 'ask your teacher'}`, '', M.instruction, ...M.questions.map((q, i) => `${i + 1}. ${q}`), '', M.note, '', 'Try to use:', ...M.challenge.map(q => '• ' + q), '', 'Useful language:', ...M.language.map(q => '• ' + q), '', 'Mission page: ' + missionUrl(t)].join('\n');
}
const noPlan = () => S().plan ? '' : `<p class="warnt tch">The plan is not confirmed yet, so teams can choose from ${S().sel.length ? 'the selected zones' : 'all eight zones'}. <button class="btn ghost xs" data-a="goto" data-s="s7-zones">Open the builder</button></p>`;

VIEWS['s8-brief'] = {
  render: () => `<section class="scr brief"><figure class="br-ph">${img('breakout-team', { eager: true })}</figure><div class="br-b"><h1>${esc(M.title)}</h1><p class="lead">${esc(M.instruction)}</p>
    <ol class="qs">${M.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
    <div class="row wrap">${revealBtn('br:ch', 'Language Challenge', 'star')}${revealBtn('br:ul', 'Useful Language', 'msg', { hot: 'h' })}${revealBtn('br:icq', 'Instruction check', 'help', { cls: 'tch' })}<button class="rv" data-a="example">${icon('eye')}<span>See an example</span></button></div>
    ${revealBox('br:ch', `<p>Try to use:</p><ul>${M.challenge.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`, 'hint')}${revealBox('br:ul', `<div class="phr">${M.language.map(q => `<span>${esc(q)}</span>`).join('')}</div>`, 'q')}${revealBox('br:icq', ccq('icq', BO.icq, 'ICQ'), 'tch')}</div></section>`
};
ACT.example = () => { const on = K.exHl; modal(`<h2>${esc(BO.example.t)}</h2><div class="exm ${on ? 'hl' : ''}">${BO.example.paras.map(p => `<p>${fmt(p)}</p>`).join('')}</div><div class="row tch"><button class="rv ${on ? 'on' : ''}" data-a="exHl">${icon('pen')}<span>Show the target language</span></button>${on ? '<span class="legend"><i class="gn">Nominalisation</i><i class="gc">Conditionals</i><i class="gr">Relative clause</i><i class="vx">Vocabulary</i></span>' : ''}</div>`, { wide: true, label: 'Example project' }); };
ACT.exHl = () => { K.exHl = !K.exHl; ACT.example(); };

VIEWS['s8-teams'] = {
  render: () => { const ts = teams(), f = S().settings.format, pool = zonePool();
    return `<section class="scr teams"><div class="row between"><h1>Teams and zones</h1><div class="row wrap tch"><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="boFormat" data-f="${k}">${t}</button>`).join('')}</div><button class="btn ghost sm" data-a="boShuffle">${icon('shuffle')}<span>Mix teams</span></button></div></div>${noPlan()}
      <div class="tcols">${ts.map((t, i) => `<div class="tcol"><div class="tc-i">${t.zone ? zoneImg(t.zone, { eager: true }) : ''}</div><h2>Team ${t.id}</h2>
        <ul>${t.members.map(id => `<li><b>${esc(eng.nameOf(id))}</b><span class="tch">${ts.length > 1 ? `<button class="ib xs" data-a="boMove" data-sid="${id}" data-d="-1" aria-label="Move ${esc(eng.nameOf(id))} to the previous team">${icon('prev')}</button><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="1" aria-label="Move ${esc(eng.nameOf(id))} to the next team">${icon('next')}</button>` : ''}</span></li>`).join('')}</ul>
        <label class="lab">Zone <select data-bozone="${t.id}">${t.zone ? '' : '<option value="">Choose a zone</option>'}${pool.map(z => `<option value="${z}" ${z === t.zone ? 'selected' : ''}>${esc(zone(z).t)}</option>`).join('')}</select></label></div>`).join('')}
        ${f !== 'solo' && ts.length < eng.active().length ? `<button class="tcol add tch" data-a="boNew">${icon('plus')}<span>New team</span></button>` : ''}</div>
      <div class="row wrap tch"><button class="btn ghost" data-a="wCopyAll">${icon('copy')}<span>Copy all mission links</span></button><span class="muted sm">Send them in the Zoom chat first, then open the Breakout Rooms in Zoom yourself.</span></div></section>`; },
  nextLabel: () => 'Workspace'
};
document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.bozone) { const x = teams().find(q => String(q.id) === t.dataset.bozone); if (x) { x.zone = t.value || null; save(); rerender(); } } });
document.addEventListener('input', e => { const t = e.target; if (!t.dataset) return; if (t.dataset.note) { S().notes[t.dataset.note] = t.value.slice(0, 1200); save(); } if (t.dataset.zname) { S().zoneNames[t.dataset.zname] = t.value.slice(0, 40); save(); } });
Object.assign(ACT, {
  boFormat: el => { S().settings.format = el.dataset.f; buildTeams(false); rerender(); },
  boShuffle: () => { buildTeams(true); rerender(); },
  boMove: el => { const ts = teams(), i = ts.findIndex(t => t.members.includes(el.dataset.sid)), j = (i + +el.dataset.d + ts.length) % ts.length; if (i === j) return; ts[i].members = ts[i].members.filter(x => x !== el.dataset.sid); ts[j].members.push(el.dataset.sid); save(); teams(); rerender(); },
  boNew: () => { const ts = teams(), big = ts.slice().sort((a, b) => b.members.length - a.members.length)[0]; if (big.members.length < 2) return; const sid = big.members.pop(); ts.push({ id: Math.max(...ts.map(t => t.id)) + 1, members: [sid], zone: zoneAt(ts.length) }); save(); rerender(); }
});

let wt = 0, wtab = 'q';
VIEWS['s8-work'] = {
  render: () => { const ts = teams(), t = ts[Math.min(wt, ts.length - 1)], z = tZone(t); if (K.T.label !== 'Preparation' || !K.T.total) K.timerSet(S().settings.prepSec, 'Preparation');
    const words = (z ? z.words : V.list.slice(0, 5).map(v => v.w));
    return `<section class="scr work"><div class="wtabs" role="tablist">${ts.map((x, i) => `<button role="tab" aria-selected="${x === t}" class="${x === t ? 'on' : ''}" data-a="wTeam" data-i="${i}"><b>Team ${x.id}</b><span>${x.zone ? esc(zone(x.zone).t) : 'No zone'}</span></button>`).join('')}</div>
      <div class="wg"><div class="w-l"><div class="w-i">${t.zone ? zoneImg(t.zone, { eager: true }) : ''}</div><h2>${z ? esc(z.t) : 'Choose a zone'}</h2><p class="who">${names(t).map(esc).join(' · ')}</p>${K.timerPanel('Preparation')}</div>
        <div class="w-r"><div class="seg">${[['q', 'Questions'], ['v', 'Vocabulary'], ['g', 'Grammar'], ['l', 'Useful Language']].map(([k, l]) => `<button class="${wtab === k ? 'on' : ''}" data-a="wTab" data-k="${k}">${l}</button>`).join('')}</div>
          <div class="w-body">${wtab === 'q' ? `<ol class="qs">${M.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol><p class="muted">${esc(M.note)}</p>` : wtab === 'v' ? `<div class="wv">${words.map(w => { const v = V.byWord(w); return v ? `<div><b>${esc(v.w)}</b><span>${esc(v.def)}</span></div>` : ''; }).join('')}</div><button class="rv" data-a="words">${icon('book')}<span>All 36 expressions</span></button>` : wtab === 'g' ? `<div class="wv">${M.grammar.map(g => `<div><b>${esc(g.k)}</b><span>${esc(g.x)}</span></div>`).join('')}</div>` : `<div class="phr">${M.language.map(q => `<span>${esc(q)}</span>`).join('')}</div>`}</div>
          <div class="w-n"><label class="lab">Zone name <input class="inp" data-zname="${t.id}" maxlength="40" value="${esc(S().zoneNames[t.id] || '')}" placeholder="Our zone is called…"></label><label class="lab">Notes (optional) <textarea data-note="${t.id}" rows="2" maxlength="1200" placeholder="Three activities, two rules…">${esc(S().notes[t.id] || '')}</textarea></label></div>
          <div class="row wrap tch"><button class="btn ghost sm" data-a="wCopy" data-t="${t.id}">${icon('copy')}<span>Copy Mission Instructions</span></button><button class="btn ghost sm" data-a="wLink" data-t="${t.id}">${icon('link')}<span>Copy link</span></button><a class="btn ghost sm" href="${esc(missionUrl(t))}" target="_blank" rel="noopener">${icon('ext')}<span>Open Student Workspace</span></a><button class="btn ghost sm" data-a="goto" data-s="s8-teams">${icon('users')}<span>Edit teams</span></button></div></div></div></section>`; },
  nextLabel: () => 'Presentations'
};
const byId = id => teams().find(t => String(t.id) === String(id));
Object.assign(ACT, {
  wTeam: el => { wt = +el.dataset.i; rerender(); }, wTab: el => { wtab = el.dataset.k; rerender(); },
  wCopy: el => K.copyText(missionText(byId(el.dataset.t)), 'Instructions copied'),
  wLink: el => { K.copyText(missionUrl(byId(el.dataset.t)), 'Link copied'); if (location.protocol === 'file:') toast('This page is opened from a file, so the link works only on this computer', 'warn'); },
  wCopyAll: () => K.copyText(teams().map(t => `Team ${t.id} (${names(t).join(', ')}): ${missionUrl(t)}`).join('\n'), 'Links copied')
});

VIEWS['s8-present'] = {
  render: () => { const s = S(), ts = teams(), i = Math.min(s.presentIdx, ts.length);
    if (i >= ts.length) { const all = ts.every(t => s.presented[t.id]);
      return `<section class="scr pend">${speech('mia', L.bridges.present.t, 'b-pres')}<div class="col"><h1>${all ? 'All teams have presented!' : 'Presentations'}</h1>
        ${ts.length > 1 ? `<details class="card votebox" ${Object.keys(s.votes).length ? 'open' : ''}><summary>${icon('star')} Optional group vote</summary><table class="vt2"><thead><tr><th></th>${ts.map(t => `<th>${esc(tName(t) || 'Team ' + t.id)}</th>`).join('')}</tr></thead><tbody>${BO.votes.map((v, k) => `<tr><th>${esc(v)}</th>${ts.map(t => `<td><button class="btn ghost sm" data-a="gVote" data-k="${k}-${t.id}">${icon('heart')}<b>${s.votes[k + '-' + t.id] || 0}</b></button></td>`).join('')}</tr>`).join('')}</tbody></table>${Object.keys(s.votes).length ? '<button class="lnk" data-a="gVoteReset">Clear votes</button>' : ''}</details>` : ''}
        <div class="row wrap"><button class="btn pri xl" data-a="next"><span>Open the doors</span>${icon('next')}</button><button class="btn ghost" data-a="pGo" data-i="${ts.length - 1}">${icon('prev')}<span>Back to teams</span></button></div></div></section>`; }
    const t = ts[i], z = tZone(t), lab = 'Presenting: Team ' + t.id, pq = BO.peer[(s.peerQ || 0) % BO.peer.length], others = ts.filter(x => x !== t).flatMap(names);
    if (K.T.label !== lab) K.timerSet(t.members.length === 1 ? 45 : s.settings.presentSec, lab);
    return `<section class="scr present"><div class="p-i">${t.zone ? zoneImg(t.zone, { eager: true }) : ''}</div><div class="p-b"><p class="p-k">Team ${t.id} · ${z ? esc(z.t) : ''}</p><h1>${esc(tName(t) || (z ? z.t : 'Team ' + t.id))}</h1><p class="who">${names(t).map(esc).join(' · ')}</p>
        ${K.timerPanel(lab)}${s.notes[t.id] ? revealBox('pn:' + t.id, `<p>${esc(s.notes[t.id])}</p>`, 'q') : ''}
        <div class="row wrap">${s.notes[t.id] ? revealBtn('pn:' + t.id, 'Team notes', 'list') : ''}${revealBtn('peer:' + t.id, 'Peer question', 'msg', { hot: 'h' })}</div>
        ${revealBox('peer:' + t.id, `<p class="big">${esc(pq)}</p><div class="row wrap">${others.length ? `<span class="muted">Asked by <b>${esc(others[(s.peerQ || 0) % others.length])}</b></span>` : ''}<button class="btn ghost xs" data-a="peerNext">${icon('shuffle')}<span>Other question</span></button></div>`, 'q')}
        <div class="row wrap">${i ? `<button class="btn ghost" data-a="pGo" data-i="${i - 1}">${icon('prev')}<span>Previous</span></button>` : ''}<button class="btn ok" data-a="pDone" data-t="${t.id}">${icon('check')}<span>Presented</span></button><button class="btn ghost" data-a="pGo" data-i="${i + 1}">${icon('skip')}<span>Skip team</span></button></div></div></section>`; }
};
Object.assign(ACT, {
  pDone: el => { const s = S(); s.presented[el.dataset.t] = Date.now(); s.presentIdx = Math.min(s.presentIdx, teams().length) + 1; K.timerStop(); save(); sfx('win'); rerender(); },
  pGo: el => { S().presentIdx = +el.dataset.i; K.timerStop(); save(); rerender(); },
  peerNext: () => { S().peerQ = (S().peerQ || 0) + 1; save(); rerender(); },
  gVote: el => { const v = S().votes; v[el.dataset.k] = (v[el.dataset.k] || 0) + 1; save(); rerender(); }, gVoteReset: () => { S().votes = {}; save(); rerender(); }
});

/* ═════════ STAGE 9 · GRAND OPENING ═════════ */
VIEWS['s9-video'] = {
  render: () => `<section class="scr vid"><h1>The Grand Opening</h1>${K.videoBlock('finale')}</section>`,
  bind: root => K.bindVideos(root, { onEnd: () => setTimeout(() => { if (S().scr === 's9-video') go('s9-summary'); }, 700), fallbackImg: 'finished-hangout' }),
  nextLabel: () => 'See our hangout'
};
let party = false;
VIEWS['s9-summary'] = {
  render: () => { const s = S(), plan = s.plan, F = L.finale, inf = k => K.partInfo(k), skipped = L.milestones.filter(m => m.k !== 'opening' && !inf(m.k).done), ts = s.teams || [];
    return `<section class="scr final"><div class="f-top"><div class="f-h"><h1>Your Ultimate <span>Teen Hangout</span></h1><p class="f-st ${skipped.length ? 'part' : ''}">${skipped.length ? 'Completed with skipped activities' : 'Mission complete!'}</p>${s.group ? `<p class="muted">Group ${esc(s.group)}</p>` : ''}</div>
        <div class="f-loft">${K.loft({ lights: true, open: true, labels: !plan })}</div></div>
      ${plan ? `<div class="f-z">${plan.map(id => { const own = ts.filter(t => t.zone === id); return `<div class="fz" style="--zc:${K.LOFT.accent(id)}"><span class="fz-i">${zoneImg(id, { eager: true })}</span><div><b>${esc(own.map(tName).filter(Boolean).join(' + ') || zone(id).t)}</b><span>${esc(zone(id).t)} · ${money(zone(id).price)}</span>${own.map(t => `<em>${names(t).map(esc).join(', ')}</em>${s.notes[t.id] ? `<p>${esc(s.notes[t.id].slice(0, 160))}${s.notes[t.id].length > 160 ? '…' : ''}</p>` : ''}`).join('')}</div></div>`; }).join('')}</div>`
        : `<p class="warnt">The class did not confirm three zones. <button class="btn ghost sm tch" data-a="goto" data-s="s7-zones">Open the builder</button></p>`}
      <div class="f-bot"><ul class="f-c">${F.checklist.map(([k, t]) => { const i = inf(k); return `<li class="${i.done ? 'ok' : 'no'}">${icon(i.done ? 'check' : 'skip')}<span>${esc(t)}</span>${i.done ? '' : '<em>Skipped</em>'}</li>`; }).join('')}</ul>
        ${plan ? `<dl class="f-m"><div><dt>Budget used</dt><dd>${money(BUILD.cost(plan))}</dd></div><div><dt>Remaining</dt><dd>${money(BUILD.left(plan))}</dd></div></dl>` : ''}
        <div class="f-say"><div class="fig hf">${img('cut-high-five', { cls: 'cut', eager: true })}</div><div><p style="--cc:${L.cast.leo.color}"><b>Leo</b> ${esc(F.leo)}</p><p style="--cc:${L.cast.mia.color}"><b>Mia</b> ${esc(F.mia)}</p></div></div></div>
      <div class="unit"><h2>Unit 4 completed!</h2><div class="row wrap"><button class="btn ${s.completed ? 'ok' : 'pri'} tch" data-a="markComplete">${icon('check')}<span>${s.completed ? 'Lesson 40 completed' : 'Mark Lesson 40 as completed'}</span></button><button class="btn ghost" data-a="goto" data-s="s10-games">${icon('gamepad')}<span>Game Zone</span></button><button class="btn ghost" data-a="confetti">${icon('sparkle')}<span>Celebrate</span></button></div></div></section>`; },
  bind: () => { if (!party) { party = true; setTimeout(confetti, 500); } }
};
function confetti() {
  if (K.motionOff()) return; sfx('win');
  const c = document.createElement('div'); c.className = 'conf'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#2dd4bf', '#a78bfa', '#fbbf24', '#f1f5f9', '#fb923c'][i % 5]};animation-delay:${(Math.random() * .7).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 900)}deg"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
}
ACT.confetti = () => confetti();
VIEWS['s9-exit'] = {
  render: () => { const s = S(), act = eng.active(), i = (s.exitI || 0) % act.length, q = L.exit[(i + (s.exitS || 0)) % L.exit.length];
    return `<section class="scr exit"><h1>One last sentence</h1><div class="tk"><div class="tk-top"><b class="tk-name">${esc(act[i].name)}</b><span class="tk-n">${i + 1} / ${act.length}</span></div><p class="situ">${esc(q)}</p>
      <div class="tk-ctl"><button class="btn ghost sm" data-a="exGo" data-d="-1" ${i ? '' : 'disabled'}>${icon('prev')}<span>Previous</span></button>${i < act.length - 1 ? `<button class="btn ok" data-a="exGo" data-d="1">${icon('check')}<span>Next student</span></button>` : `<button class="btn ok" data-a="next">${icon('check')}<span>Finish</span></button>`}<button class="btn ghost sm" data-a="exSw">${icon('shuffle')}<span>Other sentence</span></button></div></div></section>`; },
  nextLabel: () => 'Game Zone'
};
ACT.exGo = el => { S().exitI = (S().exitI || 0) + +el.dataset.d; save(); rerender(); };
ACT.exSw = () => { S().exitS = (S().exitS || 0) + 1; save(); rerender(); };
K.teams = teams; K.sizesFor = sizesFor;
})();
