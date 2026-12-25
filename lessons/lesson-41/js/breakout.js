/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · Chapter 6 Breakout Mission · Chapter 7 The Next Chapter
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L41K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, fmt, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, rerender, sfx, readerChip } = K;
const { film, scene, taskShell, body, ccq, redraw } = K.shared;
const S = () => K.S(), M = L.mission, ch = id => M.chars.find(c => c.id === id), nm = id => L.cast[id].name;

/* ═════════ команди ═════════ */
function sizesFor(n, f) {
  if (n <= 0) return [];
  if (f === 'solo') return Array(n).fill(1);
  if (f === 'pairs') { if (n === 1) return [1]; const k = Math.floor(n / 2), s = Array(k).fill(2); if (n % 2) s[k - 1] = 3; return s; }
  if (n <= 3) return [n];
  if (n === 4) return [2, 2];
  const k = Math.ceil(n / 3), b = Math.floor(n / k), x = n % k;
  return Array.from({ length: k }, (_, i) => b + (i >= k - x ? 1 : 0));            /* 5 → 2 + 3 */
}
const charAt = i => M.chars[i % 4].id;
function buildTeams(shuffle) {
  const s = S(), old = s.teams || []; let ids = eng.active().map(x => x.id);
  if (shuffle) for (let i = ids.length - 1; i > 0; i--) { const j = K.rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  let p = 0;
  s.teams = sizesFor(ids.length, s.settings.format).map((n, i) => ({ id: i + 1, members: ids.slice(p, p += n), char: old[i] ? old[i].char : charAt(i) }));
  s.teamsFormat = s.settings.format; s.presentIdx = 0; save();                     /* плани команд (S.plans) не чіпаємо */
}
function teams() {
  const s = S();
  if (!s.teams || s.teamsFormat !== s.settings.format) buildTeams(false);
  const act = new Set(eng.active().map(x => x.id)); let chd = false;
  s.teams.forEach(t => { const m = t.members.filter(id => act.has(id)); if (m.length !== t.members.length) { t.members = m; chd = true; } });
  const placed = new Set(s.teams.flatMap(t => t.members));
  eng.active().forEach(st => { if (!placed.has(st.id)) { chd = true; const t = s.settings.format === 'solo' ? null : s.teams.slice().sort((a, b) => a.members.length - b.members.length)[0]; if (t) t.members.push(st.id); else s.teams.push({ id: Math.max(0, ...s.teams.map(x => x.id)) + 1, members: [st.id], char: charAt(s.teams.length) }); } });
  const full = s.teams.filter(t => t.members.length); if (full.length !== s.teams.length) { s.teams = full; chd = true; }
  if (chd) save();
  return s.teams;
}
const names = t => t.members.map(id => eng.nameOf(id));
const planOf = t => S().plans[t.id] || {};
const byId = id => teams().find(t => String(t.id) === String(id));
/* ролі: 1 — Plan A, 2 — Plan B, 3 — Next Step; у парі Next Step обговорюють разом */
const roleOf = (t, k) => { const n = names(t), i = { a: 0, b: 1, n: 2 }[k]; return n.length === 1 ? n[0] : k === 'n' && n.length === 2 ? 'Together' : n.filter((x, j) => j % 3 === i).join(', ') || 'Together'; };
function missionUrl(t) { const u = new URL('mission.html', location.href); u.search = new URLSearchParams({ team: t.id, char: t.char, size: t.members.length, min: S().settings.prepSec / 60 }).toString(); return u.href; }
function instructions(t) {
  const c = ch(t.char), min = S().settings.prepSec / 60;
  return [`CHOOSE YOUR FUTURE · Team ${t.id} · ${min} min`, `Your character: ${nm(t.char)} — ${c.t}`, `Interests: ${c.i.join(', ')}`, `Values: ${c.v.join(', ')}`, `Problem: ${c.p}`, `Mission: ${c.m}`, '', ...M.plan.map(p => `${p.t.toUpperCase()} — ${p.q}\n${p.st}`), '', `Language Challenge: ${M.challenge}`, `Words: ${L.words.map(w => w.w).join(' · ')}`, '', 'Presentation:', ...M.template, '', 'Mission page: ' + missionUrl(t)].join('\n');
}
function planText(t) { const p = planOf(t); return [`Team ${t.id} (${names(t).join(', ')}) — ${nm(t.char)}`, ...M.plan.map(x => `${x.t}: ${(p[x.k] || '').trim() || '—'}`), (p.notes || '').trim() ? 'Notes: ' + p.notes.trim() : ''].filter(Boolean).join('\n'); }
const facts = c => `<dl class="facts"><div><dt>Interests</dt><dd>${c.i.map(x => `<span>${esc(x)}</span>`).join('')}</dd></div><div><dt>Values</dt><dd>${c.v.map(x => `<span class="v">${esc(x)}</span>`).join('')}</dd></div></dl>`;

VIEWS['c6-brief'] = {
  render: () => `<section class="scr brief"><figure class="br-ph">${img('team-table', { eager: true })}</figure><div class="br-b"><h1>${esc(M.title)}</h1><ol class="qs">${M.steps.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
    <p class="chal">${icon('star')}<span><b>Language Challenge</b> ${esc(M.challenge)}</span></p><p class="muted">${esc(M.note)}</p>
    <div class="row wrap">${revealBtn('br:icq', 'Instruction check', 'help')}<button class="rv" data-a="useful">${icon('msg')}<span>Useful Language</span></button><button class="rv" data-a="words">${icon('book')}<span>Vocabulary</span></button></div>
    ${revealBox('br:icq', ccq('icq', M.icq.map((x, i) => i === 4 ? { q: x.q, a: S().settings.prepSec === 240 ? x.a : (S().settings.prepSec / 60) + ' minutes.' } : x), 'Quick check'), 'hint')}</div></section>`
};

VIEWS['c6-chars'] = {
  render: () => { const ts = teams(), f = S().settings.format;
    return `<section class="scr teams"><div class="row between"><h1>Who will you help?</h1><div class="row wrap tch"><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="boFormat" data-f="${k}">${t}</button>`).join('')}</div><button class="btn ghost sm" data-a="boShuffle">${icon('shuffle')}<span>Mix teams</span></button></div></div>
      <div class="chars">${M.chars.map(c => `<article class="chr"><button class="chr-i" data-a="chrOpen" data-c="${c.id}" aria-label="Open ${nm(c.id)}’s profile">${img(c.id, { eager: true })}<span><b>${nm(c.id)}</b><em>${esc(c.t)}</em></span></button><p>${esc(c.p)}</p>
        <div class="chr-t">${ts.map(t => `<button class="${t.char === c.id ? 'on' : ''}" data-a="chrSet" data-t="${t.id}" data-c="${c.id}" aria-pressed="${t.char === c.id}">Team ${t.id}</button>`).join('')}</div></article>`).join('')}</div>
      <div class="tcols">${ts.map(t => `<div class="tcol"><b>Team ${t.id} <em>helps ${nm(t.char)}</em></b><ul>${t.members.map(id => `<li>${esc(eng.nameOf(id))}${ts.length > 1 ? `<span class="tch"><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="-1" aria-label="Move ${esc(eng.nameOf(id))} to the previous team">${icon('prev')}</button><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="1" aria-label="Move ${esc(eng.nameOf(id))} to the next team">${icon('next')}</button></span>` : ''}</li>`).join('')}</ul></div>`).join('')}${f !== 'solo' && ts.some(t => t.members.length > 1) ? `<button class="tcol add tch" data-a="boNew">${icon('plus')}<span>New team</span></button>` : ''}</div>
      <div class="row wrap tch"><button class="btn ghost" data-a="wCopyAll">${icon('copy')}<span>Copy mission links for the Zoom chat</span></button><span class="muted sm">Send them before you open the Breakout Rooms.</span></div></section>`; },
  nextLabel: () => 'Planning Board'
};
Object.assign(ACT, {
  chrOpen: el => { const c = ch(el.dataset.c); modal(`<div class="prof"><figure>${img(c.id, { eager: true })}</figure><div><h2>${nm(c.id)} — ${esc(c.t)}</h2>${facts(c)}<p class="lead">${esc(c.p)}</p><p class="chal">${icon('flag')}<span>${esc(c.m)}</span></p></div></div>`, { wide: true, label: nm(c.id) }); },
  chrSet: el => { const t = byId(el.dataset.t); if (t) { t.char = el.dataset.c; save(); sfx('ping'); rerender(); } },
  boFormat: el => { S().settings.format = el.dataset.f; buildTeams(false); rerender(); },
  boShuffle: () => { buildTeams(true); rerender(); },
  boMove: el => { const ts = teams(), i = ts.findIndex(t => t.members.includes(el.dataset.sid)), j = (i + +el.dataset.d + ts.length) % ts.length; if (i === j) return; ts[i].members = ts[i].members.filter(x => x !== el.dataset.sid); ts[j].members.push(el.dataset.sid); save(); teams(); rerender(); },
  boNew: () => { const ts = teams(), big = ts.slice().sort((a, b) => b.members.length - a.members.length)[0]; if (big.members.length < 2) return; const sid = big.members.pop(); ts.push({ id: Math.max(...ts.map(t => t.id)) + 1, members: [sid], char: charAt(ts.length) }); save(); rerender(); }
});

let wt = 0;
document.addEventListener('input', e => { const d = e.target.dataset; if (d && d.plan) { const p = S().plans[d.plan] = S().plans[d.plan] || {}; p[d.k] = e.target.value.slice(0, 600); save(); } });
VIEWS['c6-board'] = {
  render: () => { const ts = teams(), t = ts[Math.min(wt, ts.length - 1)], c = ch(t.char), p = planOf(t); if (K.T.label !== 'Preparation' || !K.T.total) K.timerSet(S().settings.prepSec, 'Preparation');
    return `<section class="scr bd"><div class="wtabs" role="tablist">${ts.map((x, i) => `<button role="tab" aria-selected="${x === t}" class="${x === t ? 'on' : ''}" data-a="wTeam" data-i="${i}"><b>Team ${x.id}</b><span>${nm(x.char)} · ${names(x).map(esc).join(', ')}</span></button>`).join('')}</div>
      <div class="bd-t"><button class="bd-c" data-a="chrOpen" data-c="${c.id}" aria-label="Open the full profile"><span class="bd-p">${img(c.id, { eager: true })}</span><span class="bd-x"><b>${nm(c.id)}</b><em>${esc(c.p)}</em></span></button>${K.timerPanel('Preparation')}</div>
      ${facts(c)}
      <div class="plans">${M.plan.map(x => `<article class="plan p-${x.k}"><header><b>${x.t}</b><em>${esc(x.s)}</em></header><p class="big">${esc(x.q)}</p><p class="st">${esc(x.st)}</p><textarea data-plan="${t.id}" data-k="${x.k}" rows="2" maxlength="600" placeholder="Notes are optional" aria-label="${x.t}">${esc(p[x.k] || '')}</textarea><span class="who">${esc(roleOf(t, x.k))}</span></article>`).join('')}</div>
      <div class="row wrap"><button class="rv" data-a="useful">${icon('msg')}<span>Useful Language</span></button><button class="rv" data-a="words">${icon('book')}<span>Vocabulary</span></button><button class="rv" data-a="tpl">${icon('list')}<span>Presentation plan</span></button>
        <span class="tch row wrap"><button class="btn ghost sm" data-a="wCopy" data-t="${t.id}">${icon('copy')}<span>Copy Breakout Instructions</span></button><button class="btn ghost sm" data-a="wPlan" data-t="${t.id}">${icon('copy')}<span>Copy Team Plan</span></button><a class="btn ghost sm" href="${esc(missionUrl(t))}" target="_blank" rel="noopener">${icon('ext')}<span>Student page</span></a></span></div></section>`; },
  nextLabel: () => 'Presentations'
};
Object.assign(ACT, {
  wTeam: el => { wt = +el.dataset.i; rerender(); },
  tpl: () => modal(`<h2>Presentation plan</h2><div class="tplx">${M.template.map(x => `<p>${esc(x)}</p>`).join('')}</div>`, { label: 'Presentation plan' }),
  wCopy: el => K.copyText(instructions(byId(el.dataset.t)), 'Instructions copied'),
  wPlan: el => K.copyText(planText(byId(el.dataset.t)), 'Team plan copied'),
  wCopyAll: () => { K.copyText(teams().map(t => `Team ${t.id} (${names(t).join(', ')}) — ${nm(t.char)}: ${missionUrl(t)}`).join('\n'), 'Links copied'); if (location.protocol === 'file:') toast('This page is opened from a file, so the links work only on this computer', 'warn'); }
});

VIEWS['c6-present'] = {
  render: () => { const s = S(), ts = teams(), i = Math.min(s.presentIdx, ts.length);
    if (i >= ts.length) return `<section class="scr narrow"><div class="tk empty">${icon('award', 'bigok')}<h2>${ts.every(t => s.presented[t.id]) ? 'All teams have presented!' : 'Presentations are finished'}</h2><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button><button class="btn ghost sm" data-a="pGo" data-i="${ts.length - 1}">${icon('prev')}<span>Back to the teams</span></button></div></section>`;
    const t = ts[i], c = ch(t.char), p = planOf(t), lab = 'Presenting: Team ' + t.id, pq = M.peer[(s.peerQ || 0) % M.peer.length], others = ts.filter(x => x !== t).flatMap(names), last = i === ts.length - 1;
    if (K.T.label !== lab) K.timerSet(t.members.length === 1 ? 45 : s.settings.presentSec, lab);
    return `<section class="scr pres"><div class="pr-l"><figure>${img(c.id, { eager: true })}</figure></div><div class="pr-r"><p class="kick">Team ${t.id}: ${names(t).map(esc).join(', ')}</p><h1>${nm(c.id)}</h1>${facts(c)}
        <div class="plans big">${M.plan.map(x => `<article class="plan p-${x.k}"><header><b>${x.t}</b></header><p class="${(p[x.k] || '').trim() ? 'big' : 'st'}">${esc((p[x.k] || '').trim() || x.st)}</p></article>`).join('')}</div>
        ${K.timerPanel(lab)}
        <div class="row wrap">${revealBtn('tpl:' + t.id, 'Presentation plan', 'list', { hot: 'h' })}${revealBtn('peer:' + t.id, 'Peer question', 'msg')}${revealBtn('mod:' + t.id, 'Model presentation', 'eye', { hot: 'a' })}</div>
        ${revealBox('tpl:' + t.id, `<div class="tplx">${M.template.map(x => `<p>${esc(x)}</p>`).join('')}</div>`, 'hint')}
        ${revealBox('peer:' + t.id, `<p class="big">${esc(pq)}</p><div class="row wrap">${others.length ? `<span class="muted">Asked by <b>${esc(others[(s.peerQ || 0) % others.length])}</b></span>` : ''}<button class="btn ghost xs" data-a="peerNext">${icon('shuffle')}<span>Other question</span></button></div>`, 'q')}
        ${revealBox('mod:' + t.id, `<p>${esc(c.model)}</p>`, 'ans')}
        <div class="row wrap">${i ? `<button class="btn ghost" data-a="pGo" data-i="${i - 1}">${icon('prev')}<span>Previous team</span></button>` : ''}<button class="btn ok" data-a="pDone" data-t="${t.id}">${icon('check')}<span>${last ? 'Finish presentations' : 'Next Team'}</span></button><button class="btn ghost" data-a="pGo" data-i="${i + 1}">${icon('skip')}<span>Skip</span></button></div></div></section>`; }
};
Object.assign(ACT, {
  pDone: el => { const s = S(); s.presented[el.dataset.t] = Date.now(); s.presentIdx = Math.min(s.presentIdx, teams().length) + 1; K.timerStop(); save(); sfx('win'); if (s.presentIdx >= teams().length) K.next(); else rerender(); },
  pGo: el => { S().presentIdx = +el.dataset.i; K.timerStop(); save(); rerender(); },
  peerNext: () => { S().peerQ = (S().peerQ || 0) + 1; save(); rerender(); }
});

/* ═════════ CHAPTER 7 · THE NEXT CHAPTER ═════════ */
const timeline = J => `<ol class="tline">${J.map((x, i) => `<li style="--n:${i}" class="${x.s ? '' : 'off'}"><div class="tl-i">${x.s ? img(x.img, { eager: true }) : icon('help')}</div><span class="kick">${esc(x.t)}</span><b>${esc(x.k || 'Not decided yet')}</b><p>${esc(x.s || 'The group has not made this decision.')}</p></li>`).join('')}</ol>`;
VIEWS['c7-journey'] = {
  render: () => { const s = S();
    return `<section class="scr jr"><h1>Leo’s Journey</h1>${timeline(L.journey(s.dec1, s.dec2))}${s.dec1 && s.dec2 ? '' : `<div class="row wrap center">${s.dec1 ? '' : `<button class="btn ghost" data-a="goto" data-s="c3-dec1">Make decision 1</button>`}${s.dec2 ? '' : `<button class="btn ghost" data-a="goto" data-s="c3-dec2">Make decision 2</button>`}</div>`}</section>`; }
};
const finalLine = d2 => { const o = L.dec2.o.find(x => x.id === d2); return o ? o.final : ''; };
VIEWS['c7-final'] = {
  render: () => `<section class="film pt"><div class="film-bg">${img('leo-final-presentation', { cls: 'bgimg', eager: true, pos: '30% 40%' })}</div><div class="pt-b"><div class="cap-h"><b style="color:${L.cast.leo.color}">Leo</b>${readerChip('final', 'Read aloud')}</div>${L.final.map(p => `<p>${esc(p)}</p>`).join('')}${finalLine(S().dec2) ? `<p class="hl">${esc(finalLine(S().dec2))}</p>` : ''}<div class="row"><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button></div></div></section>`
};
VIEWS['c7-move'] = {
  render: () => `<section class="scr narrow"><h1>Your next move</h1>${taskShell('reflection', (t, c) => t.custom ? body('reflection', t, c) : `<div class="tb"><p class="situ">${esc(t.q)}</p><div class="row wrap">${revealBtn('reflection:' + c.tid + ':a', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>${isOn('reflection:' + c.tid + ':a') ? `<div class="rvbox ans"><p class="big">${esc(t.q.replace(/\s*…$/, ''))} ${esc(t.pa)}</p></div>` : ''}</div>`, { doneLabel: 'Next student', doneTitle: 'Great next moves!' })}</section>`,
  onReveal: redraw
};
let party = false;
VIEWS['c7-end'] = {
  render: () => { const s = S();
    return `<section class="film fin"><div class="film-bg">${img('friends-ending', { cls: 'bgimg', eager: true, pos: '50% 70%' })}</div><div class="film-in"><p class="hero-k">${icon('check')} Mission Complete</p><h1>${L.ending.map((x, i) => `<span style="--n:${i}">${esc(x)}</span>`).join('')}</h1>
      <div class="row wrap"><button class="btn ${s.completed ? 'ok' : 'pri'} xl" data-a="finishLesson">${icon(s.completed ? 'check' : 'flag')}<span>${s.completed ? 'Lesson finished' : 'Finish Lesson'}</span></button><button class="btn glass" data-a="goto" data-s="gz">${icon('gamepad')}<span>Enter Game Zone</span></button><button class="btn glass" data-a="words">${icon('book')}<span>Review Vocabulary</span></button><button class="btn glass" data-a="altOpen">${icon('door')}<span>Explore Another Ending</span></button></div></div></section>`; },
  bind: () => { if (!party) { party = true; setTimeout(confetti, 600); } },
  nextLabel: () => 'Game Zone'
};
/* перегляд інших кінцівок: лише у вікні, збережений шлях групи не змінюється */
let alt = null;
function altView() {
  const o1 = L.dec1.o.find(o => o.id === alt.d1), o2 = L.dec2.o.find(o => o.id === alt.d2), pick = (k, D) => `<div class="seg">${D.o.map(o => `<button class="${alt[k] === o.id ? 'on' : ''}" data-a="altSet" data-k="${k}" data-o="${o.id}">${esc(o.short)}${S()[k === 'd1' ? 'dec1' : 'dec2'] === o.id ? ' ★' : ''}</button>`).join('')}</div>`;
  modal(`<h2>What if…?</h2><p class="muted">★ is your group’s real choice. It stays saved.</p><div class="row wrap">${pick('d1', L.dec1)}${pick('d2', L.dec2)}</div><p class="lead">${esc(o1.c)}</p><div class="qt"><span class="av" style="--cc:${L.cast.leo.color}">${img('leo-face', { cls: 'avi' })}</span><div><b style="color:${L.cast.leo.color}">Leo at the ${esc(o2.t)}</b><p>${esc(o2.scene)}</p></div></div>${timeline(L.journey(alt.d1, alt.d2))}<p class="lead"><b>Leo’s last sentence:</b> ${esc(o2.final)}</p>`, { wide: true, label: 'Explore another ending', onClose: () => { alt = null; } });
}
Object.assign(ACT, {
  altOpen: () => { const s = S(); alt = { d1: L.dec1.o.find(o => o.id !== s.dec1).id, d2: L.dec2.o.find(o => o.id !== s.dec2).id }; altView(); },
  altSet: el => { alt = Object.assign({}, alt, { [el.dataset.k]: el.dataset.o }); const a = alt; altView(); alt = a; },
  finishLesson: () => { const s = S(); if (K.bridgeOn()) { saveNow(); window.AKBridge.finish(); return; } if (!s.completed) { s.completed = true; s.completedAt = Date.now(); saveNow(); sfx('win'); confetti(); toast('Lesson 41 is completed for ' + (s.group ? 'Group ' + s.group : 'this session'), 'ok'); } else toast('Already completed. The progress is saved.'); rerender(); }
});
function confetti() {
  if (K.motionOff()) return;
  const c = document.createElement('div'); c.className = 'conf'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#F59E0B', '#3B82F6', '#0D9488', '#F1F5F9', '#fcd34d'][i % 5]};animation-delay:${(Math.random() * .7).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 900)}deg"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
}
K.teams = teams; K.sizesFor = sizesFor; K.instructions = instructions; K.planText = planText;
})();
