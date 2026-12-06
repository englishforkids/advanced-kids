/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · ЕКРАНИ СЮЖЕТУ (етапи 0–6 і 8)
   Кожен екран: render() → HTML, steps() → кількість підкроків (Next),
   after(view) → дії після малювання.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc, R = A.R;
const E = () => A.eng, S = () => A.S;
A.dlgLines = { m1: L.missions[0].lines, m2: L.missions[1].lines, m3: L.missions[2].lines, m3after: L.missions[2].after, m4after: L.missions[3].after, m5: L.missions[4].lines, m5after: L.missions[4].after };

/* ── спільні шматки ── */
const head = (kick, title, extra) => `<div class="shead"><div class="grow"><span class="kick">${kick}</span><h2 class="h-l">${title}</h2></div>${extra || ''}</div>`;
const instr = (t, ic) => `<div class="instr"><span class="ic">${ic || '🎯'}</span><span>${esc(t)}</span></div>`;
const stageKick = id => { const s = A.SCR(id), st = L.stages.find(x => x.id === s.st); return `Stage ${st.no} · ${esc(st.name)}`; };
const sub = id => A.sub(id);
const steps = (id, names, color) => `<div class="steps" role="tablist" style="${color ? '--c:' + color : ''}">${names.map((n, i) => `<button role="tab" aria-selected="${sub(id) === i}" class="${sub(id) === i ? 'cur' : ''} ${i < sub(id) ? 'v' : ''}" data-a="sub" data-id="${id}" data-v="${i}">${i + 1}. ${esc(n)}</button>`).join('')}</div>`;
const castCard = who => { const c = L.cast[who]; return `<div class="castc" style="--c:${c.color}">${A.photo(who) ? `<img src="${esc(A.photo(who))}" alt="${esc(c.name)}">` : `<span class="av">${esc(c.icon)}</span>`}<div><b>${esc(c.name)}</b><span>${esc(c.role)}</span></div></div>`; };
const goBtn = (id, label, cls) => `<button class="btn big ${cls || 'pri'}" data-a="goto" data-id="${id}">${esc(label)}</button>`;
const transition = (key, lines, btnId, btnLabel) => `<div class="panel holo"><div class="kick">Transition</div><div class="mt">${A.dialogue(key, lines, lines.length)}</div><div class="row mt2">${goBtn(btnId, btnLabel)}</div></div>`;
const assignedAnywhere = (st, id) => E().all().some(s => E().listOf(st, s.id).includes(id));
const teamIfFree = (st, id) => { const t = E().task(st, id); return t && !assignedAnywhere(st, id) ? [t] : []; };

/* ════════ 0.1 WELCOME ════════ */
R['welcome'] = {
  render() {
    const s = S(), est = A.estimate();
    const resume = s.started && s.resumeAt && s.resumeAt !== 'welcome';
    return `<div class="scene">${A.bg('hero-simulator', 'strong')}
      <div class="hero">
        <div>
          <span class="kick">${esc(L.meta.course)} · Lesson ${L.meta.n} · ${esc(L.meta.topic)}</span>
          <h1 class="h-xl mt glitchtxt" data-t="${esc(L.meta.title)}">${esc(L.meta.title)}</h1>
          <div class="q">${esc(L.meta.question.toUpperCase())}</div>
          <p class="lead">${esc(L.meta.tagline)}</p>
          <p class="small">${esc(L.meta.subtitle)}</p>
          <div class="cast mt2">${['leo', 'mia', 'system', 'unknown'].map(castCard).join('')}</div>
          <div class="row mt2">
            <button class="btn big pri" data-a="startLesson">▶ Start Lesson</button>
            <button class="btn big tch" data-a="goto" data-id="setup">⚙ Teacher Setup</button>
            ${resume ? `<button class="btn big gold tch" data-a="goto" data-id="${s.resumeAt}">⟲ Resume Previous Session</button>` : ''}
          </div>
          ${resume ? `<div class="row mt tch"><span class="small">Saved session: ${esc(A.SCR(s.resumeAt).t)}</span><button class="btn xs ghost" data-a="newSession">Start New Session</button></div>` : ''}
          <div class="panel tight mt2 tch"><div class="kick">Lesson configuration</div>
            <div class="small mt">${E().active().length} students (${E().active().map(x => esc(x.name)).join(', ')}) · preset <b>${esc(s.eng.preset)}</b> · ${A.STAGES.filter(x => !x.hidden).map(x => esc(x.name) + ' ×' + E().target(x.id)).join(' · ')}</div>
            <div class="small">Core lesson ≈ <b>${A.mins(est.totalSec)} min</b> (target ${s.settings.targetMin}) <span class="fit ${est.fits ? 'y' : 'n'}">${est.fits ? '✓ fits' : '⚠ too long'}</span> · Game Zone +10–15 min · ${A.live && A.live.on ? 'Live Classroom on' : 'Teacher Screen Mode'}</div></div>
        </div>
        <div>
          <div class="orb"><div class="ring"></div><div class="ring r2"></div><div class="ring r3"></div><div class="core"></div>
            ${A.photo('leo') ? `<div class="cast-on" style="--c:#60A5FA;left:-2%;top:12%"><img src="${esc(A.photo('leo'))}" alt="Leo"></div>` : ''}
            ${A.photo('mia') ? `<div class="cast-on" style="--c:#C4B5FD;right:-2%;bottom:10%"><img src="${esc(A.photo('mia'))}" alt="Mia"></div>` : ''}</div>
          <div class="term mt2"><div class="tt">WHAT IF SIMULATOR</div><div class="ln">STATUS: STANDBY</div><div class="ln">TIMELINES: 4 · SAVE POINTS: 1</div><div class="ln wr cur">AWAITING PLAYERS</div></div>
        </div>
      </div></div>`;
  }
};
A.act.startLesson = () => { A.S.started = true; A.S.startedAt = A.S.startedAt || Date.now(); A.go('s1-new'); };

/* ════════ 0.2 TEACHER SETUP ════════ */
R['setup'] = {
  render() {
    const live = A.live && A.live.configured && A.live.configured();
    return `<div class="scene">${A.bg('timeline-control-center', 'soft')}
      ${head('Stage 0 · Teacher only', 'Teacher Setup', `<div class="row"><button class="btn" data-a="resetDefaults">↺ Reset to Defaults</button><button class="btn big pri" data-a="startLesson">▶ Start Lesson</button></div>`)}
      <div class="setup">
        <div class="col">
          <div class="panel">${A.ui.students(false)}</div>
          <div class="panel">${A.ui.mult(false)}</div>
        </div>
        <div class="col">
          <div class="panel"><div class="kick">Screen mode</div>
            <div class="col mt">
              <label class="row"><input type="radio" name="mode" data-in="mode" value="teacher" ${S().settings.mode !== 'live' ? 'checked' : ''}> <b>Teacher Screen Mode</b> <span class="chip ok">default · works offline</span></label>
              <span class="small">You share the screen in Zoom and control everything. No accounts, no student devices needed.</span>
              <label class="row"><input type="radio" name="mode" data-in="mode" value="live" ${S().settings.mode === 'live' ? 'checked' : ''}> <b>Live Classroom</b> <span class="chip">optional</span></label>
              <span class="small">${live ? 'Students join from their own devices with a room code. Open 📡 to start a room.' : 'Requires Supabase configuration at the top of lesson-35.html. Teacher Screen Mode stays fully usable.'}</span>
              ${S().settings.mode === 'live' ? `<button class="btn sm" data-a="liveOpen">📡 Open Live Classroom panel</button>` : ''}
            </div></div>
          <div class="panel"><div class="kick">Estimated duration</div><div class="mt">${A.ui.estimate()}</div></div>
          <div class="panel"><div class="kick">Configuration summary</div>
            <table class="tbl mt"><tbody>
              <tr><td>Students</td><td>${E().active().map(x => esc(x.name)).join(', ')}</td></tr>
              <tr><td>Preset</td><td>${esc(S().eng.preset)}</td></tr>
              ${A.STAGES.filter(x => !x.hidden).map(x => `<tr><td>${esc(x.name)}</td><td>×${E().target(x.id)} · ${E().stageSummary(x.id).total} tasks · ${S().eng.dist[x.id] === 'student' ? 'Student by Student' : 'Round by Round'}</td></tr>`).join('')}
              <tr><td>Task banks</td><td>${A.STAGES.filter(x => !x.hidden).map(x => esc(x.name) + ' ' + x.bank.length).join(' · ')}</td></tr>
              <tr><td>Breakout</td><td>${A.defaultGroupSizes().map(n => n === 1 ? 'solo' : n === 2 ? 'pair' : 'team of ' + n).join(' + ')} (can be changed)</td></tr>
            </tbody></table>
            <div class="row mt"><button class="btn big pri" data-a="startLesson">▶ Start Lesson</button></div></div>
        </div>
      </div></div>`;
  }
};
A.inp.mode = el => { A.S.settings.mode = el.value; A.save(); A.draw(); if (el.value === 'live' && A.live) A.live.open(); };
A.act.liveOpen = () => A.live && A.live.open();

/* ════════ 1.1 A NEW GAME ════════ */
const NG = L.dialogues.newGame;
R['s1-new'] = {
  steps: () => NG.length,
  render() {
    const shown = sub('s1-new') + 1, act = S().story.activated;
    return `<div class="scene">${A.bg(act ? 'reality-glitch' : 'leo-mia-gaming')}
      ${head(stageKick('s1-new'), 'A New Game', `<button class="btn sm tch" data-a="showAll">Show all lines</button>`)}
      <div class="g2 wide">
        <div class="col">${instr('Read your line aloud when it appears.', '📖')}${A.dialogue('newGame', NG, shown)}</div>
        <div class="col">
          <div class="cast">${castCard('leo')}${castCard('mia')}</div>
          <div class="term" id="term">
            <div class="tt">${esc(L.terminal.title)}</div><div class="ln">${esc(L.terminal.mode)}</div><div class="ln wr">⚠ ${esc(L.terminal.warning)}</div>
            ${act ? L.terminal.error.map((x, i) => `<div class="${i < 2 ? 'er' : 'ln'}">${i < 2 ? '■ ' : '› '}${esc(x)}</div>`).join('') + `<div class="row mt"><button class="btn pri" data-a="goto" data-id="s1-broken">Continue ▶</button>${A.videoBtn('activation')}</div>`
                  : `<button class="btn big mt2" data-a="activate" style="width:100%;border-color:var(--cy);box-shadow:0 0 30px -8px var(--cy)">⏻ ${esc(L.terminal.button)}</button><p class="tiny mt">Leo presses it… or a student does.</p>`}
          </div>
        </div>
      </div></div>`;
  }
};
A.act.activate = () => {
  const s = A.S; if (s.story.activated) return;
  s.story.activated = true; A.save(); A.sfx('glitch');
  document.body.classList.add('glitching');
  const t = A.$('#term');
  if (t) { t.innerHTML += L.terminal.error.map((x, i) => `<div class="${i < 2 ? 'er' : 'ln'}" style="animation:lineIn .3s ${0.25 * i}s both">${i < 2 ? '■ ' : '› '}${esc(x)}</div>`).join(''); }
  setTimeout(() => { document.body.classList.remove('glitching'); }, S().settings.anim ? 1300 : 10);
  setTimeout(() => A.go('s1-broken'), S().settings.anim ? 2200 : 300);
};

/* ════════ 1.2 REALITY IS BROKEN ════════ */
const BR = L.dialogues.broken;
R['s1-broken'] = {
  steps: () => BR.length,
  render() {
    const shown = sub('s1-broken') + 1;
    return `<div class="scene">${A.bg('reality-glitch', 'strong')}
      ${head(stageKick('s1-broken'), 'Reality Is Broken', `<button class="btn sm tch" data-a="showAll">Show all lines</button>`)}
      <div class="g2 wide"><div>${A.dialogue('broken', BR, shown)}</div>
        <div class="col"><div class="term"><div class="er">■ CRITICAL SYSTEM ERROR</div><div class="ln">› Timeline 01 · The Future ……… UNSTABLE</div><div class="ln">› Timeline 02 · Another Reality … UNSTABLE</div><div class="ln">› Timeline 03 · The Broken Past … UNSTABLE</div><div class="ln">› Timeline 04 · Butterfly Effect … UNSTABLE</div><div class="wr cur">EMERGENCY TEAM REQUIRED</div></div>
          ${shown >= BR.length ? `<div class="panel holo c"><div class="kick">Your role</div><div class="h-l mt" style="color:var(--cy)">TIMELINE CONTROLLERS</div><p class="small">Repair four timelines. One decision at a time.</p></div>` : ''}</div>
      </div></div>`;
  }
};

/* ════════ 1.3 WARM-UP ════════ */
R['s1-warm'] = {
  steps: () => 2,
  render() {
    const st = sub('s1-warm');
    return `<div class="scene">${A.bg('reality-glitch', 'soft')}
      ${head(stageKick('s1-warm'), 'Warm-up: What If...?')}
      ${steps('s1-warm', ['What if...?', 'Transition'])}
      ${st === 0 ? `<div class="g2 wide"><div class="col">${instr('Imagine the situation. Give a quick answer and explain your choice.', '💭')}
          ${A.turnPanel({ st: 'warmup', key: 'warm', team: E().target('warmup') === 0 ? [L.warmup[0]] : [] })}</div>
        <div class="panel tight"><div class="kick">Follow-up questions</div><ul class="disc">${['Why?', 'Would that be fun or dangerous?', 'Would anyone choose something different?', 'What would happen next?'].map(q => `<li>${esc(q)}</li>`).join('')}</ul>
          <div class="kick mt2">Sentence starters</div><div class="col mt"><span class="starter">If I could…, I would…</span><span class="starter">If I had…, I would…</span><span class="starter">That would be fun / dangerous because…</span></div></div></div>`
      : transition('toInventory', L.dialogues.toInventory, 's2-inv', 'RESTORE INVENTORY →')}</div>`;
  }
};

/* ════════ 2.1 CORRUPTED INVENTORY ════════ */
const modOk = id => !!(S().story.modules[id] || E().isDone('vocab', id) || (S().ui.teamDone && S().ui.teamDone['vocab:' + id]));
const modsHTML = (clickable) => `<div class="mods">${L.modules.map(m => { const ok = modOk(m.task); const words = L.vocab.filter(v => v.card === m.id).map(v => v.w);
  return `<button class="mod ${ok ? 'ok' : ''}" style="--c:${m.color}" ${clickable ? `data-a="modOpen" data-id="${m.task}"` : 'data-a="goto" data-id="s2-repair"'} aria-label="${esc(m.name)} — ${ok ? 'restored' : 'locked'}">
    <div class="ic">${m.icon}</div><div class="nm">${esc(m.name)}</div><div class="st">${ok ? '✓ RESTORED' : '■ LOCKED'}</div>${ok ? `<div class="wds">${words.map(esc).join(' · ')}</div>` : ''}</button>`; }).join('')}</div>`;
R['s2-inv'] = {
  render() {
    const n = L.modules.filter(m => modOk(m.task)).length;
    return `<div class="scene">${A.bg('corrupted-inventory', 'strong')}
      ${head(stageKick('s2-inv'), 'Corrupted Inventory', `<span class="chip ${n === 5 ? 'ok' : 'warnc'}">${n}/5 modules restored</span>`)}
      ${instr('Five equipment modules are locked. Repair each one with the right gaming words.', '🎒')}
      <div class="mt2">${modsHTML(false)}</div>
      <div class="row mt2"><button class="btn" data-a="vocab">📖 Vocabulary Bank</button>${goBtn('s2-repair', 'REPAIR THE INVENTORY →')}</div></div>`;
  }
};
/* ════════ 2.2 REPAIR THE INVENTORY ════════ */
R['s2-repair'] = {
  steps: () => 2,
  render() {
    const st = sub('s2-repair'), vt = S().ui.vTeam;
    const free = vt && !assignedAnywhere('vocab', vt) ? [E().task('vocab', vt)] : [];
    const n = L.modules.filter(m => modOk(m.task)).length;
    return `<div class="scene">${A.bg('corrupted-inventory', 'soft')}
      ${head(stageKick('s2-repair'), 'Repair the Inventory', `<span class="chip ${n === 5 ? 'ok' : 'warnc'}">${n}/5 modules</span>`)}
      ${steps('s2-repair', ['Repair', 'Transition'])}
      ${st === 0 ? `${instr('Read your card. Match the words to the clues.', '🛠')}
        <div class="mt">${modsHTML(true)}</div><p class="tiny tch">Click a module that nobody has as a task to open it as a team card.</p>
        <div class="mt2">${A.turnPanel({ st: 'vocab', key: 'vocab', team: free })}</div>`
      : transition('toLogs', L.dialogues.toLogs, 's3-files', 'OPEN SYSTEM LOGS →')}</div>`;
  }
};
A.act.modOpen = el => {
  const id = el.dataset.id;
  const owner = E().all().find(s => E().listOf('vocab', s.id).includes(id));
  if (owner && !E().isDone('vocab', id)) { E().setCurrent('vocab', 'vocab', owner.id, id); A.draw(); return; }
  if (owner) { A.toast('Already repaired by ' + owner.name); return; }
  A.S.ui.vTeam = id; A.save(); A.draw();
};
A.onTaskDone = (st, id) => {
  if (st === 'vocab' && /^V0[1-5]$/.test(id)) { A.S.story.modules[id] = 1; A.save(); A.flash('MODULE RESTORED · ' + L.modules[+id[2] - 1].name, L.modules[+id[2] - 1].color); A.sfx('unlock'); }
};
const _teamDone = A.act.teamDone; A.act.teamDone = el => { _teamDone(el); if (el.dataset.st === 'vocab') A.onTaskDone('vocab', el.dataset.id); };

/* ════════ 3.0 RECOVERED MESSAGES ════════ */
/* читання вголос: усі сегменти логів по колу між активними учнями */
A.segReader = (li, si) => { const act = E().active(); if (!act.length) return null; let n = 0; for (let i = 0; i < li; i++) n += L.logs[i].seg.length; return act[(n + si) % act.length]; };
const senderName = f => L.cast[f].name;
R['s3-files'] = {
  render() {
    return `<div class="scene">${A.bg('recovered-system-logs', 'strong')}
      ${head(stageKick('s3-files'), 'Recovered Messages')}
      ${instr('Open your system log. Read it aloud. Answer the question and discover what happened.', '📂')}
      <div class="files mt2">${L.logs.map((g, i) => `<button class="file ${S().reading.read[g.id] ? 'read' : ''}" data-a="goto" data-id="s3-log${i + 1}">
        <span class="tiny">FILE · RECOVERED</span><span class="no">LOG ${g.no}</span><b style="font-family:var(--bd)">${esc(g.title)}</b><span class="tiny">From: ${esc(senderName(g.from))}</span>
        <span class="tiny">📖 ${[...new Set(g.seg.map((_, si) => (A.segReader(i, si) || {}).name))].map(esc).join(', ')}</span>${S().reading.read[g.id] ? '<span class="chip ok" style="align-self:flex-start">✓ read</span>' : ''}</button>`).join('')}</div>
      <p class="small mt">Reading parts are shared automatically between ${E().active().length} active student${E().active().length > 1 ? 's' : ''}. Nothing is removed when the group is small.</p></div>`;
  }
};
/* ════════ 3.1–3.5 LOGS ════════ */
L.logs.forEach((g, li) => {
  const id = 's3-log' + (li + 1);
  R[id] = {
    render() {
      const key = 'log-' + g.id;
      const primary = L.readingBank.find(t => t.log === g.id && t.pin);
      const team = teamIfFree('reading', primary.id);
      const panel = A.turnPanel({ st: 'reading', key, filter: t => t.log === g.id, team });
      const curT = (S().eng.cur[key] && E().task('reading', S().eng.cur[key].tid)) || (team[0]) || primary;
      const evOn = !!S().reading.ev[g.id];
      const mark = txt => { let h = esc(txt); if (evOn && curT && curT.ev) curT.ev.forEach(ev => { const e = esc(ev); const i = h.toLowerCase().indexOf(e.toLowerCase()); if (i >= 0) h = h.slice(0, i) + '<mark>' + h.slice(i, i + e.length) + '</mark>' + h.slice(i + e.length); }); return h; };
      const m = E().target('reading'), rr = A.turn ? E().doneOf('reading', A.turn.sid).length + 1 : 0;
      return `<div class="scene">${A.bg('recovered-system-logs', 'soft')}
        ${head(stageKick(id), `LOG ${g.no} — ${esc(g.title)}`, `<span class="chip">From: ${esc(senderName(g.from))}</span>${m ? `<span class="chip">Reading round ${Math.min(m, rr || 1)}/${m}</span>` : ''}`)}
        <div class="g2">
          <div class="term"><div class="tt">› OPEN FILE LOG_${g.no}.txt</div>
            <div class="logtxt mt">${g.seg.map((sg, si) => { const r = A.segReader(li, si); return `<div class="seg">${r ? `<span class="reader">📖 ${esc(r.name)}</span>` : ''}${mark(sg)}</div>`; }).join('')}</div>
            <div class="row mt">
              <button class="btn sm ${S().reading.read[g.id] ? 'ok' : ''}" data-a="logRead" data-l="${g.id}">${S().reading.read[g.id] ? '✓ Read' : 'Mark as Read'}</button>
              <button class="btn sm ${evOn ? 'on' : ''} tch" data-a="logEv" data-l="${g.id}">🔦 Highlight Evidence</button>
              <span class="grow"></span>
              ${li > 0 ? `<button class="btn sm ghost" data-a="goto" data-id="s3-log${li}">◀ Previous Log</button>` : ''}
              ${li < 4 ? `<button class="btn sm ghost" data-a="goto" data-id="s3-log${li + 2}">Next Log ▶</button>` : `<button class="btn sm ghost" data-a="goto" data-id="s3-disc">Discovery ▶</button>`}
            </div></div>
          <div class="col">${panel}</div>
        </div></div>`;
    }
  };
});
A.act.logRead = el => { const r = A.S.reading.read; r[el.dataset.l] = !r[el.dataset.l]; A.save(); A.draw(); };
A.act.logEv = el => { const r = A.S.reading.ev; r[el.dataset.l] = !r[el.dataset.l]; A.save(); A.draw(); };

/* ════════ 3.6 READING DISCOVERY ════════ */
R['s3-disc'] = {
  steps: () => 3,
  render() {
    const st = sub('s3-disc'), D = L.discovery;
    return `<div class="scene">${A.bg('recovered-system-logs', 'soft')}
      ${head(stageKick('s3-disc'), 'Reading Discovery')}
      ${steps('s3-disc', ['Notice', 'Discover', 'Transition'])}
      ${st < 2 ? `<div class="g2"><div class="panel"><div class="kick">Highlighted in the logs</div><ul class="disc" style="list-style:none;padding:0">${D.lines.map(x => `<li>› ${esc(x.t).replace(esc(x.mark), `<b>${esc(x.mark)}</b>`)} <span class="tiny">LOG ${x.log.slice(1).padStart(2, '0')}</span></li>`).join('')}</ul></div>
        <div class="col">${st >= 1 ? `<div class="instr"><span class="ic">❓</span><span>${esc(D.q)}</span></div>
          ${S().ui.discRev ? `<div class="reveal"><div class="ans">${esc(D.a)}</div></div>` : `<button class="btn tch" data-a="discRev">👁 Reveal after the students’ ideas</button>`}` : `<p class="lead">Read the five sentences. Look at the words in bold.</p>`}</div></div>`
      : transition('toSimulator', L.dialogues.toSimulator, 's4-control', 'ENTER THE SIMULATOR →')}</div>`;
  }
};
A.act.discRev = () => { A.S.ui.discRev = true; A.save(); A.draw(); };

/* ════════ 4.1 TIMELINE CONTROL CENTER ════════ */
const CT = L.dialogues.control;
R['s4-control'] = {
  steps: () => CT.length,
  render() {
    return `<div class="scene">${A.bg('timeline-control-center', 'strong')}
      ${head(stageKick('s4-control'), 'Timeline Control Center', A.videoBtn('timelines'))}
      <div class="g2"><div>${A.dialogue('control', CT, sub('s4-control') + 1)}</div><div class="info">Each portal opens a short Grammar Discovery. Colours always come with a label.</div></div>
      <div class="portals mt2">${['F', 'S', 'T', 'M'].map((k, i) => { const t = L.timelines[k]; return `<button class="portal ${S().visited['s4-' + k] ? 'done' : ''}" style="--c:${t.color}" data-a="goto" data-id="s4-${k}">${A.pic(t.img, t.name)}
        <span class="ring">${S().visited['s4-' + k] ? '✓' : t.icon}</span><span class="inf"><span class="tiny">TIMELINE 0${i + 1}</span><div class="nm">${esc(t.name.toUpperCase())}</div>${A.tl(k, true)}</span></button>`; }).join('')}</div></div>`;
  }
};

/* ════════ 4.2–4.5 GRAMMAR DISCOVERY ════════ */
['F', 'S', 'T', 'M'].forEach((k, i) => {
  const id = 's4-' + k, G = L.grammar[k], T = L.timelines[k];
  const chk = G.check;
  A.extra['qc:QC' + k] = chk.kind === 'mcq' ? { id: 'QC' + k, f: 'mcq', q: chk.q, o: chk.o, a: chk.a, why: chk.why, k }
    : chk.kind === 'gap' ? { id: 'QC' + k, f: 'gap', q: chk.q, gaps: [chk.accept], full: chk.q.replace(/___ \([^)]*\)/, chk.best), why: chk.why, k }
    : { id: 'QC' + k, f: 'fix', q: chk.q, s: chk.s, wrong: chk.wrong, fixed: chk.fixed, why: chk.why, k };
  const names = ['Example', 'Questions', 'Rule', G.expr ? 'Expressions' : 'Examples', 'Quick Check'];
  R[id] = {
    steps: () => 5,
    render() {
      const st = sub(id), cq = S().ui.ccq && S().ui.ccq[k] || 0, ex = G.example;
      const exHTML = esc(ex).replace(esc(G.hl[0]), `<span class="a">${esc(G.hl[0])}</span>`).replace(esc(G.hl[1]), `<span class="b">${esc(G.hl[1])}</span>`);
      let main = '';
      if (st === 0) main = `<div class="ex" style="--c:${T.color}">${exHTML}</div>
        <div class="diag"><div class="p" style="background:color-mix(in srgb,${T.color} 22%,transparent)"><small>Condition</small>${esc(G.diagram[0])}</div><div class="arrow">→</div><div class="p" style="background:rgba(255,255,255,.04)"><small>Result</small>${esc(G.diagram[1])}</div></div>
        ${k === 'T' ? `<div class="info">The simulator replays the moment when Leo ignored the warning.</div>` : ''}`;
      if (st === 1) main = `<div class="ex" style="--c:${T.color};font-size:1.2rem">${exHTML}</div><div class="ccq mt" style="--c:${T.color}">${G.ccq.map((q, j) => `<div class="cq"><span class="tiny">${j + 1}</span><b>${esc(q[0])}</b><span class="a">${j < cq ? esc(q[1]) : `<button class="btn xs" data-a="ccq" data-k="${k}">Reveal</button>`}</span></div>`).join('')}</div>`;
      if (st === 2) main = `<div class="rule" style="--c:${T.color}"><div class="nm">${esc(G.rule.name)}</div><p class="lead mt">${esc(G.rule.use)}</p>
          <div class="formula"><span class="f">${esc(G.rule.cond)}</span><span>→</span><span class="f">${esc(G.rule.res)}</span></div></div><p class="small mt">${esc(G.note)}</p>`;
      if (st === 3) main = G.expr ? `<div class="expr">${G.expr.map((x, j) => { const open = S().ui.open['ex' + k + j]; return `<div class="exb"><button data-a="exOpen" data-k="ex${k}${j}" aria-expanded="${!!open}"><span style="color:${T.color}">◆</span>${esc(x.n)}<span class="tiny" style="margin-left:auto">${open ? '−' : '+'}</span></button>${open ? `<div class="body"><div class="m">${esc(x.m)}</div><div class="mt"><b>${esc(x.ex)}</b></div>${x.reply ? `<div class="small mt">Possible response: <i>${esc(x.reply)}</i></div>` : ''}<div class="tiny mt tch">🇺🇦 ${esc(x.ua)}</div></div>` : ''}</div>`; }).join('')}</div>${G.note && k === 'F' ? `<p class="small mt">${esc(G.note)}</p>` : ''}`
        : `<div class="col">${G.examples.map(x => `<div class="ex" style="--c:${T.color};font-size:1.15rem">${esc(x)}</div>`).join('')}</div>`;
      if (st === 4) main = `${A.taskCard({ st: 'qc', t: A.extra['qc:QC' + k], team: true, key: 'qc' + k, label: 'Optional Quick Check' })}`;
      return `<div class="scene">${A.bg(T.img)}
        ${head(`Stage 4 · Timeline 0${i + 1}`, esc(T.name), A.tl(k))}
        ${steps(id, names, T.color)}
        <div class="g2 wide"><div>${main}</div>
          <div class="col"><div class="portal-card" style="--c:${T.color}">${A.pic(T.img, T.name)}<div class="lb"><span class="tiny">TIMELINE 0${i + 1}</span><div class="h-s">${esc(T.name.toUpperCase())}</div></div></div>
            <div class="panel tight"><div class="kick">${esc(T.cond)}</div>${st >= 2 ? `<div class="formula" style="font-size:.95rem"><span class="f">${esc(G.rule.cond)}</span><span>→</span><span class="f">${esc(G.rule.res)}</span></div>` : '<p class="small mt">Discover the rule from the example first.</p>'}
            <p class="small mt">${esc(G.diagram[0])} → ${esc(G.diagram[1])}</p><button class="btn sm mt" data-a="cheat">📘 Cheat Sheet</button></div></div></div></div>`;
    }
  };
});
A.act.ccq = el => { const k = el.dataset.k; A.S.ui.ccq = A.S.ui.ccq || {}; A.S.ui.ccq[k] = (A.S.ui.ccq[k] || 0) + 1; A.save(); A.draw(); };
A.act.exOpen = el => { const k = el.dataset.k; A.S.ui.open[k] = !A.S.ui.open[k]; A.save(); A.draw(); };

/* ════════ 4.6 CHEAT SHEET ════════ */
R['s4-cheat'] = {
  steps: () => 2,
  render() {
    return `<div class="scene">${A.bg('timeline-control-center', 'soft')}
      ${head(stageKick('s4-cheat'), 'Conditional Cheat Sheet')}
      ${steps('s4-cheat', ['Cheat Sheet', 'Transition'])}
      ${sub('s4-cheat') === 0 ? `<div class="panel">${A.cheatHTML(true)}</div>` : transition('toRestoration', L.dialogues.toRestoration, 's5-control', 'START RESTORATION →')}</div>`;
  }
};

/* ════════ 5.1 MISSION CONTROL ════════ */
const missionProgress = no => {
  const m = L.missions[no - 1]; if (S().story.restored[m.k === 'X' ? 'X' : m.k]) return 100;
  let tot = 0, dn = 0; ['grammar', 'speaking'].forEach(st => E().active().forEach(s => E().listOf(st, s.id).forEach(id => { const t = E().task(st, id); if (t && t.m === no) { tot++; if (E().isDone(st, id)) dn++; } })));
  return tot ? Math.round(dn / tot * 90) : 0;
};
R['s5-control'] = {
  render() {
    const rs = S().story.restored;
    return `<div class="scene">${A.bg('timeline-control-center', 'soft')}
      ${head(stageKick('s5-control'), 'Timeline Repair Missions', `<button class="btn sm" data-a="cheat">📘 Cheat Sheet</button>`)}
      <div class="mc">${['F', 'S', 'T', 'M'].map((k, i) => { const t = L.timelines[k], p = missionProgress(i + 1); return `<button class="tlcard ${rs[k] ? 'ok' : ''}" style="--c:${t.color};cursor:pointer;color:inherit;font:inherit" data-a="goto" data-id="s5-m${i + 1}">
          <div class="tiny">MISSION 0${i + 1}</div><div class="ringp" style="--p:${p}%"><span>${rs[k] ? '✓' : p + '%'}</span></div><div class="h-s">${esc(t.name)}</div>${A.tl(k, true)}<div class="small mt">${esc(L.missions[i].title)}</div>
          <div class="tiny mt">${rs[k] ? 'RESTORED' : 'UNSTABLE'}</div></button>`; }).join('')}
        <button class="keycard ${rs.X ? 'ok' : ''}" style="cursor:pointer;color:inherit;font:inherit" data-a="goto" data-id="s5-m5"><div class="tiny">MISSION 05 · NOT A TIMELINE</div><div class="k">🔑</div><div class="h-s">Final Access Key</div><div class="small">${esc(L.missions[4].title)}</div><div class="tiny mt">${rs.X ? 'UNLOCKED' : 'LOCKED'}</div></button></div>
      <div class="info mt2">Each mission: story → grammar task → speaking challenge → (decision) → restore. Extra tasks from the multipliers appear inside the matching timeline as short repair challenges.</div>
      <div class="row mt2">${goBtn('s5-m1', 'MISSION 01 →')}</div></div>`;
  }
};

/* ════════ 5.2–5.6 MISSIONS ════════ */
const MSTEPS = { 1: ['Story', 'Grammar', 'Speaking', 'Decision', 'Restore'], 2: ['Story', 'Grammar', 'Speaking', 'Restore'], 3: ['Story', 'Grammar', 'Speaking', 'Restore'], 4: ['Story', 'Grammar', 'Speaking', 'Restore'], 5: ['Story', 'Grammar', 'The Deal', 'Restore'] };
L.missions.forEach(M => {
  const id = 's5-m' + M.no, color = M.k === 'X' ? '#F5B942' : L.timelines[M.k].color, rk = M.k === 'X' ? 'X' : M.k;
  const names = MSTEPS[M.no];
  R[id] = {
    steps: () => names.length,
    render() {
      const st = sub(id), name = names[st];
      let main = '';
      const combinedWith = c => { const sp = E().pendingOf('speaking', c.sid).concat(E().doneOf('speaking', c.sid)).map(x => E().task('speaking', x)).filter(Boolean); return sp.some(x => x.m === M.no); };
      if (name === 'Story') {
        main = `<div class="info">${esc(M.scene)}</div>${M.story ? `<p class="lead mt">${esc(M.story)}</p>` : ''}
          ${M.split ? `<div class="split mt">${M.split.map((h, j) => `<div class="half">${A.pic(j ? 'reality-glitch' : 'leo-mia-gaming', h.h)}<div class="lb"><div class="kick">${esc(h.h)}</div><b>${esc(h.t)}</b></div></div>`).join('')}</div>` : ''}
          ${M.lines ? `<div class="mt">${A.dialogue('m' + M.no, M.lines, M.lines.length)}</div>` : ''}`;
      }
      if (name === 'Grammar') {
        main = `${instr(M.no === 3 ? 'Find the mistake and correct it.' : M.no === 5 ? 'Choose the expression.' : 'Complete the sentence.', '🛠')}<div class="mt">${A.turnPanel({ st: 'grammar', key: 'g-m' + M.no, filter: t => t.m === M.no, team: teamIfFree('grammar', M.grammarPin), combinedWith })}</div>`;
      }
      if (name === 'Speaking') {
        let extra = '';
        if (M.no === 2) { const ab = S().story.ability; extra = `<div class="kick mt2">Choose one ability</div><div class="ab mt">${M.abilities.map(a => `<button class="abc ${ab === a.id ? 'sel' : ''}" data-a="ability" data-v="${a.id}" aria-pressed="${ab === a.id}"><div class="ic">${a.ic}</div><div class="h-s mt">${esc(a.n)}</div></button>`).join('')}</div>
          ${ab ? `<div class="starter mt">💬 ${esc(M.abilities.find(a => a.id === ab).starter)}</div><p class="small mt">Peer question: <i>${esc(M.peer)}</i></p>` : ''}${A.live ? A.live.tally('ability') : ''}`; }
        if (M.no === 3) extra = `<div class="panel tight mt2"><div class="kick">Suggested actions</div><div class="row mt">${['Team up with other players.', 'Communicate with teammates.', 'Practise more.', 'Use a better strategy.'].map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></div>`;
        main = `${instr(M.no === 2 ? 'Choose one ability and explain how you would use it.' : M.no === 3 ? 'What else could Leo have done differently?' : M.no === 4 ? 'Choose one past event and imagine a different present.' : 'What other rule should our team follow?', '🗣')}
          <div class="mt">${A.turnPanel({ st: 'speaking', key: 's-m' + M.no, filter: t => t.m === M.no, team: teamIfFree('speaking', M.speakPin) })}</div>${extra}`;
      }
      if (name === 'Decision') main = decisionHTML(M);
      if (name === 'The Deal') main = dealHTML(M);
      if (name === 'Restore') {
        const ok = S().story.restored[rk];
        main = `<div class="c" style="padding:1rem 0">${ok ? `<div class="banner" style="--c:${color}">✦ ${esc(M.done)}</div>` : `<button class="btn big" style="border-color:${color};box-shadow:0 0 40px -10px ${color}" data-a="restore" data-k="${rk}" data-t="${esc(M.done)}" data-c="${color}">${M.key ? '🔑 UNLOCK THE FINAL ACCESS KEY' : '⟲ RESTORE THE TIMELINE'}</button>`}</div>
          ${ok && M.after ? `<div class="mt">${A.dialogue(M.no === 5 ? 'm5after' : 'm' + M.no + 'after', M.after, M.after.length)}</div>` : ''}
          ${ok ? `<div class="row mt2">${M.no < 5 ? goBtn('s5-m' + (M.no + 1), 'MISSION 0' + (M.no + 1) + ' →') : goBtn('s6-save', 'OPEN LAST SAVE POINT →', 'gold')}</div>` : `<p class="small c">Restoring does not depend on perfect answers — the team decides when the mission is complete.</p>`}`;
      }
      return `<div class="scene">${A.bg(M.img)}
        ${head(`Stage 5 · Mission 0${M.no}`, esc(M.title), A.tl(M.k))}
        ${steps(id, names, color)}
        <div class="g2 wide"><div>${main}</div>
          <div class="col"><div class="panel tight"><div class="kick">${M.k === 'X' ? 'Final access key' : esc(L.timelines[M.k].cond)}</div>
            ${M.k !== 'X' ? `<div class="formula" style="font-size:.95rem"><span class="f">${esc(L.grammar[M.k].rule.cond)}</span><span>→</span><span class="f">${esc(L.grammar[M.k].rule.res)}</span></div>` : '<p class="small mt">as long as · provided that · on condition that · even if</p>'}
            <button class="btn sm mt" data-a="cheat">📘 Cheat Sheet</button></div>
            ${missionStatus(M)}</div></div></div>`;
    }
  };
});
function missionStatus(M) {
  const s = S().story; const bits = [];
  if (M.no === 1 && s.portal) bits.push(`Mode: <b>${esc(L.missions[0].decision.opts.find(o => o.id === s.portal).res.split('.')[0])}</b>${s.leader ? ' · leader: ' + esc(E().nameOf(s.leader)) : ''}`);
  if (M.no >= 2 && s.ability) bits.push(`Ability: <b>${esc(L.missions[1].abilities.find(a => a.id === s.ability).n)}</b>`);
  if (M.no === 5 && s.deal) bits.push(`Deal: <b>${s.deal === 'accept' ? 'accepted' : s.counterOk ? 'counteroffer accepted' : 'negotiating'}</b>`);
  return bits.length ? `<div class="panel tight"><div class="kick">Story state</div>${bits.map(b => `<div class="small mt">${b}</div>`).join('')}</div>` : '';
}
function decisionHTML(M) {
  const D = M.decision, v = S().story.portal;
  return `<div class="instr"><span class="ic">🗳</span><span>${esc(D.q)}</span></div><div class="decis mt">${D.opts.map(o => `<button class="opt ${v === o.id ? 'sel' : ''}" data-a="portal" data-v="${o.id}" aria-pressed="${v === o.id}"><span class="lt">${o.id}</span>${esc(o.t)}</button>`).join('')}</div>
    ${v ? `<div class="reveal"><div class="ans">${esc(D.opts.find(o => o.id === v).res)}</div>
      ${v === 'C' ? `<div class="row mt"><span class="dice ${S().ui.rolling ? 'roll' : ''}" aria-live="polite">${S().ui.die || '?'}</span><button class="btn" data-a="rollLeader">🎲 Roll the dice</button>${S().story.leader ? `<span class="h-s">Leader: ${esc(E().nameOf(S().story.leader))}</span>` : ''}</div>` : ''}
      ${v === 'B' ? `<label class="row mt small">Leader <select data-in="leader" style="width:auto">${['<option value="">— choose —</option>'].concat(E().active().map(s => `<option value="${s.id}" ${S().story.leader === s.id ? 'selected' : ''}>${esc(s.name)}</option>`)).join('')}</select></label>` : ''}
      <p class="small mt">All paths continue the story.</p></div>` : ''}${A.live ? A.live.tally('portal') : ''}`;
}
function dealHTML(M) {
  const s = S().story, ab = s.ability ? L.missions[1].abilities.find(a => a.id === s.ability) : null;
  const token = ab && E().target('speaking') > 0 ? ab.n : 'a virtual power token';
  const spk = A.turnPanel({ st: 'speaking', key: 's-m5', filter: t => t.m === 5, team: teamIfFree('speaking', M.speakPin) });
  return `<div class="instr"><span class="ic">⚖</span><span>The system asks the players to give up their virtual powers (${esc(token)}).</span></div>
    <div class="row mt"><button class="btn big ${s.deal === 'accept' ? 'ok' : ''}" data-a="deal" data-v="accept">ACCEPT THE DEAL</button><button class="btn big ${s.deal === 'refuse' ? 'bad' : ''}" data-a="deal" data-v="refuse">REFUSE THE DEAL</button></div>
    ${A.live ? A.live.tally('deal') : ''}
    ${s.deal === 'accept' ? `<div class="panel tight mt"><b>Explain your decision.</b><div class="starter">💬 I will accept as long as...</div></div>` : ''}
    ${s.deal === 'refuse' ? `<div class="panel tight mt"><b>Negotiate a different deal.</b><div class="col mt"><span class="starter">💬 Even if we lose our powers,...</span><span class="starter">💬 We can give up our powers on condition that...</span></div>
      <label class="small mt" style="display:block">The team’s counteroffer (optional, teacher types)<input type="text" data-in="counter" value="${esc(s.counter)}" maxlength="140" placeholder="We can give up our powers on condition that…"></label>
      <div class="row mt tch">${s.counterOk ? '<span class="chip ok">✓ The simulation accepts the new deal.</span>' : '<button class="btn sm ok" data-a="counterOk">✓ Confirm the counteroffer</button>'}</div></div>` : ''}
    <div class="mt">${spk}</div>`;
}
Object.assign(A.act, {
  portal: el => { A.S.story.portal = el.dataset.v; if (el.dataset.v === 'A') A.S.story.leader = null; A.save(); A.draw(); },
  rollLeader: () => { const act = E().active(); if (!act.length) return; const s = A.S; s.ui.rolling = true; A.sfx('dice'); const pick = act[Math.floor(Math.random() * act.length)]; s.ui.die = Math.floor(Math.random() * 6) + 1; s.story.leader = pick.id; A.save(); A.draw(); setTimeout(() => { s.ui.rolling = false; A.save(); }, 900); },
  ability: el => { A.S.story.ability = el.dataset.v; A.save(); A.sfx('tick'); A.draw(); },
  deal: el => { A.S.story.deal = el.dataset.v; if (el.dataset.v === 'accept') A.S.story.counterOk = false; A.save(); A.draw(); },
  counterOk: () => { A.S.story.counterOk = true; A.save(); A.toast('The simulation accepts the new deal.'); A.draw(); },
  restore: el => { A.S.story.restored[el.dataset.k] = true; A.save(); A.sfx('unlock'); A.flash(el.dataset.t, el.dataset.c); A.draw(); if (A.live && A.live.publish) A.live.publish(); }
});
Object.assign(A.inp, { leader: el => { A.S.story.leader = el.value || null; A.save(); }, counter: el => { A.S.story.counter = el.value; A.save(); } });

/* ════════ 6.1 ONE LAST DECISION ════════ */
const SP = L.dialogues.savePoint;
R['s6-save'] = {
  steps: () => SP.length + 1,
  render() {
    const st = sub('s6-save');
    return `<div class="scene">${A.bg('last-save-point', 'strong')}
      ${head(stageKick('s6-save'), 'One Last Decision', `${A.videoBtn('savepoint')}<button class="btn sm tch" data-a="showAll">Show all</button>`)}
      ${st < SP.length ? `<div class="g2 wide"><div>${A.dialogue('savePoint', SP, st + 1)}</div><div class="term"><div class="tt" style="color:var(--gold2)">FINAL SAVE POINT</div><div class="ln">Timelines: 4/4 restored</div><div class="ln">Access key: ${S().story.restored.X ? 'accepted' : 'pending'}</div><div class="wr cur">PLAYER APPROVAL REQUIRED</div></div></div>`
      : `<div class="choose2"><div class="bigcard gold">${A.pic('ending-original', 'Original world')}<div class="inf"><div class="t">RESTORE</div><p class="lead">Return to your original world.</p></div></div>
          <div class="bigcard cyan">${A.pic('world-custom', 'A new world')}<div class="inf"><div class="t">REWRITE</div><p class="lead">Create a completely new reality.</p></div></div></div>
        <div class="mt2">${A.dialogue('savePoint', [{ who: 'system', t: 'Before making your final decision, create and present your alternative realities.' }], 1)}</div>
        <div class="row mt2">${goBtn('s7-brief', 'ENTER REALITY BUILDER →')}</div>`}</div>`;
  }
};

/* ════════ 8.1 ENDING ════════ */
R['s8-ending'] = {
  steps: () => { const e = endingKind(); return e ? L.dialogues[e === 'A' ? 'endingA' : 'endingB'].length : 1; },
  render() {
    const kind = endingKind(), fin = S().story.final;
    if (!kind) return `<div class="scene">${A.bg('last-save-point')}${head(stageKick('s8-ending'), 'Reality Restored')}
      <div class="panel"><p class="lead">The final vote is not confirmed yet.</p><div class="row mt"><button class="btn pri" data-a="goto" data-id="s7-vote">Go to the vote</button>
      <span class="tch row"><button class="btn" data-a="endPrev" data-v="A">Preview Ending A</button><button class="btn" data-a="endPrev" data-v="B">Preview Ending B</button></span></div></div></div>`;
    const lines = L.dialogues[kind === 'A' ? 'endingA' : 'endingB'];
    const world = fin && fin.world ? L.worlds.find(w => w.id === fin.world) : null;
    const bgKey = kind === 'A' ? 'ending-original' : 'ending-new-reality';
    return `<div class="scene">${A.bg(bgKey, 'strong')}
      ${head(stageKick('s8-ending'), kind === 'A' ? 'Ending A — Back to Normal' : 'Ending B — A New Beginning', `${!fin ? '<span class="chip warnc tch">Preview — vote not confirmed</span>' : ''}<button class="btn sm tch" data-a="showAll">Show all</button>`)}
      ${kind === 'B' ? `<div class="panel holo tight mb"><div class="kick">The new reality</div><div class="h-l" style="color:var(--cy)">${esc((fin && fin.name) || 'Our New World')}</div>${world ? `<span class="chip">${world.ic} ${esc(world.n)}</span>` : ''}</div>` : ''}
      <div class="g2 wide"><div>${A.dialogue(kind === 'A' ? 'endingA' : 'endingB', lines, sub('s8-ending') + 1)}</div>
        <div>${kind === 'B' && world ? `<div class="bigcard cyan">${A.pic(world.img, world.n)}<div class="inf"><div class="t" style="font-size:1.4rem">${esc((fin && fin.name) || world.n)}</div></div></div>` : `<div class="term"><div class="tt">SYSTEM</div><div class="ln">${kind === 'A' ? 'Original reality successfully restored.' : 'New reality successfully generated.'}</div><div class="wr cur">${kind === 'A' ? 'MISSION COMPLETE' : 'NEW ADVENTURE UNLOCKED'}</div></div>`}
        ${sub('s8-ending') >= lines.length - 1 ? `<div class="row mt2">${goBtn('s8-achieve', 'ACHIEVEMENT →', 'gold')}</div>` : ''}</div></div></div>`;
  }
};
function endingKind() { const f = S().story.final; if (f) return f.id === 'original' ? 'A' : 'B'; return S().endingPreview || null; }
A.act.endPrev = el => { A.S.endingPreview = el.dataset.v; A.S.ui.sub['s8-ending'] = 0; A.save(); A.draw(); };

/* ════════ 8.3 ACHIEVEMENT ════════ */
R['s8-achieve'] = {
  render() {
    const s = S().story, done = { future: s.restored.F, alt: s.restored.S, past: s.restored.T, mixed: s.restored.M, final: !!s.final };
    const ok = L.milestones.filter(m => done[m.id]);
    const pct = Math.round(ok.length / L.milestones.length * 100);
    const r = E().results();
    const assigned = A.STAGES.filter(x => !x.hidden).reduce((a, x) => a + E().active().reduce((b, st) => b + Math.max(E().target(x.id), E().doneOf(x.id, st.id).length), 0), 0);
    return `<div class="scene">${A.bg('last-save-point')}
      <div class="ach"><div class="medal">🏆</div><div class="kick">Achievement unlocked</div><h2 class="h-xl" style="font-size:clamp(2.2rem,5vw,4rem)">MASTER OF TIMELINES</h2><div class="h-m mt" style="color:var(--gold2)">MISSION COMPLETE</div>
        <div class="mt2">${ok.length ? ok.map((m, i) => `<div class="mil ok" style="animation-delay:${i * .15}s"><span class="i">✓</span>${esc(m.t)}</div>`).join('') : '<p class="small">No story milestones are completed yet.</p>'}</div>
        <div class="stab mt2">SYSTEM STABILITY: ${pct}%</div>
        <div class="panel tight mt2 tch" style="text-align:left"><div class="kick">Practice (teacher only — separate from the story)</div>
          <p class="small mt">Individual tasks completed: <b>${r.done}</b> of ${assigned} assigned · with help: ${r.help}${A.STAGES.some(x => S().eng.skipStage[x.id]) ? ' · skipped practice is not counted' : ''}</p></div>
        <div class="row mt2" style="justify-content:center">${goBtn('s8-reflect', 'FINAL REFLECTION →')}</div></div></div>`;
  }
};

/* ════════ 8.4 REFLECTION ════════ */
R['s8-reflect'] = {
  render() {
    const rf = S().reflect, out = L.dialogues.outro;
    return `<div class="scene">${A.bg('ending-original', 'soft')}
      ${head(stageKick('s8-reflect'), 'Final Reflection')}
      <div class="g2"><div class="col">${instr('Choose one question and give a short answer.', '💬')}
        <div class="decis">${L.reflection.qs.map((q, i) => `<button class="opt ${rf.q === i ? 'sel' : ''}" data-a="rfQ" data-v="${i}"><span class="lt">${i + 1}</span>${esc(q)}</button>`).join('')}</div>${A.live ? A.live.tally('reflect') : ''}</div>
        <div class="panel"><div class="kick">Now I can… <span class="tiny">(optional)</span></div>
          ${L.reflection.can.map((c, i) => `<div class="row mt" style="justify-content:space-between"><span class="grow">${esc(c)}</span><span class="conf" role="group" aria-label="${esc(c)}">${['😐', '🙂', '😃'].map((e, j) => `<button class="${rf.conf[i] === j ? 'on' : ''}" data-a="rfC" data-i="${i}" data-v="${j}" aria-label="${['Not yet', 'Almost', 'Yes'][j]}">${e}</button>`).join('')}</span></div>`).join('')}</div></div>
      <div class="mt2">${A.dialogue('outro', out, out.length)}</div>
      <div class="row mt2">${goBtn('s9-zone', 'ENTER GAME ZONE →', 'gold')}<a class="btn" href="${esc(L.meta.courseLink)}">← Back to the Advanced Kids platform</a></div></div>`;
  }
};
Object.assign(A.act, {
  rfQ: el => { A.S.reflect.q = +el.dataset.v; A.save(); A.draw(); },
  rfC: el => { A.S.reflect.conf[el.dataset.i] = +el.dataset.v; A.save(); A.draw(); }
});
})();
