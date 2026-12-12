/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · ЕКРАНИ 1–17: Teacher Setup, Opening, Quick Recall,
   три епізоди + Discovery + Practice, Story Choice, Extra, Listening, Speaking
   Кожен екран: steps() — кількість кроків Next усередині екрана,
   render() — HTML, gate(step) — попередження перед наступним кроком.
   Клас .ea — одноразова анімація кадру (не повторюється при перемальовуванні).
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng;
const S = () => A.S;
const SCR = A.SCR;
const step = () => A.step();
const FEED = (A.CFG.FEED || {});
const pendingMsg = st => { const n = E().pendingFor(st).length; return n ? { msg: n + ' task' + (n === 1 ? '' : 's') + ' still pending.' } : null; };
const head = (kick, title, sub) => `<header class="shead"><div class="kick">${esc(kick)}</div><h1 class="h-l">${esc(title)}</h1>${sub ? `<p class="lead">${A.hl(sub)}</p>` : ''}</header>`;
A.head = head;
const castStrip = who => `<div class="cast">${who.map(w => `<div class="castc" style="--c:${L.cast[w].c}">${A.av(w, 'lg')}<span>${esc(L.cast[w].name)}</span></div>`).join('')}</div>`;
A.castStrip = castStrip;
const img = (src, cls, alt) => src ? `<img class="${cls || ''}" src="${esc(src)}" alt="${esc(alt || '')}" onerror="this.remove()">` : '';
function doneBox(msg) { return `<div class="panel donebox"><div class="big">✓</div><p class="lead">${esc(msg)}</p></div>`; }
A.doneBox = doneBox;
function dotsFor(st) { return `<span class="sdots" aria-hidden="true">${E().active().map(s => { const d = E().doneOf(st, s.id).length, p = E().pendingOf(st, s.id).length; return `<span title="${esc(s.name)}">${esc(s.av)}${'●'.repeat(d)}${'○'.repeat(p)}</span>`; }).join('')}</span>`; }
A.dotsFor = dotsFor;
const ask = (q, extra) => `<div class="askq ea"><div class="kick">Question</div><h2 class="h-l">${esc(q)}</h2>${extra || ''}</div>`;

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
const revBtn = k => `<button class="btn sm ${isRev(k) ? '' : 'pri'}" data-a="rev" data-k="${esc(k)}">👁 ${isRev(k) ? 'Hide Answer' : 'Reveal Answer'}</button>`;
A.revBtn = revBtn;
A.act.rev = el => { const r = S().ui.rev = S().ui.rev || {}; r[el.dataset.k] = !r[el.dataset.k]; A.save(); A.draw(); };
const doneBtn = k => `<button class="btn sm ${isRev('d:' + k) ? 'ok' : ''} tch" data-a="rev" data-k="d:${esc(k)}">${isRev('d:' + k) ? '✓ Done' : '✓ Done'}</button>`;

/* ═════════════ ТЕЛЕФОН (спільний макет) ═════════════ */
function phone(inner, opt) {
  opt = opt || {};
  return `<div class="phone ${opt.cls || ''}" role="img" aria-label="${esc(opt.label || 'Mia’s phone')}"><div class="ph-frame"><div class="ph-notch"></div>
    <div class="ph-status"><span>${esc(opt.time || '')}</span><span class="ph-ic">▂▄▆ ◔ ▮</span></div><div class="ph-screen">${inner}</div></div></div>`;
}
A.phone = phone;
const reel = (i, opt) => { opt = opt || {}; const src = (FEED.posts || [])[i % 3];
  return `<div class="reel ${src ? '' : 'noimg'}">${img(src, 'reel-img')}<div class="reel-shade"></div>
    <div class="reel-top"><span>Following</span><b>For You</b></div>
    <div class="reel-side"><span>❤️<i>${esc(opt.likes || '12.4K')}</i></span><span>💬<i>318</i></span><span>↗<i>Share</i></span></div>
    <div class="reel-user">${img(FEED.creator, 'reel-av')}<b>@rise.grind</b><span class="tiny">${esc(opt.cap || 'wait for the ending 😳 #fyp')}</span></div>
    <div class="reel-prog"><i class="${opt.run ? 'run' : ''}"></i></div></div>`; };
A.reel = reel;
const ncard = (n, cls) => `<div class="ncard ${cls || ''}"><span class="nic">${n.icon}</span><div class="grow"><div class="napp">${esc(n.app)} <span>now</span></div><div class="ntxt">${esc(n.t)}</div></div></div>`;
A.ncard = ncard;

/* ═════════════ 1 · TEACHER SETUP ═════════════ */
SCR.setup = {
  steps: () => 0,
  bg: () => 'cover',
  onNext() { startLesson(); return true; },
  render() {
    const st = S(), act = E().active(), all = E().all();
    const est = A.estimate();
    const live = A.live && A.live.on, conn = A.live && A.live.connected ? A.live.connected() : {};
    return `<div class="setup">
      <section class="hero">
        <div class="hero-txt"><div class="kick">${esc(L.meta.sub)}</div><h1 class="h-xl">Who’s Controlling<br>the <span class="glow">Scroll?</span></h1><p class="lead">${esc(L.meta.tagline)}</p>
          <div class="row mt2"><button class="btn big pri" data-a="start">▶ ${st.started ? 'RESUME LESSON' : 'START LESSON'}</button>${st.started && st.lastScreen ? `<span class="small">Saved at: ${esc((L.screens.find(x => x.id === st.lastScreen) || {}).t || '')}</span>` : ''}</div>
          <p class="tiny mt">Core lesson ≈ ${L.meta.targetMin} min · then Game Zone (Kahoot + Alias)</p></div>
        ${castStrip(['mia', 'leo'])}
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
          <p class="tiny mt">Names are optional. If the number changes during the lesson, only unfinished tasks are redistributed — completed tasks are never erased.</p>
        </section>
        <section class="panel" aria-label="Lesson preset">
          <div class="kick">Lesson preset · tasks per student</div>${A.multTable()}
          <div class="${est.fits ? 'info' : 'warn'} mt small">⏱ Estimated core lesson: <b>${Math.round(est.totalSec / 60)} min</b> (target ${L.meta.targetMin}) ${est.fits ? '✓ fits' : '— may exceed the planned time.'}<br><span class="tiny">Story ≈ ${Math.round(est.fixedSec / 60)} min · student tasks ≈ ${Math.round(est.tasksSec / 60)} min · Game Zone +10–15 min</span></div>
          <div class="kick mt">Breakout</div>
          <div class="row">${[['teams', 'Teams'], ['pairs', 'Pairs'], ['solo', 'Solo']].map(([k, n]) => `<button class="btn sm ${st.teamMode === k ? 'on' : ''}" data-a="teamMode" data-m="${k}">${n}</button>`).join('')}<span class="tiny">${A.autoTeamCount(act.length, st.teamMode)} group(s)</span></div>
          <div class="kick mt">Story readers</div>
          <div class="row">${[['line', 'Every line in turn'], ['char', 'One reader per character'], ['off', 'Off']].map(([k, n]) => `<button class="btn sm ${(st.readMode || 'line') === k ? 'on' : ''}" data-a="readMode" data-m="${k}">${n}</button>`).join('')}</div>
          <div class="kick mt">Student devices (optional)</div>
          <div class="row"><button class="btn sm ${!live ? 'on' : ''}" data-a="modeB">📺 Screen share only</button><button class="btn sm ${live ? 'on' : ''}" data-a="live">📡 Room code / link</button></div>
          <p class="tiny">${live ? 'Room is open — students join with the code, vote and answer on their devices.' : 'The whole lesson works through screen sharing. A room code lets students vote and answer — no accounts.'}</p>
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
A.act.cnt = el => { E().setCount(E().active().length + (+el.dataset.d)); A.clampMults(); if (A.syncTeams) A.syncTeams(); A.draw(); };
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

/* ═════════════ 2 · OPENING · 11:47 PM ═════════════ */
const O = L.opening;
SCR.opening = {
  steps: () => 7,
  render() {
    const st = step();
    const tIdx = st < 2 ? 0 : 3;
    const time = O.times[tIdx], pm = tIdx === 0;
    let scr = reel(st < 2 ? 0 : 2, { run: st < 2, cap: st < 2 ? 'wait for the ending 😳 #fyp' : '10 things you didn’t know… #4 😱' });
    if (st === 1) scr += `<button class="watch ea" data-a="next">WATCH ONE MORE ▶</button>`;
    if (st >= 3) scr += `<div class="st-pop ea"><div class="kick">⏳ Screen time</div><b>54 min</b><p>${esc(O.screenTime)}</p></div>`;
    const vis = `<div class="sc-visual"><div class="bigclock ${st >= 2 ? 'late' : ''}" id="bigclock"><span class="t">${esc(time)}</span><span class="ampm">${pm ? 'PM' : 'AM'}</span></div>
      ${phone(scr, { time, cls: st >= 3 ? 'dim' : '', label: 'Mia’s phone playing short videos' })}</div>`;
    let txt = `<div class="kick">Stage 1 · Trigger</div>`;
    if (st <= 4) {
      txt += `<h1 class="h-l">${st < 2 ? 'One last video…' : st === 2 ? 'Time is running…' : 'Wait… what?'}</h1>`;
      txt += A.dlg(O.line1, 1, { still: st > 0 });
      if (st === 2) txt += `<div class="timeflow ea">${O.times.map((t, i) => `<span style="--i:${i}">${t}</span>`).join('<i>→</i>')}</div>`;
      if (st >= 3) txt += `<div class="sysmsg ea">📱 ${esc(O.screenTime)}</div>`;
      if (st >= 4) txt += A.dlg(O.line2, 1);
    } else if (st === 5) {
      txt += ask(O.q1, `<div class="row mt">${askChip('open-q1')}</div><p class="tiny mt">💬 ${esc(O.q1hint)}</p>
        <div class="row mt tch">${revBtn('open-q1')}</div>${isRev('open-q1') ? `<div class="ans mt"><div class="kick">Expected answer</div>${esc(O.q1a)}</div>` : ''}`);
    } else if (st === 6) {
      txt += ask(O.q2, `<div class="row mt">${askChip('open-q2a')}${askChip('open-q2b', 'can add')}</div><p class="tiny mt">💬 ${esc(O.q2hint)}</p>`);
    } else {
      txt += `<div class="mission ea"><div class="kick">🎯 Mission</div><p class="lead">${esc(O.mission)}</p><h1 class="h-xl">WHO IS REALLY<br>CONTROLLING<br>THE <span class="glow">SCROLL?</span></h1>
        <div class="stagemap">${O.stages.map((s, i) => `<span class="sm-it" style="--i:${i}"><b>${s.icon}</b>${esc(s.t)}</span>`).join('')}</div></div>`;
    }
    return `<div class="split">${vis}<div class="sc-text">${txt}</div></div>`;
  },
  after() {
    if (step() !== 2 || !A.animNow) return;
    const c = document.querySelector('#bigclock .t'), ap = document.querySelector('#bigclock .ampm'); if (!c) return;
    O.times.forEach((t, i) => setTimeout(() => { if (step() !== 2) return; c.textContent = t; ap.textContent = i === 0 ? 'PM' : 'AM'; c.parentNode.classList.remove('tick'); void c.offsetWidth; c.parentNode.classList.add('tick'); }, i * 650));
  }
};

/* ═════════════ 3 · QUICK RECALL · OLD POSTS ═════════════ */
SCR.recall = {
  key: () => 'recall',
  steps: () => 0,
  gate: () => null,
  onNext() { const p = pendingMsg('recall'); if (p && !S().ui.recallWarn) { S().ui.recallWarn = 1; A.toast(p.msg + ' Press Next again to continue.'); return true; } return false; },
  render() {
    const p = A.stageProgress('recall');
    return `<div class="narrow">${head('Stage 1 · Quick Recall', 'Old Posts', L.recall.instruction)}
      <div class="progrow"><span class="chip">${p.completed + p.skipped}/${p.assigned} posts</span>${dotsFor('recall')}<span class="tiny">${esc(L.recall.rule)}</span></div>
      ${A.taskCard('recall', { title: 'Old post' }) || doneBox('Everyone has explained a post. Press Next.')}</div>`;
  }
};

/* ═════════════ 4 · EPISODE 1 · NOTIFICATION ATTACK ═════════════ */
const E1 = L.ep1;
SCR.ep1 = {
  steps: () => E1.lines.length - 1,
  render() {
    const st = step(), ph = E1.lines[st].ph;
    const notes = E1.notes.slice(0, ph).reverse();
    const lock = `<div class="lockscr"><div class="lk-time">${E1.time}</div><div class="lk-date">Tuesday, 14 October</div>
      <div class="nstack">${notes.map((n, i) => ncard(n, i === 0 && ph > 0 && A.animNow ? 'new' : '')).join('')}</div>
      ${ph >= 4 ? '<div class="lk-open ea">👆 Mia opens it…</div>' : ''}</div>`;
    return `<div class="split">
      <div class="sc-visual">${phone(lock, { time: E1.time, cls: ph === 1 || (ph > 0 && A.animNow) ? 'ring' : '', label: 'Mia’s lock screen filling with notifications' })}</div>
      <div class="sc-text">${head('Stage 2 · Episode 1', 'Notification Attack')}
        <p class="small">🎭 Read your line. Notice the <mark class="vw lock">highlighted</mark> phrases — we’ll guess them next.</p>
        ${A.dlg(E1.lines, st + 1)}</div></div>`;
  }
};

/* ═════════════ DISCOVERY (5, 8, 12) — контекст → підсвічування → здогадка → зіставлення → Reveal ═════════════ */
const dState = k => (S().disc[k] = S().disc[k] || { map: {}, sel: null, checked: false, rev: false });
function discScreen(k, kick) {
  const D = L.disc[k];
  return {
    steps: () => 0,
    onNext() { const d = dState(k); if (!d.rev) { reveal(k); return true; } return false; },
    render() {
      const d = dState(k);
      const allSet = D.items.every(it => d.map[it.v]);
      const ok = it => d.map[it.v] === it.k;
      const allOk = D.items.every(ok);
      const items = D.items.map((it, i) => {
        const v = A.vocabOf(it.v), who = askWho(k + ':' + i);
        const st = d.rev ? 'right' : d.checked && d.map[it.v] ? (ok(it) ? 'right' : 'wrong') : d.sel === it.v ? 'sel' : '';
        return `<button class="dctx ${st}" data-a="dSel" data-k="${k}" data-v="${it.v}" ${d.rev ? 'disabled' : ''}>
          <span class="dnum">${i + 1}</span><span class="grow"><span class="dtxt">${A.hl(it.ctx, true)}</span>
          ${d.rev ? `<span class="dw"><b>${esc(v.w)}</b> = ${esc(D.means.find(m => m.L === it.k).t)}<span class="ua"> · 🇺🇦 ${esc(v.ua)}</span></span>` : who ? `<span class="tiny dwho">🎙 ${esc(who.av)} ${esc(who.name)}</span>` : ''}</span>
          <span class="dslot">${esc(d.rev ? it.k : d.map[it.v] || '?')}</span></button>`; }).join('');
      const used = new Set(Object.values(d.map));
      const means = D.means.map(m => `<button class="dmean ${used.has(m.L) && !d.rev ? 'used' : ''}" data-a="dPick" data-k="${k}" data-l="${m.L}" ${d.rev || !d.sel ? 'disabled' : ''}><b>${m.L}</b><span>${esc(m.t)}</span></button>`).join('');
      let fb = '';
      if (d.checked && !d.rev) fb = allOk ? '<div class="fb ok big">Correct ✅</div>' : `<div class="fb no big">Try again — ${D.items.filter(it => d.map[it.v] && !ok(it)).length || 'some'} to fix</div>`;
      return `${head(kick + ' · ' + D.title, 'What do they mean?', d.rev ? '' : 'Read the sentences from the story. Guess the meaning. Match 1–4 with A–D.')}
        <div class="disc ${d.rev ? 'revd' : ''}"><div class="disc-col"><div class="kick">1 · Context</div>${items}</div>
          <div class="disc-col"><div class="kick">2 · Meaning ${d.sel ? '— now click a meaning' : '— click a sentence first'}</div>${means}</div></div>
        ${fb}
        <div class="row mt">${d.rev ? '' : `<button class="btn" data-a="dCheck" data-k="${k}" ${allSet ? '' : 'disabled'}>✔ Check</button>`}
          <button class="btn ${d.rev ? '' : 'pri'}" data-a="dRev" data-k="${k}">👁 ${d.rev ? 'Hide Answer' : 'Reveal Answer'}</button>
          <button class="btn sm ghost tch" data-a="dReset" data-k="${k}">↺ Reset</button></div>
        ${d.rev ? `<div class="panel tight mt reveal-in"><div class="kick">CCQ</div><div class="row"><span class="lead grow">${esc(D.ccq[0])}</span>${isRev('ccq:' + k) ? `<b class="okc">${esc(D.ccq[1])}</b>` : `<button class="btn xs" data-a="rev" data-k="ccq:${k}">Answer</button>`}</div>
          <p class="small mt0">➡ Next: use the phrases yourself.</p></div>` : ''}`;
    },
    reset() { delete S().disc[k]; }
  };
}
function reveal(k) { const d = dState(k); d.rev = true; d.checked = true; A.unlock(L.disc[k].items.map(it => it.v)); A.sfx('ok'); A.save(); A.draw(); }
A.act.dSel = el => { const d = dState(el.dataset.k); d.sel = d.sel === el.dataset.v ? null : el.dataset.v; A.save(); A.draw(); };
A.act.dPick = el => { const d = dState(el.dataset.k); if (!d.sel) return; Object.keys(d.map).forEach(v => { if (d.map[v] === el.dataset.l) delete d.map[v]; }); d.map[d.sel] = el.dataset.l; d.checked = false;
  const D = L.disc[el.dataset.k], nxt = D.items.find(it => !d.map[it.v]); d.sel = nxt ? nxt.v : null; A.sfx('tick'); A.save(); A.draw(); };
A.act.dCheck = el => { const k = el.dataset.k, d = dState(k); d.checked = true; const ok = L.disc[k].items.every(it => d.map[it.v] === it.k); A.sfx(ok ? 'ok' : 'bad'); if (ok) A.banner('Correct ✅', 'ok'); A.save(); A.draw(); };
A.act.dRev = el => { const k = el.dataset.k, d = dState(k); if (d.rev) { d.rev = false; A.save(); A.draw(); } else reveal(k); };
A.act.dReset = el => { delete S().disc[el.dataset.k]; A.save(); A.draw(); };
SCR.disc1 = discScreen('disc1', 'Stage 2');
SCR.disc2 = discScreen('disc2', 'Stage 3');
SCR.disc3 = discScreen('disc3', 'Stage 4');

/* ═════════════ PRACTICE (6, 9, 13) ═════════════ */
const PR = { v1: ['prac1', 'disc1', 'Stage 2'], v2: ['prac2', 'disc2', 'Stage 3'], v3: ['prac3', 'disc3', 'Stage 4'] };
Object.entries(PR).forEach(([st, [id, dk, kick]]) => {
  const ids = L.disc[dk].items.map(it => it.v);
  SCR[id] = {
    key: () => st,
    steps: () => 0,
    onNext() { const p = pendingMsg(st), w = 'warn' + st; if (p && !S().ui[w]) { S().ui[w] = 1; A.toast(p.msg + ' Press Next again to continue.'); return true; } return false; },
    render() {
      A.unlock(ids);
      const P = L.practice[st], p = A.stageProgress(st);
      return `<div class="narrow">${head(kick + ' · Practice', P.title)}
        <div class="wchips">${ids.map(w => `<button class="wc on" data-a="word" data-w="${w}">${esc(A.vocabOf(w).w)}</button>`).join('')}<span class="tiny">${esc(P.sub)}</span></div>
        <div class="progrow"><span class="chip">${p.completed + p.skipped}/${p.assigned} done</span>${dotsFor(st)}</div>
        ${A.taskCard(st) || doneBox('Great — everyone has used the new phrases. Press Next.')}</div>`;
    }
  };
});

/* ═════════════ 7 · EPISODE 2 · THE SCROLL TRAP ═════════════ */
const E2 = L.ep2;
SCR.ep2 = {
  steps: () => 2 + E2.lines.length,
  render() {
    const st = step(), ci = Math.min(2, st), n = E2.counts[ci];
    const still = st >= 4 && st < 6, guilt = st >= 6;
    let scr = reel(ci, { run: !guilt, likes: ['12.4K', '98K', '1.2M'][ci], cap: ['one video 🙏', 'part 4… 👀', 'you won’t believe #12 😳'][ci] });
    if (still) scr += `<div class="still-q ea"><b>Still watching?</b><span>Episode 7 starts in 5…</span><div class="row c"><i>Yes</i><i>Back</i></div></div>`;
    if (guilt) scr += `<div class="guilt ea">😩<b>scroll guilt</b></div>`;
    const vis = `<div class="sc-visual"><div class="vcount ${A.animNow ? 'ea' : ''}"><b>${n}</b><span>VIDEO${n > 1 ? 'S' : ''}</span></div>${phone(scr, { time: ['4:05', '4:31', '5:47'][ci], cls: guilt ? 'dim' : '', label: 'Mia’s phone: video after video' })}</div>`;
    return `<div class="split">${vis}<div class="sc-text">${head('Stage 3 · Episode 2', 'The Scroll Trap')}
      ${A.dlg(E2.start, 1, { still: st > 0 })}
      <div class="countrow">${E2.counts.map((c, i) => `<span class="cnt ${i <= ci ? 'on' : ''}">${c} video${c > 1 ? 's' : ''}</span>`).join('<i>→</i>')}</div>
      ${st >= 3 ? A.dlg(E2.lines, st - 2) : '<p class="small">▸ Next — another video…</p>'}</div></div>`;
  }
};

/* ═════════════ 10 · STORY CHOICE ═════════════ */
const C = L.choice;
SCR.choice = {
  steps: () => 2,
  gate: st => st === 0 && !S().choice ? { hard: true, msg: 'Close the vote (or pick an option) first.' } : null,
  render() {
    const st = step(), ch = S().choice;
    const opt = ch && C.opts.find(o => o.id === ch);
    let h = `${head('Stage 3 · Story Choice', 'What should Mia do?')}${A.dlg(C.ask, 1, { still: st > 0 })}`;
    h += `<div class="decide panel mt"><div class="kick">Class vote · one vote each</div>${A.voteBox('choice', C.opts.map(o => ({ id: o.id, l: o.l, t: o.t, icon: o.icon })), { hideCounts: false })}
      ${ch ? `<div class="ok-box mt">Class choice: <b>${opt.icon} ${esc(opt.t)}</b> <button class="btn xs ghost tch" data-a="chChange">Change</button></div>`
           : `<div class="row mt tch"><span class="small">Tie or no devices? Pick:</span>${C.opts.map(o => `<button class="btn sm" data-a="chPick" data-v="${o.id}">${o.l}. ${esc(o.t)}</button>`).join('')}</div>`}</div>`;
    if (ch && st >= 1) h += A.dlg(C.react[ch], 1, { still: st > 1 });
    if (ch && st >= 2) h += A.dlg(C.after, 1);
    return `<div class="narrow">${h}</div>`;
  },
  reset() { S().choice = null; delete S().votes.choice; }
};
A.voteHooks.choice = k => { const lead = A.voteLeaders(k, C.opts); if (lead.length === 1) setChoice(lead[0].id); };
function setChoice(v) { S().choice = v; S().step.choice = Math.max(1, S().step.choice || 0); A.save(); A.sfx('ok'); A.draw(); }
A.act.chPick = el => { const v = A.vote('choice'); v.closed = true; v.result = el.dataset.v; setChoice(el.dataset.v); };
A.act.chChange = () => { S().choice = null; S().step.choice = 0; const v = A.vote('choice'); v.closed = false; delete v.result; A.save(); A.draw(); };

/* ═════════════ 11 · EPISODE 3 · THE PRESSURE ═════════════ */
const E3 = L.ep3;
SCR.ep3 = {
  steps: () => 2 + E3.lines.length,
  render() {
    const st = step(), li = Math.min(2, st), likes = E3.likes[li];
    const filming = st >= 5;
    const post = `<div class="post-scr"><div class="ps-h">${A.av('mia', 'sm')}<b>mia.skates</b><span class="tiny">· 2h</span></div>
      <div class="ps-img">${img(FEED.miaPost, '')}</div>
      <div class="ps-likes ${st === 1 || st === 2 ? 'refresh' : ''}"><span class="heart">❤️</span><b class="${A.animNow && (st === 1 || st === 2) ? 'ea bump' : ''}">${likes}</b> likes</div>
      ${st === 1 || st === 2 ? `<div class="pull ea">↻ REFRESH</div>` : ''}</div>`;
    const rec = `<div class="recview">${img(A.img('filming'), 'rec-img')}<div class="rec-ui"><span class="rec">● REC</span><span>00:47</span></div><div class="rec-cap">“okay guys, now I’m eating cereal 🥣 #dayinmylife”</div></div>`;
    const vis = `<div class="sc-visual">${phone(filming ? rec : post, { time: '6:12', label: filming ? 'Someone filming everything on their phone' : 'Mia’s post with 17, then 18 likes' })}</div>`;
    let txt = head('Stage 4 · Episode 3', 'The Pressure');
    if (st < 3) txt += `<div class="likeflow">${E3.likes.slice(0, li + 1).map((n, i) => `<span class="lk">${i ? '<i>REFRESH ↻</i>' : ''}<b>${n}</b></span>`).join('')}</div><p class="small">${st === 2 ? 'Still 18… 😐' : '▸ Next — refresh'}</p>`;
    else txt += A.dlg(E3.lines, st - 2);
    return `<div class="split">${vis}<div class="sc-text">${txt}</div></div>`;
  }
};

/* ═════════════ 14 · EXTRA · SWITCH OFF & MUTE ═════════════ */
const M = L.micro;
SCR.micro = {
  steps: () => M.lines.length,
  render() {
    const st = step(), revd = st >= M.lines.length;
    if (revd) A.unlock(['switch-off', 'mute-ads', 'plug']);
    const scr = st < 1 ? reel(1, {}) : st < 2 ? `<div class="offscr ea"><span>⏻</span><b>slide to power off</b></div>` : `<div class="adscr">${reel(0, { cap: 'AD · Sponsored' })}<div class="mute ${st >= 3 ? 'on ea' : ''}">${st >= 3 ? '🔇' : '🔊'}</div></div>`;
    return `<div class="split"><div class="sc-visual">${phone(scr, { time: '6:40', cls: st === 1 ? 'off' : '' })}</div>
      <div class="sc-text">${head('Stage 4 · Extra · Skip if needed', 'Switch Off & Mute')}${A.dlg(M.lines, Math.min(M.lines.length, st + 1))}
        ${revd ? `<div class="g2 mt reveal-in">${M.cards.map(c => { const v = A.vocabOf(c.v); return `<div class="panel tight"><b class="h-s">${esc(v.w)}</b><p class="mt0">= ${esc(c.m)}</p><p class="small">${esc(c.note)}</p><p class="small ua">🇺🇦 ${esc(v.ua)}</p></div>`; }).join('')}</div>
          <details class="panel tight mt"><summary class="small">➕ Optional: <b>plug something</b></summary><p class="mt0">${A.hl(M.plug.ex)}</p><p class="small">= ${esc(M.plug.m)} · 🇺🇦 ${esc(A.vocabOf('plug').ua)}</p><p class="small warnc">⚠ ${esc(M.plug.not)}</p></details>` : `<p class="small">▸ Next — reveal the meanings</p>`}</div></div>`;
  }
};

/* ═════════════ АУДІОПЛЕЄР (спільний) ═════════════ */
const P = { mode: null, idx: 0, rate: 1, vol: 1, speaking: false, paused: false };
function audioEl() {
  let a = document.getElementById('lAudio');
  if (!a) {
    a = document.createElement('audio'); a.id = 'lAudio'; a.preload = 'auto'; document.body.appendChild(a);
    a.addEventListener('timeupdate', paintPlayer); a.addEventListener('play', paintPlayer); a.addEventListener('pause', paintPlayer);
    a.addEventListener('loadedmetadata', paintPlayer); a.addEventListener('ended', paintPlayer);
    a.addEventListener('error', () => { if (P.mode !== 'local') { P.mode = 'tts'; A.draw(); } });
    const src = A.CFG.AUDIO || ''; if (src) { a.src = src; P.mode = 'file'; } else P.mode = 'tts';
  }
  return a;
}
const canTTS = () => 'speechSynthesis' in window;
function player(compact) {
  const a = audioEl(), tts = P.mode === 'tts';
  const dur = tts ? L.listening.paras.length : (a.duration || 40), pos = tts ? P.idx : a.currentTime;
  const playing = tts ? P.speaking && !P.paused : !a.paused;
  const cur = curPara(), tr = S().listen.transcript;
  return `<div class="player ${compact ? 'compact' : ''}" aria-label="Leo’s voice message">
    <div class="pl-row">
      <span class="pl-av ${playing ? 'talking' : ''}">${A.av('leo')}</span>
      <button class="btn pri pl-main" data-a="plPlay" aria-label="${playing ? 'Pause' : 'Play'}">${playing ? '⏸' : '▶'}</button>
      <button class="btn sm" data-a="plReplay" title="Replay from the start">↻ Replay</button>
      <div class="pl-seek grow"><input type="range" id="plSeek" min="0" max="${tts ? dur - 1 : Math.round(dur * 10) / 10}" step="${tts ? 1 : 0.1}" value="${pos}" aria-label="${tts ? 'Sentence' : 'Seek'}"><span class="tiny" id="plTime">${tts ? `Sentence ${P.idx + 1}/${dur}` : `${A.mmss(Math.floor(pos))} / ${A.mmss(Math.round(dur))}`}</span></div>
      <div class="pl-speed" role="group" aria-label="Playback speed">${[0.85, 1].map(r => `<button class="btn xs ${P.rate === r ? 'on' : ''}" data-a="plRate" data-r="${r}">${r}×</button>`).join('')}</div>
    </div>
    <div class="eq ${playing ? 'on' : ''}" aria-hidden="true">${Array.from({ length: 32 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
    <div class="row pl-foot"><span class="tiny">${P.mode === 'file' ? '🎧 Audio file' : P.mode === 'local' ? '🎧 Local audio file' : canTTS() ? '🗣 Browser voice (no audio file yet)' : '⚠ No audio — open the transcript'} · plays: ${S().listen.plays || 0}</span><span class="grow"></span>
      <label class="btn xs ghost tch">📂 Load audio file<input type="file" accept="audio/*" id="plFile" hidden></label>
      <button class="btn xs" data-a="plTr">${tr ? '🙈 Hide transcript' : '📄 Show transcript'}</button></div>
    ${tr ? `<div class="transcript">${L.listening.paras.map((p, i) => `<button class="tp ${i === cur ? 'on' : ''}" data-a="plJump" data-i="${i}">${A.hl(p.t, true)}</button>`).join('')}</div>` : ''}
  </div>`;
}
A.player = player;
function curPara() { if (P.mode === 'tts') return P.idx; const t = audioEl().currentTime; let c = 0; L.listening.paras.forEach((p, i) => { if (t >= p.at - 0.05) c = i; }); return c; }
function paintPlayer() {
  const a = audioEl(); if (P.mode === 'tts') return;
  const s = document.getElementById('plSeek'), tm = document.getElementById('plTime');
  if (s && document.activeElement !== s) { s.max = Math.round((a.duration || 40) * 10) / 10; s.value = a.currentTime; }
  if (tm) tm.textContent = A.mmss(Math.floor(a.currentTime)) + ' / ' + A.mmss(Math.round(a.duration || 40));
  const pb = document.querySelector('[data-a="plPlay"]'); if (pb) { pb.textContent = a.paused ? '▶' : '⏸'; pb.setAttribute('aria-label', a.paused ? 'Play' : 'Pause'); }
  const eq = document.querySelector('.eq'); if (eq) eq.classList.toggle('on', !a.paused);
  const pg = document.querySelector('.pl-av'); if (pg) pg.classList.toggle('talking', !a.paused);
  const cur = curPara(); document.querySelectorAll('.transcript .tp').forEach((b, i) => b.classList.toggle('on', i === cur));
}
function ttsSpeak(from) {
  if (!canTTS()) { A.toast('No audio available — open the transcript'); return; }
  speechSynthesis.cancel(); P.idx = from; P.speaking = true; P.paused = false;
  const sayOne = () => {
    if (!P.speaking || P.idx >= L.listening.paras.length) { P.speaking = false; P.idx = Math.min(P.idx, L.listening.paras.length - 1); A.draw(); return; }
    const u = new SpeechSynthesisUtterance(L.listening.paras[P.idx].t);
    u.lang = 'en-GB'; u.rate = 0.95 * P.rate; u.volume = P.vol;
    const vs = speechSynthesis.getVoices();
    const v = vs.find(x => /^en/.test(x.lang) && /Daniel|George|Arthur|Ryan|Guy|male/i.test(x.name)) || vs.find(x => /en-GB/.test(x.lang)) || vs.find(x => /^en/.test(x.lang)); if (v) u.voice = v;
    u.onend = () => { if (!P.speaking) return; P.idx++; A.draw(); setTimeout(sayOne, 300); };
    speechSynthesis.speak(u);
  };
  sayOne(); A.draw();
}
A.act.plPlay = () => {
  const a = audioEl();
  if (P.mode === 'tts') { if (P.speaking && !P.paused) { speechSynthesis.pause(); P.paused = true; } else if (P.speaking && P.paused) { speechSynthesis.resume(); P.paused = false; } else { if (P.idx === 0) countPlay(); ttsSpeak(P.idx); } A.draw(); return; }
  if (a.paused) { if (a.currentTime < 0.5 || a.ended) countPlay(); a.playbackRate = P.rate; a.volume = P.vol; a.play().catch(() => { P.mode = 'tts'; A.toast('Audio file could not play — switched to the browser voice'); A.draw(); }); } else a.pause();
};
A.act.plReplay = () => { const a = audioEl(); countPlay(); if (P.mode === 'tts') { ttsSpeak(0); return; } a.currentTime = 0; a.playbackRate = P.rate; a.play().catch(() => {}); };
A.act.plRate = el => { P.rate = +el.dataset.r; audioEl().playbackRate = P.rate; A.draw(); };
A.act.plTr = () => { S().listen.transcript = !S().listen.transcript; A.save(); A.draw(); };
A.act.plJump = el => { const i = +el.dataset.i; if (P.mode === 'tts') { ttsSpeak(i); return; } const a = audioEl(); a.currentTime = L.listening.paras[i].at; if (a.paused) a.play().catch(() => {}); };
function countPlay() { S().listen.plays = (S().listen.plays || 0) + 1; A.save(); }
document.addEventListener('input', e => {
  if (e.target.id === 'plSeek') { if (P.mode === 'tts') { P.idx = +e.target.value; const t = document.getElementById('plTime'); if (t) t.textContent = `Sentence ${P.idx + 1}/${L.listening.paras.length}`; if (P.speaking) ttsSpeak(P.idx); } else audioEl().currentTime = +e.target.value; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'plFile' && e.target.files[0]) { const a = audioEl(); a.src = URL.createObjectURL(e.target.files[0]); P.mode = 'local'; A.toast('Local audio file loaded'); A.draw(); }
});
A.stopAudio = () => { try { audioEl().pause(); } catch (e) { /* */ } if (canTTS()) { speechSynthesis.cancel(); P.speaking = false; } };

/* ═════════════ 15 · LISTENING · THE ONE-DAY EXPERIMENT ═════════════ */
const LI = L.listening;
SCR.listen = {
  steps: () => 1,
  render() {
    const st = step();
    let h = head('Stage 5 · Listening', 'The One-Day Experiment') + A.dlg(LI.intro, 1, { still: st > 0 });
    if (st === 0) h += ask(LI.predict, `<div class="row mt">${askChip('pred-a', 'predicts')}${askChip('pred-b', 'predicts')}</div><p class="tiny mt">💬 ${esc(LI.predictHint)}</p>`);
    else h += `<div class="panel tight"><div class="kick">Listen to Leo</div><p class="small mt0">Were your predictions right?</p></div>${player()}`;
    return `<div class="narrow">${h}</div>`;
  },
  bgClass: () => 'deep'
};

/* ═════════════ 16 · TRUE OR FALSE? IF FALSE, CORRECT IT ═════════════ */
SCR['listen-tf'] = {
  key: () => 'listening',
  steps: () => 1,
  gate: st => st === 0 ? pendingMsg('listening') : null,
  render() {
    const st = step();
    if (st === 1) return `<div class="narrow">${head('Stage 5 · Listening', 'The big idea')}
      ${ask(LI.learnQ, `<p class="small mt">🙋 Everyone thinks — one volunteer answers.</p><div class="row mt">${revBtn('learn')}</div>${isRev('learn') ? `<div class="ans mt reveal-in"><div class="kick">Answer</div>${esc(LI.learnA)}</div><div class="quote mt reveal-in">“…now I want to choose when I check my phone instead of letting my phone choose for me.”</div>` : ''}`)}</div>`;
    const p = A.stageProgress('listening');
    return `<div class="narrow">${head('Stage 5 · Listening', 'True or false?', LI.tfInstruction)}
      <div class="progrow"><span class="chip">${p.completed + p.skipped}/${p.assigned} done</span>${dotsFor('listening')}</div>
      ${player(true)}${A.taskCard('listening') || doneBox('All statements checked. Press Next.')}</div>`;
  },
  bgClass: () => 'deep'
};

/* ═════════════ 17 · SPEAKING · YOU VS THE FEED ═════════════ */
SCR.speak = {
  key: () => 'speaking',
  steps: () => 0,
  onNext() { const p = pendingMsg('speaking'); if (p && !S().ui.warnSp) { S().ui.warnSp = 1; A.toast(p.msg + ' Press Next again to continue.'); return true; } return false; },
  render() {
    const p = A.stageProgress('speaking'), c = E().current('speaking', 'speaking');
    let peer = '';
    if (c) {
      const u = A.u('speaking', c.t.id), others = E().active().filter(s => s.id !== c.sid);
      peer = `<div class="panel tight peer"><div class="kick">Then: choose one classmate · ask one follow-up question</div>
        <div class="row0 mt0">${others.map(s => `<button class="chipbtn ${u.peer === s.id ? 'on' : ''}" data-a="spPeer" data-t="${c.t.id}" data-id="${s.id}">${esc(s.av)} ${esc(s.name)}</button>`).join('')}</div>
        <div class="fups">${L.speaking.followups.map(f => `<span>${esc(f)}</span>`).join('')}</div></div>`;
    }
    return `<div class="narrow">${head('Stage 5 · Speaking', 'You vs the Feed', L.speaking.instruction)}
      <div class="progrow"><span class="chip">${p.completed + p.skipped}/${p.assigned} cards</span>${dotsFor('speaking')}</div>
      ${A.taskCard('speaking', { title: 'Card' }) || doneBox('Everyone has spoken. Press Next.')}${peer}</div>`;
  }
};
A.act.spPeer = el => { const u = A.u('speaking', el.dataset.t); u.peer = u.peer === el.dataset.id ? null : el.dataset.id; A.save(); A.draw(); };
})();
