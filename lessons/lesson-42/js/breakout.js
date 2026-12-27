/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · Chapter 7 Breakout Mission · Chapter 8 The Next Step
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L42K;
const { L, CFG, eng, VIEWS, ACT, $, $$, esc, fmt, plain, icon, img, revealBtn, revealBox, isOn, toast, modal, closeModal, save, saveNow, go, rerender, sfx, readerChip } = K;
const { film, steps, chat, ccq, chip, formTag, redraw } = K.shared;
const S = () => K.S(), M = L.mission, card = id => M.cards.find(c => c.id === id);

/* ═════════ команди ═════════ */
function sizesFor(n, f) {
  if (n <= 0) return [];
  if (f === 'solo') return Array(n).fill(1);
  if (f === 'pairs') { if (n === 1) return [1]; const k = Math.floor(n / 2), s = Array(k).fill(2); if (n % 2) s[k - 1] = 3; return s; }
  if (n <= 3) return [n];
  if (n === 4) return [2, 2];                                                       /* 3 → одна команда, 4 → дві пари */
  const k = Math.ceil(n / 3), b = Math.floor(n / k), x = n % k;
  return Array.from({ length: k }, (_, i) => b + (i >= k - x ? 1 : 0));            /* 5 → 2 + 3 */
}
const cardAt = i => M.cards[i % M.cards.length].id;
function buildTeams(shuffle) {
  const s = S(), old = s.teams || []; let ids = eng.active().map(x => x.id);
  if (shuffle) for (let i = ids.length - 1; i > 0; i--) { const j = K.rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  let p = 0;
  s.teams = sizesFor(ids.length, s.settings.format).map((n, i) => ({ id: i + 1, members: ids.slice(p, p += n), card: old[i] ? old[i].card : cardAt(i) }));
  s.teamsFormat = s.settings.format; s.presentIdx = 0; save();                     /* нотатки команд (S.notes) не чіпаємо */
}
function teams() {
  const s = S();
  if (!s.teams || s.teamsFormat !== s.settings.format) buildTeams(false);
  const act = new Set(eng.active().map(x => x.id)); let chd = false;
  s.teams.forEach(t => { const m = t.members.filter(id => act.has(id)); if (m.length !== t.members.length) { t.members = m; chd = true; } });
  const placed = new Set(s.teams.flatMap(t => t.members));
  eng.active().forEach(st => { if (!placed.has(st.id)) { chd = true; const t = s.settings.format === 'solo' ? null : s.teams.slice().sort((a, b) => a.members.length - b.members.length)[0]; if (t) t.members.push(st.id); else s.teams.push({ id: Math.max(0, ...s.teams.map(x => x.id)) + 1, members: [st.id], card: cardAt(s.teams.length) }); } });
  const full = s.teams.filter(t => t.members.length); if (full.length !== s.teams.length) { s.teams = full; chd = true; }
  if (chd) save();
  return s.teams;
}
const names = t => t.members.map(id => eng.nameOf(id));
const notesOf = t => S().notes[t.id] || {};
const byId = id => teams().find(t => String(t.id) === String(id));
/* ролі: 3 учні — Storyteller, Grammar Expert, Decision Maker; 4-й — Speaker; у парі структури діляться між двома */
function roles(t) {
  const n = names(t), k = n.length;
  if (k === 1) return [[n[0], 'All three sentences', 'and the final decision']];
  if (k === 2) return [[n[0], 'V-ing and V3', 'and checks the subjects'], [n[1], 'Having + V3', 'and the final decision']];
  return n.map((x, i) => [x].concat(M.roles[Math.min(i, 3)])).map((r, i) => k > 3 && i === 2 ? [r[0], r[1], 'presents the Having + V3 sentence'] : r);
}
function missionUrl(t) { const u = new URL('mission.html', location.href); u.search = new URLSearchParams({ team: t.id, card: t.card, size: t.members.length, min: S().settings.prepSec / 60 }).toString(); return u.href; }
function instructions(t) {
  const c = card(t.card), ev = { m: c.m, a: c.a, e: c.e };
  return [`A DAY IN OUR FUTURE · Team ${t.id} · ${S().settings.prepSec / 60} min`, `Career Card ${c.l}: ${c.job}`, `${c.n}, ${c.age}. ${c.intro}`, '', ...M.parts.map(p => `${p.t.toUpperCase()} (${p.f}): ${ev[p.k].join(' ')}`), '', `FINAL DECISION: ${c.q}`, ...M.decision.map(x => '– ' + x), '', `Useful words: ${c.v.map(w => K.wordOf(w).w).join('; ')}`, `Roles: ${roles(t).map(r => `${r[0]}: ${r[1]} ${r[2]}`).join(' | ')}`, '', 'Team page: ' + missionUrl(t)].join('\n');
}
function notesText(t) { const n = notesOf(t), c = card(t.card), d = S().dec[t.id]; return [`Team ${t.id} (${names(t).join(', ')}): ${c.job}, ${c.n}`, ...M.parts.map(p => `${p.t} (${p.f}): ${(n[p.k] || '').trim() || '—'}`), `Final decision: ${d != null ? M.decision[d] : '—'}`, `Why: ${(n.w || '').trim() || '—'}`].join('\n'); }

VIEWS['c7-brief'] = {
  render: () => `<section class="scr brief"><div class="six" aria-hidden="true">${M.cards.map(c => `<span>${img(c.img, { eager: true })}<b>${esc(c.job)}</b></span>`).join('')}</div><div class="br-b"><h1>${esc(M.title)}</h1><p class="lead">${esc(M.sub)}</p><ol class="qs">${M.steps.map(q => `<li>${esc(q).replace(/V-ing|Having \+ V3|V3/, m => formTag({ 'V-ing': 'ing', V3: 'v3', 'Having + V3': 'hav' }[m]))}</li>`).join('')}</ol>
    <div class="row wrap">${revealBtn('c7-icq', 'Instruction check', 'help', { hot: 'h' })}<span class="muted">${S().settings.prepSec / 60} min to prepare, then ${S().settings.presentSec} seconds per team</span></div>${revealBox('c7-icq', ccq('c7-icq', M.icq), 'hint')}</div></section>`
};

VIEWS['c7-teams'] = {
  render: () => { const ts = teams(), f = S().settings.format, need = S().settings.prepSec + ts.length * S().settings.presentSec + 60;
    return `<section class="scr teams"><div class="row between"><h1>Teams and Career Cards</h1><div class="row wrap tch"><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="boFormat" data-f="${k}">${t}</button>`).join('')}</div><button class="btn ghost sm" data-a="boShuffle">${icon('shuffle')}<span>Mix teams</span></button><button class="btn ghost sm" data-a="boCards">${icon('dice')}<span>Random cards</span></button></div></div>
      <div class="careers">${M.cards.map(c => { const on = ts.filter(t => t.card === c.id); return `<article class="career ${on.length ? 'on' : ''}"><button class="ca-i" data-a="cardOpen" data-c="${c.id}" aria-label="Open the card: ${esc(c.job)}">${img(c.img, { eager: true })}<span><b>${esc(c.job)}</b><em>${c.n}, ${c.age}</em></span></button><div class="chr-t">${ts.map(t => `<button class="${t.card === c.id ? 'on' : ''}" data-a="cardSet" data-t="${t.id}" data-c="${c.id}" aria-pressed="${t.card === c.id}">Team ${t.id}</button>`).join('')}</div></article>`; }).join('')}</div>
      <div class="tcols">${ts.map(t => `<div class="tcol"><b>Team ${t.id} <em>${esc(card(t.card).job)}</em></b><ul>${t.members.map(id => `<li>${esc(eng.nameOf(id))}${ts.length > 1 ? `<span class="tch"><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="-1" aria-label="Move ${esc(eng.nameOf(id))} to the previous team">${icon('prev')}</button><button class="ib xs" data-a="boMove" data-sid="${id}" data-d="1" aria-label="Move ${esc(eng.nameOf(id))} to the next team">${icon('next')}</button></span>` : ''}</li>`).join('')}</ul></div>`).join('')}${f !== 'solo' && ts.some(t => t.members.length > 1) ? `<button class="tcol add tch" data-a="boNew">${icon('plus')}<span>New team</span></button>` : ''}</div>
      ${need > 420 ? `<div class="short tch"><span class="warnt">With ${ts.length} teams this stage needs about ${Math.ceil(need / 60)} minutes instead of 7.</span><div class="row wrap">${S().settings.presentSec > 45 ? '<button class="btn ghost xs" data-a="boShort">Presentations: 45 seconds</button>' : ''}${S().settings.prepSec > 180 ? '<button class="btn ghost xs" data-a="boPrep">Preparation: 3 minutes</button>' : ''}</div></div>` : ''}
      <div class="row wrap tch"><button class="btn ghost" data-a="wCopyAll">${icon('copy')}<span>Copy team links for the Zoom chat</span></button><span class="muted sm">Send them before you open the Breakout Rooms. Zoom rooms are created by you in Zoom.</span></div></section>`; },
  nextLabel: () => 'Team Workspace'
};
const setT = (k, v) => { S().settings[k] = v; save(); rerender(); };
Object.assign(ACT, {
  boShort: () => setT('presentSec', 45), boPrep: () => setT('prepSec', 180),
  cardOpen: el => { const c = card(el.dataset.c), ev = { m: c.m, a: c.a, e: c.e }; modal(`<div class="prof"><figure>${img(c.img, { eager: true })}</figure><div><h2>${esc(c.job)}</h2><p class="lead"><b>${c.n}, ${c.age}.</b> ${esc(c.intro)}</p>${M.parts.map(p => `<p>${formTag(p.g)} ${esc(ev[p.k].join(' '))}</p>`).join('')}<p class="lead"><b>${esc(c.q)}</b></p></div></div>`, { wide: true, label: c.job }); },
  cardSet: el => { const t = byId(el.dataset.t); if (t) { t.card = el.dataset.c; save(); sfx('ping'); rerender(); } },
  boCards: () => { const ids = M.cards.map(c => c.id); for (let i = ids.length - 1; i > 0; i--) { const j = K.rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; } teams().forEach((t, i) => { t.card = ids[i % ids.length]; }); save(); sfx('ping'); rerender(); },
  boFormat: el => { S().settings.format = el.dataset.f; buildTeams(false); rerender(); },
  boShuffle: () => { buildTeams(true); rerender(); },
  boMove: el => { const ts = teams(), i = ts.findIndex(t => t.members.includes(el.dataset.sid)), j = (i + +el.dataset.d + ts.length) % ts.length; if (i === j) return; ts[i].members = ts[i].members.filter(x => x !== el.dataset.sid); ts[j].members.push(el.dataset.sid); save(); teams(); rerender(); },
  boNew: () => { const ts = teams(), big = ts.slice().sort((a, b) => b.members.length - a.members.length)[0]; if (big.members.length < 2) return; const sid = big.members.pop(); ts.push({ id: Math.max(...ts.map(t => t.id)) + 1, members: [sid], card: cardAt(ts.length) }); save(); rerender(); }
});

let wt = 0;
document.addEventListener('input', e => { const d = e.target.dataset; if (d && d.note) { const p = S().notes[d.note] = S().notes[d.note] || {}; p[d.k] = e.target.value.slice(0, 600); save(); } });
const dayCols = (c, f) => { const ev = { m: c.m, a: c.a, e: c.e }; return `<div class="day3">${M.parts.map(p => `<article class="dayc d-${p.g}"><header><b>${p.t}</b>${formTag(p.g)}</header>${ev[p.k].map(x => `<p>${esc(x)}</p>`).join('')}${f ? f(p) : ''}</article>`).join('')}</div>`; };
VIEWS['c7-work'] = {
  render: () => { const ts = teams(), t = ts[Math.min(wt, ts.length - 1)], c = card(t.card), n = notesOf(t), d = S().dec[t.id]; if (K.T.label !== 'Preparation' || !K.T.total) K.timerSet(S().settings.prepSec, 'Preparation');
    return `<section class="scr bd"><div class="wtabs" role="tablist">${ts.map(x => `<button role="tab" aria-selected="${x === t}" class="${x === t ? 'on' : ''}" data-a="wTeam" data-i="${ts.indexOf(x)}"><b>Team ${x.id}</b><span>${esc(card(x.card).job)} · ${names(x).map(esc).join(', ')}</span></button>`).join('')}</div>
      <div class="bd-t"><button class="bd-c" data-a="cardOpen" data-c="${c.id}" aria-label="Open the full card"><span class="bd-p">${img(c.img, { eager: true })}</span><span class="bd-x"><b>${esc(c.job)}</b><em>${c.n}, ${c.age}. ${esc(c.intro)}</em></span></button>${K.timerPanel('Preparation')}</div>
      ${dayCols(c, p => `<textarea data-note="${t.id}" data-k="${p.k}" rows="2" maxlength="600" placeholder="Notes are optional" aria-label="${p.t}, ${p.f}">${esc(n[p.k] || '')}</textarea>`)}
      <div class="fd"><b>${esc(c.q)}</b><div class="row wrap">${M.decision.map((x, i) => `<button class="btn ${d === i ? 'pri' : 'ghost'} sm" data-a="wDec" data-t="${t.id}" data-i="${i}" aria-pressed="${d === i}">${esc(x)}</button>`).join('')}<input class="inp" data-note="${t.id}" data-k="w" value="${esc(n.w || '')}" placeholder="Why?" maxlength="600" aria-label="Why?"></div></div>
      <div class="roles">${roles(t).map(r => `<span><b>${esc(r[0])}</b> ${esc(r[1])} <em>${esc(r[2])}</em></span>`).join('')}</div>
      <div class="row wrap"><div class="chips">${c.v.map(chip).join('')}</div><button class="rv" data-a="gram">${icon('layers')}<span>Grammar Reference</span></button>
        <span class="tch row wrap"><button class="btn ghost sm" data-a="wCopy" data-t="${t.id}">${icon('copy')}<span>Copy team card</span></button><button class="btn ghost sm" data-a="wNotes" data-t="${t.id}">${icon('copy')}<span>Copy Team Notes</span></button><a class="btn ghost sm" href="${esc(missionUrl(t))}" target="_blank" rel="noopener">${icon('ext')}<span>Student page</span></a></span></div></section>`; },
  nextLabel: () => 'Presentations'
};
Object.assign(ACT, {
  wTeam: el => { wt = +el.dataset.i; rerender(); },
  wDec: el => { const s = S(), i = +el.dataset.i; if (s.dec[el.dataset.t] === i) delete s.dec[el.dataset.t]; else s.dec[el.dataset.t] = i; save(); rerender(); },
  wCopy: el => K.copyText(instructions(byId(el.dataset.t)), 'Team card copied'),
  wNotes: el => K.copyText(notesText(byId(el.dataset.t)), 'Team notes copied'),
  wCopyAll: () => { K.copyText(teams().map(t => `Team ${t.id} (${names(t).join(', ')}): ${card(t.card).job}\n${missionUrl(t)}`).join('\n\n'), 'Links copied'); if (location.protocol === 'file:') toast('This page is opened from a file, so the links work only on this computer', 'warn'); }
});

VIEWS['c7-present'] = {
  render: () => { const s = S(), ts = teams(), i = Math.min(s.presentIdx, ts.length);
    if (i >= ts.length) return `<section class="scr narrow"><div class="tk empty">${icon('award', 'bigok')}<h2>${ts.every(t => s.presented[t.id]) ? 'All teams have presented!' : 'Presentations are finished'}</h2><button class="btn pri xl" data-a="next"><span>Continue</span>${icon('next')}</button><button class="btn ghost sm" data-a="pGo" data-i="${ts.length - 1}">${icon('prev')}<span>Back to the teams</span></button></div></section>`;
    const t = ts[i], c = card(t.card), n = notesOf(t), d = s.dec[t.id], lab = 'Presenting: Team ' + t.id, pi = s.peerQ || 0, others = ts.filter(x => x !== t).flatMap(names), last = i === ts.length - 1, ck = s.checks[t.id] = s.checks[t.id] || {}, k = 'c7-p' + t.id;
    if (K.T.label !== lab) K.timerSet(s.settings.presentSec, lab);
    const has = M.parts.some(p => (n[p.k] || '').trim());
    return `<section class="scr pres"><figure class="big-ph">${img(c.img, { eager: true })}<span class="stamp"><time>Team ${t.id}</time><b>${esc(c.job)}</b><em>${names(t).map(esc).join(', ')}</em></span></figure><div class="pr-r">
        ${dayCols(c, has ? p => (n[p.k] || '').trim() ? `<p class="note">${esc(n[p.k].trim())}</p>` : '' : null)}
        <p class="lead"><b>${esc(c.q)}</b>${d != null ? ' ' + esc(M.decision[d]) : ''}${(n.w || '').trim() ? ' ' + esc(n.w.trim()) : ''}</p>
        ${K.timerPanel(lab)}
        <div class="row wrap">${revealBtn(k + ':c', 'Mission Success', 'check', { hot: 'h' })}${revealBtn(k + ':q', 'Peer question', 'msg')}${revealBtn(k + ':m', 'Example presentation', 'eye', { hot: 'a' })}</div>
        ${revealBox(k + ':c', `<div class="cks">${M.check.map((x, j) => `<label><input type="checkbox" data-a="pCheck" data-t="${t.id}" data-j="${j}" ${ck[j] ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`)}
        ${revealBox(k + ':q', `<p class="big">${esc(M.peer[pi % M.peer.length])}</p><div class="row wrap">${others.length ? `<span class="muted">Asked by <b>${esc(others[pi % others.length])}</b></span>` : ''}<button class="btn ghost xs" data-a="peerNext">${icon('shuffle')}<span>Other question</span></button></div>`, 'q')}
        ${revealBox(k + ':m', c.ex.map(x => `<p class="mid">${fmt(x)}</p>`).join(''), 'ans')}
        <div class="row wrap">${i ? `<button class="btn ghost" data-a="pGo" data-i="${i - 1}">${icon('prev')}<span>Previous Team</span></button>` : ''}<button class="btn ok" data-a="pDone" data-t="${t.id}">${icon('check')}<span>${last ? 'Finish presentations' : 'Next Team'}</span></button><button class="btn ghost" data-a="pGo" data-i="${i + 1}">${icon('skip')}<span>Skip</span></button></div></div></section>`; }
};
Object.assign(ACT, {
  pDone: el => { const s = S(); s.presented[el.dataset.t] = Date.now(); s.presentIdx = Math.min(s.presentIdx, teams().length) + 1; K.timerStop(); save(); sfx('win'); if (s.presentIdx >= teams().length) K.next(); else rerender(); },
  pGo: el => { S().presentIdx = +el.dataset.i; K.timerStop(); save(); rerender(); },
  pCheck: el => { S().checks[el.dataset.t][el.dataset.j] = el.checked; save(); },
  peerNext: () => { S().peerQ = (S().peerQ || 0) + 1; save(); rerender(); }
});

/* ═════════ CHAPTER 8 · THE NEXT STEP ═════════ */
chat('c8-chat', L.chat2, 'The next morning');
VIEWS['c8-reflect'] = {
  render: () => { const r = S().refl, act = eng.active(), i = r.s, now = act.find(a => !r.done[a.id]);
    return `<section class="scr refl"><h1>Choose and complete one sentence</h1><div class="rf4">${L.reflect.map((x, j) => `<button class="rf ${i === j ? 'on' : ''}" data-a="rfSet" data-i="${j}">${fmt(x[0])} …</button>`).join('')}</div>
      <div class="row wrap">${revealBtn('c8-r', 'Show Example', 'eye', { hot: 'a', off: 'Hide Example' })}</div>${revealBox('c8-r', `<p class="big">${fmt(L.reflect[i][0], false)} ${esc(L.reflect[i][1])}</p>`, 'ans')}
      <div class="row wrap rfs">${act.map(a => `<button class="${r.done[a.id] ? 'ok' : now && a.id === now.id ? 'now' : ''}" data-a="rfDone" data-sid="${a.id}" aria-pressed="${!!r.done[a.id]}">${r.done[a.id] ? icon('check') : ''}<b>${esc(a.name)}</b></button>`).join('')}</div></section>`; }
};
Object.assign(ACT, {
  rfSet: el => { S().refl.s = +el.dataset.i; S().reveal['c8-r'] = false; save(); rerender(); },
  rfDone: el => { const d = S().refl.done, id = el.dataset.sid; if (d[id]) delete d[id]; else { d[id] = 1; sfx('ok'); } save(); rerender(); }
});
let party = false;
VIEWS['c8-end'] = {
  render: () => { const s = S();
    return `<section class="film fin"><div class="film-bg">${img('ending', { cls: 'bgimg', eager: true, pos: '50% 60%' })}</div><div class="film-in"><h1>${esc(L.ending.t)}</h1><p class="fin-s">${esc(L.ending.s)}</p>
      <div class="row wrap"><button class="btn ${s.completed ? 'glass' : 'sun'} xl" data-a="finishLesson">${icon(s.completed ? 'check' : 'flag')}<span>${s.completed ? 'Lesson completed' : 'Finish Lesson'}</span></button><button class="btn glass" data-a="goto" data-s="gz">${icon('gamepad')}<span>Game Zone</span></button><button class="btn glass" data-a="overview">${icon('list')}<span>Lesson Review</span></button><a class="btn glass" href="${esc(CFG.PLATFORM_HOME)}">${icon('home')}<span>Return to Course</span></a></div></div></section>`; },
  bind: () => { if (!party) { party = true; setTimeout(confetti, 500); } },
  nextLabel: () => 'Game Zone'
};
ACT.finishLesson = () => { const s = S(); K.clockSet(false); if (K.bridgeOn()) { saveNow(); window.AKBridge.finish(); return; } if (!s.completed) { s.completed = true; s.completedAt = Date.now(); saveNow(); sfx('win'); confetti(); toast('Lesson 42 is completed for ' + (s.group ? 'Group ' + s.group : 'this session'), 'ok'); } else toast('Already completed. The progress is saved.'); rerender(); };
function confetti() {
  if (K.motionOff()) return;
  const c = document.createElement('div'); c.className = 'conf'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = Array.from({ length: 56 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#29965E', '#4E83C4', '#9068C6', '#F4B63F', '#fff'][i % 5]};animation-delay:${(Math.random() * .7).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 900)}deg"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
}
K.teams = teams; K.sizesFor = sizesFor; K.instructions = instructions; K.notesText = notesText; K.roles = roles;
})();
