/* ════════════════════════════════════════════════════════════════════
   LESSON 18 · ЕКРАНИ: Teacher Setup → Rumour Detected → Vocabulary Flashback →
   First Clue (Discovery) → Fix the Report → Reporting Verbs → Evidence Chain →
   What They Said Later → Speaking
   Кожен екран: steps() — кількість кроків Next усередині екрана,
   render() — HTML, onNext() — свій крок (true = оброблено).
   Принцип: ONE SCREEN — ONE FOCUS; відповіді приховані до Reveal.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng;
const S = () => A.S;
const SCR = A.SCR;
const step = () => A.step();
const head = (kick, title, sub) => `<header class="shead"><div class="kick">${esc(kick)}</div><h1 class="h-l">${esc(title)}</h1>${sub ? `<p class="lead">${A.hl(sub)}</p>` : ''}</header>`;
A.head = head;
const castStrip = who => `<div class="cast">${who.map(w => `<div class="castc" style="--c:${L.cast[w].c}">${A.av(w, 'lg')}<span>${esc(L.cast[w].name)}</span></div>`).join('')}</div>`;
A.castStrip = castStrip;
function doneBox(msg, extra) { return `<div class="panel donebox"><div class="big">✓</div><p class="lead">${esc(msg)}</p>${extra || ''}</div>`; }
A.doneBox = doneBox;
function dotsFor(st) { return `<span class="sdots" aria-hidden="true">${E().active().map(s => { const d = E().doneOf(st, s.id).length, p = E().pendingOf(st, s.id).length; return `<span title="${esc(s.name)}">${esc(s.av)}${'●'.repeat(d)}${'○'.repeat(p)}</span>`; }).join('')}</span>`; }
A.dotsFor = dotsFor;
const pendingMsg = st => { const n = E().pendingFor(st).length; return n ? { msg: n + ' turn' + (n === 1 ? '' : 's') + ' still pending.' } : null; };
const warnOnce = (st, key) => { const p = pendingMsg(st); if (p && !S().ui[key]) { S().ui[key] = 1; A.toast(p.msg + ' Press Next again to continue.'); return true; } return false; };
const progRow = (st, unit) => { const p = A.stageProgress(st); return `<div class="progrow"><span class="chip">${p.completed + p.skipped}/${p.assigned} ${unit}</span>${dotsFor(st)}</div>`; };
const qhBtn = () => `<button class="btn sm ghost qhbtn" data-a="quickHint" title="Quick Hint (Q)">💡 Quick Hint</button>`;
/* «+ EXTRA PRACTICE» — ще один раунд для всіх (необов’язково) */
const extraBtn = st => S().lite || E().target(st) >= E().capFor(st) ? '' : `<button class="btn sm tch" data-a="extraRound" data-st="${st}">＋ Extra practice <span class="tiny">(+${E().active().length} turns, optional)</span></button>`;
A.act.extraRound = el => { const st = el.dataset.st; E().setMultManual(st, E().target(st) + 1); A.toast('Extra round added — one more turn for everyone'); A.draw(); };

/* ── хто відповідає: один учень по колу (можна змінити ⟳) ── */
function askWho(key) {
  const ui = S().ui; ui.ask = ui.ask || {};
  let s = ui.ask[key] && E().byId(ui.ask[key]);
  if (!s || !s.active) {
    const act = E().active(); if (!act.length) return null;
    const i = act.findIndex(x => x.id === S().readLast); s = act[(i + 1) % act.length];
    ui.ask[key] = s.id; S().readLast = s.id; A.save();
  }
  return s;
}
A.askWho = askWho;
const askChip = (key, label) => { const s = askWho(key); return s ? `<span class="askchip">🎙 <b>${esc(s.av)} ${esc(s.name)}</b> ${esc(label || 'answers')}<button class="btn xs ghost tch" data-a="askNext" data-k="${esc(key)}" title="Ask another student" aria-label="Ask another student">⟳</button></span>` : ''; };
A.askChip = askChip;
A.act.askNext = el => { const act = E().active(); if (!act.length) return; const ui = S().ui; const i = act.findIndex(x => x.id === ui.ask[el.dataset.k]); ui.ask[el.dataset.k] = act[(i + 1) % act.length].id; A.save(); A.draw(); };
/* ── Reveal / Hide для відкритих питань сюжету ── */
const isRev = k => !!((S().ui.rev || {})[k]);
A.isRev = isRev;
const revBtn = (k, lbl) => `<button class="btn sm ${isRev(k) ? '' : 'pri'} tch" data-a="rev" data-k="${esc(k)}">👁 ${isRev(k) ? 'Hide answer' : (lbl || 'Reveal answer')}</button>`;
A.revBtn = revBtn;
A.act.rev = el => { const r = S().ui.rev = S().ui.rev || {}; r[el.dataset.k] = !r[el.dataset.k]; if (r[el.dataset.k]) A.sfx('ok'); A.save(); A.draw(); };
const ask = (q, extra, kick) => `<div class="askq ea"><div class="kick">${esc(kick || 'Question')}</div><h2 class="h-l">${esc(q)}</h2>${extra || ''}</div>`;
const ccq = (k, q, a) => `<div class="ccq tch"><span class="kick">CCQ</span> <span class="small">${esc(q)}</span> ${isRev('ccq:' + k) ? `<b class="okc">${esc(a)}</b>` : `<button class="btn xs" data-a="rev" data-k="ccq:${esc(k)}">answer</button>`}</div>`;

/* ═════════════ ТЕЛЕФОН (спільний макет) ═════════════ */
function phone(inner, opt) {
  opt = opt || {};
  return `<div class="phone ${opt.cls || ''}" role="img" aria-label="${esc(opt.label || 'Mia’s phone')}"><div class="ph-frame"><div class="ph-notch"></div>
    <div class="ph-status"><span>${esc(opt.time || '')}</span><span class="ph-ic">▂▄▆ ◔ ▮</span></div><div class="ph-screen">${inner}</div></div></div>`;
}
A.phone = phone;
const pmsg = (m, isNew) => `<div class="pm ${m.who === 'mia' ? 'me' : ''} ${isNew ? 'new' : ''}">${m.who === 'mia' ? '' : A.av(m.who, 'sm')}<div class="pb"><span class="pw" style="color:${(L.cast[m.who] || {}).c}">${esc((L.cast[m.who] || {}).name)}</span>${esc(m.t)}<span class="pt">${esc(m.tm || '')}</span></div></div>`;
A.pmsg = pmsg;
const chatScr = (msgs, newIdx) => `<div class="pchat"><div class="pc-h"><span class="pc-av">🏫</span><div><b>Class Chat · 8-B</b><span>Nora, Max, Leo, Mia +22</span></div></div>
  <div class="pc-body">${msgs.map((m, i) => pmsg(m, i === newIdx)).join('')}</div></div>`;

/* ═════════════ 0 · TEACHER SETUP ═════════════ */
SCR.setup = {
  steps: () => 0,
  bg: () => 'cover',
  onNext() { startLesson(); return true; },
  render() {
    const st = S(), act = E().active(), all = E().all();
    const est = A.estimate();
    const live = A.live && A.live.on, conn = A.live && A.live.connected ? A.live.connected() : {};
    const pname = { compact: 'Compact', balanced: 'Balanced', intensive: 'Intensive', custom: 'Custom' }[st.eng.preset] || 'Balanced';
    return `<div class="setup">
      <section class="hero">
        <div class="hero-txt"><div class="kick">${esc(L.meta.sub)}</div><h1 class="h-xl">Who <span class="glow">Actually</span><br>Said That?</h1><p class="lead">${esc(L.meta.tagline)}</p>
          <div class="row mt2"><button class="btn big pri" data-a="start">▶ ${st.started ? 'RESUME LESSON' : 'START LESSON'}</button>${st.started && st.lastScreen ? `<span class="small">Saved at: ${esc((L.screens.find(x => x.id === st.lastScreen) || {}).t || '')}</span>` : ''}</div>
          <div class="estbox mt"><div><span class="kick">Core lesson</span><b>≈ ${Math.round(est.totalSec / 60)} min</b></div><div><span class="kick">Task mode</span><b>${pname}</b></div><div><span class="kick">Game Zone</span><b>Optional</b></div></div></div>
        ${castStrip(['mia', 'leo', 'max', 'nora'])}
      </section>
      <div class="set-grid">
        <section class="panel" aria-label="Students present">
          <div class="kick">Students present</div>
          <div class="bigcount"><button class="btn round" data-a="cnt" data-d="-1" aria-label="One student less" ${act.length <= 1 ? 'disabled' : ''}>−</button><b>${act.length}</b><button class="btn round" data-a="cnt" data-d="1" aria-label="One student more" ${act.length >= 10 ? 'disabled' : ''}>＋</button></div>
          <div class="plist">${all.map(s => `<div class="prow ${s.active ? '' : 'off'}">
            <button class="pav big" data-a="cycAv" data-id="${s.id}" title="Change avatar" aria-label="Change avatar for ${esc(s.name)}">${esc(s.av)}</button>
            <input class="pin grow" data-field="name:${s.id}" value="${esc(s.auto ? '' : s.name)}" placeholder="${esc(s.name)}" aria-label="Student name" maxlength="24">
            ${live ? `<span class="led ${conn[s.id] ? 'on' : ''}" title="${conn[s.id] ? 'Connected' : 'Not connected'}"></span>` : ''}<span class="tiny">${assignSummary(s)}</span>
            <button class="btn xs ${s.active ? 'ok' : ''}" data-a="setAct" data-id="${s.id}" data-on="${s.active ? 0 : 1}" title="Attendance">${s.active ? '✓ Here' : 'Absent'}</button></div>`).join('')}</div>
          <p class="tiny mt">Names are optional. You can change the number at any time (👥 in the top bar) — completed tasks stay; only unfinished ones are redistributed.</p>
        </section>
        <section class="panel" aria-label="Task mode">
          <div class="kick">Task mode · turns per student (N × R)</div>${A.multTable()}
          <div class="${est.fits ? 'info' : 'warn'} mt small">⏱ Core lesson ≈ <b>${Math.round(est.totalSec / 60)} min</b> (target 25–30) ${est.fits ? '✓ fits' : '— may be longer than 30 minutes.'}<br><span class="tiny">Story & shared tasks ≈ ${Math.round(est.fixedSec / 60)} min · student turns ≈ ${Math.round(est.tasksSec / 60)} min · Game Zone is extra</span></div>
          <div class="kick mt">Breakout</div>
          <div class="row">${[['teams', 'Teams'], ['pairs', 'Pairs'], ['solo', 'Solo']].map(([k, n]) => `<button class="btn sm ${st.teamMode === k ? 'on' : ''}" data-a="teamMode" data-m="${k}">${n}</button>`).join('')}<span class="tiny">${A.autoTeamCount(act.length, st.teamMode)} group(s)</span></div>
          <div class="kick mt">Story readers</div>
          <div class="row">${[['line', 'Every line in turn'], ['char', 'One reader per character'], ['off', 'Off']].map(([k, n]) => `<button class="btn sm ${(st.readMode || 'line') === k ? 'on' : ''}" data-a="readMode" data-m="${k}">${n}</button>`).join('')}</div>
          <div class="kick mt">Student devices (optional)</div>
          <div class="row"><button class="btn sm ${!live ? 'on' : ''}" data-a="modeB">📺 Screen share only</button><button class="btn sm ${live ? 'on' : ''}" data-a="live">📡 Room code / link</button></div>
          <p class="tiny">${live ? 'Room is open — students join with the code and answer on their devices.' : 'The whole lesson works through screen sharing alone.'}</p>
        </section>
      </div></div>`;
  }
};
function assignSummary(s) {
  let done = 0, total = 0;
  A.STAGES.forEach(st => { const d = E().doneOf(st.id, s.id).length; done += d; total += s.active ? Math.max(E().target(st.id), d) : d; });
  return `${done}/${total}`;
}
function startLesson() {
  if (!E().active().length) { A.toast('Add at least one student'); return; }
  E().reconcileAll();
  A.go(S().started && S().lastScreen && S().lastScreen !== 'setup' ? S().lastScreen : 'opening');
}
A.act.start = () => startLesson();
A.act.cnt = el => { E().setCount(E().active().length + (+el.dataset.d)); A.clampMults(); if (A.syncTeams) A.syncTeams(); A.toast('👥 ' + E().active().length + ' students — unfinished turns redistributed'); A.draw(); };
A.act.cycAv = el => { const s = E().byId(el.dataset.id); const i = L.avatars.indexOf(s.av); s.av = L.avatars[(i + 1) % L.avatars.length]; A.save(); A.draw(); };
A.act.readMode = el => { S().readMode = el.dataset.m; A.save(); A.draw(); };
A.act.teamMode = el => { S().teamMode = el.dataset.m; if (A.buildTeams) A.buildTeams(); A.save(); A.draw(); };
A.act.modeB = () => { if (A.live && A.live.on) A.live.stop(); S().mode = 'broadcast'; A.save(); A.draw(); };
document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.field; if (!f) return;
  const [k, id] = f.split(':'), s = E().byId(id); if (!s) return;
  if (k === 'name') { const v = e.target.value.trim().slice(0, 24); if (v) { s.name = v; s.auto = false; } A.save(); }
});
document.addEventListener('focusout', e => { if (e.target.dataset && e.target.dataset.field && /^name:/.test(e.target.dataset.field)) setTimeout(() => { if (!document.activeElement || !document.activeElement.dataset || !document.activeElement.dataset.field) A.draw(); }, 50); });

/* ═════════════ 1 · RUMOUR DETECTED (≈ 2 хв) ═════════════ */
const O = L.opening;
const chatLines = () => O.chat.map(m => ({ who: m.who, t: m.t }));
SCR.opening = {
  steps: () => O.chat.length + 3,           /* 0 спокій · 1 «17 нових» · 2–6 чат · 7 питання · 8 місія */
  render() {
    const st = step(), nMsg = Math.max(0, Math.min(O.chat.length, st - 1));
    let scr;
    if (st === 0) scr = `<div class="lockscr calm"><div class="lk-time">7:40</div><div class="lk-date">Tuesday · Study mode</div>
      <div class="nstack">${O.status.map((s, i) => `<div class="ncard st ea" style="--i:${i}"><span class="nic">${s.icon}</span><div class="grow"><div class="napp">${esc(s.t)}</div></div><b class="nv">${esc(s.v)}</b></div>`).join('')}</div></div>`;
    else if (st === 1) scr = `<div class="lockscr"><div class="lk-time">7:43</div><div class="lk-date">Tuesday</div>
      <div class="nstack">${A.animNow ? '<div class="ncard new"><span class="nic">💬</span><div class="grow"><div class="napp">CLASS CHAT · 8-B <span>now</span></div><div class="ntxt">17 new messages</div></div></div>' : '<div class="ncard"><span class="nic">💬</span><div class="grow"><div class="napp">CLASS CHAT · 8-B <span>now</span></div><div class="ntxt">17 new messages</div></div></div>'}</div></div>`;
    else scr = chatScr(O.chat.slice(0, nMsg), st <= O.chat.length + 1 && A.animNow ? nMsg - 1 : -1);
    const vis = `<div class="sc-visual">${phone(scr, { time: st === 0 ? '7:40' : '7:43', cls: st === 1 ? 'ring' : '', label: 'Mia’s phone' })}</div>`;
    let txt = `<div class="kick">Stage 1 · Rumour Detected</div>`;
    if (st === 0) txt += `<h1 class="h-l">${esc(O.calm)}</h1><p class="small mt">🔕 For once, her phone was quiet…</p>`;
    else if (st === 1) txt += `<p class="lead">${esc(O.but)}</p><div class="newcount ea"><span class="ringer">💬</span><b id="cnt">${A.animNow ? 0 : O.count}</b><div><span class="kick">NEW MESSAGES</span><div class="h-s">Class Chat · 8-B</div></div></div>`;
    else if (st <= O.chat.length + 1) txt += `<h1 class="h-l">${O.count} new messages</h1><p class="small">🎭 Read the message on your chip.</p>${A.dlg(chatLines(), nMsg)}`;
    else if (st === O.chat.length + 2) txt += ask(O.q, `<div class="row mt">${askChip('open-q')}</div><p class="tiny mt">💬 ${esc(O.qhint)}</p>
        <div class="row mt">${revBtn('open-q')}</div>${isRev('open-q') ? `<div class="ans mt reveal-in"><div class="kick">Expected answer</div>${esc(O.qa)}</div>` : ''}`);
    else txt += `<div class="alarm ea"><span class="siren">🚨</span><h1 class="h-xl">RUMOUR<br>DETECTED</h1></div>
        <div class="mission-card ea"><div class="kick">🎯 Mission</div><p class="h-m">${esc(O.mission)}</p>
        <div class="stagemap">${L.chapters.filter(c => c.n).map((c, i) => `<span class="sm-it" style="--i:${i}"><b>${c.icon}</b>${esc(c.name)}</span>`).join('')}</div>
        <button class="btn big pri mt" data-a="next">🔎 START INVESTIGATION</button></div>`;
    return `<div class="split">${vis}<div class="sc-text">${txt}</div></div>`;
  },
  after() {
    if (step() !== 1 || !A.animNow) return;
    const c = document.getElementById('cnt'); if (!c) return; let n = 0;
    const iv = setInterval(() => { if (step() !== 1 || !document.body.contains(c)) { clearInterval(iv); return; } n++; c.textContent = n; if (n % 5 === 1) A.sfx('tick'); if (n >= O.count) clearInterval(iv); }, 55);
  },
  bgClass: () => step() >= O.chat.length + 3 ? 'alert' : ''
};

/* ═════════════ 2 · VOCABULARY FLASHBACK (≈ 2–3 хв) ═════════════ */
const usedVocab = () => { const used = new Set(); E().all().forEach(s => E().listOf('vocab', s.id).forEach(tid => { const t = E().task('vocab', tid); if (t) used.add(t.tag); })); return used; };
SCR.vocab = {
  key: () => 'vocab',
  steps: () => A.flashSkipped() ? 0 : 1,
  onNext() { return step() === 0 && warnOnce('vocab', 'warnV'); },
  render() {
    const st = step();
    if (st === 0) return `<div class="narrow">${head('Stage 2 · Clues · Vocabulary Flashback', 'Yesterday’s words', L.flash.instruction)}
      ${progRow('vocab', 'done')}${A.turnList('vocab')}
      ${A.taskCard('vocab', { title: 'Situation' }) || doneBox('Everyone has answered. ' + (A.flashSkipped() ? 'Press Next.' : 'Next → quick Flash Review.'))}</div>`;
    const used = usedVocab(), rest = L.vocab.filter(v => !used.has(v.id)), f = S().flash;
    return `<div class="narrow">${head('Stage 2 · Clues · Vocabulary Flashback', L.flash.flashTitle, L.flash.flashSub)}
      <div class="flashgrid">${rest.map((v, i) => `<button class="fcard ${f[v.id] ? 'on' : ''}" data-a="flip" data-w="${v.id}" style="--i:${i}"><span class="fc-in"><span class="fc-a"><b>${esc(v.w)}</b><span class="tiny">What does it mean?</span></span>
        <span class="fc-b"><b>${esc(v.w)}</b><span>${esc(v.d)}</span></span></span></button>`).join('')}</div>
      <div class="row mt"><span class="tiny">${Object.keys(f).filter(k => f[k]).length}/${rest.length} checked · no second exercise — keep it quick</span><span class="grow"></span><button class="btn sm ghost tch" data-a="flipAll">${rest.every(v => f[v.id]) ? '↺ Turn all back' : '👁 Show all'}</button><button class="btn sm pri" data-a="next">BACK TO THE CASE ▶</button></div></div>`;
  },
  reset() { S().flash = {}; }
};
A.act.flip = el => { const f = S().flash; f[el.dataset.w] = !f[el.dataset.w]; A.sfx('tick'); A.save(); A.draw(); };
A.act.flipAll = () => { const used = usedVocab(), rest = L.vocab.filter(v => !used.has(v.id)), f = S().flash, all = rest.every(v => f[v.id]); rest.forEach(v => { f[v.id] = !all; }); A.save(); A.draw(); };

/* ═════════════ 2 · FIRST CLUE · WHAT CHANGED? (Discovery, ≈ 4 хв) ═════════════ */
const D = L.discover;
const evCard = (c, opt) => { opt = opt || {}; const from = L.cast[c.who] || {};
  return `<div class="evcard ${opt.cls || ''}" style="--c:${from.c}"><div class="ev-h">${A.av(c.who)}<div><span class="kick">${esc(opt.kick || '')}</span><b>${esc(from.name)} → ${esc(c.to)}</b><span class="tiny"> · ${esc(c.when)}</span></div></div>
    <div class="ev-t">“${opt.chg ? A.chg(c.t) : esc(A.chgPlain(c.t))}”</div></div>`; };
SCR.discover = {
  steps: () => 4,
  onNext() {
    if (step() !== 4) return false;
    if ((S().ex.n || 0) < D.examples.length) { S().ex.n = (S().ex.n || 0) + 1; A.sfx('ok'); A.save(); A.draw(); return true; }
    return false;
  },
  render() {
    const st = step();
    const k = 'Stage 2 · Clues · First Clue';
    if (st === 0) return `<div class="narrow">${head(k, 'The original message')}${evCard(D.original, { kick: 'Original message', cls: 'ea big' })}
      <p class="small mt">This is what Mia really said. Remember it!</p></div>`;
    if (st === 1) return `<div class="narrow">${head(k, 'What Leo reported')}${evCard(D.original, { kick: 'Original message', cls: 'dim' })}<div class="arrowdown">⬇</div>${evCard(D.reported, { kick: 'What Leo reported', cls: 'ea big' })}
      <p class="small mt">Compare the two messages.</p></div>`;
    if (st === 2) return `<div class="narrow">${head(k, 'What changed?')}<div class="g2 cmp">${evCard(D.original, { kick: 'Original' })}${evCard(D.reported, { kick: 'Reported', chg: D.prompts.some((p, i) => isRev('dp:' + i)) })}</div>
      <div class="prompts">${D.prompts.map((p, i) => `<div class="prompt ${isRev('dp:' + i) ? 'open' : ''}"><div class="row0"><b class="pq">${esc(p.q)}</b><span class="grow"></span>${askChip('dp:' + i)}</div>
        ${isRev('dp:' + i) ? `<div class="pa reveal-in">✓ ${esc(p.a)}</div>` : `<button class="btn xs tch" data-a="rev" data-k="dp:${i}">👁 answer</button>`}</div>`).join('')}</div>
      ${ccq('disc', 'Did Mia say it now or before?', 'Before.')}</div>`;
    if (st === 3) return `<div class="narrow c">${head(k, 'You found it!')}<div class="rulecard ea"><div class="kick">The rule</div><h1 class="h-xl">${esc(D.rule.name)}</h1>
      <p class="lead">${esc(D.rule.def)}</p><p class="lead">${esc(D.rule.step)}</p>
      <div class="back"><span class="w now">NOW</span><span class="arr"><i></i></span><span class="w bk">ONE STEP BACK</span></div>
      <div class="mini-cmp"><span>“I <b>want</b>”</span><i>→</i><span>“she <b class="chg">wanted</b>”</span></div></div></div>`;
    const n = S().ex.n || 0;
    return `<div class="narrow">${head(k, 'One step back', 'Read the original. Say the report. Then check.')}
      <div class="exgrid">${D.examples.map((x, i) => { const on = i < n; return `<div class="excard ${on ? 'on' : ''} ${on && i === n - 1 && A.animNow ? 'ea' : ''}">
        <div class="ex-d">${A.av(x.who, 'sm')}<span>“${esc(x.d)}”</span></div>
        <div class="ex-r">${on ? `→ ${A.chg(x.r)}` : `<span class="ex-q">→ She said that she …</span>${askChip('ex:' + i, 'tries')}`}</div>
        ${on ? `<span class="ex-ch">${esc(x.ch)}</span>` : ''}</div>`; }).join('')}</div>
      <div class="rulestrip">${D.compact.map(([a, b]) => `<span><b>${esc(a)}</b> → ${esc(b)}</span>`).join('')}<span class="grow"></span>${n < D.examples.length ? `<button class="btn sm pri" data-a="next">Check ▶</button>` : '<span class="small">✓ All four — press Next</span>'}</div></div>`;
  },
  reset() { S().ex = {}; Object.keys(S().ui.rev || {}).filter(k => /^dp:|^ccq:disc/.test(k)).forEach(k => delete S().ui.rev[k]); }
};

/* ═════════════ 3 · FIX THE REPORT (N × 1) ═════════════ */
SCR.fix = {
  key: () => 'grammar',
  steps: () => 0,
  onNext() { return warnOnce('grammar', 'warnG'); },
  render() {
    return `<div class="narrow">${head('Stage 3 · Decode · Grammar Practice', 'Fix the Report 🔧', L.fix.instruction)}
      <div class="row0">${progRow('grammar', 'fixed')}<span class="grow"></span>${qhBtn()}</div>${A.turnList('grammar')}
      ${A.taskCard('grammar', { title: 'Report' }) || doneBox('Every report is fixed. Press Next.', extraBtn('grammar'))}</div>`;
  }
};

/* ═════════════ 3 · NOT EVERYONE JUST “SAID” (картки дієслів) ═════════════ */
SCR.verbs = {
  steps: () => 0,
  onNext() { const o = S().ui.vc = S().ui.vc || {}; const i = L.verbs.findIndex((v, j) => !o[j]); if (i >= 0) { o[i] = 1; A.sfx('tick'); A.save(); A.draw(); return true; } return false; },
  render() {
    const o = S().ui.vc = S().ui.vc || {};
    return `<div class="narrow">${head('Stage 3 · Decode · Reporting Verbs', L.verbIntro.title, L.verbIntro.sub)}
      <div class="vcards">${L.verbs.map((v, i) => `<button class="vbc ${o[i] ? 'on' : ''} ${o[i] && A.animNow ? 'ea' : ''}" data-a="vflip" data-i="${i}" style="--c:${v.c}">
        <span class="vb-i">${v.icon}</span><b class="vb-v">${esc(v.v)}</b>
        ${o[i] ? `<span class="vb-m">= ${esc(v.m)}</span><span class="vb-ex">${esc(v.ex)}</span>` : `<span class="vb-q">What does it mean?</span>${(() => { const s = askWho('vb:' + i); return s ? `<span class="tiny">🎙 ${esc(s.av)} ${esc(s.name)}</span>` : ''; })()}`}</button>`).join('')}</div>
      <div class="row mt"><span class="tiny">Tap a card (or press Next) to check the meaning.</span><span class="grow"></span>${ccq('verbs', 'If Max denied it, did he say yes or no?', 'No.')}</div></div>`;
  },
  reset() { S().ui.vc = {}; }
};
A.act.vflip = el => { const o = S().ui.vc = S().ui.vc || {}; o[el.dataset.i] = !o[el.dataset.i]; A.sfx('tick'); A.save(); A.draw(); };

/* ═════════════ 3 · WHAT DID THEY DO? (N × 1) ═════════════ */
SCR['verbs-p'] = {
  key: () => 'verbs',
  steps: () => 0,
  onNext() { return warnOnce('verbs', 'warnW'); },
  render() {
    return `<div class="narrow">${head('Stage 3 · Decode · Reporting Verbs', 'What did they do?', L.verbPractice.instruction)}
      <div class="vstrip">${L.verbs.map(v => `<span style="--c:${v.c}">${v.icon} ${esc(v.v)}</span>`).join('')}</div>
      ${progRow('verbs', 'done')}${A.turnList('verbs')}
      ${A.taskCard('verbs', { title: 'Message' }) || doneBox('Great detective work. Press Next — back to the evidence.', extraBtn('verbs'))}</div>`;
  }
};

/* ═════════════ 4 · THE EVIDENCE CHAIN (замість довгого тексту) ═════════════ */
const EV = L.evidence;
SCR.evidence = {
  steps: () => EV.cards.length,                 /* 0–4 картки · 5 — ланцюжок */
  render() {
    const st = step(); S().evid = Math.max(S().evid || 0, Math.min(EV.cards.length, st + 1)); A.save();
    const board = `<div class="eboard">${EV.cards.slice(0, Math.min(EV.cards.length, st + 1)).map((c, i) => `${i ? `<div class="elink"><span>${esc(c.stage)}</span></div>` : ''}<div class="epin ${c.rumour ? 'rumour' : ''} ${i === st && A.animNow ? 'ea' : ''} ${i === st ? 'cur' : ''}" style="--c:${c.col};--fs:${c.fs};--rot:${[-1.2, 1, -1.4, 1.6, -2][i]}deg"><span class="pin"></span>
      ${A.av(c.from, 'sm')}<div><span class="tiny">EVIDENCE ${c.n} · ${esc((L.cast[c.from] || {}).name)} → ${esc(c.to)}</span><div class="ep-t">“${esc(c.t)}”</div></div></div>`).join('')}</div>`;
    let side;
    if (st < EV.cards.length) {
      const c = EV.cards[st];
      side = `<div class="evq ea"><div class="kick">Evidence ${c.n} of ${EV.cards.length} · ${esc(c.where)}</div>
        <div class="ev-big" style="--c:${c.col}"><div class="row0">${A.av(c.from)}<b>${esc((L.cast[c.from] || {}).name)} → ${esc(c.to)}</b></div><p class="${c.rumour ? 'rumtxt' : ''}">“${esc(c.t)}”</p></div>
        <h2 class="h-m mt">${esc(c.q)}</h2><div class="row mt">${askChip('ev:' + st)}</div>
        <div class="row mt">${revBtn('ev:' + st)}</div>${isRev('ev:' + st) ? `<div class="ans mt reveal-in"><div class="kick">${esc(c.stage)}</div>${esc(c.a)}</div>` : ''}
        ${st < EV.cards.length - 1 ? '<p class="tiny mt">▸ Next — open the next piece of evidence</p>' : '<p class="tiny mt">▸ Next — see the whole chain</p>'}</div>`;
    } else {
      side = `<div class="evq"><div class="kick">The whole chain</div><div class="flow">${EV.flow.map((f, i) => `<span class="fl ea" style="--i:${i};--c:${EV.cards[i].col}">${esc(f)}</span>`).join('<i>↓</i>')}</div>
        <div class="moral ea">${esc(EV.moral)}</div></div>`;
    }
    return `${head('Stage 4 · Evidence · Rumour Reconstruction', 'The Evidence Chain', st === 0 ? EV.intro : '')}<div class="split ev">${board}${side}</div>`;
  },
  reset() { Object.keys(S().ui.rev || {}).filter(k => /^ev:/.test(k)).forEach(k => delete S().ui.rev[k]); }
};

/* ═════════════ 4 · WHAT THEY SAID LATER (свідчення + reporting verbs) ═════════════ */
const T = L.testimony;
SCR.testimony = {
  steps: () => T.qs.length - 1,
  onNext() { const st = step(); if (!S().test[st]) { S().test[st] = 1; A.sfx('ok'); A.save(); A.draw(); return true; } return false; },
  render() {
    const st = step(), q = T.qs[st], shown = !!S().test[st];
    const found = new Set(Object.keys(S().test).filter(k => S().test[k]).map(k => T.qs[k].a));
    return `<div class="narrow">${head('Stage 4 · Evidence', 'What they said later', T.intro)}
      <div class="testi">${T.lines.map(l => `<div class="tline ${found.has(l.v) ? 'hit' : ''} ${shown && l.v === q.a ? 'now' : ''}" style="--c:${(L.cast[l.who] || {}).c}">${A.av(l.who, 'sm')}<span>${A.chg(l.t, found.has(l.v))}</span></div>`).join('')}</div>
      ${ask(q.q, `<div class="row mt">${askChip('tq:' + st)}</div>${shown ? `<div class="ans mt reveal-in"><div class="kick">Answer</div><b class="h-m">${esc(q.a.toUpperCase())}</b></div>` : `<div class="row mt"><button class="btn sm pri tch" data-a="next">👁 Reveal</button></div>`}`, 'Question ' + (st + 1) + ' / ' + T.qs.length)}</div>`;
  },
  reset() { S().test = {}; }
};

/* ═════════════ 5 · SPEAKING · WOULD YOU TRUST IT? (N × 1) ═════════════ */
const SP = L.speaking;
SCR.speak = {
  key: () => 'speaking',
  steps: () => 0,
  onNext() { return warnOnce('speaking', 'warnS'); },
  render() {
    const c = E().current('speaking', 'speaking');
    let fu = '';
    if (c) {
      const u = A.u('speaking', c.t.id), others = E().active().filter(s => s.id !== c.sid);
      const peer = others.length ? others[(Math.floor(A.hash(c.t.id) * 97)) % others.length].name : 'your classmate';
      const cur = SP.followups.find(f => f.k === u.fu);
      fu = `<div class="fupbar tch"><span class="kick">Follow-up</span>${SP.followups.map(f => `<button class="btn xs ${u.fu === f.k ? 'on' : ''}" data-a="spFu" data-t="${c.t.id}" data-k="${f.k}">${esc(f.l)}</button>`).join('')}</div>
        ${cur ? `<div class="fupq ea">💬 ${esc(cur.t.replace('{peer}', peer))}</div>` : ''}`;
    }
    return `<div class="narrow">${head('Stage 5 · Report · Speaking', 'Would You Trust It?', SP.instruction)}
      ${progRow('speaking', 'turns')}${A.turnList('speaking')}
      ${A.taskCard('speaking', { title: 'Your question' }) || doneBox('Everyone has spoken. Press Next — the Rumour Control Unit needs you!')}${fu}</div>`;
  },
  bgClass: () => 'warm'
};
A.act.spFu = el => { const u = A.u('speaking', el.dataset.t); u.fu = u.fu === el.dataset.k ? null : el.dataset.k; A.save(); A.draw(); };
})();
