/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · МЕДІА — вступні відео (1.2), голосові повідомлення (6.2),
   фінальна сцена (9.2). Лише одна доріжка одночасно; відсутній файл →
   кадр + репліка / голос браузера (чесно підписано), без технічних помилок.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APP, L = A.L, esc = A.esc;
const S = () => A.S;
const C = who => L.cast[who];
const $ = id => document.getElementById(id);
const fmtT = s => !isFinite(s) ? '0:00' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ═════════════ 1.2 · OPENING CINEMATIC ═════════════ */
const V = { phase: 'title', idx: 0, timers: [], broken: {}, vol: 1, muted: false, fbStart: 0 };
const VIDS = L.c1.videos;
function clearT() { V.timers.forEach(clearTimeout); V.timers = []; }
function later(f, ms) { V.timers.push(setTimeout(f, ms)); }
function subsFor(list, t) { const s = list.find(x => t >= x[0] && t <= x[1]); return s ? s[2] : ''; }

A.SCR['c1-intro'] = {
  dark: () => true,
  clock: () => (VIDS[V.idx] || VIDS[0]).time.replace(/ [AP]M/, ''),
  render() {
    V.idx = Math.min(VIDS.length - 1, S().video.idx || 0);
    const v = VIDS[V.idx], interactive = S().video.mode === 'interactive';
    return `<div class="scr full"><div class="vplayer" id="vp">
      <video id="vid" playsinline preload="auto" ${A.video(v.key) ? `src="${esc(A.video(v.key))}"` : ''}></video>
      <div id="vOver"></div>
      <div class="vbar" role="toolbar" aria-label="Video controls">
        <button class="btn" data-a="vPlay" id="vPlayBtn" aria-label="Play or pause">⏸</button>
        <button class="btn" data-a="vReplay" title="Replay current video">↺</button>
        <button class="btn" data-a="vPrev" ${V.idx ? '' : 'disabled'} title="Previous video">⏮</button>
        <div class="vdots" aria-label="Video ${V.idx + 1} of 4">${VIDS.map((x, i) => `<i class="${i < V.idx ? 'done' : i === V.idx ? 'on' : ''}"></i>`).join('')}</div>
        <button class="btn" data-a="vNext" title="Next video">⏭</button>
        <button class="btn" data-a="vMute" id="vMuteBtn" aria-label="Mute">${V.muted ? '🔇' : '🔊'}</button>
        <input type="range" id="vVol" min="0" max="1" step="0.05" value="${V.vol}" aria-label="Volume">
        <button class="btn ${S().set.subtitles ? 'y' : ''}" data-a="vSubs" title="Subtitles">CC</button>
        <button class="btn ${S().set.captions ? 'y' : ''} tch" data-a="vCaps" title="Name · place · time captions">🏷</button>
        <button class="btn tch" data-a="vMode" title="Cinematic: plays all four · Interactive: pauses after each">${interactive ? '⏯ Interactive' : '🎬 Cinematic'}</button>
        <button class="btn" data-a="full" title="Fullscreen">⛶</button>
        <button class="btn y" data-a="vSkip">Skip intro ⏭</button></div></div></div>`;
  },
  after() {
    clearT();
    const vid = $('vid'); if (!vid) return;
    vid.volume = V.vol; vid.muted = V.muted;
    $('vVol').oninput = e => { V.vol = +e.target.value; vid.volume = V.vol; if (V.vol > 0 && V.muted) { V.muted = false; vid.muted = false; { const _b = $('vMuteBtn'); if (_b) _b.textContent = '🔊'; } } };
    vid.onerror = () => { V.broken[V.idx] = true; fallback(); };
    vid.ontimeupdate = () => paintOverlay(vid.currentTime);
    vid.onplay = () => { { const _b = $('vPlayBtn'); if (_b) _b.textContent = '⏸'; } };
    vid.onpause = () => { { const _b = $('vPlayBtn'); if (_b) _b.textContent = '▶'; } };
    vid.onended = () => ended();
    A.mediaStops.push(() => { clearT(); try { vid.pause(); } catch (e) { /* */ } });
    if (V.idx === 0 && !S().ui.titleShown) title(); else start();
  },
  onSpace() { A.act.vPlay(); return true; },
  onNext() { A.act.vNext(); return true; },
  onPrev() { if (V.idx > 0) { A.act.vPrev(); return true; } S().ui.titleShown = false; return false; },
  replay() { S().video.idx = 0; S().ui.titleShown = false; A.save(); A.draw(); },
  onLeave() { clearT(); },
  nextLabel: () => V.idx >= VIDS.length - 1 ? 'Open the chat ▶' : 'Next video ▶'
};
function title() {
  const t = L.c1.title, o = $('vOver');
  o.innerHTML = `<div class="titlecard" id="tcard"><div class="day">${esc(t.day)}</div><div class="tm">${esc(t.time)}</div>${t.lines.map((l, i) => `<div class="ln" style="animation-delay:${500 + i * 450}ms">${esc(l)}</div>`).join('')}</div>`;
  later(() => { S().ui.titleShown = true; A.save(); const c = $('tcard'); if (c) { c.style.transition = 'opacity 400ms'; c.style.opacity = '0'; } later(() => { o.innerHTML = ''; start(); }, 400); }, A.reduced() ? 1500 : 3000);
}
function start() {
  const vid = $('vid'); if (!vid) return;
  const v = VIDS[V.idx];
  if (!A.video(v.key) || V.broken[V.idx]) { fallback(); return; }
  paintOverlay(0);
  const p = vid.play(); if (p && p.catch) p.catch(() => { if (vid.error || V.fb || V.broken[V.idx] || !$('vOver')) return; $('vOver').insertAdjacentHTML('beforeend', `<button class="btn pri big" id="vTap" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5" data-a="vPlay">▶ Play</button>`); });
}
function paintOverlay(t) {
  const o = $('vOver'); if (!o || $('tcard') || $('rwd')) return;
  const v = VIDS[V.idx], c = C(v.who);
  const cap = S().set.captions ? `<div class="lower" style="--ac:${c.color}">${A.avatar(v.who)}<div><b>${esc(c.name)}</b><span>${esc(v.loc)} · ${esc(v.time)}</span></div></div>` : '';
  const sub = S().set.subtitles ? subsFor(v.subs, t) : '';
  const key = cap + '|' + sub + (V.fb ? 'fb' : '');
  if (o.dataset.k === key) return; o.dataset.k = key;
  o.innerHTML = (V.fb ? `<img class="still" src="${esc(A.img(v.still))}" alt="${esc(c.name)} — ${esc(v.loc)}" style="position:absolute;inset:0;object-position:${esc(A.pos(v.still))}"><div class="fallback-line">“${esc(v.line)}”</div>` : '') + cap + (sub ? `<div class="subs">${esc(sub)}</div>` : '');
}
function fallback() {
  /* немає файлу або він пошкоджений: кадр персонажа + репліка, перехід далі працює */
  V.fb = true; const o = $('vOver'); if (o) o.dataset.k = ''; paintOverlay(0);
  const b = $('vPlayBtn'); if (b) b.textContent = '▶';
  later(() => { V.fb = false; ended(); }, 4500);
}
function ended() {
  clearT(); V.fb = false;
  const last = V.idx >= VIDS.length - 1, v = VIDS[V.idx];
  if (last) {
    A.sfx('notify');
    const o = $('vOver'); if (o) o.innerHTML = `<div class="rewind" id="rwd" style="background:rgba(11,17,30,.6)"><div style="font-size:4rem">💬</div><div class="lbl">1 NEW MESSAGE · SATURDAY SURVIVORS</div><button class="btn pri big" data-a="vToChat">OPEN THE CHAT ▶</button></div>`;
    if (S().video.mode !== 'interactive') later(() => A.go('c2-chat'), 2600);
    return;
  }
  if (S().video.mode === 'interactive') {
    const o = $('vOver'); if (o) o.insertAdjacentHTML('beforeend', `<div class="rewind" id="rwd" style="background:rgba(11,17,30,.55)"><div class="lbl">PAUSED · WHAT’S THE PROBLEM?</div><button class="btn pri big" data-a="vNext">Next video ▶</button></div>`);
    return;
  }
  if (v.after) rewind(v.after, () => go(V.idx + 1)); else go(V.idx + 1);
}
function rewind(a, cb) {
  const o = $('vOver'); if (!o) { cb(); return; }
  A.sfx('whoosh');
  o.innerHTML = `<div class="rewind" id="rwd"><div class="lbl">${esc(a.label)}</div><div class="bigclock"><b></b><i></i></div><div class="tm" id="rwdT">${esc(a.from)}</div></div>`;
  const from = 11 * 60 + 47, to = 13 * 60 + 12, dur = A.reduced() ? 50 : 1500, t0 = performance.now();
  const tick = now => { const k = Math.min(1, (now - t0) / dur), m = Math.round(from + (to - from) * k), el = $('rwdT'); if (el) el.textContent = `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${Math.floor(m / 60) < 12 ? 'AM' : 'PM'}`; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  later(() => { cb(); }, A.reduced() ? 600 : 2100);
}
function go(i) { S().video.idx = Math.max(0, Math.min(VIDS.length - 1, i)); A.save(); A.draw(); }
A.act.vPlay = () => {
  const vid = $('vid'); if (!vid) return; const tap = $('vTap'); if (tap) tap.remove();
  if (V.fb || !A.video(VIDS[V.idx].key) || V.broken[V.idx]) { ended(); return; }
  if ($('rwd')) { A.act.vNext(); return; }
  if (vid.paused) { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } else vid.pause();
};
A.act.vReplay = () => { const vid = $('vid'); clearT(); V.fb = false; const o = $('vOver'); if (o) { o.innerHTML = ''; o.dataset.k = ''; } if (vid && A.video(VIDS[V.idx].key) && !V.broken[V.idx]) { vid.currentTime = 0; vid.play().catch(() => {}); } else fallback(); };
A.act.vPrev = () => { clearT(); go(V.idx - 1); };
A.act.vNext = () => { clearT(); if (V.idx >= VIDS.length - 1) { A.go('c2-chat'); return; } go(V.idx + 1); };
A.act.vSkip = () => { clearT(); S().ui.titleShown = true; A.save(); A.go('c2-chat'); };
A.act.vToChat = () => { clearT(); A.go('c2-chat'); };
A.act.vMute = () => { const vid = $('vid'); V.muted = !V.muted; if (vid) vid.muted = V.muted; { const _b = $('vMuteBtn'); if (_b) _b.textContent = V.muted ? '🔇' : '🔊'; } };
A.act.vSubs = el => { S().set.subtitles = !S().set.subtitles; A.save(); el.classList.toggle('y', S().set.subtitles); const o = $('vOver'); if (o) o.dataset.k = ''; const vid = $('vid'); paintOverlay(vid ? vid.currentTime : 0); paintFinal && paintFinal(); };
A.act.vCaps = el => { S().set.captions = !S().set.captions; A.save(); el.classList.toggle('y', S().set.captions); const o = $('vOver'); if (o) o.dataset.k = ''; const vid = $('vid'); paintOverlay(vid ? vid.currentTime : 0); };
A.act.vMode = () => { S().video.mode = S().video.mode === 'interactive' ? 'cinematic' : 'interactive'; A.save(); A.toast(S().video.mode === 'interactive' ? 'Interactive Mode: pauses after each video' : 'Cinematic Mode: plays all four videos'); A.draw(); };

/* ═════════════ 9.2 · FINAL CINEMATIC ═════════════ */
const F = { broken: false, t: [] };
let paintFinal = null;
A.SCR['c9-final'] = {
  dark: () => true,
  render() {
    const played = !!S().ui.finalPlayed;
    return `<div class="scr full"><div class="vplayer" id="vp">
      ${A.video('v-final') && !F.broken ? `<video id="fvid" playsinline preload="auto" src="${esc(A.video('v-final'))}" poster="${esc(A.img('sunset'))}"></video>` : `<img class="still" src="${esc(A.img('sunset'))}" alt="Mia, Leo, Maya and Ethan on the terrace at sunset">`}
      <div id="fOver"></div>
      <div class="vbar"><button class="btn" data-a="fPlay" id="fPlayBtn">▶</button><button class="btn" data-a="fReplay">↺ Replay Final Scene</button>
        <button class="btn ${S().set.subtitles ? 'y' : ''}" data-a="vSubs">CC</button><button class="btn" data-a="full">⛶</button><button class="btn pri" data-a="next">Mission Complete ▶</button></div>
      ${played ? '' : ''}</div></div>`;
  },
  after() {
    F.t.forEach(clearTimeout); F.t = [];
    const vid = $('fvid'), o = $('fOver');
    paintFinal = () => { const v = $('fvid'); const t = v ? v.currentTime : (F.fake || 0); const sub = S().set.subtitles ? subsFor(L.c9.video.subs, t) : ''; const end = S().ui.finalEnded;
      if (o) o.innerHTML = `<div class="lower" style="--ac:var(--orange)"><div><b>Saturday Saved</b><span>${esc(L.c9.video.loc)} · ${esc(L.c9.video.time)}</span></div></div>${sub ? `<div class="subs">${esc(sub)}</div>` : ''}${end ? `<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(16,24,40,.85),rgba(16,24,40,.1) 60%);display:flex;align-items:flex-end;justify-content:center;padding-bottom:7rem;animation:fadeIn 800ms"><div class="h-hero grad" style="text-align:center">${esc(L.c9.big)}</div></div>` : ''}`; };
    if (!vid) { /* резервний режим: фото + репліки */
      F.fake = 0; S().ui.finalEnded = false; paintFinal();
      const step = () => { F.fake += .5; paintFinal(); if (F.fake < 6.5) F.t.push(setTimeout(step, 500)); else { S().ui.finalEnded = true; S().ui.finalPlayed = true; A.save(); paintFinal(); } };
      if (!S().ui.finalPlayed) F.t.push(setTimeout(step, 500)); else { S().ui.finalEnded = true; paintFinal(); }
      return;
    }
    vid.ontimeupdate = paintFinal;
    vid.onplay = () => { { const _b = $('fPlayBtn'); if (_b) _b.textContent = '⏸'; } S().ui.finalEnded = false; paintFinal(); };
    vid.onpause = () => { { const _b = $('fPlayBtn'); if (_b) _b.textContent = '▶'; } };
    vid.onerror = () => { F.broken = true; A.draw(); };
    vid.onended = () => { S().ui.finalEnded = true; S().ui.finalPlayed = true; A.save(); paintFinal(); A.sfx('win'); };   /* лишаємо останній кадр, без повтору */
    A.mediaStops.push(() => { try { vid.pause(); } catch (e) { /* */ } F.t.forEach(clearTimeout); });
    if (!S().ui.finalPlayed) { S().ui.finalEnded = false; paintFinal(); vid.play().catch(() => {}); }
    else { S().ui.finalEnded = true; vid.addEventListener('loadedmetadata', () => { try { vid.currentTime = Math.max(0, vid.duration - 0.05); } catch (e) { /* */ } }, { once: true }); paintFinal(); }
  },
  onSpace() { A.act.fPlay(); return true; },
  replay() { A.act.fReplay(); },
  nextLabel: () => 'Mission Complete ▶'
};
A.act.fPlay = () => { const v = $('fvid'); if (!v) { A.act.fReplay(); return; } if (v.paused) { if (v.ended || S().ui.finalEnded) v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); };
A.act.fReplay = () => { const v = $('fvid'); S().ui.finalEnded = false; if (v) { v.currentTime = 0; v.play().catch(() => {}); } else { S().ui.finalPlayed = false; A.draw(); } };

/* ═════════════ 6.2 · VOICE MESSAGES ═════════════ */
const P = { audio: null, who: null, tts: false, ttsProg: 0, queue: null, ok: {}, dur: {}, raf: 0 };
const ttsOK = () => 'speechSynthesis' in window;
function fileOf(who) { return A.audio(A.branch(who).audio); }
function waveBars(seed, n) { let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0; const out = []; for (let i = 0; i < n; i++) { h = (h * 1103515245 + 12345) >>> 0; const r = (h % 1000) / 1000; out.push(Math.round(18 + 82 * Math.abs(Math.sin(i * .45 + r * 2)) * (.55 + .45 * r))); } return out; }
function probeAudio(who) {
  const f = fileOf(who); if (!f) { P.ok[f] = false; return; } if (P.ok[f] != null) return;
  P.ok[f] = 'wait'; const a = new Audio(); a.preload = 'metadata';
  a.onloadedmetadata = () => { P.ok[f] = true; P.dur[f] = a.duration; paintVM(who); };
  a.onerror = () => { P.ok[f] = false; paintVM(who); };
  a.src = f;
}
function stopAll() {
  cancelAnimationFrame(P.raf); document.body.classList.remove('audio-on');
  if (P.audio) { try { P.audio.pause(); } catch (e) { /* */ } }
  try { speechSynthesis.cancel(); } catch (e) { /* */ }
  const w = P.who; P.who = null; P.tts = false; if (w) paintVM(w);
}
A.SCR['c6-voice'] = {
  render() {
    S().listenStarted = true; A.save();
    const hv = S().ui.hlv !== false;
    return `<div class="scr"><div class="row w-l"><div class="grow"><div class="kick">5:30 PM · Saturday update</div><h2 class="h-1">You have 4 new voice messages</h2></div>
      <div class="audio-bar"><button class="btn pri" data-a="aAll">▶ Play All</button><button class="btn" data-a="aStop">⏸ Pause</button>
        <div class="seg" role="group" aria-label="Speed">${[0.8, 1].map(s => `<button class="${(S().audio.speed || 1) === s ? 'on' : ''}" data-a="aSpeed" data-s="${s}">${s}×</button>`).join('')}</div>
        <input type="range" id="aVol" min="0" max="1" step="0.05" value="${S().audio.vol == null ? 1 : S().audio.vol}" aria-label="Volume" style="width:90px;accent-color:var(--orange)">
        <button class="btn sm ${hv ? 'y' : ''}" data-a="aHl">🖍 Highlight vocabulary</button></div></div>
      <div class="vms">${L.chars.map(w => `<div class="vm" id="vm-${w}" style="--ac:${C(w).color === '#FFD166' ? '#B07D00' : C(w).color === '#65BDF5' ? '#1F7FBF' : C(w).color === '#A78BFA' ? '#6B4FD8' : '#D45E1E'}">${vmInner(w)}</div>`).join('')}</div>
      <p class="tiny c">Listen for activities and feelings — you don’t need every word.</p></div>`;
  },
  after() { L.chars.forEach(probeAudio); const vol = $('aVol'); if (vol) vol.oninput = e => { S().audio.vol = +e.target.value; A.save(); if (P.audio) P.audio.volume = S().audio.vol; }; A.mediaStops.push(stopAll); },
  onSpace() { if (P.who) { A.act.aStop(); } else A.act.aAll(); return true; },
  onLeave() { stopAll(); P.queue = null; }
};
function vmInner(w) {
  const b = A.branch(w), f = fileOf(w), ok = P.ok[f], playing = P.who === w, bars = waveBars(b.audio, 44);
  const prog = playing ? progOf() : 0, dur = P.dur[f], tts = ok === false;
  const rT = 'tr-' + w, rU = 'ua-' + w, hv = S().ui.hlv !== false;
  return `${A.avatar(w, 'l')}<div style="min-width:0"><div class="top"><b>${esc(C(w).name)}</b><span>${b.icon} ${esc(b.short)}</span>${tts ? `<span class="tts">${ttsOK() ? '· browser voice (no MP3 yet)' : ''}</span>` : ''}</div>
    <div class="line"><button class="play" data-a="aPlay" data-who="${w}" aria-label="${playing ? 'Pause' : 'Play'} ${esc(C(w).name)}’s message">${playing ? '⏸' : '▶'}</button>
      <div class="wave" data-a="aSeek" data-who="${w}" aria-hidden="true">${bars.map((h, i) => `<i style="height:${h}%" class="${i / bars.length < prog ? 'on' : ''}"></i>`).join('')}</div>
      <span class="tm" id="tm-${w}">${playing && P.audio && !P.tts ? fmtT(P.audio.currentTime) : '0:00'} / ${dur ? fmtT(dur) : tts ? '~' + fmtT(estDur(w)) : '…'}</span></div>
    <div class="acts"><button class="btn xs" data-a="aReplay" data-who="${w}">↺ Replay</button>${A.revBtn(rT, 'Show Transcript', 'xs')}${A.revBtn(rU, 'Show Translation', 'xs')}</div></div>
    ${A.isRev(rT) || (tts && !ttsOK()) ? `<div class="transcript">${hv ? A.hl(b.transcript) : esc(b.transcript)}</div>` : ''}
    ${A.isRev(rU) ? `<div class="transcript ua">${esc(b.ua)}</div>` : ''}`;
}
function paintVM(w) { const el = $('vm-' + w); if (el) { el.innerHTML = vmInner(w); el.classList.toggle('playing', P.who === w); } }
const estDur = w => A.branch(w).transcript.split(/\s+/).length / 2.5 / (S().audio.speed || 1);
function progOf() { if (P.tts) return P.ttsProg; const a = P.audio; return a && a.duration ? a.currentTime / a.duration : 0; }
function tick() {
  const w = P.who; document.body.classList.toggle('audio-on', !!w); if (!w) return;
  const el = $('vm-' + w); if (el) { const bars = el.querySelectorAll('.wave i'), p = progOf(); bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < p));
    const tm = $('tm-' + w); if (tm && P.audio && !P.tts) tm.textContent = fmtT(P.audio.currentTime) + ' / ' + fmtT(P.audio.duration || P.dur[fileOf(w)]); }
  P.raf = requestAnimationFrame(tick);
}
function done(w) {
  S().audio.played = S().audio.played || {}; S().audio.played[A.branch(w).audio] = true; A.save();
  const was = P.who; P.who = null; P.tts = false; cancelAnimationFrame(P.raf); document.body.classList.remove('audio-on'); if (was) paintVM(was);
  if (P.queue && P.queue.length) { const n = P.queue.shift(); setTimeout(() => play(n), 600); } else P.queue = null;
}
function play(w, from) {
  stopAll(); A.stopMedia && null;
  const f = fileOf(w), b = A.branch(w);
  P.who = w; paintVM(w);
  if (P.ok[f] === true || (P.ok[f] !== false && f)) {
    P.audio = P.audio || new Audio();
    if (P.audio.dataset.src !== f) { P.audio.src = f; P.audio.dataset.src = f; }
    P.audio.playbackRate = S().audio.speed || 1; P.audio.volume = S().audio.vol == null ? 1 : S().audio.vol;
    P.audio.onended = () => done(w);
    P.audio.onerror = () => { P.ok[f] = false; if (P.who === w) playTTS(w); };
    if (from != null && P.audio.duration) P.audio.currentTime = from * P.audio.duration; else if (from == null) P.audio.currentTime = 0;
    P.audio.play().then(() => { cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(tick); }).catch(() => { if (P.ok[f] === false) playTTS(w); else { P.who = null; paintVM(w); A.toast('Press ▶ again to start the audio'); } });
    return;
  }
  playTTS(w);
}
function playTTS(w) {
  if (!ttsOK()) { P.who = null; S().rev['tr-' + w] = true; A.save(); paintVM(w); A.toast('No audio file and no browser voice — please read the transcript aloud.'); return; }
  const b = A.branch(w), u = new SpeechSynthesisUtterance(b.transcript);
  const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  const fem = vs.filter(v => /female|samantha|victoria|karen|moira|tessa|zira|susan|serena|libby|sonia|aria|jenny|google uk english female|google us english/i.test(v.name));
  const mal = vs.filter(v => /male|daniel|alex|fred|david|mark|george|ryan|guy|google uk english male/i.test(v.name) && !/female/i.test(v.name));
  const pool = C(w).voice === 'female' ? (fem.length ? fem : vs) : (mal.length ? mal : vs);
  if (pool.length) u.voice = pool[(L.chars.indexOf(w)) % pool.length];
  u.lang = (u.voice && u.voice.lang) || 'en-GB'; u.rate = (S().audio.speed || 1) * .98; u.pitch = C(w).pitch || 1; u.volume = S().audio.vol == null ? 1 : S().audio.vol;
  P.tts = true; P.ttsProg = 0; P.who = w; paintVM(w);
  u.onboundary = e => { if (e.charIndex != null) P.ttsProg = Math.min(1, e.charIndex / b.transcript.length); };
  u.onend = () => { P.ttsProg = 1; done(w); };
  u.onerror = () => { if (P.who === w) { P.who = null; paintVM(w); } };
  speechSynthesis.cancel(); speechSynthesis.speak(u);
  cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(tick);
}
A.act.aPlay = el => { const w = el.dataset.who; P.queue = null; if (P.who === w) { stopAll(); return; } play(w); };
A.act.aReplay = el => { P.queue = null; play(el.dataset.who); };
A.act.aAll = () => { P.queue = L.chars.slice(1); play(L.chars[0]); };
A.act.aStop = () => { P.queue = null; stopAll(); };
A.act.aSpeed = el => { S().audio.speed = +el.dataset.s; A.save(); if (P.audio) P.audio.playbackRate = S().audio.speed; document.querySelectorAll('[data-a="aSpeed"]').forEach(b => b.classList.toggle('on', +b.dataset.s === S().audio.speed)); };
A.act.aHl = () => { S().ui.hlv = S().ui.hlv === false; A.save(); A.draw(); };
A.act.aSeek = (el, ev) => { const w = el.dataset.who; const r = el.getBoundingClientRect(); const k = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); if (P.who === w && P.audio && !P.tts && P.audio.duration) { P.audio.currentTime = k * P.audio.duration; } else if (P.ok[fileOf(w)] === true) { P.queue = null; play(w, k); } };
/* rev-кнопки у голосових не перемальовують весь екран (аудіо не переривається) */
const origRev = A.act.rev;
A.act.rev = el => { const k = el.dataset.k; if (/^(tr|ua)-/.test(k) && S().screen === 'c6-voice') { S().rev[k] = !S().rev[k]; A.save(); paintVM(k.split('-')[1]); return; } origRev(el); };
A.voiceProbe = probeAudio;
})();
