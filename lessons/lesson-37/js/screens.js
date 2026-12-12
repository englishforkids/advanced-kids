/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · ЕКРАНИ — Teacher Setup, розділи 1–4, 6.1, 7.1, 9, Review
   (відео/аудіо — media.js, завдання — tasks.js, breakout — breakout.js)
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc;
const S = () => A.S, E = () => A.eng;
const C = who => L.cast[who];
const seen = id => { S().seen = S().seen || {}; if (!S().seen[id]) { S().seen[id] = Date.now(); A.save(); } };

/* ═════════════ спільний чат ═════════════ */
A.chatBox = (lines, step, opt) => {
  opt = opt || {};
  const shown = Math.min(lines.length, step + 1);
  const members = L.chars;
  const last = shown - 1, animate = A.fwd && !A.reduced();
  return `<div class="chat ${opt.cls || ''}" style="${opt.h ? 'height:' + opt.h : ''}">
    <div class="chat-h"><div class="stack">${members.map(w => `<img src="${esc(A.cast(w))}" alt="${esc(C(w).name)}">`).join('')}</div>
      <div class="grow"><b>${esc(L.c2.chatName)}</b><small>● ${esc(L.c2.online)}</small></div>
      ${opt.badge ? `<span class="chip">${esc(opt.badge)}</span>` : ''}</div>
    <div class="chat-b" id="chatB">${lines.slice(0, shown).map((l, i) => {
      const h = A.msg(l, (opt.offset || 0) + i, { me: opt.me });
      return i === last && animate && i > 0 ? h.replace('class="msg', 'class="msg late') + A.typing(l.who).replace('class="typing', 'class="typing tmp') : i === last && A.fwd ? h.replace('class="msg', 'class="msg new') : h;
    }).join('')}${opt.extra || ''}</div>
    ${opt.footer === false ? '' : `<div class="chat-f">
      <button class="btn sm pri" data-a="next" ${shown >= lines.length && !opt.nextAfter ? 'disabled' : ''}>Next message ▸</button>
      <button class="btn sm" data-a="chatAll" data-n="${lines.length - 1}">Show all messages</button>
      <button class="btn sm" data-a="chatReplay">↺ Replay chat</button>
      <button class="btn sm ${S().set.roles ? 'y' : ''}" data-a="chatRoles" aria-pressed="${S().set.roles}">📢 Read by Roles</button>
      <span class="grow"></span><span class="tiny" style="color:rgba(16,24,40,.6)">${shown}/${lines.length}</span></div>`}</div>`;
};
A.act.chatAll = el => { const mod = A.SCR[S().screen]; const n = mod && mod.chatMax ? mod.chatMax() : +el.dataset.n; A.setStep(Math.max(A.step(), n)); };
A.act.chatReplay = () => { A.setStep(0); };
A.act.chatRoles = () => { S().set.roles = !S().set.roles; A.save(); A.draw(); };
A.scrollChat = () => { const b = document.getElementById('chatB'); if (b) b.scrollTop = b.scrollHeight; };

/* ═════════════ 0 · TEACHER SETUP ═════════════ */
A.SCR['setup'] = {
  dark: () => true,
  render() {
    const e = E(), act = e.active(), N = act.length, est = A.estimate(), preset = S().eng.preset;
    const plan = A.teamPlan(N);
    const names = !!S().ui.names;
    const T = (k, l) => `<label class="tg">${esc(l)}<input type="checkbox" data-set="${k}" ${S().set[k] ? 'checked' : ''}><span class="sw"></span></label>`;
    return `<div class="scr top"><div class="setup">
      <div class="card"><div class="kick">Teacher Setup · Smart Task Distribution 2.0</div>
        <h1 class="h-1 mt0">How many students are here today?</h1>
        <div class="row mt"><div class="counter"><button class="btn" data-a="sCount" data-d="-1" aria-label="Minus">−</button><span class="num" aria-live="polite">${N}</span><button class="btn" data-a="sCount" data-d="1" aria-label="Plus">+</button></div>
          <div class="col" style="gap:.4rem"><div class="row"><button class="btn sm ${names ? 'y' : ''}" data-a="sNames">${act.some(s => !s.auto) ? '✎ Edit names' : '＋ Add names'}</button>
            <div class="seg" role="group" aria-label="Student order"><button class="${S().order === 'random' ? 'on' : ''}" data-a="sOrder" data-m="random">🔀 Random order</button><button class="${S().order !== 'random' ? 'on' : ''}" data-a="sOrder" data-m="fixed">Fixed order</button></div></div>
            <div class="tiny">${act.map(s => esc(s.name)).join(' · ')}</div></div></div>
        ${names ? `<div class="names">${act.map((s, i) => `<input type="text" data-name="${s.id}" value="${s.auto ? '' : esc(s.name)}" placeholder="Student ${i + 1}" maxlength="24" aria-label="Name of student ${i + 1}">`).join('')}</div>` : ''}
        <h3 class="mt2">Preset</h3>
        <div class="presets">${[['compact', 'COMPACT', '1 · 1 · 1 · 1'], ['balanced', 'BALANCED', '1 · 2 · 1 · 1 · default'], ['intensive', 'INTENSIVE', '2 · 3 · 2 · 2'], ['custom', 'CUSTOM', 'your multipliers']].map(([k, n, d]) => `<button class="preset ${preset === k ? 'on' : ''}" data-a="sPreset" data-p="${k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
        <h3 class="mt">Tasks per student</h3>
        <div class="mults">${A.STAGES.map(st => { const cap = e.capFor(st.id); return `<div class="mrow"><b>${esc(st.name)}</b>
          <div class="seg" role="group" aria-label="${esc(st.name)} multiplier">${[1, 2, 3].map(m => `<button class="${e.target(st.id) === m ? 'on' : ''}" data-a="sMult" data-st="${st.id}" data-m="${m}" ${m > cap ? 'disabled title="Not enough different tasks in the bank for this group size"' : ''}>×${m}</button>`).join('')}</div>
          <span class="cnt">${N * e.target(st.id)} ${st.id === 'vocab' ? 'tasks' : 'questions'}</span></div>`; }).join('')}</div>
        <p class="tiny mt0">No Grammar or Reading settings — this lesson has neither. Mandatory tasks = N × R.</p>
      </div>
      <div class="col">
        <div class="card"><div class="kick">Live Preview</div>
          <div class="preview mt0">
            <div class="pv"><b>${N}</b><span>students</span></div>
            ${A.STAGES.map(st => `<div class="pv"><b>${est.per[st.id]}</b><span>${esc(st.name)}</span></div>`).join('')}
            <div class="pv tot"><b>${est.total}</b><span>individual tasks</span></div>
            <div class="pv tot"><b>≈ ${est.min}</b><span>min core lesson</span></div>
            <div class="pv" style="grid-column:span 3"><b style="font-size:1.25rem">${plan.length === 1 ? (N === 1 ? 'Solo' : N === 2 ? 'Pair' : 'One team') : plan.join(' + ')}</b><span>breakout teams</span></div></div>
          ${est.min > 31 ? `<div class="warnbox mt">⏱ With these settings the core lesson takes about <b>${est.min} minutes</b> (target 25–30). Fine for an intensive lesson — or choose Compact / Balanced.</div>` : est.min < 24 ? `<div class="okbox mt">Short core lesson — ≈ ${est.min} min. Plenty of time for the Game Zone.</div>` : `<div class="okbox mt">✓ Fits the 25–30 minute core lesson.</div>`}
          <p class="tiny mt0">Plus shared activities (not in N × R): story chat · character voting · Breakout Mission · final reflection. Game Zone: 10–15 min extra.</p></div>
        <details class="card tight" ${S().ui.setOpen ? 'open' : ''} ontoggle="APP.S.ui.setOpen=this.open;APP.save()"><summary class="kick" style="cursor:pointer">Other settings ▾ <span class="tiny" style="text-transform:none;letter-spacing:0">videos ${S().set.openingVideos ? 'on' : 'off'} · sounds ${S().set.sfx ? 'on' : 'off'} · subtitles ${S().set.subtitles ? 'on' : 'off'} · translation ${S().set.ua ? 'visible' : 'hidden'} · answers ${S().set.answers ? 'visible' : 'hidden'} · Focus ${S().set.focus ? 'on' : 'off'}</span></summary><div class="toggles mt0">${T('openingVideos', 'Opening Videos')}${T('finalVideo', 'Final Video')}${T('sfx', 'Sound Effects')}${T('subtitles', 'Subtitles')}${T('anim', 'Story Animations')}${T('autoRotate', 'Automatic Student Rotation')}${T('ua', 'Ukrainian Translation visible')}${T('notes', 'Teacher Notes visible')}${T('answers', 'Correct Answers visible')}${T('focus', 'Start in Focus Mode')}</div>
          </details><div class="card tight row"><span class="sup grow">Live Student Mode — <b>optional</b> (students join from their devices)</span><button class="btn sm" data-a="live">📡 Set up</button></div>
        <button class="btn pri big cta" data-a="startSat" style="width:100%">START SATURDAY ☀️</button>
      </div></div></div>`;
  },
  after() {
    document.querySelectorAll('[data-name]').forEach(i => { i.onchange = () => { E().rename(i.dataset.name, i.value); A.save(); const t = document.querySelector('.setup .tiny'); if (t) t.textContent = E().active().map(s => s.name).join(' · '); }; });
    document.querySelectorAll('.setup [data-set]').forEach(i => i.onchange = () => { S().set[i.dataset.set] = i.checked; A.save(); if (i.dataset.set === 'anim') document.body.classList.toggle('nomotion', !i.checked); });
  },
  nextLabel: () => 'START ▶',
  onNext() { A.act.startSat(); return true; }
};
A.act.sCount = el => { const n = E().active().length + +el.dataset.d; if (n < 1 || n > 10) { A.toast(n < 1 ? 'At least one student' : 'Maximum 10 students'); return; } E().setCount(n); const ch = A.clampMults(); if (ch.length) A.toast('Bank limit: ' + ch.join(', ')); A.draw(); };
A.act.sNames = () => { S().ui.names = !S().ui.names; A.save(); A.draw(); };
A.act.sOrder = el => { A.setOrder(el.dataset.m); A.draw(); };
A.act.sPreset = el => { if (el.dataset.p === 'custom') { S().eng.preset = 'custom'; A.save(); A.draw(); return; } E().applyPreset(el.dataset.p); const ch = A.clampMults(); if (ch.length) A.toast('Bank limit: ' + ch.join(', ')); A.draw(); };
A.act.sMult = el => { E().setMultManual(el.dataset.st, +el.dataset.m); A.draw(); };
A.act.startSat = () => { if (S().set.focus && !S().ui.focusInit) { S().ui.focus = true; S().ui.focusInit = true; A.applyFocus(); } A.go('c1-cover'); };

/* ═════════════ 1.1 · OPENING SCREEN ═════════════ */
A.SCR['c1-cover'] = {
  dark: () => true,
  render() {
    const c = L.c1.cover, pans = [['mia', 'mia-bedroom'], ['leo', 'leo-close'], ['maya', 'maya-fridge'], ['ethan', 'ethan-backyard']];
    return `<div class="scr full"><div class="cover">${pans.map(([w, k]) => `<div class="pan" style="${A.bgStyle(k)};background-color:${C(w).color}33"><span style="color:${C(w).color}">${esc(C(w).name.toUpperCase())}</span></div>`).join('')}</div>
      <div class="cover-txt"><div class="grow"><div class="kick">${esc(c.kicker)} · ${esc(c.lesson)} · ${esc(c.topic)}</div>
        <h1 class="h-hero mt0">${esc(c.title)}</h1></div>
        <div class="col" style="align-items:flex-end;gap:1rem"><div class="tag">${c.tag.map((t, i) => `<span style="animation-delay:${300 + i * 250}ms">${esc(t)}</span>`).join('')}</div>
        <button class="btn pri big cta" data-a="next">START THE STORY ▶</button></div></div></div>`;
  },
  nextLabel: () => 'Start ▶',
  onNext() { A.go(S().set.openingVideos ? 'c1-intro' : 'c2-chat'); return true; }
};

/* ═════════════ 2.1 · GROUP CHAT ═════════════ */
A.SCR['c2-chat'] = {
  steps: () => L.c2.chat.length - 1,
  render(st) {
    return `<div class="scr" style="padding-top:1rem;padding-bottom:1rem"><div class="row nw w-l" style="align-items:stretch;gap:1.2rem;flex:1;min-height:0">
      <div class="col" style="justify-content:center;max-width:300px"><div class="kick">Chapter 2 · Saturday Survivors</div><h2 class="h-1">Group chat</h2><p class="lead">${esc(L.c2.instruction)}</p>
        <div class="col tch">${L.chars.concat('narrator').map(w => { const r = A.reader(w, 0); return `<div class="row nw small">${w === 'narrator' ? '<span class="av s" style="display:grid;place-items:center">🎙</span>' : A.avatar(w, 's')}<b style="color:${C(w).color}">${esc(C(w).name)}</b>${S().set.roles && r && E().active().length <= 5 ? `<span>→ ${esc(r.name)}</span>` : ''}</div>`; }).join('')}</div></div>
      ${A.chatBox(L.c2.chat, st, { h: '100%' })}</div></div>`;
  },
  after: () => A.scrollChat()
};

/* ═════════════ 2.2 · WHO ARE YOU TODAY? ═════════════ */
const whoOpts = () => L.c2.who.opts;
A.SCR['c2-who'] = {
  render() {
    const key = 'who', v = A.vote(key), t = A.voteTotals(key), sum = A.voteSum(key);
    return `<div class="scr"><div class="w-xl col" style="gap:.9rem">
      <div class="row"><div class="grow"><div class="kick">Quick class vote</div><h2 class="h-q">${esc(L.c2.who.q)}</h2></div>
        <span class="chip">🗳 ${sum} vote${sum === 1 ? '' : 's'}</span>${A.revBtn('whoRes', 'Show results')}${A.revBtn('whoSup', 'Speaking Support')}<button class="btn sm tch" data-a="voteReset" data-k="${key}">Reset</button></div>
      <div class="vgrid c5">${whoOpts().map(o => {
        const c = C(o.id) || {}; return `<div class="vcard ${A.voteLeaders(key, whoOpts().map(x => x.id)).includes(o.id) && sum ? 'sel' : ''}" style="--ac:${c.color || '#FFD166'}" data-a="voteAdd" data-k="${key}" data-o="${o.id}" role="button" tabindex="0" aria-label="Vote for ${esc(o.name)}">
          <div class="img" style="${o.img ? A.bgStyle(o.img) : ''};--pos:${o.pos || '50% 40%'};background-position:${o.pos || '50% 40%'}">${o.img ? '' : `<div class="big-ic">${o.icon}</div>`}${t[o.id] ? `<span class="tally">${t[o.id]}</span>` : ''}</div>
          <div class="body"><span class="nm">${esc(o.name)}</span><span class="tt">${esc(o.title)}</span><span class="qt">“${esc(o.quote)}”</span>
          <div class="vctl tch"><button class="btn xs" data-a="voteAdd" data-k="${key}" data-o="${o.id}" data-d="-1" aria-label="Remove a vote">−</button><button class="btn xs" data-a="voteAdd" data-k="${key}" data-o="${o.id}" aria-label="Add a vote">＋ vote</button></div></div></div>`; }).join('')}</div>
      ${A.isRev('whoRes') ? `<div class="card tight rv">${A.bars(key, whoOpts().map(o => ({ id: o.id, label: o.name, color: (C(o.id) || {}).color })))}</div>` : ''}
      ${A.isRev('whoSup') ? `<div class="card tight rv"><div class="kick">Speaking support</div><div class="row mt0">${L.c2.who.support.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>` : ''}
      ${A.live && A.live.on ? '<p class="tiny c">📱 Students can vote from their devices.</p>' : ''}</div></div>`;
  }
};
A.act.voteAdd = (el, ev) => { if (ev) ev.stopPropagation(); if (/^pick-/.test(el.dataset.k || '') && !el.dataset.d) A.flashPick = el.dataset.o; A.voteAdd(el.dataset.k, el.dataset.o, el.dataset.d ? +el.dataset.d : 1); A.draw(); };
A.act.voteReset = el => { A.voteReset(el.dataset.k); A.draw(); };

/* ═════════════ 3.1 · ETHAN'S BIG IDEA ═════════════ */
A.SCR['c3-idea'] = {
  steps: () => L.c3.chat.length,          /* останній крок — картка правил */
  render(st) {
    const rules = st >= L.c3.chat.length;
    if (!rules) return `<div class="scr" style="padding-top:1rem;padding-bottom:1rem"><div class="row nw w-l" style="align-items:stretch;gap:1.2rem;flex:1;min-height:0">
      <div class="col" style="justify-content:center;max-width:300px"><div class="kick">Chapter 3 · Challenge Accepted</div><h2 class="h-1">Ethan’s big idea</h2><p class="lead">Read the messages aloud.</p></div>
      ${A.chatBox(L.c3.chat, st, { h: '100%', offset: 10, nextAfter: true })}</div></div>`;
    return `<div class="scr"><div class="card light w-m" style="text-align:left">
      <div class="row"><div class="grow"><div class="kick">⚡ Ethan’s challenge</div><h2 class="h-1">THE BORING SATURDAY CHALLENGE</h2></div>${A.avatar('ethan', 'l')}</div>
      <div class="kick mt">The rules</div><ol class="rules mt0">${L.c3.rules.map((r, i) => `<li style="animation-delay:${i * 90}ms">${esc(r)}</li>`).join('')}</ol>
      <div class="row mt">${A.revBtn('c3icq', 'ICQ — check the rules')}</div>
      ${A.isRev('c3icq') ? `<div class="col mt0 rv">${L.c3.icq.map((q, i) => `<div class="row nw"><span class="grow">${esc(q.q)}</span>${A.isRev('c3a' + i) || S().set.answers ? `<b style="color:#1D8A5A">${esc(q.a)}</b>` : A.revBtn('c3a' + i, 'Answer')}</div>`).join('')}</div>` : ''}
    </div></div>`;
  },
  chatMax: () => L.c3.chat.length - 1,
  after: () => A.scrollChat(),
  answerKey: () => L.c3.icq.map(q => `${esc(q.q)} — <b>${esc(q.a)}</b>`).join('<br>')
};

/* ═════════════ 3.2 · PICK THEIR CHALLENGE ═════════════ */
const pickKey = who => 'pick-' + who;
A.SCR['c3-pick'] = {
  steps: () => 4,
  render(st) {
    if (st >= 4) return todays();
    const who = L.chars[st], br = L.branches[who], key = pickKey(who), t = A.voteTotals(key), chosen = S().choices[who];
    const tie = S().ui.tie === who;
    return `<div class="scr"><div class="w-l col" style="gap:.8rem">
      <div class="row"><span class="kick grow">Pick their challenge · ${st + 1} / 4 · ${esc(L.c3.pickInstructions.join(' '))}</span>
        <div class="row tch">${L.chars.map((w, i) => `<span class="chip ${S().choices[w] ? 'ok' : i === st ? 'y' : 'off'}">${esc(C(w).name)}${S().choices[w] ? ' ✓' : ''}</span>`).join('')}</div></div>
      <div class="askline">${A.avatar(who, 'xl')}<div class="bub"><span class="who-tag" style="--ac:${C(who).color}">${esc(C(who).name)}:</span> “${esc(br.ask)}”</div></div>
      <div class="pick2">${br.opts.map((o, i) => `<div class="actc pickable ${chosen === o.id ? 'sel' : ''} ${A.flashPick === o.id ? 'flash' : ''}" data-a="voteAdd" data-k="${key}" data-o="${o.id}" role="button" tabindex="0" aria-label="Vote: ${esc(o.label)}">
        <div class="ph" style="${A.bgStyle(o.img)}"></div>${A.actFx(o.img)}<span class="ltr">${'AB'[i]}</span>${t[o.id] ? `<span class="votes">${t[o.id]} vote${t[o.id] === 1 ? '' : 's'}</span>` : ''}
        <div class="cap"><span style="font-size:2rem">${o.icon}</span><div class="grow"><b>${esc(o.label)}</b><span>Option ${'AB'[i]}${chosen === o.id ? ' · ✓ chosen' : ''}</span></div>
          <div class="row tch" style="gap:.25rem"><button class="btn xs" data-a="voteAdd" data-k="${key}" data-o="${o.id}" data-d="-1" aria-label="Remove a vote">−</button><button class="btn xs" data-a="voteAdd" data-k="${key}" data-o="${o.id}" aria-label="Add a vote">＋</button><button class="btn xs y" data-a="pickSet" data-who="${who}" data-o="${o.id}">✓ Choose</button></div></div></div>`).join('')}</div>
      ${tie ? `<div class="card tight rv row" style="justify-content:center"><b>🤝 It’s a tie!</b>${br.opts.map(o => `<button class="btn sm" data-a="pickSet" data-who="${who}" data-o="${o.id}">Choose ${esc(o.short)}</button>`).join('')}<button class="btn sm" data-a="pickRevote" data-who="${who}">↺ Vote again</button><button class="btn sm y" data-a="pickRandom" data-who="${who}">🎲 Random</button></div>`
        : `<div class="row" style="justify-content:center">${A.revBtn('pickQ', 'Optional questions')}${A.isRev('pickQ') ? L.c3.pickQuestions.map(q => `<span class="chip">${esc(q)}</span>`).join('') : ''}<button class="btn sm tch" data-a="voteReset" data-k="${key}">Reset votes</button></div>`}
    </div></div>`;
  },
  onNext() {
    const st = A.step(); if (st >= 4) { A.go('c3-strange'); return true; }
    const who = L.chars[st], key = pickKey(who), opts = L.branches[who].opts.map(o => o.id);
    const lead = A.voteLeaders(key, opts);
    if (lead.length === 1 && (!S().choices[who] || S().ui.pickManual !== who)) { A.setChoice(who, lead[0]); }
    else if (lead.length > 1 && !S().choices[who]) { S().ui.tie = who; A.save(); A.draw(); A.sfx('bad'); return true; }
    else if (!lead.length && !S().choices[who]) { A.toast('Vote first — or press “✓ Choose” on one activity.'); return true; }
    S().ui.tie = null; S().ui.pickManual = null; A.fwd = true; S().step['c3-pick'] = st + 1; A.save(); A.draw(); A.fwd = false; A.sfx('ok'); return true;
  },
  after() { if (A.flashPick) setTimeout(() => { A.flashPick = null; }, 50); },
  onPrev() { S().ui.tie = null; return false; },
  nextLabel: st => st >= 4 ? 'START THE CHALLENGE ▶' : st === 3 ? 'See all challenges ▶' : 'Next friend ▶',
  teacherExtra: () => `<p class="tiny">Choices so far: ${L.chars.map(w => `${C(w).name} — ${S().choices[w] ? esc(A.branch(w).short) : '<i>not chosen</i>'}`).join(' · ')}</p>`
};
function todays() {
  return `<div class="scr"><div class="kick">Story choices saved</div><h2 class="h-hero c">TODAY’S CHALLENGES</h2>
    <div class="acts4">${L.chars.map(w => { const o = A.branch(w); return `<div class="actc"><div class="ph" style="${A.bgStyle(o.img)}"></div>${A.actFx(o.img)}
      <div class="cap">${A.avatar(w)}<div><b>${esc(C(w).name)}</b><span>${o.icon} ${esc(o.label)}</span></div></div></div>`; }).join('')}</div>
    <button class="btn pri big cta" data-a="next">START THE CHALLENGE ▶</button>
    <p class="tiny tch">You can still change a choice in Teacher → Tools before Listening.</p></div>`;
}
A.act.pickSet = (el, ev) => { if (ev) ev.stopPropagation(); A.flashPick = el.dataset.o; A.setChoice(el.dataset.who, el.dataset.o); S().ui.pickManual = el.dataset.who; S().ui.tie = null; A.save(); A.sfx('ok'); A.draw(); };
A.act.pickRevote = el => { A.voteReset(pickKey(el.dataset.who)); S().ui.tie = null; A.save(); A.draw(); };
A.act.pickRandom = el => { const w = el.dataset.who, lead = A.voteLeaders(pickKey(w), L.branches[w].opts.map(o => o.id)); const pool = lead.length ? lead : L.branches[w].opts.map(o => o.id); A.setChoice(w, pool[Math.floor(Math.random() * pool.length)]); S().ui.pickManual = w; S().ui.tie = null; A.save(); A.sfx('whoosh'); A.draw(); };

/* ═════════════ 3.3 · SOMETHING STRANGE IS HAPPENING ═════════════ */
A.SCR['c3-strange'] = {
  steps: () => L.c3.strange.lines.length,
  dark: () => true,
  render(st) {
    const s = L.c3.strange, all = st >= s.lines.length;
    return `<div class="scr">${st === 0 && !S().ui.rewound ? `<div class="rewind" id="rw"><div class="lbl">TIME SKIP</div><div class="bigclock"><b></b><i></i></div><div class="tm" id="rwT">${esc(s.from)}</div></div>` : ''}
      <div class="chat empty" style="height:min(46vh,420px);width:min(640px,100%)"><div class="chat-h"><div class="stack">${L.chars.map(w => `<img src="${esc(A.cast(w))}" alt="">`).join('')}</div><div class="grow"><b>${esc(L.c2.chatName)}</b><small style="color:#98A3B3">● last seen 1:31 PM</small></div></div>
        <div class="chat-b"><div class="col" style="align-items:center;gap:.6rem;color:rgba(16,24,40,.55)">${s.lines.slice(0, st + 1).map((l, i) => `<div class="bigline ${i < st ? 'old' : ''}" style="color:${i ? 'rgba(16,24,40,.75)' : '#C0561E'};font-size:${i ? '' : 'clamp(1.8rem,1.2rem + 1.6vw,2.8rem)'}">${esc(l)}</div>`).join('')}</div></div></div>
      ${all ? `<div class="where">${esc(s.big)}</div><button class="btn pri big cta" data-a="next">${esc(s.button)} ▶</button>` : ''}</div>`;
  },
  after(st) {
    const rw = document.getElementById('rw'); if (!rw) return;
    const t = document.getElementById('rwT'); const from = 13 * 60 + 30, to = 15 * 60, dur = A.reduced() ? 50 : 1500, t0 = performance.now();
    A.sfx('whoosh');
    const tick = now => { const k = Math.min(1, (now - t0) / dur), m = Math.round(from + (to - from) * k); if (t) t.textContent = `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} PM`;
      if (k < 1) requestAnimationFrame(tick); else setTimeout(() => { S().ui.rewound = true; A.save(); if (rw.parentNode) rw.remove(); }, 350); };
    requestAnimationFrame(tick);
  },
  onLeave() { S().ui.rewound = false; },
  replay() { S().ui.rewound = false; A.setStep(0); },
  nextLabel: st => st >= L.c3.strange.lines.length ? 'FIND OUT ▶' : 'Next ▶',
  onNext() { if (A.step() >= L.c3.strange.lines.length) { A.markDone('challenge'); A.go('c4-flow'); return true; } return false; }
};

/* ═════════════ 4.1 · WHAT HAPPENED? — FLOW ═════════════ */
const actCard = w => { const o = A.branch(w); return `<div class="actc"><div class="ph" style="${A.bgStyle(o.img)}"></div>${A.actFx(o.img)}<div class="cap">${A.avatar(w, 's')}<div><b>${esc(C(w).name)}</b><span>${o.icon} ${esc(o.short)}</span></div></div></div>`; };
A.SCR['c4-flow'] = {
  steps: () => 2,
  render(st) {
    const f = L.c4;
    if (st === 0) return `<div class="scr"><div class="kick">3:00 PM · Chapter 4 · Finding the Flow</div><h2 class="h-q c">${esc(f.instructions[0])} <span class="grad">${esc(f.instructions[1])}</span></h2>
      <div class="acts4">${L.chars.map(actCard).join('')}</div>
      <div class="row">${A.revBtn('flowEx', 'Example answers')}${A.isRev('flowEx') ? f.examples.map(e => `<span class="chip">${esc(e)}</span>`).join('') : ''}</div></div>`;
    return `<div class="scr"><div class="row nw w-l" style="gap:2.4rem;align-items:center">
      <div class="col" style="flex:1;align-items:flex-start">
        <div class="msg" style="max-width:none">${A.avatar('ethan')}<div class="bub" style="color:var(--navy)"><div class="nm" style="color:var(--orange)">Ethan</div>${esc(f.ethan)}</div></div>
        <div class="flowbig">FLOW</div></div>
      ${st >= 2 ? `<div class="card light rv" style="flex:1.25"><div class="kick">Simple definition</div><p class="lead" style="font-weight:700;margin:.3rem 0">${esc(f.definition)}</p>
        ${A.isRev('flowUa') || S().set.ua ? `<p class="ua">${esc(f.definitionUa)}</p>` : ''}
        <div class="steps4 mt">${f.explain.map(x => `<div>${esc(x)}</div>`).join('')}</div>
        <div class="kick mt">Check</div><div class="col mt0">${f.ccq.slice(0, A.isRev('flowMore') ? 4 : 2).map((q, i) => `<div class="row nw"><span class="grow sup" style="color:var(--navy)">${esc(q.q)}</span>${A.isRev('fa' + i) || S().set.answers ? `<b style="color:#1D8A5A">${esc(q.a)}</b>` : A.revBtn('fa' + i, 'Answer')}</div>`).join('')}</div>
        <div class="row mt0">${A.isRev('flowMore') ? '' : A.revBtn('flowMore', 'More questions')}${A.revBtn('flowUa', 'Ukrainian')}</div></div>` : ''}</div></div>`;
  },
  answerKey: () => L.c4.ccq.map(q => `${esc(q.q)} — <b>${esc(q.a)}</b>`).join('<br>') + '<br><i>' + esc(L.c4.definitionUa) + '</i>'
};

/* ═════════════ 4.2 / 4.3 · СЛОВНИКОВІ КАРТКИ ═════════════ */
A.storyExample = id => {
  const by = { ip: 'mia', cb: 'mia', ho: 'leo', lt: 'leo', fp: 'maya', mr: 'maya', pl: 'ethan', li: 'ethan', iz: 'ethan' };
  if (id === 'tf') return { who: 'mia', t: 'Time flies when you’re having fun!' };
  const w = by[id]; return w ? { who: w, t: A.branch(w).back } : null;
};
A.speak = (text, who) => {
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .92;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); if (vs.length) u.voice = vs.find(v => /GB/i.test(v.lang)) || vs[0];
    speechSynthesis.speak(u);
  } catch (e) { A.toast('Pronunciation is not available in this browser'); }
};
function vocabScreen(group, title, kicker) {
  return {
    render() {
      const vs = L.vocab.filter(v => v.group === group), open = S().ui.vopen || {};
      return `<div class="scr"><div class="w-xl row" style="align-items:flex-end"><div class="grow"><div class="kick">${esc(kicker)}</div><h2 class="h-1">${esc(title)}</h2></div>
        ${group === 'focus' ? '<button class="btn y" data-a="vDiff">WHAT’S THE DIFFERENCE?</button>' : '<button class="btn y" data-a="vTip">LANGUAGE TIP</button>'}</div>
        <div class="vcards">${vs.map(v => `<button class="vc ${open[v.id] ? 'open' : ''}" data-a="vOpen" data-id="${v.id}" aria-label="Open ${esc(v.w)}"><span class="num">${L.vocab.indexOf(v) + 1}</span>
          <span class="ic">${v.icon}</span>${v.label ? `<span class="lab">${esc(v.label)}</span>` : ''}<span class="ex-w">${esc(v.w)}</span><span class="mean">${esc(v.simple)}</span>
          <span class="more">${open[v.id] ? '✓ opened · tap again' : 'Tap for more ▸'}</span></button>`).join('')}</div>
        <p class="sup c">Read the meaning aloud. Tap a card for an example, translation and a quick check.</p></div>`;
    },
    after: () => seen('vocab-' + group)
  };
}
A.SCR['c4-focus'] = vocabScreen('focus', 'When time disappears', 'Five expressions about focus · 1–5');
A.SCR['c4-create'] = vocabScreen('create', 'Create, challenge & recharge', 'Five expressions about creativity and energy · 6–10');
A.act.vOpen = el => {
  const v = A.vocab(el.dataset.id); S().ui.vopen = S().ui.vopen || {}; S().ui.vopen[v.id] = 1; A.save();
  const se = A.storyExample(v.id), showUa = S().set.ua;
  A.modal(`<div class="row"><span style="font-size:2.6rem">${v.icon}</span><div class="grow"><div class="kick">Expression ${L.vocab.indexOf(v) + 1} of 10${v.label ? ' · ' + esc(v.label) : ''}</div><h2 class="h-1" style="color:var(--navy)">${esc(v.w.toUpperCase())}</h2></div>
      <button class="btn sm" data-a="vSay" data-id="${v.id}">🔊 Listen</button><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <div class="vdetail mt"><div class="full"><div class="k">Simple English</div><b>${esc(v.simple)}</b></div>
      <div><div class="k">Example</div>${A.hl(v.ex)}</div><div><div class="k">Situation</div>${esc(v.sit)}</div>
      ${se ? `<div class="full"><div class="k">In our story · ${esc(C(se.who).name)}</div>“${A.hl(se.t)}”</div>` : ''}
      <div><div class="k">Ukrainian</div><span id="vUa" ${showUa ? '' : 'hidden'} class="ua">${esc(v.ua)}</span>${showUa ? '' : '<button class="btn xs" onclick="this.previousElementSibling.hidden=false;this.remove()">Show translation</button>'}</div>
      <div><div class="k">CCQ</div>${esc(v.ccq.q)} <span ${S().set.answers ? '' : 'hidden'} style="color:#1D8A5A;font-weight:800">${esc(v.ccq.a)}</span>${S().set.answers ? '' : ' <button class="btn xs" onclick="this.previousElementSibling.hidden=false;this.remove()">Answer</button>'}</div>
      ${v.tip ? `<div class="full"><div class="k">Language tip</div><div class="tip">${v.tip.map(([a, b]) => `<b>${a}</b><span>— ${esc(b)}</span>`).join('')}</div></div>` : ''}</div>
    <div class="row mt">${L.vocab.indexOf(v) > 0 ? `<button class="btn sm" data-a="vOpen" data-id="${L.vocab[L.vocab.indexOf(v) - 1].id}">◀ Previous card</button>` : ''}<span class="grow"></span>${L.vocab.indexOf(v) < 9 ? `<button class="btn sm pri" data-a="vOpen" data-id="${L.vocab[L.vocab.indexOf(v) + 1].id}">Next card ▶</button>` : ''}</div>`, { label: v.w });
  A.onModalClose = () => A.draw();
};
A.act.vSay = el => { const v = A.vocab(el.dataset.id); A.speak(v.w + '. ' + v.ex); };
A.act.vDiff = () => A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.8rem">WHAT’S THE DIFFERENCE?</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
  <div class="diff mt">${['li', 'fp', 'iz', 'tf', 'lt'].map(id => { const v = A.vocab(id); return `<div><b>${v.icon} ${esc(v.w[0].toUpperCase() + v.w.slice(1))}</b><span>${esc(v.cmp)}</span></div>`; }).join('')}</div>`, { label: 'Difference' });
A.act.vTip = () => A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.8rem">LANGUAGE TIP · pushed to … limit</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
  <div class="tip mt" style="font-size:1.5rem;gap:.4rem 1.2rem">${A.vocab('pl').tip.map(([a, b]) => `<b>${a}</b><span>— ${esc(b).replace(/(my|your|his|her|our)/, '<mark class="vx" style="cursor:default">$1</mark>')}</span>`).join('')}</div>`, { label: 'Language tip' });

/* ═════════════ 4.4 · THE FRIENDS ARE BACK ═════════════ */
const backLines = () => L.chars.map(w => ({ who: w, t: A.branch(w).back, img: A.branch(w).img })).concat(L.c4.final);
A.SCR['c4-back'] = {
  steps: () => backLines().length - 1,
  render(st) {
    const lines = backLines();
    const extra = '', withAtt = A.chatBox(lines, st, { h: '100%', offset: 20 });
    return `<div class="scr" style="padding-top:1rem;padding-bottom:1rem"><div class="row nw w-l" style="align-items:stretch;gap:1.2rem;flex:1;min-height:0">
      <div class="col" style="justify-content:center;max-width:300px"><div class="kick">The friends are back</div><h2 class="h-1">New messages!</h2><p class="lead">Read the messages aloud. Tap a <mark class="vx" style="cursor:default">highlighted expression</mark> to see what it means.</p>${extra}</div>
      ${withAtt}</div></div>`;
  },
  after: () => A.scrollChat()
};

/* ═════════════ 6.1 · PRE-LISTENING ═════════════ */
A.SCR['c6-pre'] = {
  render() {
    const c = L.c6, keys = ['pred1', 'pred2'];
    return `<div class="scr"><div class="row nw w-l" style="gap:1.4rem;align-items:stretch">
      <div class="col" style="flex:1.2;gap:.8rem">
        <div class="msg" style="max-width:none">${A.avatar('maya', 'l')}<div class="bub" style="color:var(--navy)"><div class="nm" style="color:#C78A00">Maya ${S().set.roles && A.reader('maya', 30) ? `<span class="rd">📢 ${esc(A.reader('maya', 30).name)}</span>` : ''}</div>${esc(c.maya)}</div></div>
        ${c.predict.map((q, qi) => { const k = keys[qi], t = A.voteTotals(k); return `<div class="card tight"><div class="row"><b class="grow sup" style="color:var(--white)">${esc(q)}</b><button class="btn xs tch" data-a="voteReset" data-k="${k}">Reset</button></div>
          <div class="row mt0">${L.chars.map(w => `<button class="btn sm" data-a="voteAdd" data-k="${k}" data-o="${w}" style="padding-left:.3rem">${A.avatar(w, 's')} ${esc(C(w).name)} ${t[w] ? `<span class="chip y">${t[w]}</span>` : ''}</button>`).join('')}</div></div>`; }).join('')}</div>
      <div class="card light" style="flex:1"><div class="kick">🎧 Listening instructions</div>
        <p class="lead" style="font-weight:700">${c.instructions.map(esc).join('<br>')}</p>
        <div class="row mt">${A.revBtn('icq6', 'ICQ')}<button class="btn sm" data-a="previewQ">👀 Preview Questions</button></div>
        ${A.isRev('icq6') ? `<div class="col mt0 rv">${c.icq.map((q, i) => `<div class="row nw"><span class="grow">${esc(q.q)}</span>${A.isRev('i6' + i) || S().set.answers ? `<b style="color:#1D8A5A">${esc(q.a)}</b>` : A.revBtn('i6' + i, 'Answer')}</div>`).join('')}</div>` : ''}
        <div class="kick mt">Today’s voice messages</div><div class="row mt0">${L.chars.map(w => `<span class="chip">${A.avatar(w, 's')} ${A.branch(w).icon} ${esc(A.branch(w).short)}</span>`).join('')}</div></div>
      </div></div>`;
  },
  answerKey: () => L.c6.icq.map(q => `${esc(q.q)} — <b>${esc(q.a)}</b>`).join('<br>')
};
A.act.previewQ = () => {
  const e = E(); e.reconcile('listening');
  const qs = []; e.active().forEach(s => e.listOf('listening', s.id).forEach(tid => { const t = e.task('listening', tid); if (t && e.eligible('listening', t)) qs.push(t); }));
  A.modal(`<div class="row"><h2 class="h-1 grow" style="color:var(--navy);font-size:1.8rem">👀 Listen for this…</h2><button class="btn sm" data-a="closeModal" aria-label="Close">✕</button></div>
    <ol class="sup" style="color:var(--navy);font-size:1.3rem;line-height:1.6">${qs.map(t => `<li>${esc(t.q)}</li>`).join('')}</ol>`, { label: 'Preview questions' });
};

/* ═════════════ 7.1 · YOUR FLOW PROFILE ═════════════ */
A.SCR['c7-profile'] = {
  steps: () => L.c7.call.length - 1,
  render(st) {
    const talking = L.c7.call[st].who;
    return `<div class="scr"><div class="row w-xl"><div class="grow"><div class="kick">6:00 PM · Video call</div><h2 class="h-1">Your flow profile</h2></div><span class="chip ok">● LIVE · 4 participants</span></div>
      <div class="call">${L.chars.map(w => { const l = L.c7.call.findIndex(x => x.who === w); return `<div class="tile ${w === talking ? 'talk' : ''}"><img src="${esc(A.cast(w))}" alt="${esc(C(w).name)}"><span class="nm">${esc(C(w).name)}</span><span class="mic">${w === talking ? '🎙' : '🔇'}</span></div>`; }).join('')}</div>
      <div class="w-l col" style="gap:.4rem">${L.c7.call.slice(0, st + 1).map((l, i) => A.msg(l, 40 + i)).join('')}</div>
      ${st >= L.c7.call.length - 1 ? '<button class="btn pri big cta" data-a="next">LET’S TALK ▶</button>' : ''}</div>`;
  },
  nextLabel: st => st >= L.c7.call.length - 1 ? 'LET’S TALK ▶' : 'Next ▶'
};

/* ═════════════ 9.1 · THE EVENING ═════════════ */
A.SCR['c9-evening'] = {
  steps: () => 1,
  render(st) {
    return `<div class="scr"><div class="kick">8:00 PM</div>${L.c9.evening.slice(0, st + 1).map((t, i) => `<p class="bigline ${i < st ? 'old' : ''}" style="font-size:var(--t-h1);max-width:1100px;animation-delay:${i ? 0 : 200}ms">${esc(t)}</p>`).join('')}
      ${st >= 1 ? `<button class="btn pri big cta" data-a="next">${S().set.finalVideo ? 'PLAY THE FINAL SCENE ▶' : 'SEE THE RESULTS ▶'}</button>` : ''}</div>`;
  },
  nextLabel: st => st >= 1 ? (S().set.finalVideo ? 'PLAY THE FINAL SCENE ▶' : 'Results ▶') : 'Next ▶',
  onNext() { if (A.step() >= 1) { A.go(S().set.finalVideo ? 'c9-final' : 'c9-complete'); return true; } return false; }
};

/* ═════════════ 9.3 · MISSION COMPLETE ═════════════ */
A.achieved = id => {
  const s = S(); if (s.achv[id]) return true;
  switch (id) {
    case 'words': return !!(s.seen && s.seen['vocab-focus'] && s.seen['vocab-create']);
    case 'challenges': return L.chars.every(w => s.choices[w]);
    case 'voices': return !!s.done.listening || L.chars.every(w => (s.audio.played || {})[A.branch(w).audio]);
    case 'speaking': return !!s.done.speaking;
    case 'plan': return !!s.done.breakout;
    case 'boredom': return A.boredom() === 0;
  }
  return false;
};
A.SCR['c9-complete'] = {
  bg: () => 'sunset',
  render() {
    const lv = A.boredom(), ok = lv === 0;
    if (!S().ui.confetti && ok) { S().ui.confetti = true; A.save(); setTimeout(A.confetti, 200); A.sfx('win'); }
    return `<div class="scr"><div class="w-l col" style="align-items:center;gap:.7rem;text-align:center">
      <div class="row" style="justify-content:center;gap:.4rem 1.4rem"><div class="h-hero grad complete-hero">${ok ? esc(L.c9.title[0]) : 'ALMOST THERE!'}</div><div class="h-hero complete-hero">${ok ? esc(L.c9.title[1]) : 'Saturday is nearly saved'}</div></div>
      <div class="row" style="justify-content:center"><span class="chip ${ok ? 'ok' : 'y'}" style="font-size:1.1rem">${A.moodOf(lv).face} Boredom Level: ${lv}%</span><span class="sup">${esc(L.c9.line)}</span></div>
      <div class="card" style="width:100%"><div class="kick">Mission achievements</div><div class="achv mt0">${L.c9.achievements.map(a => { const y = A.achieved(a.id); return `<div class="${y ? '' : 'no'}"><span class="ck">${y ? '✓' : '·'}</span><span class="grow" style="text-align:left">${esc(a.t)}</span>${y ? '' : `<button class="btn xs tch" data-a="achv" data-id="${a.id}" title="Confirm this was done">confirm</button>`}</div>`; }).join('')}</div></div>
      <div class="row nw" style="width:100%;gap:1rem;align-items:stretch">
        <div class="card light grow tight" style="text-align:left"><div class="kick">Final reflection</div><b class="lead">${esc(L.c9.reflection)}</b><p class="small">${esc(L.c9.reflectionNote)}</p></div>
        <div class="card grow tight" style="text-align:left"><p class="sup" style="color:var(--white);margin:.2rem 0">${esc(L.c9.message)}</p><div class="h-1 grad" style="font-size:clamp(1.4rem,1rem + 1vw,2.1rem)">${esc(L.c9.big)}</div></div></div>
      <div class="row" style="justify-content:center"><button class="btn pri big" data-a="zone">🎮 ENTER GAME ZONE</button><button class="btn big" data-a="goto" data-id="review">📖 REVIEW VOCABULARY</button><button class="btn big" data-a="map">↩ BACK TO LESSON</button></div></div></div>`;
  },
  nextLabel: () => 'Game Zone ▶'
};
A.act.achv = el => { S().achv[el.dataset.id] = true; A.save(); A.draw(); };

/* ═════════════ VOCABULARY REVIEW ═════════════ */
A.SCR['review'] = {
  render() {
    const fl = S().review || {};
    return `<div class="scr"><div class="row w-xl"><div class="grow"><div class="kick">Lesson 37 · Flow & Fun</div><h2 class="h-1">Vocabulary review</h2></div>
      <button class="btn sm" data-a="revAll">${Object.keys(fl).length ? 'Hide all' : 'Show all'}</button><a class="btn sm" href="../../#words?lesson=37" target="_blank" rel="noopener">Course dictionary ↗</a><button class="btn sm" data-a="zone">🎮 Game Zone</button></div>
      <div class="vcards" style="grid-template-rows:repeat(2,1fr)">${L.vocab.map((v, i) => `<button class="vc ${fl[v.id] ? 'open' : ''}" data-a="revFlip" data-id="${v.id}" style="min-height:0;padding:.7rem .8rem;gap:.25rem"><span class="num">${i + 1}</span><span class="ic">${v.icon}</span><span class="ex-w">${esc(v.w)}</span>
        ${fl[v.id] ? `<span class="mean">${A.hl(v.ex)}</span><span class="ua" style="font-size:1rem">${esc(v.uaShort)}</span>` : `<span class="mean">${esc(v.simple)}</span><span class="more">Tap: example ▸</span>`}</button>`).join('')}</div></div>`;
  }
};
A.act.revFlip = el => { const r = S().review = S().review || {}; r[el.dataset.id] = !r[el.dataset.id]; if (!r[el.dataset.id]) delete r[el.dataset.id]; A.save(); A.draw(); };
A.act.revAll = () => { const r = S().review || {}; if (Object.keys(r).length) S().review = {}; else { S().review = {}; L.vocab.forEach(v => { S().review[v.id] = true; }); } A.save(); A.draw(); };
})();
