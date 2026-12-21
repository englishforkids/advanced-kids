/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · Stage 6 Breakout (The 60-Second Article) ·
   Stage 7 Publication · Stage 8 Summary
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L39K;
const { L, eng, VIEWS, ACT, $, $$, esc, fmt, icon, img, revealBtn, revealBox, toast, modal, closeModal, save, saveNow, go, rerender, sfx, readerChip } = K;
const { message, approved, shuffle, ccqBlock } = K.shared;
const S = () => K.S();
const BO = L.breakout;
const photo = id => BO.photos.find(p => p.id === id) || BO.photos[0];
const LETTERS = 'ABCDEFGHIJ';

/* ═════════ команди ═════════ */
function sizesFor(n, format) {
  if (n <= 0) return [];
  if (format === 'solo') return Array(n).fill(1);
  if (format === 'pairs') { if (n === 1) return [1]; const k = Math.floor(n / 2); const s = Array(k).fill(2); if (n % 2) s[k - 1] = 3; return s; }
  if (n <= 3) return [n];
  const k = Math.ceil(n / 3), base = Math.floor(n / k), extra = n % k;
  return Array.from({ length: k }, (_, i) => base + (i >= k - extra ? 1 : 0));   /* менші команди першими: 5 → 2 + 3 */
}
function buildTeams(randomize) {
  const s = S(), act = eng.active().map(x => x.id), order = randomize ? shuffle(act) : act;
  const sizes = sizesFor(order.length, s.settings.format);
  const pics = photoOrder();
  let p = 0;
  s.breakout = { format: s.settings.format, view: 0, teams: sizes.map((n, i) => ({ id: LETTERS[i], members: order.slice(p, p += n), photo: pics[i % pics.length] })) };
  s.presentIdx = 0; s.checks = {}; s.votes = {}; s.featured = null;
  save();
}
function ensureTeams() {
  const s = S();
  if (!s.breakout || s.breakout.format !== s.settings.format) buildTeams(false);
  const b = s.breakout, act = new Set(eng.active().map(x => x.id));
  b.teams.forEach(t => { t.members = t.members.filter(id => act.has(id)); });
  const placed = new Set(b.teams.flatMap(t => t.members));
  eng.active().forEach(st => { if (!placed.has(st.id)) { const t = b.teams.slice().sort((x, y) => x.members.length - y.members.length)[0]; if (t) t.members.push(st.id); else b.teams.push({ id: LETTERS[b.teams.length], members: [st.id], photo: BO.photos[0].id }); } });
  b.teams = b.teams.filter(t => t.members.length);
  b.teams.forEach((t, i) => { t.id = LETTERS[i]; });
  if (b.view >= b.teams.length) b.view = 0;
  return b;
}
/* випадкові фото: спершу ті, що вже додані (файл є), потім картки-заглушки */
function photoOrder() { const all = shuffle(BO.photos.map(p => p.id)); const ok = id => K.MEDIA_OK[photo(id).img] !== false; return all.filter(ok).concat(all.filter(id => !ok(id))); }
const teamName = t => 'Team ' + t.id;
const names = t => t.members.map(id => eng.nameOf(id));
function missionUrl(t) {
  const u = new URL('mission.html', location.href);
  u.search = new URLSearchParams({ team: t.id, photo: t.photo, size: String(t.members.length) }).toString();
  return u.href;
}
function missionText(t) {
  const p = photo(t.photo);
  return [`FLOW MAGAZINE — THE 60-SECOND ARTICLE · ${teamName(t)}`, `Photo: ${p.title} — ${p.situation}`, '', BO.instruction, ...BO.reqs.map((r, i) => `${i + 1}. ${r}`), '', BO.note,
    '', 'Guiding questions:', ...BO.guiding.map(q => '• ' + q), '', 'Vocabulary: ' + L.vocab.map(v => v.w).join(' · '),
    'Active: ' + BO.grammarHelp.active.join(' / '), 'Passive: ' + BO.grammarHelp.passive.join(' / '), '', 'Mission page: ' + missionUrl(t)].join('\n');
}

/* ═════════ 6.1 – 6.2 ═════════ */
VIEWS['s6-brief'] = {
  render: () => `<section class="scr duo"><header class="sh"><span class="kick">${icon('sparkle')} Final assignment</span><h1>We want to publish YOUR stories</h1></header>
    <div class="duo-msgs">${BO && L.messages.final1.map((m, i) => message('s6-brief' + i, Object.assign({ img: L.cast[m.who].img }, m), { cls: 'compact' })).join('')}</div></section>`
};
VIEWS['s6-rules'] = {
  render: () => `<section class="scr rules"><header class="sh"><span class="kick">${icon('mag')} Mission instructions</span><h1>${esc(BO.title)}</h1><p class="lead">“${esc(BO.instruction)}”</p></header>
    <div class="rules-grid"><ol class="reqs">${BO.reqs.map((r, i) => `<li style="--i:${i}"><i>${i + 1}</i><span>${esc(r)}</span></li>`).join('')}</ol>
      <aside class="rinfo"><div class="tchip">${icon('clock')}<b>3 min</b><span>preparation</span></div><div class="tchip">${icon('mic')}<b>45–60 s</b><span>per team</span></div>
        <p class="note">${icon('msg')} ${esc(BO.note)}</p>${readerChip('s6-rules', 'Reads the rules')}</aside></div>
    ${ccqBlock('icq', BO.icq, 'Instruction check (ICQs)')}</section>`
};

/* ═════════ 6.3 – 6.4 Team Setup + Photo Bank ═════════ */
VIEWS['s6-teams'] = {
  render: () => {
    const b = ensureTeams(), f = S().settings.format;
    return `<section class="scr teams"><header class="sh row between"><div><span class="kick">${icon('users')} Team setup</span><h1>Editorial teams</h1></div>
      <div class="row wrap"><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="boFormat" data-f="${k}">${t}</button>`).join('')}</div>
        <button class="btn ghost sm" data-a="boAuto">${icon('reset')}<span>Auto</span></button><button class="btn ghost sm" data-a="boShuffle">${icon('shuffle')}<span>Random teams</span></button><button class="btn ghost sm" data-a="boPhotos">${icon('dice')}<span>Random photos</span></button></div></header>
      <p class="muted sm">${f === 'solo' ? 'Solo: each student prepares a shorter 30–45-second story.' : f === 'pairs' ? 'Pairs: both students speak.' : 'Teams: each participant contributes at least one sentence.'} Use the arrows to move students between teams.</p>
      <div class="tcols">${b.teams.map((t, ti) => { const p = photo(t.photo); return `<div class="tcol">
        <div class="tc-h"><b>${teamName(t)}</b><span class="muted sm">${t.members.length} ${t.members.length === 1 ? 'student' : 'students'}</span></div>
        <ul class="tm">${t.members.map(id => `<li><span>${esc(eng.nameOf(id))}</span><span class="mv">${ti > 0 ? `<button class="ib xs" data-a="boMove" data-sid="${id}" data-d="-1" aria-label="Move ${esc(eng.nameOf(id))} to ${teamName(b.teams[ti - 1])}">${icon('prev')}</button>` : ''}${`<button class="ib xs" data-a="boMove" data-sid="${id}" data-d="1" aria-label="Move ${esc(eng.nameOf(id))} to the next team">${icon('next')}</button>`}</span></li>`).join('')}</ul>
        <div class="tc-ph">${img(p.img)}<span>${esc(p.title)}</span></div>
        <label class="lab">Photo <select data-a="boPhoto" data-t="${ti}" aria-label="Photo for ${teamName(t)}">${BO.photos.map(x => `<option value="${x.id}" ${x.id === t.photo ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label></div>`; }).join('')}</div>
      <details class="pbank"><summary>${icon('camera')} Breakout photo bank (6 photos)</summary><div class="pgrid">${BO.photos.map(p => `<figure class="pcard">${img(p.img)}<figcaption><b>${esc(p.title)}</b><span>${esc(p.situation)}</span></figcaption></figure>`).join('')}</div></details></section>`;
  },
  bind: root => { root.addEventListener('change', e => { const t = e.target; if (t.matches('select[data-a="boPhoto"]')) { S().breakout.teams[+t.dataset.t].photo = t.value; save(); rerender(); } }); }
};
Object.assign(ACT, {
  boFormat: el => { S().settings.format = el.dataset.f; buildTeams(false); rerender(); },
  boAuto: () => { buildTeams(false); rerender(); toast('Teams rebuilt'); },
  boShuffle: () => { const pics = S().breakout ? S().breakout.teams.map(t => t.photo) : null; buildTeams(true); if (pics) S().breakout.teams.forEach((t, i) => { if (pics[i]) t.photo = pics[i]; }); save(); rerender(); },
  boPhotos: () => { const b = ensureTeams(), pics = photoOrder(); b.teams.forEach((t, i) => { t.photo = pics[i % pics.length]; }); save(); sfx('ping'); rerender(); },
  boPhoto: () => {},
  boMove: el => { const b = ensureTeams(), sid = el.dataset.sid, d = +el.dataset.d; const i = b.teams.findIndex(t => t.members.includes(sid)); let j = i + d;
    if (j >= b.teams.length) { b.teams.push({ id: LETTERS[b.teams.length], members: [], photo: shuffle(BO.photos.map(p => p.id)).find(p => !b.teams.some(t => t.photo === p)) || BO.photos[0].id }); }
    if (j < 0) return; b.teams[i].members = b.teams[i].members.filter(x => x !== sid); b.teams[j].members.push(sid); b.teams = b.teams.filter(t => t.members.length); b.teams.forEach((t, k) => { t.id = LETTERS[k]; }); save(); rerender(); }
});

/* ═════════ 6.5 Breakout Workspace (Mission Cards) ═════════ */
let mtab = 'mission';
function missionCard(t) {
  const p = photo(t.photo), solo = t.members.length === 1;
  const tabs = [['mission', 'Mission'], ['questions', 'Guiding questions'], ['vocab', 'Vocabulary help'], ['grammar', 'Grammar help'], ['roles', solo ? 'Starters' : 'Roles']];
  const body = {
    mission: `<p class="sit">${esc(p.situation)}</p><ol class="reqs sm">${BO.reqs.map((r, i) => `<li><i>${i + 1}</i><span>${esc(i === 5 && solo ? 'Present your story in 30–45 seconds.' : r)}</span></li>`).join('')}</ol><p class="note">${esc(BO.note)}</p>`,
    questions: `<ol class="gq">${BO.guiding.map(q => `<li>${esc(q)}</li>`).join('')}</ol>`,
    vocab: `<div class="chips">${L.vocab.map(v => `<span class="chip vx" title="${esc(v.def)}">${esc(v.w)}</span>`).join('')}</div>`,
    grammar: `<div class="gh"><div><b class="ga">ACTIVE · -ing</b>${BO.grammarHelp.active.map(x => `<span>${esc(x)}</span>`).join('')}</div><div><b class="gp">PASSIVE · V3</b>${BO.grammarHelp.passive.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`,
    roles: `${solo ? '' : `<div class="roles">${BO.roles.map(r => `<div class="role"><b>${esc(r.r)}</b><span>${esc(r.d)}</span></div>`).join('')}</div>`}<span class="kick">Optional sentence starters</span><div class="chips">${BO.starters.map(x => `<span class="chip st">${esc(x)}</span>`).join('')}</div>`
  };
  return `<div class="mcard"><figure class="mc-ph">${img(p.img, { eager: true })}<figcaption><b>${esc(p.title)}</b></figcaption></figure>
    <div class="mc-body"><div class="mc-h"><span class="kick">FLOW · The 60-Second Article</span><h2>${teamName(t)}</h2><p class="who">${names(t).map(esc).join(' · ')}</p></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${mtab === k}" class="${mtab === k ? 'on' : ''}" data-a="mTab" data-k="${k}">${esc(l)}</button>`).join('')}</div>
      <div class="tabbody">${body[mtab]}</div>
      <label class="lab notes">Notes (optional) <textarea data-team="${t.id}" rows="2" placeholder="Title? Key ideas? Who says what?">${esc(S().teamNotes[t.id] || '')}</textarea></label></div></div>`;
}
VIEWS['s6-work'] = {
  render: () => {
    const b = ensureTeams(), t = b.teams[b.view] || b.teams[0];
    if (!K.T.total || K.T.label !== 'Preparation') K.timerSet(S().settings.prepMin * 60, 'Preparation');
    const sample = BO.samples[t.photo];
    return `<section class="scr work"><div class="wtabs">${b.teams.map((x, i) => `<button class="${i === b.view ? 'on' : ''}" data-a="wTeam" data-i="${i}"><b>${teamName(x)}</b><span>${esc(photo(x.photo).title)}</span></button>`).join('')}</div>
      <div class="wgrid">${missionCard(t)}
        <aside class="wside">${K.timerPanel('Preparation')}
          <div class="share"><span class="kick">Send before Zoom rooms open</span>
            <button class="btn ghost sm" data-a="wCopyLink" data-i="${b.view}">${icon('link')}<span>Copy mission link</span></button>
            <button class="btn ghost sm" data-a="wCopyText" data-i="${b.view}">${icon('copy')}<span>Copy instructions</span></button>
            <a class="btn ghost sm" href="${esc(missionUrl(t))}" target="_blank" rel="noopener">${icon('ext')}<span>Open mission page</span></a>
            <button class="btn ghost sm" data-a="wCopyAll">${icon('copy')}<span>Copy all teams</span></button>
            <p class="muted sm">The site does not create Zoom Breakout Rooms — open them in Zoom as usual. The mission page shows no names and no sample answers.</p></div>
          <div class="tch sampl">${revealBtn('sample:' + t.photo, 'Teacher-only sample article', 'eye')}${revealBox('sample:' + t.photo, `<h4>${esc(sample.title)}</h4><p class="samp">${fmt(sample.t)}</p><p class="muted sm"><span class="vx">vocabulary</span> · <span class="ga">active</span> · <span class="gp">passive</span></p>`, 'ans')}</div></aside></div></section>`;
  },
  bind: root => { root.addEventListener('input', e => { const t = e.target; if (t.matches('textarea[data-team]')) { S().teamNotes[t.dataset.team] = t.value.slice(0, 600); save(); } }); }
};
Object.assign(ACT, {
  mTab: el => { mtab = el.dataset.k; rerender(); },
  wTeam: el => { S().breakout.view = +el.dataset.i; save(); rerender(); },
  wCopyLink: el => { const t = ensureTeams().teams[+el.dataset.i]; K.copyText(missionUrl(t), teamName(t) + ' link copied'); if (location.protocol === 'file:') toast('Opened from a file: this link works only on this computer — use “Copy instructions”', 'warn'); },
  wCopyText: el => { const t = ensureTeams().teams[+el.dataset.i]; K.copyText(missionText(t), teamName(t) + ' instructions copied'); },
  wCopyAll: () => K.copyText(ensureTeams().teams.map(t => `${teamName(t)} (${names(t).join(', ')}): ${missionUrl(t)}`).join('\n'), 'All team links copied')
});

/* ═════════ 6.7 Editorial Presentations ═════════ */
VIEWS['s6-present'] = {
  render: () => {
    const b = ensureTeams(), s = S(), i = Math.min(s.presentIdx || 0, b.teams.length), voting = i >= b.teams.length;
    if (voting) {
      const max = Math.max(0, ...b.teams.map(t => s.votes[t.id] || 0));
      return `<section class="scr vote"><header class="sh"><span class="kick">${icon('star')} Optional · if there is time</span><h1>Featured Story vote</h1><p class="muted">Every team is published in Issue #01. The story with the most votes gets the Featured Story title.</p></header>
        <div class="vgrid">${b.teams.map(t => { const p = photo(t.photo), feat = s.featured && s.featured.includes(t.id);
          return `<div class="vcard ${feat ? 'feat' : ''}">${img(p.img)}<div class="vb"><b>${teamName(t)}</b><span>${esc(p.title)}</span>
            <span class="vctl tch"><button class="ib xs" data-a="vote" data-t="${t.id}" data-d="-1" aria-label="Remove a vote">${icon('minus')}</button><em>${s.votes[t.id] || 0}</em><button class="ib xs" data-a="vote" data-t="${t.id}" data-d="1" aria-label="Add a vote">${icon('plus')}</button></span>
            ${feat ? `<span class="badge">${icon('award')} FEATURED STORY</span>` : '<span class="badge pub">PUBLISHED</span>'}</div></div>`; }).join('')}</div>
        <div class="row center"><button class="btn lime" data-a="announce" ${max ? '' : 'disabled'}>${icon('award')}<span>Announce the Featured Story</span></button><button class="btn ghost" data-a="presGo" data-i="${b.teams.length - 1}">${icon('prev')}<span>Back to presentations</span></button></div></section>`;
    }
    const t = b.teams[i], p = photo(t.photo), ck = s.checks[t.id] || {};
    const sec = t.members.length === 1 ? 45 : s.settings.presentSec;
    if (K.T.label !== 'Presenting ' + teamName(t)) K.timerSet(sec, 'Presenting ' + teamName(t));
    return `<section class="scr present"><div class="ptabs">${b.teams.map((x, k) => `<button class="${k === i ? 'on' : ''}" data-a="presGo" data-i="${k}">${teamName(x)}</button>`).join('')}<button data-a="presGo" data-i="${b.teams.length}">${icon('star')} Vote</button></div>
      <div class="pgrid2"><figure class="pp">${img(p.img, { eager: true })}<figcaption><span class="kick">Now presenting</span><b>${teamName(t)}</b><em>${names(t).map(esc).join(' · ')}</em></figcaption></figure>
        <aside class="pside">${K.timerPanel('Presenting ' + teamName(t))}
          <details class="tch chk-list"><summary>${icon('list')} Teacher checklist</summary>${BO.checklist.map((c, k) => `<label class="chk"><input type="checkbox" data-a="ck" data-t="${t.id}" data-k="${k}" ${ck[k] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}
            <p class="muted sm">Marked by you — no automatic scoring of spoken answers.</p></details>
          <div class="row wrap">${i > 0 ? `<button class="btn ghost sm" data-a="presGo" data-i="${i - 1}">${icon('prev')}<span>Previous team</span></button>` : ''}<button class="btn pri sm" data-a="presGo" data-i="${i + 1}"><span>${i + 1 < b.teams.length ? 'Next team' : 'Featured Story vote'}</span>${icon('next')}</button></div></aside></div></section>`;
  }
};
Object.assign(ACT, {
  presGo: el => { S().presentIdx = +el.dataset.i; K.timerStop(); save(); rerender(); },
  ck: el => { const s = S(); s.checks[el.dataset.t] = s.checks[el.dataset.t] || {}; s.checks[el.dataset.t][el.dataset.k] = el.checked; save(); },
  vote: el => { const s = S(); s.votes[el.dataset.t] = Math.max(0, (s.votes[el.dataset.t] || 0) + (+el.dataset.d)); s.featured = null; save(); rerender(); },
  announce: () => { const s = S(), b = ensureTeams(); const max = Math.max(...b.teams.map(t => s.votes[t.id] || 0)); s.featured = b.teams.filter(t => (s.votes[t.id] || 0) === max).map(t => t.id); save(); sfx('win'); rerender(); }
});
VIEWS['s6-done'] = { render: () => `<section class="scr done">${approved(5)}${message('s6-done', L.messages.mia4, { cls: 'compact', after: `<p class="unlock">${icon('lock')} Publication unlocked</p>` })}</section>` };

/* ═════════ STAGE 7 · PUBLICATION ═════════ */
let publishing = false;
VIEWS['s7-publish'] = {
  render: () => {
    const s = S(), P = L.publish, ok = K.publishUnlocked(), n = K.missionsDone();
    return `<section class="scr publish"><div class="pub-cover ${s.published ? 'done' : ''}" id="pubCover">
        <div class="pc-img">${img('publish-ready', { eager: true })}</div>
        <div class="pc-ov"><span class="pc-k">${esc(P.issue)} · ${esc(P.theme)}</span><h1 class="mast"><span>FLOW</span><small>MAGAZINE</small></h1><p>${esc(P.sub)}</p></div>
        <div class="pages" aria-hidden="true"><i></i><i></i><i></i></div><div class="pstamp" aria-hidden="true">PUBLISHED</div></div>
      <aside class="pub-side"><span class="kick">${icon('mag')} The Big Publication</span><h2>${ok ? 'All editorial missions completed.' : n + ' of 5 missions completed'}</h2>
        <ul class="mdone">${L.missions.map(m => `<li class="${s.missions[m.n] ? 'on' : ''}">${icon(s.missions[m.n] ? 'check' : 'lock')}<span>${esc(m.done)}</span></li>`).join('')}</ul>
        ${s.published ? `<p class="okt big">${icon('check')} Issue #01 is published!</p><button class="btn pri" data-a="goto" data-s="s7-finale">${icon('film')}<span>Watch the finale</span></button>`
          : `<button class="btn lime xl" id="pubBtn" data-a="publish" ${ok ? '' : 'disabled'}>${icon('send')}<span>PUBLISH MAGAZINE</span></button>
             ${ok ? '' : `<p class="muted sm">Finish all five missions to unlock — or use the teacher override.</p><button class="btn ghost sm tch" data-a="overrideNow">${icon('lock')}<span>Teacher override</span></button>`}`}
        <p class="muted sm">A fictional story ending — nothing is published online.</p></aside></section>`;
  }
};
Object.assign(ACT, {
  overrideNow: () => { S().override = true; save(); rerender(); toast('Unlocked by the teacher'); },
  publish: el => {
    const s = S();
    if (publishing || s.published || !K.publishUnlocked()) return;
    publishing = true; el.disabled = true; el.setAttribute('aria-disabled', 'true');
    s.published = true; s.publishedAt = Date.now(); saveNow();
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('#pubCover').classList.add('go'); sfx('stamp'); setTimeout(() => sfx('win'), 500);
    setTimeout(() => { publishing = false; if (S().scr === 's7-publish') go('s7-finale'); }, reduce ? 400 : 2300);
  }
});
VIEWS['s7-finale'] = {
  render: () => `<section class="scr vid finale"><div class="vid-head"><span class="kick">${icon('film')} Issue #01 · Going live</span></div>
    <div class="fin-wrap">${K.videoBlock('finale')}<div class="accomp" id="accomp" ${S().finaleSeen ? '' : 'hidden'}><h1>MISSION ACCOMPLISHED!</h1><button class="btn lime" data-a="next">${icon('next')}<span>Continue</span></button></div></div></section>`,
  bind: root => {
    const show = () => { const a = $('#accomp', root); if (a) { a.hidden = false; S().finaleSeen = true; save(); sfx('chime'); } };
    K.bindVideos(root, { onEnd: show, fallbackImg: 'flow-magazine-published', onFail: () => { const a = $('#accomp'); if (a) { a.hidden = false; a.insertAdjacentHTML('afterbegin', '<p class="okt">Issue #01 is published.</p>'); } } });
    const v = $('video', root);
    if (v && S().publishedAt && Date.now() - S().publishedAt < 15000) v.play().catch(() => {});
    const b = $('[data-a="vSkip"]', root); if (b) b.onclick = () => { if (v) v.pause(); show(); };
  }
};
VIEWS['s7-done'] = {
  render: () => `<section class="scr congrats"><figure class="cg-ph">${img('team-celebrates', { eager: true })}</figure>
    <div class="cg-body"><span class="kick">${icon('award')} Issue #01 is out</span><h1>CONGRATULATIONS, EDITORIAL TEAM!</h1>
      <ul class="mdone big">${L.missions.map((m, i) => `<li class="on" style="--i:${i}">${icon('check')}<span>${esc(m.done)}</span></li>`).join('')}</ul>
      <blockquote style="--cc:${L.cast.mia.color}"><span class="av">${img('cast-mia', { cls: 'avi' })}</span><p>${L.messages.miaFinal.paras.map(esc).join(' ')}</p><cite>Mia · Editor-in-chief</cite></blockquote>
      ${readerChip('s7-done', 'Reads Mia’s message')}</div></section>`
};

/* ═════════ STAGE 8 · SUMMARY ═════════ */
VIEWS['s8-summary'] = {
  render: () => {
    const s = S(), sm = L.summary;
    return `<section class="scr summary"><header class="sh"><span class="kick">${icon('list')} Lesson 39 · Summary</span><h1>Today we revised</h1></header>
      <div class="sumgrid"><ul class="rev">${sm.revised.map(r => `<li><b>${esc(r.k)}</b><span>${esc(r.v)}</span></li>`).join('')}</ul>
        <div class="exit"><span class="kick">Quick exit questions</span>
          <div class="row wrap tch pick">${sm.exit.map((e, i) => `<button class="chip ${s.exitSel.includes(i) ? 'on' : ''}" data-a="exitPick" data-i="${i}" aria-pressed="${s.exitSel.includes(i)}">${i + 1}</button>`).join('')}<span class="muted sm">choose 1–2</span></div>
          <ol class="exq">${s.exitSel.map(i => sm.exit[i]).filter(Boolean).map((e, k) => `<li><span>${esc(e.q)}</span>${readerChip('exit' + s.exitSel[k], 'Answers')}${e.a ? revealBtn('exit:' + s.exitSel[k], 'Answer', 'eye', { cls: 'xs' }) + revealBox('exit:' + s.exitSel[k], `<p>${esc(e.a)}</p>`, 'ans') : ''}</li>`).join('')}</ol></div></div>
      <div class="reflect"><span class="kick">Optional self-reflection</span><h3>How confident do you feel after today’s lesson?</h3>
        <div class="rgrid">${sm.reflect.map((r, i) => `<div class="ropt"><i>${i + 1}</i><span>${esc(r)}</span></div>`).join('')}</div>
        <p class="muted">Send the number privately to your teacher in the Zoom chat. Nobody else sees it.</p>
        <details class="tch"><summary>Private tally (teacher only)</summary><div class="row wrap">${sm.reflect.map((r, i) => `<span class="tally">${i + 1}: <button class="ib xs" data-a="tally" data-i="${i}" data-d="-1" aria-label="Minus">${icon('minus')}</button><b>${s.reflect[i]}</b><button class="ib xs" data-a="tally" data-i="${i}" data-d="1" aria-label="Plus">${icon('plus')}</button></span>`).join('')}</div></details></div>
      <div class="row center wrap"><button class="btn ${s.completed ? 'ok' : 'pri'}" data-a="markComplete">${icon('check')}<span>${s.completed ? 'Lesson 39 completed ✓' : 'Mark Lesson 39 as completed'}${s.group ? ' · Group ' + esc(s.group) : ''}</span></button>
        <button class="btn lime" data-a="goto" data-s="s9-games">${icon('gamepad')}<span>Open Game Zone</span></button>
        <button class="btn ghost sm tch" data-a="copyPractice" title="A page for students to revise Lesson 39 on their own">${icon('link')}<span>Copy self-practice link</span></button></div></section>`;
  },
  nextLabel: () => 'Game Zone'
};
Object.assign(ACT, {
  exitPick: el => { const s = S(), i = +el.dataset.i; if (s.exitSel.includes(i)) s.exitSel = s.exitSel.filter(x => x !== i); else { s.exitSel.push(i); if (s.exitSel.length > 2) s.exitSel.shift(); } save(); rerender(); },
  copyPractice: () => K.copyText(new URL('practice.html', location.href).href, 'Self-practice link copied'),
  tally: el => { const s = S(), i = +el.dataset.i; s.reflect[i] = Math.max(0, s.reflect[i] + (+el.dataset.d)); save(); rerender(); }
});
})();
