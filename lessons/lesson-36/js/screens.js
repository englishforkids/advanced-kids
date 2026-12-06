/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · ЕКРАНИ: Player Lobby, розділи 1–5
   Кожен екран: steps() — кількість кроків Next усередині екрана,
   render() — HTML, gate(step) — попередження перед наступним кроком
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, E = () => A.eng;
const S = () => A.S;
const SCR = A.SCR;
const step = () => A.step();
const pendingMsg = st => { const n = E().pendingFor(st).length; return n ? { msg: n + ' task' + (n === 1 ? '' : 's') + ' still pending.' } : null; };
const head = (kick, title, sub) => `<header class="shead"><div class="kick">${esc(kick)}</div><h1 class="h-l">${esc(title)}</h1>${sub ? `<p class="lead">${A.hl(sub)}</p>` : ''}</header>`;
const sysLine = t => `<div class="sysmsg" role="status"><span>▣</span> ${esc(t)}</div>`;
A.head = head; A.sysLine = sysLine;
const castStrip = who => `<div class="cast">${who.map(w => `<div class="castc" style="--c:${L.cast[w].c}">${A.av(w, 'lg')}<span>${esc(L.cast[w].name)}</span></div>`).join('')}</div>`;
A.castStrip = castStrip;

/* ═════════════ PLAYER LOBBY + TEACHER SETUP ═════════════ */
SCR.lobby = {
  steps: () => 0,
  bg: () => 'reality-activated',
  onNext() { startLesson(); return true; },
  render() {
    const st = S(), act = E().active(), all = E().all();
    const est = A.estimate();
    const live = A.live && A.live.on;
    const conn = A.live && A.live.connected ? A.live.connected() : {};
    return `<div class="lobby">
      <section class="hero">
        <div class="hero-txt"><div class="kick">${esc(L.meta.sub)}</div><h1 class="h-xl">The Game<br>That Became <span class="glow">Real</span></h1><p class="lead">${esc(L.meta.tagline)}</p>
          <div class="row mt2"><button class="btn big pri" data-a="start">▶ ${st.started ? 'Resume lesson' : 'Start lesson'}</button>${st.started && st.lastScreen ? `<span class="small">Saved at: ${esc((L.screens.find(x => x.id === st.lastScreen) || {}).t || '')}</span>` : ''}</div></div>
        ${castStrip(['leo', 'mia', 'gm'])}
      </section>
      <div class="lob-grid">
        <section class="panel players" aria-label="Player lobby">
          <div class="row"><h2 class="h-m grow">🎮 Player Lobby</h2><span class="chip">${act.length} active</span>
            <span class="tch row"><button class="btn xs" data-a="cnt" data-d="-1" aria-label="One player less" ${act.length <= 1 ? 'disabled' : ''}>−</button><button class="btn xs" data-a="cnt" data-d="1" aria-label="One player more" ${act.length >= 10 ? 'disabled' : ''}>＋</button></span></div>
          <div class="plist">${all.map(s => `<div class="prow ${s.active ? '' : 'off'}">
            <button class="pav big" data-a="cycAv" data-id="${s.id}" title="Change avatar" aria-label="Change avatar for ${esc(s.name)}">${esc(s.av)}</button>
            <div class="grow col0"><input class="pin" data-field="name:${s.id}" value="${esc(s.auto ? '' : s.name)}" placeholder="${esc(s.name)}" aria-label="Student name" maxlength="24">
              <div class="row0"><span class="tagpre">@</span><input class="pin tag" data-field="tag:${s.id}" value="${esc(s.tag)}" aria-label="Gamer tag" maxlength="18"><button class="btn xs ghost" data-a="rndTag" data-id="${s.id}" title="Random gamer tag" aria-label="Random gamer tag">🎲</button></div></div>
            <div class="pstat">${live ? `<span class="led ${conn[s.id] ? 'on' : ''}" title="${conn[s.id] ? 'Connected' : 'Not connected'}"></span>` : ''}<span class="tiny">${assignSummary(s)}</span></div>
            <button class="btn xs ${s.active ? 'ok' : ''} tch" data-a="setAct" data-id="${s.id}" data-on="${s.active ? 0 : 1}" title="Attendance">${s.active ? '✓ Here' : 'Absent'}</button>
          </div>`).join('')}</div>
          <p class="tiny mt">Only names / gamer tags and lesson progress are stored, in this browser.</p>
        </section>
        <section class="panel setup tch" aria-label="Teacher setup">
          <h2 class="h-m">⚙ Teacher Setup</h2>
          <div class="kick mt">Lesson mode</div>
          <div class="row"><button class="btn sm ${!live ? 'on' : ''}" data-a="modeB">📺 Broadcast Mode</button><button class="btn sm ${live ? 'on' : ''}" data-a="live">📡 Student Live Mode</button></div>
          <p class="tiny">${live ? 'Live room is open — students join on their devices.' : 'Default: share your screen in Zoom; students answer orally. Works without internet services.'}</p>
          <div class="kick mt">Lesson intensity · tasks per student</div>${A.multTable()}
          <div class="${est.fits ? 'info' : 'warn'} mt small">⏱ Estimated core lesson: <b>${Math.round(est.totalSec / 60)} min</b> (target ${L.meta.targetMin}) ${est.fits ? '✓ fits' : '— these settings may exceed the planned lesson duration.'}<br><span class="tiny">Story ≈ ${Math.round(est.fixedSec / 60)} min · tasks ≈ ${Math.round(est.tasksSec / 60)} min · Game Zone +10–15 min separately</span></div>
          <div class="kick mt">Dialogue readers</div>
          <div class="row">${[['line', 'Every line in turn'], ['char', 'One reader per character'], ['off', 'Off']].map(([k, n]) => `<button class="btn sm ${(st.readMode || 'line') === k ? 'on' : ''}" data-a="readMode" data-m="${k}">${n}</button>`).join('')}</div>
          <p class="tiny">Students’ gamer tags appear on story lines in rotation. Click a tag in a line to give it to the next student.</p>
          <div class="kick mt">Breakout teams (Chapter 6)</div>
          <div class="row">${[['teams', 'Teams'], ['pairs', 'Pairs'], ['solo', 'Solo']].map(([k, n]) => `<button class="btn sm ${st.teamMode === k ? 'on' : ''}" data-a="teamMode" data-m="${k}">${n}</button>`).join('')}<span class="tiny">${A.autoTeamCount(act.length, st.teamMode)} team(s) · you can adjust in Chapter 6</span></div>
        </section>
      </div></div>`;
  }
};
function assignSummary(s) {
  let done = 0, total = 0;
  A.STAGES.forEach(st => { const d = E().doneOf(st.id, s.id).length; done += d; total += s.active ? Math.max(E().target(st.id), d) : d; });
  return `${done}/${total} tasks`;
}
function startLesson() {
  if (!E().active().length) { A.toast('Add at least one active student'); return; }
  E().reconcileAll();
  A.go(S().started && S().lastScreen ? S().lastScreen : 'c1-strange');
}
A.act.start = () => startLesson();
A.act.cnt = el => { E().setCount(E().active().length + (+el.dataset.d)); A.clampMults(); if (A.syncTeams) A.syncTeams(); A.draw(); };
A.act.cycAv = el => { const s = E().byId(el.dataset.id); const i = L.avatars.indexOf(s.av); s.av = L.avatars[(i + 1) % L.avatars.length]; A.save(); A.draw(); };
A.act.rndTag = el => { const s = E().byId(el.dataset.id); const used = new Set(E().all().map(x => x.tag)); const free = L.tags.filter(t => !used.has(t)); s.tag = free.length ? free[Math.floor(Math.random() * free.length)] : s.tag; A.save(); A.draw(); };
A.act.readMode = el => { S().readMode = el.dataset.m; A.save(); A.draw(); };
A.act.teamMode = el => { S().teamMode = el.dataset.m; if (A.buildTeams) A.buildTeams(); A.save(); A.draw(); };
A.act.modeB = () => { if (A.live && A.live.on) A.live.stop(); S().mode = 'broadcast'; A.save(); A.draw(); };
document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.field; if (!f) return;
  const [k, id] = f.split(':'), s = E().byId(id); if (!s) return;
  if (k === 'name') { const v = e.target.value.trim().slice(0, 24); if (v) { s.name = v; s.auto = false; } A.save(); }
  if (k === 'tag') { s.tag = e.target.value.replace(/\s+/g, '').slice(0, 18) || s.tag; A.save(); }
});
document.addEventListener('focusout', e => { if (e.target.dataset && e.target.dataset.field) setTimeout(() => { if (!document.activeElement || !document.activeElement.dataset || !document.activeElement.dataset.field) A.draw(); }, 50); });

/* ═════════════ 1.1 SOMETHING STRANGE ═════════════ */
const N1 = L.c1.strange.length;
SCR['c1-strange'] = {
  steps: () => N1 + (S().branch ? L.c1.branch[S().branch].length : 1),
  gate: st => st === N1 && !S().branch ? { hard: true, msg: 'Confirm the class decision first: A or B.' } : null,
  render() {
    const st = step(), br = S().branch;
    const shown = Math.min(N1, st + 1);
    const lines = L.c1.strange.slice();
    let h = `<div class="split">
      <div class="sc-visual">${castStrip(['leo', 'mia'])}
        <div class="controller ${br ? 'live' : ''} ${br === 'nopress' && st > N1 + 1 ? 'flash' : ''}" role="img" aria-label="A futuristic controller with one glowing purple button. Label: Real Life — Game Mode">
          ${A.img('controller-prop') ? `<div class="ctl-float" style="--mask:url('${esc(new URL(A.img('controller-prop'), location.href).href)}')"><img class="ctl-img" src="${esc(A.img('controller-prop'))}" alt="" onload="this.closest('.controller').classList.add('hasimg')" onerror="this.parentNode.remove()"><span class="ctl-sweep"></span><span class="ctl-glow"></span><span class="ctl-wave"></span><span class="ctl-wave w2"></span></div>` : ''}<div class="ctl-body"><span class="ctl-grip l"></span><span class="ctl-grip r"></span><span class="ctl-btn"></span><span class="ctl-label">REAL LIFE — GAME MODE</span></div></div></div>
      <div class="sc-text">${head('Chapter 1 · The Mysterious Controller', 'Something Strange')}
        <p class="small">🎭 Read the line when you see your gamer tag.</p>${A.dlg(lines, shown)}`;
    if (st >= N1) {
      h += `<div class="decide panel mt"><div class="kick">Class decision</div><h2 class="h-m">${esc(L.c1.decision.q)}</h2>
        ${A.voteBox('c1', L.c1.decision.opts.map(o => ({ id: o.id, l: o.l, t: o.t })))}
        ${br ? `<div class="ok-box mt">Decision: <b>${esc(L.c1.decision.opts.find(o => o.id === br).t)}</b> <button class="btn xs ghost tch" data-a="c1Change">Change</button></div>`
             : `<div class="row mt tch"><span class="small">Confirm:</span>${L.c1.decision.opts.map(o => `<button class="btn sm" data-a="c1Pick" data-v="${o.id}">${o.l}. ${esc(o.t)}</button>`).join('')}</div>`}</div>`;
    }
    if (br && st > N1) h += A.dlg(L.c1.branch[br], st - N1);
    if (br && st >= N1 + L.c1.branch[br].length) h += sysLine('GAME MODE: ON');
    return h + '</div></div>';
  },
  bgClass: () => S().branch && step() >= N1 + L.c1.branch[S().branch].length ? 'glitchy' : ''
};
A.voteHooks.c1 = k => { const lead = A.voteLeaders(k, L.c1.decision.opts); if (lead.length === 1) setBranch(lead[0].id); };
function setBranch(v) { S().branch = v; S().step['c1-strange'] = N1 + 1; A.save(); A.sfx('ok'); if (v === 'press') A.banner('GAME MODE ACTIVATED', 'sys'); A.draw(); }
A.act.c1Pick = el => { const v = A.vote('c1'); v.closed = true; v.result = el.dataset.v; setBranch(el.dataset.v); };
A.act.c1Change = () => { S().branch = null; S().step['c1-strange'] = N1; const v = A.vote('c1'); v.closed = false; delete v.result; A.save(); A.draw(); };

/* ═════════════ 1.2 REALITY HAS CHANGED ═════════════ */
SCR['c1-activated'] = {
  steps: () => L.c1.activated.length,
  render() {
    const st = step(), act = E().active();
    return `<div class="hudscene ${st === 0 ? 'boot' : ''}">
      <div class="hud-top"><span class="hud-pill sys">◉ GAME MODE ACTIVATED</span><span class="hud-pill">LEVEL ${A.level()}</span><span class="hud-pill gold">TEAM XP: ${A.totalXP()}</span></div>
      <div class="tagcloud" aria-label="Player gamer tags">${act.map((s, i) => `<span class="ptag" style="--d:${i * 0.12}s;--x:${[6, 30, 56, 78, 16, 44, 68, 88, 24, 60][i % 10]}%;--y:${[12, 46, 18, 52, 74, 80, 70, 20, 30, 34][i % 10]}%"><i>${esc(s.av)}</i>${esc(s.tag)}</span>`).join('')}
        ${[[22, 70], [64, 58], [80, 26]].map(([x, y], i) => `<span class="qmark" style="--x:${x}%;--y:${y}%;--d:${0.4 + i * 0.2}s" aria-hidden="true">◆<b>QUEST</b></span>`).join('')}</div>
      <div class="hud-dlg">${head('Chapter 1 · The Mysterious Controller', 'Reality Has Changed')}${st === 0 ? `<p class="lead">Look around. What has changed?</p>` : A.dlg(L.c1.activated, st)}</div></div>`;
  }
};

/* ═════════════ 1.2 WARM-UP ═════════════ */
const NW = L.c1.warmupEnd.length;
SCR['c1-warmup'] = {
  key: () => 'warmup',
  steps: () => NW,
  gate: st => st === 0 ? pendingMsg('warmup') : null,
  render() {
    const st = step();
    const p = A.stageProgress('warmup');
    let h = `${head('Warm-up · Real-Life Game Mode', 'Your first question', L.c1.warmupInstruction)}<div class="progrow"><span class="chip">${p.completed + p.skipped}/${p.assigned} answered</span>${dotsFor('warmup')}</div>`;
    if (st === 0) h += A.taskCard('warmup') || doneBox('Everyone has answered. Press Next.');
    else h += A.dlg(L.c1.warmupEnd, st) + (st >= NW ? '' : '');
    return `<div class="narrow">${h}</div>`;
  }
};
function doneBox(msg) { return `<div class="panel donebox"><div class="big">✓</div><p class="lead">${esc(msg)}</p></div>`; }
A.doneBox = doneBox;
function dotsFor(st) { return `<span class="sdots" aria-hidden="true">${E().active().map(s => { const d = E().doneOf(st, s.id).length, p = E().pendingOf(st, s.id).length; return `<span title="${esc(s.name)}">${esc(s.av)}${'●'.repeat(d)}${'○'.repeat(p)}</span>`; }).join('')}</span>`; }
A.dotsFor = dotsFor;

/* ═════════════ 2.1 CITY MAP ═════════════ */
SCR['c2-map'] = {
  steps: () => 0,
  onNext() { const first = L.events.findIndex(ev => !S().evSeen[ev.n]); A.go('c2-events', { step: first < 0 ? 0 : first }); return true; },
  render() {
    const seen = A.wordsSeen();
    return `${head('Chapter 2 · Welcome to Game Mode', 'Explore the New World', L.c2.mapIntro)}
      <div class="citymap" ${A.bg('city-map')} role="group" aria-label="City map with five locations">
        <div class="grid3d" aria-hidden="true"></div>
        ${L.events.map(ev => { const done = eventState(ev.n); return `<button class="hot ${done}" style="--x:${ev.x}%;--y:${ev.y}%" data-a="openEv" data-n="${ev.n}" aria-label="${esc(ev.loc)} — ${esc(ev.title)}${done === 'done' ? ' (completed)' : ''}">
          <span class="hico">${ev.icon}</span><span class="hl">${esc(ev.loc)}</span><span class="hs">${done === 'done' ? '✓' : done === 'seen' ? '•' : '!'}</span></button>`; }).join('')}
      </div>
      <div class="row mt indicators"><span class="chip">📍 Locations: ${L.events.filter(e => eventState(e.n) === 'done').length}/5 completed</span>
        <span class="chip">📖 Words encountered: ${seen.length}/16</span><span class="wchips">${L.vocab.map(v => `<span class="wc ${seen.includes(v.id) ? 'on' : ''}">${esc(v.w)}</span>`).join('')}</span></div>`;
  }
};
function eventState(n) {
  if (!S().evSeen[n]) return '';
  const pend = E().pendingFor('vocab', t => t.ev === n).length;
  return pend ? 'seen' : 'done';
}
A.act.openEv = el => A.go('c2-events', { step: +el.dataset.n - 1 });

/* ═════════════ 2.2 WORLD EVENTS ═════════════ */
const NE = L.events.length, NE2 = L.c2.end.length;
SCR['c2-events'] = {
  key: () => 'vocab-ev' + (Math.min(step(), NE - 1) + 1),
  steps: () => NE - 1 + NE2,
  gate: st => st < NE ? (E().pendingFor('vocab', t => t.ev === st + 1).length ? { msg: 'This event still has a pending question.' } : null) : null,
  bg: () => step() < NE ? L.events[step()].img : 'reality-activated',
  render() {
    const st = step();
    if (st >= NE) return `<div class="narrow">${head('Chapter 2 · Welcome to Game Mode', 'The city is in trouble')}${A.dlg(L.c2.end, st - NE + 1)}${st - NE + 1 >= NE2 ? sysLine('INCOMING TRANSMISSION FROM GAME MASTER') : ''}</div>`;
    const ev = L.events[st];
    if (!S().evSeen[ev.n]) { S().evSeen[ev.n] = Date.now(); A.save(); }
    const filt = t => t.ev === ev.n;
    const key = 'vocab-ev' + ev.n;
    const card = A.taskCard('vocab', { key, filter: filt, title: 'Event ' + ev.n });
    const doneHere = Object.entries(S().eng.done.vocab || {}).filter(([tid]) => (E().task('vocab', tid) || {}).ev === ev.n);
    const assignedHere = doneHere.length + E().pendingFor('vocab', filt).length;
    const u = A.u('ev', ev.n);
    const reader = pickReader(ev.n, card);
    const extra = L.banks.vocab.filter(t => t.ev === ev.n && !t.main && !t.wc);
    return `<div class="evnav" role="tablist" aria-label="World events">${L.events.map((e, i) => `<button class="evb ${i === st ? 'on' : ''} ${eventState(e.n)}" data-a="evGo" data-i="${i}" role="tab" aria-selected="${i === st}">${e.icon}<span>${esc(e.loc)}</span></button>`).join('')}</div>
      <div class="evgrid">
        <article class="evcard" aria-label="World event ${ev.n}">
          <div class="row"><span class="chip">${ev.icon} ${esc(ev.loc)}</span><span class="chip">Event ${ev.n}/5</span></div>
          <h2 class="h-l">${esc(ev.title)}</h2>
          <p class="evtext">${A.hl(ev.text)}</p>
          <p class="small">📢 Reader: <b>${esc(reader)}</b> · ${esc(L.c2.instruction)}</p>
          <div class="wchips">${ev.words.map(w => `<button class="wc on" data-a="word" data-w="${w}">${esc(A.vocabOf(w).w)}</button>`).join('')}</div>
        </article>
        <div class="evtask">${card || (assignedHere ? `<div class="panel donebox sm"><div class="big">✓</div><p>Event complete</p><p class="small">${esc(ev.q)} — <i>${esc(ev.a)}</i></p></div>`
          : `<div class="panel shared"><div class="kick">Shared reading · whole group</div><p class="h-m">${esc(ev.q)}</p>
              ${u.rev ? `<div class="ans"><div class="kick">Possible answer</div>${esc(ev.a)}</div>` : ''}<div class="row mt"><button class="btn sm" data-a="evRev" data-n="${ev.n}">👁 ${u.rev ? 'Hide' : 'Answer'}</button></div>
              <p class="tiny mt">No individual question is assigned here with the current settings — read and discuss together.</p></div>`)}
          <details class="tch mt"><summary class="small">Optional follow-ups (hidden bank)</summary><ul class="small">${extra.map(t => `<li>${esc(t.q)} <span class="tiny">→ ${esc(t.a)}</span></li>`).join('')}</ul></details>
        </div>
      </div>
      <div class="row mt indicators"><span class="chip">📍 ${L.events.filter(e => eventState(e.n) === 'done').length}/5 locations</span><span class="chip">📖 Words encountered: ${A.wordsSeen().length}/16</span></div>`;
  }
};
function pickReader(n, card) {
  const act = E().active(); if (!act.length) return '—';
  const c = S().eng.cur['vocab-ev' + n];
  const others = act.filter(s => !c || s.id !== c.sid);
  const pool = others.length ? others : act;
  return pool[(n - 1) % pool.length].name;
}
A.act.evGo = el => A.setStep(+el.dataset.i);
A.act.evRev = el => { const u = A.u('ev', el.dataset.n); u.rev = !u.rev; A.save(); A.draw(); };

/* ═════════════ 3. АУДІОПЛЕЄР (спільний) ═════════════ */
const P = { mode: null, idx: 0, rate: 1, vol: 1, speaking: false, paused: false };
function audioEl() {
  let a = document.getElementById('gmAudio');
  if (!a) {
    a = document.createElement('audio'); a.id = 'gmAudio'; a.preload = 'auto'; document.body.appendChild(a);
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
  const dur = tts ? L.listening.paras.length : (a.duration || 60), pos = tts ? P.idx : a.currentTime;
  const playing = tts ? P.speaking && !P.paused : !a.paused;
  const cur = curPara();
  const tr = S().listen.transcript;
  return `<div class="player ${compact ? 'compact' : ''}" aria-label="Game Master audio">
    <div class="pl-row">
      <span class="pl-gm ${playing ? 'talking' : ''}" title="Game Master">${A.av('gm')}</span>
      <button class="btn pri pl-main" data-a="plPlay" aria-label="${playing ? 'Pause' : 'Play'}">${playing ? '⏸' : '▶'}</button>
      <button class="btn sm" data-a="plRestart" aria-label="Restart">⏮</button>
      <button class="btn sm" data-a="plReplay" title="Replay from the start">↻ Replay</button>
      <div class="pl-seek grow"><input type="range" id="plSeek" min="0" max="${tts ? dur - 1 : Math.round(dur * 10) / 10}" step="${tts ? 1 : 0.1}" value="${pos}" aria-label="${tts ? 'Sentence' : 'Seek'}"><span class="tiny" id="plTime">${tts ? `Sentence ${P.idx + 1}/${dur}` : `${A.mmss(Math.floor(pos))} / ${A.mmss(Math.round(dur))}`}</span></div>
      <div class="pl-speed" role="group" aria-label="Playback speed">${[0.85, 1, 1.15].map(r => `<button class="btn xs ${P.rate === r ? 'on' : ''}" data-a="plRate" data-r="${r}">${r}×</button>`).join('')}</div>
      <label class="pl-vol"><span aria-hidden="true">🔉</span><input type="range" id="plVol" min="0" max="1" step="0.05" value="${P.vol}" aria-label="Volume"></label>
    </div>
    <div class="eq ${playing ? 'on' : ''}" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
    <div class="row pl-foot"><span class="tiny">${P.mode === 'file' ? '🎧 Audio file: audio/game-master.mp3' : P.mode === 'local' ? '🎧 Local audio file' : canTTS() ? '🗣 Browser voice (text-to-speech) — the audio file is missing' : '⚠ No audio file and no browser voice available'} · plays: ${S().listen.plays || 0}</span><span class="grow"></span>
      <label class="btn xs ghost tch">📂 Load audio file<input type="file" accept="audio/*" id="plFile" hidden></label>
      <button class="btn xs tch" data-a="plTr">${tr ? '🙈 Hide transcript' : '📄 Reveal transcript'}</button></div>
    ${tr ? `<div class="transcript">${L.listening.paras.map((p, i) => `<button class="tp ${i === cur ? 'on' : ''}" data-a="plJump" data-i="${i}">${A.hl(p.t, true)}</button>`).join('')}</div>` : ''}
  </div>`;
}
A.player = player;
function curPara() { if (P.mode === 'tts') return P.idx; const t = audioEl().currentTime; let c = 0; L.listening.paras.forEach((p, i) => { if (t >= p.at - 0.05) c = i; }); return c; }
function paintPlayer() {
  const a = audioEl(); if (P.mode === 'tts') return;
  const s = document.getElementById('plSeek'), tm = document.getElementById('plTime');
  if (s && document.activeElement !== s) { s.max = Math.round((a.duration || 60) * 10) / 10; s.value = a.currentTime; }
  if (tm) tm.textContent = A.mmss(Math.floor(a.currentTime)) + ' / ' + A.mmss(Math.round(a.duration || 60));
  const pb = document.querySelector('[data-a="plPlay"]'); if (pb) { pb.textContent = a.paused ? '▶' : '⏸'; pb.setAttribute('aria-label', a.paused ? 'Play' : 'Pause'); }
  const eq = document.querySelector('.eq'); if (eq) eq.classList.toggle('on', !a.paused);
  const pg = document.querySelector('.pl-gm'); if (pg) pg.classList.toggle('talking', !a.paused);
  const cur = curPara(); document.querySelectorAll('.transcript .tp').forEach((b, i) => b.classList.toggle('on', i === cur));
}
function ttsSpeak(from) {
  if (!canTTS()) { A.toast('No audio available: add audio/game-master.mp3 or use a browser with speech'); return; }
  speechSynthesis.cancel(); P.idx = from; P.speaking = true; P.paused = false;
  const sayOne = () => {
    if (!P.speaking || P.idx >= L.listening.paras.length) { P.speaking = false; P.idx = Math.min(P.idx, L.listening.paras.length - 1); A.draw(); return; }
    const u = new SpeechSynthesisUtterance(L.listening.paras[P.idx].t);
    u.lang = 'en-GB'; u.rate = 0.92 * P.rate; u.volume = P.vol; u.pitch = 0.9;
    const v = speechSynthesis.getVoices().find(x => /en-GB|en_GB/.test(x.lang) && /male|Daniel|George|Arthur/i.test(x.name)) || speechSynthesis.getVoices().find(x => /^en/.test(x.lang)); if (v) u.voice = v;
    u.onend = () => { if (!P.speaking) return; P.idx++; A.draw(); setTimeout(sayOne, 350); };
    speechSynthesis.speak(u);
  };
  sayOne(); A.draw();
}
A.act.plPlay = () => {
  const a = audioEl();
  if (P.mode === 'tts') { if (P.speaking && !P.paused) { speechSynthesis.pause(); P.paused = true; } else if (P.speaking && P.paused) { speechSynthesis.resume(); P.paused = false; } else { if (P.idx === 0) countPlay(); ttsSpeak(P.idx); } A.draw(); return; }
  if (a.paused) { if (a.currentTime < 0.5 || a.ended) countPlay(); a.playbackRate = P.rate; a.volume = P.vol; a.play().catch(() => { P.mode = 'tts'; A.toast('Audio file could not play — switched to the browser voice'); A.draw(); }); } else a.pause();
};
A.act.plRestart = () => { const a = audioEl(); if (P.mode === 'tts') { speechSynthesis.cancel(); P.speaking = false; P.idx = 0; A.draw(); return; } a.currentTime = 0; paintPlayer(); };
A.act.plReplay = () => { const a = audioEl(); countPlay(); if (P.mode === 'tts') { ttsSpeak(0); return; } a.currentTime = 0; a.playbackRate = P.rate; a.play().catch(() => {}); };
A.act.plRate = el => { P.rate = +el.dataset.r; audioEl().playbackRate = P.rate; A.draw(); };
A.act.plTr = () => { S().listen.transcript = !S().listen.transcript; A.save(); A.draw(); };
A.act.plJump = el => { const i = +el.dataset.i; if (P.mode === 'tts') { ttsSpeak(i); return; } const a = audioEl(); a.currentTime = L.listening.paras[i].at; if (a.paused) a.play().catch(() => {}); };
function countPlay() { S().listen.plays = (S().listen.plays || 0) + 1; A.save(); }
document.addEventListener('input', e => {
  if (e.target.id === 'plSeek') { if (P.mode === 'tts') { P.idx = +e.target.value; const t = document.getElementById('plTime'); if (t) t.textContent = `Sentence ${P.idx + 1}/${L.listening.paras.length}`; if (P.speaking) ttsSpeak(P.idx); } else audioEl().currentTime = +e.target.value; }
  if (e.target.id === 'plVol') { P.vol = +e.target.value; audioEl().volume = P.vol; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'plFile' && e.target.files[0]) { const a = audioEl(); a.src = URL.createObjectURL(e.target.files[0]); P.mode = 'local'; A.toast('Local audio file loaded'); A.draw(); }
});
A.stopAudio = () => { try { audioEl().pause(); } catch (e) { /* */ } if (canTTS()) { speechSynthesis.cancel(); P.speaking = false; } };

/* ═════════════ 3.1 INCOMING TRANSMISSION ═════════════ */
SCR['c3-transmission'] = {
  steps: () => 1,
  render() {
    const st = step();
    return `<div class="gmscreen">
      <div class="gm-holo ${st === 0 ? 'ringing' : ''}" role="img" aria-label="The Game Master: a friendly holographic figure inside glowing rings">${A.av('gm', 'xl')}<span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span><span class="gm-scan"></span></div>
      <div class="gm-txt"><div class="kick blink">◉ Incoming transmission</div><h1 class="h-l">A Message from the Game Master</h1>
        ${st >= 1 ? `<p class="lead">${esc(L.listening.instruction)}</p>` : '<p class="lead">Signal detected… Decoding…</p>'}</div></div>`;
  }
};

/* ═════════════ 3.2 GIST ═════════════ */
SCR['c3-gist'] = {
  steps: () => 1,
  render() {
    const st = step(), v = A.vote('gist');
    return `<div class="narrow">${head('Chapter 3 · Listening', 'The Warning', L.listening.instruction)}
      <div class="panel tight icq"><div class="kick">Before you listen · ICQs</div>${icqList('l', L.listening.icq)}</div>
      ${player()}
      ${st >= 1 ? `<div class="panel mt"><div class="kick">First listening · Gist · whole group</div><h2 class="h-m">${esc(L.listening.gist.q)}</h2>
        ${A.voteBox('gist', L.listening.gist.opts.map(o => ({ id: o.id, l: o.id, t: o.t })), { hideCounts: false })}
        ${v.closed ? `<div class="ans mt"><div class="kick">Correct answer</div>B — ${esc(L.listening.gist.opts[1].t)}</div>` : ''}</div>` : ''}</div>`;
  }
};
function icqList(k, list) {
  return `<ol class="icqs">${list.map(([q, a], i) => { const u = A.u('icq', k + i); return `<li><span>${esc(q)}</span> ${u.rev ? `<b class="icqa">${esc(a)}</b>` : `<button class="btn xs ghost" data-a="icqRev" data-k="${k + i}">Answer</button>`}</li>`; }).join('')}</ol>`;
}
A.icqList = icqList;
A.act.icqRev = el => { A.u('icq', el.dataset.k).rev = true; A.save(); A.draw(); };

/* ═════════════ 3.2 DETAILS ═════════════ */
const NL = L.listening.end.length;
SCR['c3-details'] = {
  key: () => 'listening',
  steps: () => NL,
  gate: st => st === 0 ? pendingMsg('listening') : null,
  render() {
    const st = step();
    if (st > 0) return `<div class="narrow">${head('Chapter 3 · Listening', 'So we can fix this?')}${A.dlg(L.listening.end, st)}</div>`;
    const pend = E().pendingFor('listening');
    return `<div class="narrow">${head('Chapter 3 · Second Listening', 'Listen for your answer')}
      ${pend.length ? `<div class="panel tight"><div class="kick">Your questions</div><ol class="qlist">${pend.map(p => `<li><b>${esc(E().nameOf(p.sid))}</b> — ${esc(p.t.f === 'tf' ? 'True or false: ' + p.t.q : p.t.q)}</li>`).join('')}</ol></div>` : ''}
      ${player(true)}
      ${A.taskCard('listening') || doneBox('All listening questions answered. Press Next.')}</div>`;
  }
};

/* ═════════════ 4.1 CONSOLE ═════════════ */
SCR['c4-console'] = {
  steps: () => L.c4.console.length - 1,
  render() { return `<div class="split"><div class="sc-visual">${castStrip(['leo', 'mia', 'gm'])}<div class="console-art" aria-hidden="true">${['PAST', 'NOW', 'FUTURE'].map((t, i) => `<span style="--i:${i}">${t}</span>`).join('')}</div></div>
    <div class="sc-text">${head('Chapter 4 · Reality Repair Console', 'The Broken System')}${A.dlg(L.c4.console, step() + 1)}</div></div>`; }
};

/* ═════════════ 4.2 CONDITIONAL TIME MACHINE ═════════════ */
const POS = { F: [1, 2, false], S: [1.4, 1.9, true], T: [0, 0.6, true], M: [0, 1, true] }; /* позиції на шкалі 0=past 1=now 2=future */
SCR['c4-timemachine'] = {
  steps: () => 0,
  render() {
    const k = S().gramTab || 'F', t = L.c4.tabs.find(x => x.k === k);
    S().tabsSeen = S().tabsSeen || {}; if (!S().tabsSeen[k]) { S().tabsSeen[k] = 1; A.save(); }
    const u = A.u('ccq', k), p = POS[k];
    const ex = t.ex.replace(t.hl[0], '§0').replace(t.hl[1], '§1');
    const exH = esc(ex).replace('§0', `<span class="hlc">${esc(t.hl[0])}</span>`).replace('§1', `<span class="hlr">${esc(t.hl[1])}</span>`);
    return `${head('Chapter 4 · Grammar review', 'Conditional Time Machine')}
      <div class="tabs" role="tablist">${L.c4.tabs.map(x => `<button role="tab" aria-selected="${x.k === k}" class="tab ${x.k === k ? 'on' : ''} ${S().tabsSeen[x.k] ? 'seen' : ''}" style="--k:${x.color}" data-a="gTab" data-k="${x.k}">${esc(x.name)}</button>`).join('')}</div>
      <div class="tm" style="--k:${t.color}">
        <div class="tm-l"><div class="kick">Meaning</div><p class="lead">${esc(t.meaning)}</p>
          <div class="kick mt">Structure</div><div class="struct big"><span class="sc">${esc(t.structure[0])}</span><b>→</b><span class="sr2">${esc(t.structure[1])}</span></div>
          <div class="kick mt">Example</div><p class="tm-ex">${exH}</p>
          ${k === 'T' && S().branch ? `<p class="small">From our story: <i>${esc(L.c4.story[S().branch])}</i></p>` : ''}</div>
        <div class="tm-r"><div class="kick">Timeline</div>
          <div class="tline" role="img" aria-label="Timeline: condition ${['in the past', 'now', 'in the future'][Math.round(p[0])] || 'now'}, result ${['in the past', 'now', 'in the future'][Math.round(p[1])] || 'in the future'}${p[2] ? ', imaginary' : ', real'}">
            <div class="track"></div>${['PAST', 'NOW', 'FUTURE'].map((x, i) => `<span class="tick" style="--p:${i / 2}">${x}</span>`).join('')}
            <span class="mk c ${p[2] ? 'imag' : ''}" style="--p:${p[0] / 2}">IF</span><span class="mk r ${p[2] ? 'imag' : ''}" style="--p:${p[1] / 2}">RESULT</span></div>
          <div class="small">${esc(t.line[0])} → ${esc(t.line[1])} ${p[2] ? '· dashed = imaginary' : '· solid = real'}</div>
          <div class="ccq mt"><div class="kick">CCQ</div><p class="h-s">${esc(t.ccq)}</p>${u.rev ? `<div class="ans">${esc(t.ccqA)}</div>` : `<button class="btn sm" data-a="ccqRev" data-k="${k}">👁 Answer</button>`}</div></div>
      </div>
      <div class="row mt"><span class="chip">Types reviewed: ${Object.keys(S().tabsSeen).length}/4</span>
        <details class="conjd grow"><summary class="btn sm ghost">➕ Advanced Conjunctions</summary><div class="conj mt">${L.c4.conj.map(c => `<div><b>${esc(c.w)}</b> — ${esc(c.m)}<div class="small"><i>${esc(c.ex)}</i></div></div>`).join('')}</div><p class="small mt">${esc(L.c4.conjNote)}</p></details></div>`;
  }
};
A.act.gTab = el => { S().gramTab = el.dataset.k; A.save(); A.draw(); };
A.act.ccqRev = el => { A.u('ccq', el.dataset.k).rev = true; A.save(); A.draw(); };

/* ═════════════ 4.3 REPAIR THE RULES ═════════════ */
const ND = L.c4.done.length;
SCR['c4-repair'] = {
  key: () => 'grammar',
  steps: () => ND,
  gate: st => st === 0 ? pendingMsg('grammar') : null,
  render() {
    const st = step();
    if (st > 0) return `<div class="narrow">${head('Chapter 4 · Reality Repair Console', 'System restored')}${A.dlg(L.c4.done, st)}
      ${st >= ND ? `<div class="row mt2"><button class="btn big gold" data-a="goto" data-id="c5-settings">⚙ OPEN WORLD SETTINGS</button></div>` : ''}</div>`;
    const mods = moduleList();
    const card = A.taskCard('grammar', { cls: 'console' });
    return `${head('Chapter 4 · Reality Repair Console', 'Repair the Rules', 'Each module contains one broken instruction. Repair it to restore reality.')}
      <div class="modgrid" aria-label="Repair modules">${mods.map((m, i) => `<div class="mod ${m.st}"><span class="mi">${m.st === 'ok' ? '✓' : m.st === 'skip' ? '↷' : m.cur ? '⚡' : '⚠'}</span><b>${esc(m.name)}</b><span class="tiny">${esc(m.who)}</span></div>`).join('')}</div>
      <div class="progrow"><span class="chip">${mods.filter(m => m.st === 'ok').length}/${mods.length} repaired</span></div>
      ${card || doneBox('All modules repaired! Press Next.')}`;
  }
};
function moduleList() {
  const out = []; const cur = S().eng.cur.grammar;
  E().all().forEach(s => E().listOf('grammar', s.id).forEach(tid => {
    const t = E().task('grammar', tid), r = E().resOf('grammar', tid);
    if (!r && !s.active) return;
    out.push({ tid, name: t.mod || ('Module ' + t.id.slice(1)), who: s.name, st: r === 'skip' ? 'skip' : r ? 'ok' : '', cur: cur && cur.tid === tid, k: t.k });
  }));
  return out.sort((a, b) => (a.tid > b.tid ? 1 : -1));
}

/* ═════════════ 5.1 WORLD SETTINGS ═════════════ */
SCR['c5-settings'] = {
  steps: () => L.c5.intro.length,
  render() {
    const st = step();
    return `<div class="split"><div class="sc-visual"><div class="settings-art" aria-hidden="true">${L.banks.speaking.slice(0, 6).map((f, i) => `<span style="--i:${i}">${f.icon}<b>${esc(f.name)}</b><i class="sw"></i></span>`).join('')}</div></div>
      <div class="sc-text">${head('Chapter 5 · Would You Keep This Rule?', 'World Settings')}${A.dlg(L.c5.intro, Math.min(st + 1, L.c5.intro.length))}
      ${st >= L.c5.intro.length ? `<div class="panel tight mt"><div class="kick">Useful speaking phrases</div><div class="phr">${L.c5.phrases.map(p => `<span>${esc(p)}</span>`).join('')}</div></div>` : ''}</div></div>`;
  }
};

/* ═════════════ 5.2 KEEP IT OR REMOVE IT? ═════════════ */
const NV = L.c5.end.length;
const KR = [{ id: 'keep', t: 'KEEP IT', icon: '✅' }, { id: 'remove', t: 'REMOVE IT', icon: '🗑' }];
SCR['c5-vote'] = {
  key: () => 'speaking',
  steps: () => NV,
  gate: st => st === 0 ? pendingMsg('speaking') : null,
  render() {
    const st = step();
    if (st > 0) return `<div class="narrow">${head('Chapter 5 · World Settings', 'Your new world rules')}${featSummary()}${A.dlg(L.c5.end, st)}</div>`;
    const c = E().current('speaking', 'speaking');
    let extra = '';
    if (c) {
      const f = c.t, u = A.u('speaking', f.id), v = A.vote('feat:' + f.id), res = S().feat[f.id];
      extra = `<div class="feat"><div class="ficon" aria-hidden="true">${f.icon}</div><div class="grow"><div class="kick">Game feature</div><h2 class="h-l">${esc(f.name)}</h2><p class="lead">${A.hl(f.desc)}</p></div></div>
        <div class="fq"><span class="kick">Discussion question</span><p class="h-m">${A.hl(f.q)}</p></div>
        <div class="starter">💬 ${esc(f.starter)}</div>
        ${A.voteBox('feat:' + f.id, KR)}
        ${v.closed && res === 'tie' ? `<div class="warn mt">It’s a tie. <span class="tch">Decide: <button class="btn xs" data-a="featPick" data-t="${f.id}" data-v="keep">Keep</button> <button class="btn xs" data-a="featPick" data-t="${f.id}" data-v="remove">Remove</button></span></div>` : ''}
        ${res && res !== 'tie' ? `<div class="ok-box mt">The class decided: <b>${res === 'keep' ? 'KEEP IT ✅' : 'REMOVE IT 🗑'}</b></div>` : ''}
        <div class="row mt"><button class="btn sm" data-a="featEx" data-t="${f.id}">${u.ex ? '🙈 Hide examples' : '👁 Possible answers'}</button><button class="btn sm" data-a="featPeer" data-t="${f.id}">🔁 Pass the question</button></div>
        ${u.ex ? `<div class="ans"><div><b>Keep:</b> ${esc(f.keep)}</div><div><b>Remove:</b> ${esc(f.remove)}</div></div>` : ''}
        ${u.peer ? `<div class="peer"><div class="kick">Ask a classmate</div><p class="h-s">${esc(f.peer)}</p><details class="small"><summary>Example of passing the question</summary>${L.c5.pass.map(x => `<div>${esc(x)}</div>`).join('')}</details></div>` : ''}
        <p class="small mt">Everyone votes. <b>${esc(E().nameOf(c.sid))}</b> leads the discussion and explains with a conditional sentence.</p>`;
    }
    return `${head('Chapter 5 · World Settings', 'Keep It or Remove It?', L.c5.instruction)}
      <div class="phr small">${L.c5.phrases.map(p => `<span>${esc(p)}</span>`).join('')}</div>
      ${c ? A.taskCard('speaking', { extra, title: 'Feature' }) : doneBox('All features discussed. Press Next.')}${featSummary()}`;
  }
};
function featSummary() {
  const f = Object.entries(S().feat).filter(([, r]) => r === 'keep' || r === 'remove');
  if (!f.length) return '';
  return `<div class="fsum">${f.map(([id, r]) => { const t = E().task('speaking', id); return `<span class="chip ${r === 'keep' ? 'ok' : 'off'}">${t.icon} ${esc(t.name)} · ${r === 'keep' ? 'KEEP' : 'REMOVE'}</span>`; }).join('')}</div>`;
}
A.voteHooks.feat = k => {
  const id = k.split(':')[1], lead = A.voteLeaders(k, KR);
  S().feat[id] = lead.length === 1 ? lead[0].id : (lead.length ? 'tie' : 'tie');
  const v = A.vote(k); if (lead.length === 1) v.result = lead[0].id; A.save();
};
A.voteHooks['reopen:feat'] = k => { delete S().feat[k.split(':')[1]]; A.save(); };
A.act.featPick = el => { S().feat[el.dataset.t] = el.dataset.v; A.vote('feat:' + el.dataset.t).result = el.dataset.v; A.save(); A.draw(); };
A.act.featEx = el => { const u = A.u('speaking', el.dataset.t); u.ex = !u.ex; A.save(); A.draw(); };
A.act.featPeer = el => { const u = A.u('speaking', el.dataset.t); u.peer = !u.peer; A.save(); A.draw(); };
/* перед «Done» у розділі 5 — закриваємо голосування, якщо вчитель забув */
const origDone = A.act.tDone;
A.act.tDone = el => {
  if (el.dataset.st === 'speaking' && el.dataset.r !== 'skip') { const k = 'feat:' + el.dataset.t, v = A.vote(k); if (!v.closed) { v.closed = true; A.voteHooks.feat(k); } }
  origDone(el);
};
})();
