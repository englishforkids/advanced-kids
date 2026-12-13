/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · ЕКРАНИ 8–9: WHAT’S GOING ON? (breakout) · AND THE WINNER IS…
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L38K;
const { L, M, CFG, eng, VIEWS, UI, $, $$, esc, fmt, icon, img, explorer, bindExplorers, videoBlock, sfx, toast, modal, closeModal, save, go, setStep, stepKey, uaBtn, uaBlock, uaOn, dialogue, hash } = K;
const S = K.S();
const LET = 'ABCDEFGHIJ';
const nextBtn = (label, a) => `<button class="btn pri big" data-a="${a || 'next'}">${esc(label)}${icon('next')}</button>`;
const sceneHead = (kicker, title, extra) => `<header class="shead"><span class="kick">${esc(kicker)}</span><h1>${esc(title)}</h1>${extra || ''}</header>`;
const isLocal = () => location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);

/* ───────── команди ───────── */
function sizes(n, mode) {
  if (n <= 0) return [];
  if (mode === 'solo') return Array(n).fill(1);
  if (mode === 'pairs') { if (n === 1) return [1]; const t = Math.floor(n / 2), out = Array(t).fill(2); if (n % 2) out[out.length - 1] = 3; return out; }
  if (n <= 3) return [n];
  const t = Math.ceil(n / 3), base = Math.floor(n / t), extra = n % t;
  return Array.from({ length: t }, (_, i) => base + (i >= t - extra ? 1 : 0));
}
const avail = id => K.MEDIA_OK[id] !== false;
function photoPool() { return M.photos.map(p => p.id).filter(id => id === 'pool-party' || (avail(id) && K.MEDIA_OK[id]) || (S.breakout && S.breakout.allowDesc)); }
function assignPhotos(B) {
  const pool = photoPool();
  B.teams.forEach((t, i) => {
    if (B.photoMode === 'same') t.photo = 'pool-party';
    else if (B.photoMode === 'different') t.photo = pool[i % pool.length];
    else t.photo = pool[Math.floor(hash(S.seed + B.shuffle + 'p' + i) * pool.length)];
  });
}
function build(force) {
  const act = eng.active(), mode = S.settings.breakoutMode, photoMode = S.settings.photoMode;
  const sig = act.map(s => s.id).join(',') + '|' + mode + '|' + photoMode;
  const B = S.breakout;
  if (B && !force && (B.sig === sig || Object.keys(B.presented || {}).length)) return B;
  const shuffle = B ? (B.shuffle || 0) : 0;
  const order = act.map(s => s.id).sort((a, b) => hash(S.seed + shuffle + a) - hash(S.seed + shuffle + b));
  const sz = sizes(order.length, mode); let p = 0;
  const teams = sz.map((n, i) => { const t = { id: LET[i], sids: order.slice(p, p + n), title: '', check: {} }; p += n; return t; });
  S.breakout = { sig, mode, photoMode, teams, pi: 0, presented: {}, shuffle, allowDesc: B ? !!B.allowDesc : false };
  assignPhotos(S.breakout); S.votes = {}; S.votesClosed = false; save();
  return S.breakout;
}
const roles = n => M.roles[Math.min(4, Math.max(1, n))].concat(n > 4 ? Array(n - 4).fill('Add one funny detail to the story.') : []);
const usesSame = B => B.teams.every(t => t.photo === B.teams[0].photo);
function missionUrl(t, B) {
  const u = new URL('mission.html', location.href);
  u.search = new URLSearchParams({ m: t.photo, t: t.id, n: String(t.sids.length), p: String(S.settings.prepMin || 3) }).toString();
  return u.href;
}
function missionText(t) {
  return [`THE PHOTO CHALLENGE — FINAL ROUND · TEAM ${t.id}`, `${M.title} ${M.subtitle}`, M.lead.join(' '), '',
    ...M.steps.map((s, i) => `${i + 1}. ${s.t} ${s.q.join(' ')}`), `${M.final}`, '', 'LANGUAGE CHALLENGE (whole team):', ...M.req.map(r => `• ${r.t} — e.g. ${r.ex}`), '',
    'Roles:', ...roles(t.sids.length).map((r, i) => `Speaker ${i + 1}: ${r}`), '', `Preparation: ${S.settings.prepMin || 3} minutes · Presentation: about 1 minute. Everyone speaks!`].join('\n');
}
async function missionPNG(t) {
  const W = 1600, H = 1000, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#0D0F14'; g.fillRect(0, 0, W, H);
  const meta = K.MEDIA.images[t.photo];
  const im = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = meta.src; });
  const pw = 900, ph = 560;
  if (im) { const s = Math.min(pw / im.width, ph / im.height); const w = im.width * s, h = im.height * s; g.drawImage(im, 50 + (pw - w) / 2, 140 + (ph - h) / 2, w, h); }
  else { g.fillStyle = '#1C2230'; g.fillRect(50, 140, pw, ph); g.fillStyle = '#B5BFCE'; g.font = '28px Manrope, sans-serif'; wrap(g, meta.scene, 90, 380, pw - 80, 38); }
  g.strokeStyle = '#FFD54A'; g.lineWidth = 6; [[50, 140, 1, 1], [50 + pw, 140, -1, 1], [50, 140 + ph, 1, -1], [50 + pw, 140 + ph, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x + a * 50, y); g.lineTo(x, y); g.lineTo(x, y + b * 50); g.stroke(); });
  g.fillStyle = '#FFD54A'; g.font = '800 30px Manrope, sans-serif'; g.fillText('THE PHOTO CHALLENGE · FINAL ROUND · TEAM ' + t.id, 50, 70);
  g.fillStyle = '#F8FAFC'; g.font = '800 54px Manrope, sans-serif'; g.fillText(M.title, 50, 122);
  let y = 150; g.font = '700 26px Manrope, sans-serif';
  M.steps.forEach((s, i) => { g.fillStyle = '#FFD54A'; g.fillText(`${i + 1}. ${s.t}`, 990, y + 30); g.fillStyle = '#B5BFCE'; g.font = '24px Manrope, sans-serif'; y = wrap(g, s.q.join(' '), 990, y + 64, 560, 30); g.font = '700 26px Manrope, sans-serif'; y += 12; });
  g.fillStyle = '#F8FAFC'; g.fillText(M.final, 990, y + 30); y += 70;
  const col = { blue: '#4DA3FF', orange: '#FF9D48', green: '#45D6A0' };
  g.font = '700 24px Manrope, sans-serif'; g.fillStyle = '#F8FAFC'; g.fillText('LANGUAGE CHALLENGE', 50, 760);
  M.req.forEach((r, i) => { g.fillStyle = col[r.c]; g.fillRect(50 + i * 520, 780, 490, 8); g.font = '700 26px Manrope, sans-serif'; g.fillText(r.t, 50 + i * 520, 830); g.fillStyle = '#B5BFCE'; g.font = '22px Manrope, sans-serif'; g.fillText(r.ex, 50 + i * 520, 866); });
  g.fillStyle = '#B5BFCE'; g.font = '22px Manrope, sans-serif'; g.fillText('Sentence starters: ' + M.story.slice(0, 4).join('  ·  '), 50, 930);
  g.fillText(`${S.settings.prepMin || 3} min to prepare · about 1 min to present · everyone speaks`, 50, 966);
  const a = document.createElement('a'); a.download = `mission-team-${t.id}.png`; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
}
function wrap(g, text, x, y, w, lh) { const words = String(text).split(' '); let line = ''; words.forEach(wd => { const tst = line ? line + ' ' + wd : wd; if (g.measureText(tst).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = tst; }); if (line) g.fillText(line, x, y); return y; }
function copy(text, ok) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(ok, 'ok')).catch(() => { modal(`<h2>Copy</h2><textarea class="in" rows="10" style="width:100%">${esc(text)}</textarea>`, { label: 'Copy' }); }); }

/* ───────── SCREEN 8 ───────── */
function teamCard(t, B, i, teacher) {
  const r = roles(t.sids.length);
  return `<div class="team" style="--tc:${['#4DA3FF', '#FF9D48', '#45D6A0', '#AD8BFF', '#FFD54A', '#FF717D', '#4DA3FF', '#FF9D48', '#45D6A0', '#AD8BFF'][i]}">
    <div class="thd"><b>TEAM ${t.id}</b><span>${t.sids.length} ${t.sids.length === 1 ? 'student' : 'students'}</span></div>
    <ol class="roles">${t.sids.map((sid, j) => `<li><b>${esc(eng.nameOf(sid))}</b><span>${esc(r[j])}</span>${teacher && B.teams.length > 1 ? `<select class="in sm" data-a="moveSt" data-sid="${sid}" aria-label="Move ${esc(eng.nameOf(sid))}">${B.teams.map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>Team ${x.id}</option>`).join('')}</select>` : ''}</li>`).join('')}</ol>
    ${teacher ? `<div class="tph">${B.photoMode === 'same' ? '' : `<select class="in sm" data-a="teamPhoto" data-t="${t.id}" aria-label="Photo for team ${t.id}">${M.photos.map(p => `<option value="${p.id}" ${t.photo === p.id ? 'selected' : ''} ${p.id === 'pool-party' || K.MEDIA_OK[p.id] || B.allowDesc ? '' : 'disabled'}>${esc(p.id.replace('breakout-', ''))}${p.id === 'pool-party' || K.MEDIA_OK[p.id] ? '' : B.allowDesc ? ' (description only)' : ' (not uploaded)'}</option>`).join('')}</select>`}</div>
      <div class="acc"><button class="btn ghost sm" data-a="mOpen" data-t="${t.id}">${icon('ext')}Open</button><button class="btn ghost sm" data-a="mCopy" data-t="${t.id}">${icon('link')}Copy link</button>
      <button class="btn ghost sm" data-a="mText" data-t="${t.id}">${icon('copy')}Instructions</button><button class="btn ghost sm" data-a="mPng" data-t="${t.id}">${icon('download')}PNG</button>
      <button class="btn ghost sm" data-a="mPrint" data-t="${t.id}">${icon('print')}Print</button><button class="btn ghost sm" data-a="mQr" data-t="${t.id}">${icon('qr')}QR</button></div>` : ''}</div>`;
}
VIEWS.s8 = {
  steps: () => ['brief', 'setup', 'mission', 'present'],
  nextLabel: k => k === 'present' ? (S.breakout && S.breakout.pi < S.breakout.teams.length - 1 ? 'Next team' : 'And the winner is…') : k === 'setup' ? 'Show the mission' : null,
  render(k) {
    const B = build();
    if (k === 'brief') return `<div class="finalscene">${img('pool-party', { cls: 'bgimg dim blur' })}<div class="endbox uascope">${sceneHead('ACT 5 · THE FINAL CHALLENGE', M.title, `<p class="subt">${esc(M.subtitle)}</p>`)}
      <div class="hostline">${icon('award')}<p>${esc(L.hostFinal.t)} ${uaBtn('hf')}</p></div>${uaBlock('hf', L.hostFinal.ua)}${nextBtn('SET UP THE TEAMS')}</div></div>`;
    if (k === 'setup') {
      const pool = M.photos.filter(p => p.id !== 'pool-party');
      return `<div class="bsetup">${sceneHead('BREAKOUT MISSION · TEACHER', 'TEAMS & ACCESS')}
        <div class="row wrap"><div><label class="lab">Mode</label><div class="seg">${[['solo', 'Solo'], ['pairs', 'Pairs'], ['teams', 'Teams']].map(([v, t]) => `<button class="${S.settings.breakoutMode === v ? 'on' : ''}" data-a="bMode" data-v="${v}">${t}</button>`).join('')}</div></div>
          <div><label class="lab">Photos</label><div class="seg">${[['same', 'Same photo'], ['different', 'Different photos'], ['random', 'Random']].map(([v, t]) => `<button class="${S.settings.photoMode === v ? 'on' : ''}" data-a="bPhoto" data-v="${v}">${t}</button>`).join('')}</div></div>
          <button class="btn ghost" data-a="bShuffle">${icon('shuffle')}Shuffle teams</button></div>
        ${S.settings.photoMode !== 'same' ? `<p class="muted sm">Alternative photos: ${pool.map(p => `<span class="tag ${K.MEDIA_OK[p.id] ? 'ok' : ''}">${esc(p.id.replace('breakout-', ''))}${K.MEDIA_OK[p.id] ? '' : ' — not uploaded'}</span>`).join(' ')}
          <label class="tg inline"><input type="checkbox" data-a="bDesc" ${B.allowDesc ? 'checked' : ''}><span>Allow missing photos as description cards</span></label></p>` : `<p class="muted sm">Same Photo mode: every team gets the pool-party photo. Don’t tell them — it’s revealed after the presentations.</p>`}
        <div class="teams">${B.teams.map((t, i) => teamCard(t, B, i, true)).join('')}</div>
        <p class="muted sm">${isLocal() ? `${icon('help')} The lesson is running locally — remote students can’t open these links. Use PNG or Print instead.` : 'Links contain only the photo and team letter — no names or private data.'}</p></div>`;
    }
    if (k === 'mission') {
      if (!K.T.total) K.timerSet(30, 'Instructions', 's8');
      const same = usesSame(B), photo = B.teams[0].photo;
      return `<div class="mission"><div class="mleft">${same ? `<div class="mphoto">${explorer('mp', photo, {})}</div>` : `<div class="mphoto multi">${B.teams.map(t => `<figure>${img(t.photo, { cls: 'ph' })}<figcaption>TEAM ${t.id}</figcaption></figure>`).join('')}</div>`}${K.timerPanel()}</div>
        <div class="mpanel uascope"><span class="kick2">THE FINAL CHALLENGE</span><h2 class="mt">${esc(M.title)}</h2><p class="lead">${M.lead.map(esc).join('<br>')} ${uaBtn('ml')}</p>${uaBlock('ml', [M.leadUa].concat(M.steps.map((s, i) => (i + 1) + '. ' + s.ua), [M.finalUa, M.noteUa], M.req.map(r => '• ' + r.ua), [M.reqNoteUa]).join(' '))}
          <ol class="msteps">${M.steps.map((s, i) => `<li><b>${esc(s.t)}</b><span>${s.q.map(esc).join(' ')}</span></li>`).join('')}</ol>
          <p class="final">${icon('star')}${esc(M.final)}</p>
          <div class="reqs">${M.req.map(r => `<span class="req ${r.c}"><b>${esc(r.t)}</b><em>${esc(r.ex)}</em></span>`).join('')}</div>
          <div class="row wrap"><button class="btn ghost sm" data-a="mHelp">${icon('help')}Help</button><button class="btn ghost sm" data-a="mHint">${icon('bulb')}GIVE US A HINT</button><button class="btn ghost sm tch" data-a="mIcq">${icon('list')}ICQs</button>
            <button class="btn ghost sm tch" data-a="tPhase" data-s="30" data-l="Instructions">Instructions 0:30</button><button class="btn ghost sm tch" data-a="tPhase" data-s="${(S.settings.prepMin || 3) * 60}" data-l="Preparation">Preparation ${S.settings.prepMin || 3}:00</button></div>
          ${UI.extra.hint ? `<p class="hintt big">${icon('bulb')} ${esc(UI.extra.hint)}</p>` : ''}</div></div>`;
    }
    /* present */
    const t = B.teams[B.pi] || B.teams[0], r = roles(t.sids.length), ch = t.check || {};
    return `<div class="present">${sceneHead('PRESENTATION · TEAM ' + (B.pi + 1) + ' OF ' + B.teams.length, 'TEAM ' + t.id + ' — YOUR STORY')}
      <div class="psplit"><div class="pphoto">${explorer('pp', t.photo, {})}</div>
      <div class="ppanel"><label class="lab" for="ttl">Story title</label><input class="in big" id="ttl" maxlength="60" value="${esc(t.title)}" placeholder="Type the team’s title…">
        <ol class="roles">${t.sids.map((sid, j) => `<li><b>${esc(eng.nameOf(sid))}</b><span>${esc(r[j])}</span></li>`).join('')}</ol>
        <div class="checks">${M.req.map(q => `<button class="chk ${q.c} ${ch[q.c] ? 'on' : ''}" data-a="pChk" data-c="${q.c}" aria-pressed="${!!ch[q.c]}">${icon(ch[q.c] ? 'check' : 'plus')}${esc(q.t)}</button>`).join('')}
          <button class="chk all ${ch.all ? 'on' : ''}" data-a="pChk" data-c="all" aria-pressed="${!!ch.all}">${icon(ch.all ? 'check' : 'users')}Everyone spoke</button></div>
        ${K.timerPanel('Presentation')}</div></div></div>`;
  },
  after(k, root) {
    bindExplorers(root, {});
    if (k === 'setup') { probeAll().then(changed => { if (changed && stepKey() === 'setup' && S.scr === 's8') K.draw(); }); }
    if (k === 'present') {
      const B = S.breakout, t = B.teams[B.pi]; if (!(K.T.label === 'Presentation' && K.T.scope === 's8p' + t.id)) K.timerSet(60, 'Presentation', 's8p' + t.id);
      K.T.scope = 's8p' + t.id; const i = $('#ttl', root); if (i) i.addEventListener('input', () => { t.title = i.value.slice(0, 60); save(); });
    }
  },
  next(k) {
    if (k === 'present') { const B = S.breakout; B.presented[B.teams[B.pi].id] = true; if (B.pi < B.teams.length - 1) { B.pi++; save(); K.timerClear(); K.draw(); return true; } save(); K.timerClear(); go('s9'); return true; }
    return false;
  },
  prev(k) { if (k === 'present' && S.breakout && S.breakout.pi > 0) { S.breakout.pi--; save(); K.timerClear(); K.draw(); return true; } return false; },
  act: {
    bMode: b => { S.settings.breakoutMode = b.dataset.v; build(true); K.draw(); },
    bPhoto: b => { S.settings.photoMode = b.dataset.v; const B = build(true); B.photoMode = b.dataset.v; assignPhotos(B); save(); K.draw(); },
    bShuffle: () => { const B = S.breakout || build(); B.shuffle = (B.shuffle || 0) + 1; build(true); K.draw(); },
    bDesc: b => { S.breakout.allowDesc = b.checked; assignPhotos(S.breakout); save(); K.draw(); },
    moveSt: b => { const B = S.breakout, sid = b.dataset.sid, to = b.value; B.teams.forEach(t => { t.sids = t.sids.filter(x => x !== sid); }); B.teams.find(t => t.id === to).sids.push(sid); B.teams = B.teams.filter(t => t.sids.length); B.teams.forEach((t, i) => { t.id = LET[i]; }); save(); K.draw(); },
    teamPhoto: b => { S.breakout.teams.find(t => t.id === b.dataset.t).photo = b.value; save(); K.draw(); },
    mOpen: b => { const t = team(b); window.open(missionUrl(t), '_blank', 'noopener'); },
    mCopy: b => { const t = team(b); if (isLocal()) { toast('Local lesson — remote students can’t open this link. Use PNG or Print.', 'warn'); return; } copy(missionUrl(t), 'Mission link copied'); },
    mText: b => copy(missionText(team(b)), 'Instructions copied'),
    mPng: b => { missionPNG(team(b)).catch(() => toast('PNG export is not supported in this browser')); },
    mPrint: b => { const u = missionUrl(team(b)) + '&print=1'; window.open(u, '_blank', 'noopener'); },
    mQr: b => { const t = team(b), url = missionUrl(t);
      if (isLocal()) { modal(`<h2>QR CODE</h2><p>This lesson is running locally, so there is no shareable link. Download the mission card (PNG) or print it instead.</p>`, { label: 'QR' }); return; }
      modal(`<h2>TEAM ${t.id} · MISSION</h2><div class="qr"><img alt="QR code for Team ${t.id} mission" src="https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=8&data=${encodeURIComponent(url)}"><code>${esc(url)}</code></div>`, { label: 'QR code' }); },
    mHelp: () => { const same = usesSame(S.breakout) && S.breakout.teams[0].photo === 'pool-party';
      const m = modal(`<h2>HELP</h2><div class="helpgrid"><div><h4>DESCRIBE THE PHOTO</h4><div class="chips">${(same ? M.describe : M.describeAlt).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>
        <h4>CREATE YOUR STORY</h4><div class="chips">${M.story.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></div>
        <div><h4>LESSON 37 EXPRESSIONS</h4><div class="wlist">${M.vocab.map(v => `<p><b>${esc(v.w)}</b> — ${esc(v.en)}</p>`).join('')}</div></div></div>`, { wide: true, label: 'Help' }); },
    mHint: () => { const same = usesSame(S.breakout) && S.breakout.teams[0].photo === 'pool-party'; const list = same ? M.hints : M.hintsAlt; let h; do { h = list[Math.floor(Math.random() * list.length)]; } while (h === UI.extra.hint && list.length > 1); UI.extra.hint = h; sfx('ping'); K.draw(); },
    mIcq: () => { const m = modal(`<h2>ICQs</h2><div class="col">${L.icqs.map((q, i) => `<div class="ccrow"><span>${esc(q.q)}</span><button class="btn ghost sm" data-iq="${i}">Answer</button><b hidden>${esc(q.a)}</b></div>`).join('')}</div>`, { label: 'ICQs' });
      $$('[data-iq]', m).forEach(b => b.onclick = () => { b.nextElementSibling.hidden = false; b.remove(); }); },
    tPhase: b => { K.timerSet(+b.dataset.s, b.dataset.l, 's8'); K.timerStart(); K.draw(); },
    pChk: b => { const t = S.breakout.teams[S.breakout.pi]; t.check = t.check || {}; t.check[b.dataset.c] = !t.check[b.dataset.c]; if (t.check[b.dataset.c]) sfx('ok'); save(); K.draw(); }
  },
  restart: () => { S.breakout = null; }
};
const team = b => S.breakout.teams.find(t => t.id === b.dataset.t);
async function probeAll() { let changed = false; for (const p of M.photos) { const before = K.MEDIA_OK[p.id]; await K.probe(p.id); if (before !== K.MEDIA_OK[p.id]) changed = true; } return changed; }

/* ───────── SCREEN 9 ───────── */
function contenders() {
  const B = S.breakout || build();
  const list = B.teams.map(t => ({ id: t.id, name: 'Team ' + t.id, title: t.title || 'Untitled story', photo: t.photo, members: t.sids.map(eng.nameOf).join(', ') }));
  if (list.length === 1) list.push({ id: 'ML', name: 'Mia & Leo', title: L.miaLeoStory.title, photo: 'pool-party', members: 'Mia, Leo', ml: true });
  return list;
}
function presentedAll() { const B = S.breakout; return B && B.teams.every(t => B.presented[t.id]); }
VIEWS.s9 = {
  steps: () => ['compare', 'vote', 'real', 'complete'],
  nextLabel: k => ({ compare: 'Voting', vote: S.votesClosed ? 'What really happened?' : 'Close voting', real: 'Finish the episode' })[k] || null,
  render(k) {
    const B = S.breakout || build(), cs = contenders(), same = usesSame(B);
    if (!presentedAll() && !UI.extra.s9unlock && k !== 'complete') return `<div class="alldone"><div class="okc warn">${icon('eyeoff')}</div><h2>Presentations first!</h2><p>The comparison, voting and the real story stay hidden until every team has presented.</p>
      <div class="row center"><button class="btn pri" data-a="goto" data-s="s8">${icon('prev')}Back to the presentations</button><button class="btn ghost tch" data-a="s9unlock">Show anyway (teacher)</button></div></div>`;
    if (k === 'compare') {
      const solo = B.teams.length === 1;
      return `<div class="compare">${sceneHead('STORY ENDING', solo ? 'YOUR STORY vs MIA & LEO' : same ? 'ONE PHOTO…' : 'DIFFERENT PHOTOS…')}
        <div class="cmpgrid ${same ? 'same' : ''}">${same ? `<div class="cphoto">${img(B.teams[0].photo, { cls: 'ph' })}</div>` : ''}
          <div class="cside"><div class="ctitles">${cs.map((c, i) => `<div class="ctitle" style="--d:${i * .15}s">${same ? '' : img(c.photo, { cls: 'thumb' })}<span>${esc(c.name)}</span><b>“${esc(c.title)}”</b><em>${esc(c.members)}</em></div>`).join('')}</div>
          ${solo ? `<div class="mlstory">${L.miaLeoStory.s.map(x => `<p>${fmt(x)}</p>`).join('')}</div>` : ''}
          ${dialogue(solo ? L.s9solo : same ? L.s9same : L.s9diff, 'e9')}</div></div></div>`;
    }
    if (k === 'vote') {
      const res = results();
      return `<div class="voting">${sceneHead('VOTING', S.votesClosed ? 'THE RESULTS' : 'VOTE FOR YOUR FAVOURITE')}
        <p class="muted tch">Teacher-Led Mode: count hands (or Zoom reactions) and enter the votes. Live voting is not available in this lesson.</p>
        <div class="vgrid" style="--n:${cs.length}"><span></span>${cs.map(c => `<b class="vh">${esc(c.name)}<em>“${esc(c.title)}”</em></b>`).join('')}
          ${L.awards.map(a => `<span class="vaw">${icon('award')}${esc(a.t)}</span>${cs.map(c => { const v = ((S.votes[a.id] || {})[c.id]) || 0, win = S.votesClosed && res[a.id].includes(c.id);
            return `<div class="vc ${win ? 'win' : ''}">${S.votesClosed ? `<b>${v}</b>${win ? `<span class="crown">${icon('star')}${res[a.id].length > 1 ? 'TIE!' : 'WINNER'}</span>` : ''}` : `<button class="ib" data-a="vote" data-w="${a.id}" data-c="${c.id}" data-d="-1" aria-label="Minus vote">${icon('minus')}</button><b>${v}</b><button class="ib" data-a="vote" data-w="${a.id}" data-c="${c.id}" data-d="1" aria-label="Plus vote">${icon('plus')}</button>`}</div>`; }).join('')}`).join('')}</div>
        ${S.votesClosed ? `<p class="applause">${icon('sparkle')} Every story got the class talking — brilliant work, everyone!</p><div class="row center"><button class="btn ghost sm tch" data-a="reopen">Reopen voting</button>${nextBtn('BUT WHAT REALLY HAPPENED?')}</div>`
          : `<div class="row center">${nextBtn('CLOSE VOTING & REVEAL RESULTS', 'closeVote')}</div>`}</div>`;
    }
    if (k === 'real') {
      const photos = [...new Set(B.teams.map(t => t.photo))], cur = UI.extra.realP && photos.includes(UI.extra.realP) ? UI.extra.realP : photos[0];
      const off = L.official[cur] || null, isPool = cur === 'pool-party', shown = !!(S.reveal['real-' + cur]);
      return `<div class="real">${sceneHead('THE REAL STORY', 'BUT WHAT REALLY HAPPENED?')}
        ${photos.length > 1 ? `<div class="seg">${photos.map(p => `<button class="${p === cur ? 'on' : ''}" data-a="realP" data-p="${p}">${esc((L.official[p] || {}).title || p)}</button>`).join('')}</div>` : ''}
        <div class="rsplit ${isPool && shown ? 'withd' : ''}"><div class="rmedia">${isPool && UI.extra.watch ? videoBlock('05-pool-party', { skip: false }) : img(cur, { cls: 'ph' })}
          ${isPool && !UI.extra.watch && !shown ? `<button class="btn pri big over" data-a="watchReal">${icon('play')}WATCH THE REAL STORY</button>` : ''}</div>
        ${isPool && shown ? `<div class="rdlg">${dialogue(L.finalDialogue, 'fd')}</div>` : ''}
        <div class="rstory uascope">${off ? (shown ? `<h2>${esc(off.title)}</h2><div class="rtext hl-g">${off.story.map((s, i) => `<p class="para">${fmt(s.t)}${uaOn() ? `<span class="ua" data-ua="rs${i}" lang="uk">${esc(s.ua)}</span>` : ''}</p>`).join('')}</div>
            ${uaOn() ? `<button class="btn ghost sm" data-a="uaAll">${icon('globe')}UA</button>` : ''}`
          : `<p class="instr">${isPool ? 'Watch the video first — or reveal the story straight away.' : 'Ready for the official story?'}</p><button class="btn pri" data-a="revealReal" data-p="${cur}">${icon('eye')}Reveal the story</button>`)
          : `<p class="instr">No official story for this photo.</p><button class="btn ghost" data-a="next">Skip</button>`}</div></div></div>`;
    }
    /* complete */
    const names = eng.active().map(s => s.name);
    return `<div class="complete"><div class="confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 53) % 100}%;--d:${(i % 6) * .35}s;--c:${['#FFD54A', '#4DA3FF', '#FF9D48', '#45D6A0', '#AD8BFF'][i % 5]}"></i>`).join('')}</div>
      <div class="cleft"><span class="kick2 gold">${icon('camera')}CHALLENGE COMPLETED</span><h1 class="mega sm">OFFICIAL PHOTO STORYTELLERS</h1><p class="subt">You’ve proved that one picture can tell a hundred different stories!</p>
        <div class="names">${names.map(n => `<span>${esc(n)}</span>`).join('')}</div>
        <p class="fline">${L.finalMsg.map(esc).join('<br>')}</p>
        <div class="row wrap"><button class="btn pri" data-a="markDone">${icon('check')}${S.completed ? 'Lesson marked complete' : 'MARK LESSON COMPLETE'}</button><button class="btn ghost" data-a="goto" data-s="zone">${icon('gamepad')}ENTER GAME ZONE</button><button class="btn ghost" data-a="toDash">${icon('home')}RETURN TO DASHBOARD</button></div>
        <details class="refl"><summary>${icon('msg')}Optional quick reflection — complete one sentence</summary><div class="chips">${L.reflection.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></details></div>
      <div class="cright uascope">${img('mia-leo-ending', { cls: 'endimg' })}${dialogue(L.finalChat, 'fc')}</div></div>`;
  },
  after(k, root) {
    if (k === 'complete' && !UI.extra.shot) { UI.extra.shot = true; setTimeout(() => sfx('shutter'), 250); setTimeout(() => sfx('win'), 700); }
    if (k === 'real' && UI.extra.watch && UI.autoplay) { UI.autoplay = false; const v = $('video', root); if (v) v.play().catch(() => {}); }
  },
  videoOpts: () => ({ onEnd: (vid) => { if (vid === '05-pool-party') { S.reveal['real-pool-party'] = true; save(); setTimeout(() => K.draw(), 900); } } }),
  next(k) {
    if (k === 'vote' && !S.votesClosed) { VIEWS.s9.act.closeVote(); return true; }
    if (k === 'real') { const B = S.breakout; const cur = UI.extra.realP || (B && B.teams[0].photo); if (cur && L.official[cur] && !S.reveal['real-' + cur]) { S.reveal['real-' + cur] = true; save(); K.draw(); return true; } }
    return false;
  },
  act: {
    s9unlock: () => { UI.extra.s9unlock = true; K.draw(); },
    vote: b => { const w = b.dataset.w, c = b.dataset.c; S.votes[w] = S.votes[w] || {}; S.votes[w][c] = Math.max(0, (S.votes[w][c] || 0) + (+b.dataset.d)); save(); K.draw(); },
    closeVote: () => { S.votesClosed = true; sfx('win'); save(); K.draw(); },
    reopen: () => { S.votesClosed = false; save(); K.draw(); },
    realP: b => { UI.extra.realP = b.dataset.p; UI.extra.watch = false; K.draw(); },
    watchReal: () => { UI.extra.watch = true; UI.autoplay = true; K.draw(); },
    revealReal: b => { S.reveal['real-' + b.dataset.p] = true; sfx('shutter'); save(); K.draw(); },
    markDone: () => {
      if (K.bridgeOn() && window.AKBridge.finish) { window.AKBridge.finish(); return; }
      S.completed = true; try { const d = JSON.parse(localStorage.getItem('ak_done') || '[]'); if (!d.includes(38)) { d.push(38); localStorage.setItem('ak_done', JSON.stringify(d)); } } catch (e) { /* */ }
      save(); K.draw(); toast('Lesson 38 marked as done on this device. For group progress, launch from Teacher Dashboard.', 'ok'); },
    toDash: () => { location.href = K.bridgeOn() ? '../../teacher/#/dashboard' : CFG.PLATFORM_HOME; }
  },
  restart: () => { S.votes = {}; S.votesClosed = false; Object.keys(S.reveal).filter(k => /^real-/.test(k)).forEach(k => delete S.reveal[k]); }
};
function results() {
  const cs = contenders(), out = {};
  L.awards.forEach(a => { const v = S.votes[a.id] || {}; const max = Math.max(0, ...cs.map(c => v[c.id] || 0)); out[a.id] = max > 0 ? cs.filter(c => (v[c.id] || 0) === max).map(c => c.id) : []; });
  return out;
}
window.L38B = { sizes, build, roles, missionUrl, results, contenders };
})();
