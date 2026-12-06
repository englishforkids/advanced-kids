/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · ЯДРО ЗАСТОСУНКУ
   стан + збереження · рушій завдань · навігація · робоче місце вчителя ·
   Focus Mode · Teacher Setup · Quick Settings · трекер · таймери · модалки
   Екрани реєструються в A.R (app-screens.js, app-breakout.js, app-games.js)
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L35, CFG = window.LESSON_CONFIG || {}, TE = window.AK2TaskEngine;
const A = window.APP = window.APP || {};
A.L = L; A.CFG = CFG; A.R = A.R || {}; A.act = A.act || {}; A.inp = A.inp || {};

/* ── дрібні помічники ── */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
const mins = sec => Math.round(sec / 60);
Object.assign(A, { $, $$, esc, uid, clamp, fmt, mins });

/* ════════════ СТАН ════════════ */
const KEY = L.meta.storageKey;
function fresh() {
  return { v: 1, id: uid(), created: Date.now(), started: false, startedAt: null, screen: 'welcome', visited: {},
    eng: {}, settings: { targetMin: 30, sound: true, anim: true, turnInFocus: true, mode: 'teacher', uaVocab: false },
    ui: { dlg: {}, sub: {}, t: {}, open: {} },
    story: { activated: false, restored: {}, portal: null, leader: null, ability: null, deal: null, counter: '', counterOk: false, final: null, modules: {} },
    reading: { read: {}, ev: {} }, bo: null, vote: null, reflect: { q: null, conf: {} }, games: {}, timers: {}, endingPreview: null };
}
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.v === 1 ? o : null; } catch (e) { return null; } }
let S = load() || fresh();
A.hadSaved = !!load() && !!S.started;
Object.defineProperty(A, 'S', { get: () => S });
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 100); }
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } if (A.onSaved) A.onSaved(); }
A.save = save; A.saveNow = saveNow;

/* ════════════ РУШІЙ ЗАВДАНЬ ════════════ */
A.PRESETS = {
  compact:   { warmup: 1, vocab: 1, reading: 1, grammar: 1, speaking: 1, listening: 0 },
  balanced:  { warmup: 1, vocab: 2, reading: 1, grammar: 2, speaking: 1, listening: 0 },
  intensive: { warmup: 2, vocab: 3, reading: 2, grammar: 3, speaking: 2, listening: 0 }
};
A.STAGES = [
  { id: 'warmup',   name: 'Warm-up',    bank: L.warmup,       dist: 'round' },
  { id: 'vocab',    name: 'Vocabulary', bank: L.vocabBank,    dist: 'round' },
  { id: 'reading',  name: 'Reading',    bank: L.readingBank,  dist: 'student', pinFirstOnly: true },
  { id: 'grammar',  name: 'Grammar',    bank: L.grammarBank,  dist: 'round', types: ['F', 'S', 'T', 'M'] },
  { id: 'speaking', name: 'Speaking',   bank: L.speakingBank, dist: 'round', types: ['F', 'S', 'T', 'M'] },
  /* Listening — у цьому уроці немає; архітектура готова для наступних уроків */
  { id: 'listening', name: 'Listening', bank: [], dist: 'round', hidden: true }
];
function makeEngine() {
  A.eng = TE.create({
    state: S.eng, save, presets: A.PRESETS, stages: A.STAGES,
    /* мовлення того ж учня — у тій самій місії, що й граматика → одна комбінована картка */
    affinity(st, sid, t, e) { if (st !== 'speaking') return 0; const g = e.listOf('grammar', sid).map(id => e.task('grammar', id)).filter(Boolean); return g.some(x => x.m === t.m) ? 80 : 0; }
  });
  A.eng.reconcileAll();
}
makeEngine();
const E = () => A.eng;

/* ════════════ ЕКРАНИ ════════════ */
/* fixed = секунди сюжету без індивідуальних завдань (для Smart Time Estimator) */
A.SCREENS = [
  { id: 'welcome',    st: 's0', t: 'Welcome to the Simulator', fixed: 30 },
  { id: 'setup',      st: 's0', t: 'Teacher Setup', fixed: 0, tch: true },
  { id: 's1-new',     st: 's1', t: 'A New Game', fixed: 40 },
  { id: 's1-broken',  st: 's1', t: 'Reality Is Broken', fixed: 20 },
  { id: 's1-warm',    st: 's1', t: 'Warm-up: What If...?', fixed: 10, stage: 'warmup' },
  { id: 's2-inv',     st: 's2', t: 'Corrupted Inventory', fixed: 20 },
  { id: 's2-repair',  st: 's2', t: 'Repair the Inventory', fixed: 15, stage: 'vocab' },
  { id: 's3-files',   st: 's3', t: 'Recovered Messages', fixed: 15 },
  { id: 's3-log1',    st: 's3', t: 'LOG 01 · The Emergency Protocol', fixed: 20, stage: 'reading', log: 'L1' },
  { id: 's3-log2',    st: 's3', t: 'LOG 02 · A Different World', fixed: 20, stage: 'reading', log: 'L2' },
  { id: 's3-log3',    st: 's3', t: 'LOG 03 · Leo’s Mistake', fixed: 20, stage: 'reading', log: 'L3' },
  { id: 's3-log4',    st: 's3', t: 'LOG 04 · The Butterfly Effect', fixed: 20, stage: 'reading', log: 'L4' },
  { id: 's3-log5',    st: 's3', t: 'LOG 05 · The Last Save Point', fixed: 20, stage: 'reading', log: 'L5' },
  { id: 's3-disc',    st: 's3', t: 'Reading Discovery', fixed: 20 },
  { id: 's4-control', st: 's4', t: 'Timeline Control Center', fixed: 25 },
  { id: 's4-F',       st: 's4', t: 'Timeline 01 · Control the Future', fixed: 45, k: 'F' },
  { id: 's4-S',       st: 's4', t: 'Timeline 02 · Another Reality', fixed: 45, k: 'S' },
  { id: 's4-T',       st: 's4', t: 'Timeline 03 · The Broken Past', fixed: 45, k: 'T' },
  { id: 's4-M',       st: 's4', t: 'Timeline 04 · The Butterfly Effect', fixed: 45, k: 'M' },
  { id: 's4-cheat',   st: 's4', t: 'Conditional Cheat Sheet', fixed: 30 },
  { id: 's5-control', st: 's5', t: 'Timeline Repair Missions', fixed: 15 },
  { id: 's5-m1',      st: 's5', t: 'Mission 01 · The Locked Portal', fixed: 25, mission: 1 },
  { id: 's5-m2',      st: 's5', t: 'Mission 02 · Unlimited Power', fixed: 25, mission: 2 },
  { id: 's5-m3',      st: 's5', t: 'Mission 03 · The Lost Battle', fixed: 25, mission: 3 },
  { id: 's5-m4',      st: 's5', t: 'Mission 04 · The Broken Reality', fixed: 25, mission: 4 },
  { id: 's5-m5',      st: 's5', t: 'Mission 05 · The Final Deal', fixed: 25, mission: 5 },
  { id: 's6-save',    st: 's6', t: 'One Last Decision', fixed: 30 },
  { id: 's7-brief',   st: 's7', t: 'Mission Briefing', fixed: 30 },
  { id: 's7-teams',   st: 's7', t: 'Breakout Room Setup', fixed: 30 },
  { id: 's7-worlds',  st: 's7', t: 'Choose Your World', fixed: 0 },
  { id: 's7-builder', st: 's7', t: 'Reality Builder', fixed: 240 },
  { id: 's7-examples',st: 's7', t: 'Example Presentations', fixed: 0, opt: true },
  { id: 's7-present', st: 's7', t: 'Present Your Reality', fixed: 40, perTeam: true },
  { id: 's7-vote',    st: 's7', t: 'Final Reality Vote', fixed: 30 },
  { id: 's8-ending',  st: 's8', t: 'Reality Restored', fixed: 30 },
  { id: 's8-achieve', st: 's8', t: 'Achievement Unlocked', fixed: 10 },
  { id: 's8-reflect', st: 's8', t: 'Final Reflection', fixed: 20 },
  { id: 's9-zone',    st: 's9', t: 'Game Zone', fixed: 0, extra: true }
];
const SCR = id => A.SCREENS.find(s => s.id === id) || A.SCREENS[0];
const idxOf = id => A.SCREENS.findIndex(s => s.id === id);
const stageOf = id => L.stages.find(s => s.id === id);
A.SCR = SCR; A.idxOf = idxOf;
A.cur = () => SCR(S.screen);

/* ── підкроки екрана (репліки діалогу, етапи місії) ── */
const R = id => A.R[id] || {};
const stepsOf = id => { try { return Math.max(1, (R(id).steps && R(id).steps()) || 1); } catch (e) { return 1; } };
A.sub = id => clamp(S.ui.sub[id] || 0, 0, stepsOf(id) - 1);
A.setSub = (id, v) => { S.ui.sub[id] = clamp(v, 0, stepsOf(id) - 1); save(); draw(); };

/* ════════════ НАВІГАЦІЯ ════════════ */
function go(id, opt) {
  const s = SCR(id); if (!s) return;
  const lockMsg = lockOf(s.id);
  S.screen = s.id; S.visited[s.id] = 1;
  if (s.id !== 'welcome' && s.id !== 'setup') S.resumeAt = s.id;
  if (!S.started && s.id !== 'welcome' && s.id !== 'setup') { S.started = true; S.startedAt = S.startedAt || Date.now(); }
  save(); draw(true);
  if (lockMsg && !(opt && opt.quiet)) toast('Teacher override: ' + lockMsg);
  if (A.live && A.live.publish) A.live.publish();
}
function next() {
  const id = S.screen, sub = A.sub(id), n = stepsOf(id);
  if (R(id).onNext && R(id).onNext() === false) return;
  if (sub < n - 1) { S.ui.sub[id] = sub + 1; save(); draw(); sfx('tick'); if (A.live && A.live.publish) A.live.publish(); return; }
  const i = idxOf(id);
  let j = i + 1;
  if (A.SCREENS[j] && A.SCREENS[j].id === 'setup') j++;
  if (A.SCREENS[j]) go(A.SCREENS[j].id, { quiet: true });
}
function prev() {
  const id = S.screen, sub = A.sub(id);
  if (sub > 0) { S.ui.sub[id] = sub - 1; save(); draw(); return; }
  let j = idxOf(id) - 1;
  if (A.SCREENS[j] && A.SCREENS[j].id === 'setup' && id !== 'setup') j--;
  if (j >= 0) go(A.SCREENS[j].id, { quiet: true });
}
A.go = go; A.next = next; A.prev = prev;

/* сюжетні «замки» — лише візуальні; вчитель завжди може пройти */
function lockOf(id) {
  const st = S.story;
  if (/^s2|^s3|^s4|^s5|^s6|^s7|^s8/.test(id) && !st.activated) return 'the simulator has not been activated yet.';
  if (id === 's6-save' && !['F', 'S', 'T', 'M'].every(k => st.restored[k])) return 'not all timelines are restored yet.';
  if (/^s8/.test(id) && !st.final && id !== 's8-reflect') return 'the final vote is not confirmed yet.';
  return '';
}
A.lockOf = lockOf;

/* ── читання реплік за ролями: рівномірно по колу через увесь урок ── */
const DLG_ORDER = ['newGame', 'broken', 'toInventory', 'toLogs', 'toSimulator', 'control', 'm1', 'm2', 'm3', 'm3after', 'm4after', 'm5', 'm5after', 'toRestoration', 'savePoint', 'endingA', 'endingB', 'outro'];
A.reader = (key, i) => {
  const act = E().active(); if (!act.length) return null;
  let off = 0;
  for (const k of DLG_ORDER) { if (k === key) break; const d = L.dialogues[k] || A.dlgLines && A.dlgLines[k]; off += d ? d.length : 3; }
  return act[(off + i) % act.length];
};

/* ════════════ ЗОБРАЖЕННЯ, ПЕРСОНАЖІ ════════════ */
A.img = key => (CFG.IMAGES && CFG.IMAGES[key]) || '';
A.bg = (key, cls) => { const p = A.img(key); return `<div class="bg ${cls || ''}" aria-hidden="true">${p ? `<img src="${esc(p)}" alt="" onerror="this.remove()">` : ''}</div><div class="grid-floor" aria-hidden="true"></div>`; };
A.pic = (key, alt, cls) => { const p = A.img(key); return p ? `<img class="${cls || ''}" src="${esc(p)}" alt="${esc(alt || '')}" loading="lazy" onerror="this.remove()">` : ''; };
A.photo = who => (CFG.PHOTOS && CFG.PHOTOS[who]) || '';
A.av = who => { const c = L.cast[who] || L.cast.system; const p = A.photo(who); return `<span class="av" style="--c:${c.color}">${p ? `<img src="${esc(p)}" alt="${esc(c.name)}" onerror="this.parentNode.textContent='${esc(c.name[0])}'">` : esc(c.icon || c.name[0])}</span>`; };
A.ini = name => esc(String(name || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());
A.tl = (k, short) => { if (k === 'X') return `<span class="tl X">Final Access Key</span>`; const t = L.timelines[k]; return t ? `<span class="tl ${k}">${esc(short ? t.short : t.name + ' · ' + t.cond)}</span>` : ''; };

/* ── діалог з поступовим показом реплік ── */
A._dlg = {};
A.dialogue = (key, lines, shown) => {
  const prev = A._dlg[key]; A._dlg[key] = shown;
  return `<div class="dlg">${lines.map((l, i) => {
    const c = L.cast[l.who]; const rd = A.reader(key, i);
    const fresh = i < shown && (prev == null ? true : i >= prev);
    return `<div class="line ${l.who === 'system' ? 'sys' : l.who === 'unknown' ? 'unk' : ''} ${i < shown ? '' : 'pending'} ${fresh ? 'new' : ''}" style="--c:${c.color};${fresh && prev == null ? 'animation-delay:' + (i * 0.07).toFixed(2) + 's' : ''}">
      ${A.av(l.who)}<div class="bub"><div class="who">${esc(c.name)}${rd ? `<span class="reader" title="Reads this line">📖 ${esc(rd.name)}</span>` : ''}</div><div class="txt">${esc(l.t)}</div></div></div>`;
  }).join('')}</div>`;
};

/* ════════════ ЗВУК (лише після дій вчителя; без автозапуску) ════════════ */
let AC = null;
function sfx(type) {
  if (!S.settings.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    const map = { tick: [660, .04, .05], ok: [880, .12, .08], unlock: [520, .35, .09], glitch: [140, .5, .12], end: [740, .6, .07], dice: [300, .15, .06] };
    const [f, d, v] = map[type] || map.tick;
    o.type = type === 'glitch' ? 'sawtooth' : 'sine'; o.frequency.setValueAtTime(f, t);
    if (type === 'unlock' || type === 'ok') o.frequency.exponentialRampToValueAtTime(f * 1.6, t + d);
    if (type === 'glitch') o.frequency.exponentialRampToValueAtTime(60, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) { /* без звуку */ }
}
A.sfx = sfx;

/* ════════════ ТОСТИ, БАНЕРИ, МОДАЛКИ ════════════ */
function toast(msg, ms) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), ms || 2600); }
function flash(text, color) {
  if (!S.settings.anim) { toast(text); return; }
  const f = document.createElement('div'); f.className = 'flash'; f.innerHTML = `<div class="banner" style="--c:${color || '#34D399'}">✦ ${esc(text)}</div>`;
  document.body.appendChild(f); setTimeout(() => f.remove(), 1700);
}
A.toast = toast; A.flash = flash;
let lastFocus = null;
function modal(html, opt) {
  const m = $('#modal'); lastFocus = document.activeElement;
  m.innerHTML = `<div class="box ${opt && opt.narrow ? 'narrow' : ''}" role="dialog" aria-modal="true" aria-label="${esc((opt && opt.label) || 'Dialog')}">${html}</div>`;
  m.classList.add('on');
  const f = m.querySelector('[autofocus]') || m.querySelector('button, [href], input, select, textarea'); if (f) f.focus();
}
function closeModal() { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
A.modal = modal; A.closeModal = closeModal;
function confirmBox(text, yes, onYes) {
  modal(`<h2 class="h-m">${esc(text)}</h2><div class="row mt2" style="justify-content:flex-end"><button class="btn" data-a="closeModal" autofocus>Cancel</button><button class="btn bad" id="cfYes">${esc(yes)}</button></div>`, { narrow: true, label: 'Confirm' });
  $('#cfYes').onclick = () => { closeModal(); onYes(); };
}
A.confirm = confirmBox;
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || 'Copied'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg || 'Copied'); } catch (_) { toast('Copy failed — select the text manually'); } ta.remove(); }
}
A.copy = copy;

/* ════════════ ТАЙМЕРИ (на мітках часу — працюють і у фоновій вкладці) ════════════ */
A.timer = name => (S.timers[name] = S.timers[name] || { dur: 240, endAt: null, left: 240, ended: false });
A.tLeft = name => { const t = A.timer(name); return t.endAt ? Math.max(0, (t.endAt - Date.now()) / 1000) : t.left; };
A.tStart = name => { const t = A.timer(name); if (t.endAt) return; t.endAt = Date.now() + t.left * 1000; t.ended = false; save(); paintTimers(); };
A.tPause = name => { const t = A.timer(name); if (!t.endAt) return; t.left = A.tLeft(name); t.endAt = null; save(); paintTimers(); };
A.tReset = (name, sec) => { const t = A.timer(name); t.dur = sec == null ? t.dur : sec; t.left = t.dur; t.endAt = null; t.ended = false; save(); paintTimers(); };
A.tAdd = (name, sec) => { const t = A.timer(name); if (t.endAt) t.endAt += sec * 1000; else t.left += sec; t.ended = false; save(); paintTimers(); };
A.timerHTML = (name, opt) => {
  opt = opt || {};
  const t = A.timer(name); const left = A.tLeft(name);
  return `<div class="timer ${left <= 0 && t.ended ? 'end' : ''}" data-timer="${name}">
    <div class="big" aria-live="off">${fmt(left)}</div>
    <div class="row">${t.endAt ? `<button class="btn sm" data-a="tPause" data-t="${name}">⏸ Pause</button>` : `<button class="btn sm pri" data-a="tStart" data-t="${name}">▶ ${left < t.dur && left > 0 ? 'Resume' : 'Start'}</button>`}
      <button class="btn sm" data-a="tReset" data-t="${name}">↺ Reset</button><button class="btn sm" data-a="tAdd" data-t="${name}" data-s="30">+30 s</button><button class="btn sm" data-a="tAdd" data-t="${name}" data-s="60">+1 min</button>
      ${opt.presets ? opt.presets.map(p => `<button class="btn xs ghost" data-a="tSet" data-t="${name}" data-s="${p}">${p >= 60 ? p / 60 + ' min' : p + ' s'}</button>`).join('') : ''}</div></div>`;
};
function paintTimers() {
  $$('[data-timer]').forEach(el => {
    const name = el.dataset.timer, t = A.timer(name), left = A.tLeft(name);
    const b = el.querySelector('.big'); if (b) b.textContent = fmt(left);
    if (t.endAt && left <= 0 && !t.ended) { t.ended = true; t.left = 0; t.endAt = null; save(); el.classList.add('end'); sfx('end'); flash('Time is up!', '#F5B942'); setTimeout(() => draw(), 50); }
  });
  /* таймер, що закінчився поза екраном */
  Object.entries(S.timers).forEach(([name, t]) => { if (t.endAt && Date.now() >= t.endAt && !t.ended) { t.ended = true; t.left = 0; t.endAt = null; save(); sfx('end'); toast('⏰ Timer finished: ' + name); } });
}
setInterval(paintTimers, 250);
document.addEventListener('visibilitychange', paintTimers);
Object.assign(A.act, {
  tStart: el => { A.tStart(el.dataset.t); draw(); }, tPause: el => { A.tPause(el.dataset.t); draw(); }, tReset: el => { A.tReset(el.dataset.t); draw(); },
  tAdd: el => { A.tAdd(el.dataset.t, +el.dataset.s); draw(); }, tSet: el => { A.tReset(el.dataset.t, +el.dataset.s); draw(); }
});

/* ════════════ ОЦІНКА ЧАСУ ════════════ */
A.estimate = () => {
  const teams = (S.bo && S.bo.teams && S.bo.teams.length) || A.defaultGroupSizes().length;
  const fixed = A.SCREENS.filter(s => !s.extra).map(s => ({ id: s.id, sec: s.perTeam ? s.fixed * teams : s.fixed }));
  const ci = Math.max(0, fixed.findIndex(f => f.id === S.screen));
  return TE.estimate(E(), { fixed, currentIndex: S.started ? ci : 0, targetMin: S.settings.targetMin, overheadSec: 4, combineSave: 10,
    combine: (a, ta, b, tb) => a !== b && ((a === 'grammar' && b === 'speaking') || (a === 'speaking' && b === 'grammar')) && ta.m && ta.m === tb.m });
};
A.defaultGroupSizes = () => L.defaultGroups[clamp(E().active().length, 1, 8)] || [E().active().length];
/* Auto Time Budget: підказки, якщо урок не вміщується (налаштування не змінюються самі) */
A.budgetTips = est => {
  if (est.fits) return [];
  const over = est.totalSec - est.targetSec, tips = [];
  const n = E().active().length;
  const avg = { warmup: 19, vocab: 30, reading: 22, grammar: 22, speaking: 34 };
  A.STAGES.filter(s => !s.hidden && E().target(s.id) > 0).sort((a, b) => avg[b.id] - avg[a.id]).forEach(s => {
    const save1 = n * (avg[s.id] || 20);
    tips.push(`${s.name}: ×${E().target(s.id)} → ×${E().target(s.id) - 1} saves ≈ ${Math.round(save1 / 60 * 10) / 10} min`);
  });
  tips.unshift(`Over the target by ≈ ${Math.ceil(over / 60)} min. Suggestions (nothing changes automatically):`);
  return tips.slice(0, 5);
};

/* ════════════ UI-КОМПОНЕНТИ НАЛАШТУВАНЬ (Setup + Quick Settings) ════════════ */
A.ui = A.ui || {};
A.ui.students = (compact) => {
  const all = E().all(), act = E().active().length;
  return `<div class="row" style="justify-content:space-between"><div><div class="kick">Students</div><div class="small">1–8 · default 5 · names optional</div></div>
    <div class="cnt"><button class="btn" data-a="stuCount" data-d="-1" aria-label="Fewer students" ${act <= 1 ? 'disabled' : ''}>−</button><span class="v" aria-live="polite">${act}</span><button class="btn" data-a="stuCount" data-d="1" aria-label="More students" ${act >= 8 ? 'disabled' : ''}>+</button></div></div>
    <div class="stud mt">${all.map((s, i) => `<div class="s ${s.active ? '' : 'off'}"><span class="num">${i + 1}</span>
      <input type="text" value="${s.auto ? '' : esc(s.name)}" placeholder="${esc(s.auto ? s.name : 'Student ' + (i + 1))}" data-in="stuName" data-id="${s.id}" maxlength="24" aria-label="Name of student ${i + 1}">
      <button class="btn xs ${s.active ? '' : 'ok'}" data-a="stuToggle" data-id="${s.id}" title="${s.active ? 'Mark inactive (history is kept)' : 'Reactivate'}">${s.active ? 'Active' : 'Inactive'}</button></div>`).join('')}</div>
    ${compact ? `<button class="btn sm mt" data-a="stuAdd" ${act >= 8 ? 'disabled' : ''}>＋ Add a student</button>` : ''}`;
};
A.ui.mult = (compact) => {
  const n = E().active().length;
  return `<div class="row" style="justify-content:space-between"><div><div class="kick">Practice</div><div class="small">Total tasks = students × tasks per student</div></div>
    <div class="presets">${['compact', 'balanced', 'intensive', 'custom'].map(p => `<button class="btn sm ${S.eng.preset === p ? 'on' : ''}" data-a="preset" data-p="${p}" ${p === 'custom' ? 'disabled title="Changes automatically when you edit a multiplier"' : ''}>${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div></div>
    <div class="mt">${A.STAGES.filter(s => !s.hidden).map(s => { const m = E().target(s.id), sum = E().stageSummary(s.id);
      return `<div class="mrow"><span class="nm">${esc(s.name)}</span>
        <span class="cnt"><button class="btn sm" data-a="mult" data-st="${s.id}" data-d="-1" aria-label="Fewer ${esc(s.name)} tasks" ${m <= 0 ? 'disabled' : ''}>−</button><span class="v" style="font-size:1.25rem">×${m}</span><button class="btn sm" data-a="mult" data-st="${s.id}" data-d="1" aria-label="More ${esc(s.name)} tasks" ${m >= 5 ? 'disabled' : ''}>+</button></span>
        <span class="calc">${n} student${n > 1 ? 's' : ''} × ${m} task${m === 1 ? '' : 's'} = <b>${n * m}</b> task${n * m === 1 ? '' : 's'} · ${m} round${m === 1 ? '' : 's'} · bank ${sum.capacity}${sum.short ? ` <span class="chip warnc">⚠ bank short by ${sum.short}</span>` : ''}${S.eng.skipStage[s.id] ? ' <span class="chip warnc">skipped</span>' : ''}${m === 0 ? ' <span class="chip">story only</span>' : ''}</span>
        <span class="dsel"><select data-in="dist" data-st="${s.id}" aria-label="${esc(s.name)} turn order"><option value="round" ${S.eng.dist[s.id] === 'round' ? 'selected' : ''}>Round by Round</option><option value="student" ${S.eng.dist[s.id] === 'student' ? 'selected' : ''}>Student by Student</option></select></span>
        ${compact ? `<span></span><span></span><span class="calc" style="grid-column:span 2">${E().active().map(st => `${esc(st.name)} ${E().doneOf(s.id, st.id).length}/${m}`).join(' · ')}</span>
          <span><button class="btn xs" data-a="skipStage" data-st="${s.id}">${S.eng.skipStage[s.id] ? 'Resume practice' : 'Skip remaining'}</button></span>` : ''}</div>`; }).join('')}</div>
    <p class="tiny">×0 turns off individual practice only. Dialogues, logs, grammar reference, the story and the Breakout Mission always stay.</p>`;
};
A.ui.estimate = () => {
  const est = A.estimate(), tips = A.budgetTips(est);
  const tot = A.STAGES.filter(s => !s.hidden).reduce((a, s) => a + E().stageSummary(s.id).total, 0);
  return `<div class="estbox">
      <div><div class="k">Individual tasks</div><div class="v">${tot}</div></div>
      <div><div class="k">Per student</div><div class="v">${A.STAGES.filter(s => !s.hidden).reduce((a, s) => a + E().target(s.id), 0)}</div></div>
      <div><div class="k">Core lesson ≈</div><div class="v">${mins(est.totalSec)} min</div></div>
      <div><div class="k">Target</div><div class="v"><span class="cnt"><button class="btn xs" data-a="target" data-d="-1" aria-label="Lower target">−</button>${S.settings.targetMin}<button class="btn xs" data-a="target" data-d="1" aria-label="Raise target">+</button></span></div></div>
      <div><div class="k">Remaining ≈</div><div class="v">${mins(est.leftSec)} min</div></div>
      <div><div class="k">Fits?</div><div class="v"><span class="fit ${est.fits ? 'y' : 'n'}">${est.fits ? '✓ Fits' : '⚠ Too long'}</span></div></div></div>
    <p class="tiny mt">Approximate: story ${mins(est.fixedSec)} min + tasks ${mins(est.tasksSec)} min${est.combinedSaved ? ` − ${Math.round(est.combinedSaved / 60 * 10) / 10} min for combined Grammar + Speaking cards` : ''}. Game Zone (10–15 min) is not included.</p>
    ${tips.length ? `<div class="warn mt"><b>Auto Time Budget</b><ul style="margin:.3rem 0 0;padding-left:1.1rem">${tips.slice(1).map(t => `<li>${esc(t)}</li>`).join('')}</ul><div class="tiny">${esc(tips[0])}</div></div>` : ''}`;
};
Object.assign(A.act, {
  stuCount: el => { E().setCount(E().active().length + (+el.dataset.d)); refreshTeams(); draw(); },
  stuToggle: el => { const s = E().byId(el.dataset.id); if (!s) return; if (E().setActive(s.id, !s.active) === false) toast('Maximum 8 active students'); refreshTeams(); draw(); },
  stuAdd: () => { if (!E().addStudent('')) toast('Maximum 8 active students'); refreshTeams(); draw(); },
  mult: el => { E().setMultManual(el.dataset.st, E().target(el.dataset.st) + (+el.dataset.d)); draw(); },
  preset: el => { E().applyPreset(el.dataset.p); draw(); },
  target: el => { S.settings.targetMin = clamp(S.settings.targetMin + (+el.dataset.d), 15, 60); save(); draw(); },
  skipStage: el => { const st = el.dataset.st; E().skipStage(st, !S.eng.skipStage[st]); draw(); },
  resetDefaults: () => confirmBox('Reset all settings to defaults? Student names stay.', 'Reset', () => { E().applyPreset('compact'); A.STAGES.forEach(s => E().setDist(s.id, s.dist || 'round')); S.settings.targetMin = 30; E().setCount(5); save(); draw(); toast('Defaults restored'); })
});
Object.assign(A.inp, {
  stuName: (el, ev) => { E().rename(el.dataset.id, el.value); if (ev.type === 'change') { refreshTeams(); draw(); } },
  dist: el => { E().setDist(el.dataset.st, el.value); draw(); }
});
function refreshTeams() { if (A.syncTeams) A.syncTeams(); }

/* ════════════ ШУХЛЯДА ВЧИТЕЛЯ ════════════ */
let drawerTab = 'notes';
function openDrawer(tab) { drawerTab = tab || drawerTab; $('#drawer').classList.add('on'); paintDrawer(); }
function toggleDrawer(tab) { const d = $('#drawer'); if (d.classList.contains('on') && (!tab || tab === drawerTab)) d.classList.remove('on'); else openDrawer(tab); }
A.openDrawer = openDrawer;
function paintDrawer() {
  const d = $('#drawer'); if (!d.classList.contains('on')) return;
  const tabs = [['notes', '📝 Notes'], ['students', '👥 Students'], ['timer', '⏱ Timer'], ['time', '⌛ Time'], ['session', '💾 Session']];
  d.querySelector('.dtabs').innerHTML = tabs.map(([k, n]) => `<button class="${drawerTab === k ? 'on' : ''}" data-a="dTab" data-k="${k}">${n}</button>`).join('') + `<button style="margin-left:auto" data-a="closeDrawer" aria-label="Close teacher panel">✕</button>`;
  const b = d.querySelector('.dbody');
  if (drawerTab === 'notes') b.innerHTML = notesHTML();
  if (drawerTab === 'students') b.innerHTML = trackerHTML();
  if (drawerTab === 'timer') b.innerHTML = `<div class="kick">Lesson timer</div><div class="mt">${A.timerHTML('general', { presets: [60, 120, 180, 240, 300] })}</div>
    <p class="small mt">The breakout timer has its own controls in the Reality Builder.</p>`;
  if (drawerTab === 'time') b.innerHTML = `<div class="kick">Smart Time Estimator</div><div class="mt">${A.ui.estimate()}</div>${S.startedAt ? `<p class="small mt">Started ${new Date(S.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · elapsed ${mins((Date.now() - S.startedAt) / 1000)} min</p>` : ''}`;
  if (drawerTab === 'session') b.innerHTML = sessionHTML();
}
function notesHTML() {
  const s = A.cur(), n = L.notes[s.id] || {};
  const list = (h, arr, fmtf) => arr && arr.length ? `<h4>${h}</h4><ul>${arr.map(x => `<li>${fmtf ? fmtf(x) : esc(x)}</li>`).join('')}</ul>` : '';
  const qa = x => `${esc(x[0])} — <b>${esc(x[1])}</b>`;
  const extra = R(s.id).notes ? R(s.id).notes() : '';
  return `<div class="note"><div class="kick">${esc(stageOf(s.st).name)}</div><h3 class="h-s mt">${esc(s.t)}</h3>
    ${n.time ? `<p class="small">⏱ ${esc(n.time)}${n.aim ? ' · ' + esc(n.aim) : ''}</p>` : ''}
    ${list('Steps', n.steps)}${list('Answers', n.answers)}${list('CCQs', n.ccq, qa)}${list('ICQs', n.icq, qa)}${list('Common mistakes', n.mistakes)}${n.ext ? `<h4>Extension</h4><p>${esc(n.ext)}</p>` : ''}
    ${extra}
    ${n.ua ? `<div class="ua">🇺🇦 ${esc(n.ua)}</div>` : ''}
    <h4>Supportive feedback</h4><ul><li>Almost! Think about the time of the result.</li><li>Good try! Is this situation real or imaginary?</li><li>Check the verb after the conjunction.</li><li>Does the result happen in the past or now?</li><li>Excellent! Timeline repaired.</li></ul></div>`;
}
function trackerHTML() {
  const sc = A.cur(), st = sc.stage || (sc.mission ? 'grammar' : null);
  const stages = A.STAGES.filter(s => !s.hidden);
  const sug = st ? E().suggest(st, A.filterFor ? A.filterFor(sc) : null) : null;
  return `<div class="kick">Participation Tracker <span class="tiny">(teacher only · not a ranking)</span></div>
    ${st ? `<p class="small mt">Current stage: <b>${esc(stages.find(x => x.id === st).name)}</b> · ${S.eng.dist[st] === 'student' ? 'Student by Student' : 'Round by Round'}${sug ? ` · suggested next: <b>${esc(E().nameOf(sug.sid))}</b>` : ''}</p>` : '<p class="small mt">No individual practice on this screen.</p>'}
    <table class="tbl mt"><thead><tr><th>Student</th>${stages.map(s => `<th title="${esc(s.name)}">${esc(s.name.slice(0, 5))}</th>`).join('')}<th>Σ</th></tr></thead><tbody>
    ${E().all().map(s => { let d = 0, t = 0; const cells = stages.map(x => { const dn = E().doneOf(x.id, s.id).length, tg = s.active ? E().target(x.id) : dn; d += dn; t += Math.max(tg, dn); return `<td class="${x.id === st ? 'mono' : ''}" style="${x.id === st ? 'color:#fff;font-weight:800' : ''}">${dn}/${Math.max(tg, dn)}</td>`; }).join('');
      return `<tr style="${s.active ? '' : 'opacity:.5'}"><td><b>${esc(s.name)}</b>${s.active ? '' : ' <span class="tiny">inactive</span>'}</td>${cells}<td>${d}/${t}</td></tr>`; }).join('')}
    </tbody></table>
    <p class="tiny mt">Done / target. Completed tasks are never removed; skipped practice is not counted as done.</p>
    <div class="row mt"><button class="btn sm" data-a="quick">⚡ Quick Settings</button><button class="btn sm" data-a="stuAdd">＋ Add student</button></div>
    <div class="mt">${E().all().map(s => `<div class="row" style="margin:.25rem 0"><span class="grow">${esc(s.name)}</span><button class="btn xs ${s.active ? '' : 'ok'}" data-a="stuToggle" data-id="${s.id}">${s.active ? 'Mark inactive' : 'Reactivate'}</button></div>`).join('')}</div>
    <label class="row mt small"><input type="checkbox" data-in="setTurnFocus" ${S.settings.turnInFocus ? 'checked' : ''}> Show the active student’s name in Focus Mode</label>`;
}
function sessionHTML() {
  return `<div class="kick">Session</div>
    <div class="col mt">
      <label class="row"><input type="checkbox" data-in="setSound" ${S.settings.sound ? 'checked' : ''}> Sound effects (only after your clicks)</label>
      <label class="row"><input type="checkbox" data-in="setAnim" ${S.settings.anim ? 'checked' : ''}> Animations</label>
      <p class="tiny">Reduced-motion settings of the device are always respected.</p>
      <div class="row"><button class="btn sm" data-a="exportJson">⬇ Export session (JSON)</button><label class="btn sm" style="cursor:pointer">⬆ Import<input type="file" accept="application/json" data-in="importJson" class="sr"></label></div>
      <hr style="border:0;border-top:1px solid var(--line);width:100%">
      <button class="btn sm" data-a="newSession">✦ Start New Session</button>
      <button class="btn sm bad" data-a="resetSession">⟲ Reset Session…</button>
      <p class="tiny">Progress is saved automatically in this browser (localStorage): settings, students, queues, completed tasks, story decisions, breakout and votes.</p>
    </div>`;
}
Object.assign(A.act, {
  dTab: el => { drawerTab = el.dataset.k; paintDrawer(); }, closeDrawer: () => $('#drawer').classList.remove('on'),
  teacher: () => toggleDrawer('notes'), tracker: () => toggleDrawer('students'),
  exportJson: () => { const b = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'lesson35-session.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  newSession: () => confirmBox('Start a new session? Old queues, answers and story decisions will be removed. Student names stay.', 'Start new', () => newSession(true)),
  resetSession: () => confirmBox('Reset the whole session, including student names?', 'Reset everything', () => newSession(false)),
  closeModal: () => closeModal()
});
Object.assign(A.inp, {
  setSound: el => { S.settings.sound = el.checked; save(); paintTop(); },
  setAnim: el => { S.settings.anim = el.checked; document.body.classList.toggle('noanim', !el.checked); save(); },
  setTurnFocus: el => { S.settings.turnInFocus = el.checked; save(); paintTop(); },
  importJson: el => { const f = el.files && el.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); if (o.v !== 1 || !o.eng) throw 0; S = o; makeEngine(); save(); draw(true); toast('Session imported'); } catch (e) { toast('This file is not a Lesson 35 session'); } }); }
});
function newSession(keepNames) {
  const names = keepNames ? E().all().map(s => ({ name: s.auto ? '' : s.name, active: s.active })) : null;
  const settings = Object.assign({}, S.settings);
  S = fresh(); S.settings = settings;
  makeEngine();
  if (names) { E().setCount(Math.max(1, names.filter(n => n.active).length)); E().all().forEach((s, i) => { if (names[i] && names[i].name) E().rename(s.id, names[i].name); }); }
  E().reconcileAll(); saveNow(); closeModal(); draw(true); toast('New session ready');
}
A.newSession = newSession;

/* ── Quick Settings (доступні завжди) ── */
A.act.quick = () => {
  modal(`<div class="row"><h2 class="h-m grow">⚡ Quick Settings</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
    <p class="small">Changes apply to the remaining queue only. The current task is not interrupted, completed tasks are kept, nothing is repeated.</p>
    <div id="qsBody"></div>`, { label: 'Quick Settings' });
  paintQuick();
};
function paintQuick() { const b = $('#qsBody'); if (!b) return; b.innerHTML = `<div class="panel tight mt">${A.ui.students(true)}</div><div class="panel tight mt">${A.ui.mult(true)}</div><div class="panel tight mt">${A.ui.estimate()}</div>`; }

/* ════════════ ВІДЕО (необов’язково) ════════════ */
A.videoBtn = key => { const p = CFG.VIDEOS && CFG.VIDEOS[key]; if (!p) return ''; return `<button class="btn sm" data-a="video" data-k="${key}">▶ Video: ${esc(L.videos[key].n)}</button>`; };
A.act.video = el => {
  const k = el.dataset.k, p = CFG.VIDEOS[k];
  modal(`<div class="row"><h2 class="h-m grow">${esc(L.videos[k].n)}</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
    <video class="mt" src="${esc(p)}" controls playsinline style="width:100%;border-radius:14px;background:#000" onerror="this.outerHTML='<p class=warn>The video file could not be loaded. The lesson works without it.</p>'"></video><p class="small mt">${esc(L.videos[k].d)}</p>`, { label: 'Video' });
};

/* ════════════ ДОВІДНИКИ: шпаргалка, словник ════════════ */
A.cheatHTML = (full) => `<table class="tbl cheat"><thead><tr><th>Type</th><th>Condition</th><th>Result</th><th>Meaning</th></tr></thead><tbody>
  ${L.cheat.rows.map(r => `<tr><td>${A.tl(r.k, true)}</td><td class="k">${esc(r.cond)}</td><td class="k">${esc(r.res)}</td><td>${esc(r.mean)}<div class="small">${esc(r.ex)}</div></td></tr>`).join('')}</tbody></table>
  <div class="mt"><div class="kick">Expressions</div><div class="row mt">${L.cheat.expr.map(e => `<span class="chip"><b>${esc(e[0])}</b>&nbsp;— ${esc(e[1])}</span>`).join('')}</div></div>
  ${full ? `<div class="mt2">${L.cheat.accuracy.map(a => `<div class="info mt"><b>${esc(a.h)}</b><ul style="margin:.3rem 0 0;padding-left:1.1rem">${a.ex.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}`;
A.act.cheat = () => modal(`<div class="row"><h2 class="h-m grow">📘 Conditional Cheat Sheet</h2><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div><div class="mt">${A.cheatHTML(true)}</div>`, { label: 'Cheat Sheet' });
A.act.vocab = () => {
  modal(`<div class="row"><h2 class="h-m grow">📖 Vocabulary Bank · Lesson 34 words</h2><label class="row small tch"><input type="checkbox" data-in="uaVocab" ${S.settings.uaVocab ? 'checked' : ''}> Ukrainian (teacher)</label><button class="btn sm ghost" data-a="closeModal" aria-label="Close">✕</button></div>
    <table class="tbl mt"><thead><tr><th>Word</th><th>Simple definition</th><th>Example</th><th class="ua-col ${S.settings.uaVocab ? '' : 'hidden'}">Українською</th></tr></thead><tbody>
    ${L.vocab.map(v => `<tr><td><b>${esc(v.w)}</b></td><td>${esc(v.d)}</td><td class="small">${esc(v.ex)}</td><td class="ua-col ${S.settings.uaVocab ? '' : 'hidden'}">${esc(v.ua)}</td></tr>`).join('')}</tbody></table>
    <p class="small mt"><a href="${esc(L.meta.wordsLink)}">Open these words on the Advanced Kids platform →</a></p>`, { label: 'Vocabulary Bank' });
};
A.inp.uaVocab = el => { S.settings.uaVocab = el.checked; save(); $$('.ua-col').forEach(c => c.classList.toggle('hidden', !el.checked)); };

/* ════════════ МАЛЮВАННЯ ════════════ */
A.turn = null;
function paintTop() {
  const s = A.cur(), stg = stageOf(s.st);
  const i = idxOf(s.id), core = A.SCREENS.filter(x => !x.extra).length;
  $('#stageChip').innerHTML = `<span>${stg.icon}</span><span class="t">${stg.no ? 'Stage ' + stg.no + ' · ' : ''}${esc(stg.name)}</span><span class="pbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(i / (core - 1) * 100))}%"></i></span>`;
  const t = A.turn;
  const focus = document.body.classList.contains('focus');
  $('#turnTop').innerHTML = t && (!focus || S.settings.turnInFocus) ? `<span class="chip cur" title="Active student">🎮 Now: <b>${esc(t.name)}</b>${t.label ? ` <span class="tiny" style="color:#BDE">${esc(t.label)}</span>` : ''}</span>` : '';
  $('#bSound').textContent = S.settings.sound ? '🔊' : '🔇';
  $('#bFocus').classList.toggle('on', focus);
  $('#bLive').classList.toggle('on', !!(A.live && A.live.on));
}
function paintRail() {
  const curSt = A.cur().st;
  $('#railBody').innerHTML = L.stages.map(stg => {
    const scr = A.SCREENS.filter(x => x.st === stg.id);
    const vis = scr.filter(x => S.visited[x.id]).length;
    const open = stg.id === curSt || S.ui.open[stg.id];
    return `<div class="stg ${stg.id === curSt ? 'cur' : ''}"><button data-a="railStage" data-st="${stg.id}" aria-expanded="${open}">${stg.icon} <span>${stg.no ? stg.no + ' · ' : ''}${esc(stg.name)}</span><span class="st ${vis === scr.length ? 'ok' : ''}">${vis === scr.length ? 'done' : vis ? vis + '/' + scr.length : ''}</span></button>
      ${open ? `<ul>${scr.map(x => `<li><button class="${x.id === S.screen ? 'cur' : ''}" data-a="goto" data-id="${x.id}"><span class="dot ${S.visited[x.id] ? 'v' : ''}"></span>${esc(x.t)}${lockOf(x.id) ? '<span class="lock" title="Story lock — teacher can override">🔒</span>' : ''}</button></li>`).join('')}</ul>` : ''}</div>`;
  }).join('');
}
function paintCtrl() {
  const s = A.cur(), i = idxOf(s.id), sub = A.sub(s.id), n = stepsOf(s.id);
  const nx = A.SCREENS[i + 1 + (A.SCREENS[i + 1] && A.SCREENS[i + 1].id === 'setup' ? 1 : 0)];
  $('#ctrlMid').innerHTML = `<b>${esc(s.t)}</b> · ${i + 1}/${A.SCREENS.length}${n > 1 ? ` · step ${sub + 1}/${n}` : ''}`;
  const nb = $('#nextBtn');
  nb.innerHTML = sub < n - 1 ? `Next ▶ <span class="tiny" style="color:#E0F2FE">${sub + 2}/${n}</span>` : (nx ? 'Next ▶' : 'End');
  nb.title = sub < n - 1 ? 'Reveal the next part' : (nx ? 'Next: ' + nx.t : '');
  nb.disabled = !nx && sub >= n - 1;
  $('#prevBtn').disabled = i === 0 && sub === 0;
}
let lastScreen = null;
function draw(newScreen) {
  const s = A.cur();
  const view = $('#view');
  const keep = !newScreen && lastScreen === s.id ? view.scrollTop : 0;
  if (lastScreen !== s.id) A._dlg = {};
  A.turn = null; A.hot = null;
  let html = '';
  try { html = R(s.id).render ? R(s.id).render() : `<div class="scene"><p>Screen “${esc(s.id)}” is not available.</p></div>`; }
  catch (e) { console.error(e); html = `<div class="scene"><div class="warn">Something went wrong on this screen: ${esc(e.message)}. Use Previous / Next or the Story Map.</div></div>`; }
  view.innerHTML = html;
  view.scrollTop = keep;
  if (newScreen || lastScreen !== s.id) { view.scrollTop = 0; const h = view.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); }
    view.classList.add('enter'); clearTimeout(A._enterT); A._enterT = setTimeout(() => view.classList.remove('enter'), 1300); }
  lastScreen = s.id;
  try { R(s.id).after && R(s.id).after(view); } catch (e) { console.error(e); }
  paintTop(); paintRail(); paintCtrl(); paintDrawer(); paintQuick();
  document.title = `Lesson 35 · ${s.t} — The Glitch in Reality`;
  if (A.live && A.live.paintDock) A.live.paintDock();
}
A.draw = draw; A.paintTop = paintTop;

/* ════════════ ПОДІЇ ════════════ */
Object.assign(A.act, {
  next: () => next(), prev: () => prev(), goto: el => { go(el.dataset.id); if (window.innerWidth <= 860) document.body.classList.remove('railopen'); },
  railStage: el => { const st = el.dataset.st; S.ui.open[st] = !S.ui.open[st]; save(); paintRail(); },
  rail: () => { if (window.innerWidth <= 860) document.body.classList.toggle('railopen'); else document.body.classList.toggle('norail'); },
  focus: () => toggleFocus(),
  sound: () => { S.settings.sound = !S.settings.sound; save(); paintTop(); if (S.settings.sound) sfx('ok'); },
  full: () => { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) { toast('Fullscreen is not available here'); } },
  zone: () => go('s9-zone'),
  sub: el => A.setSub(el.dataset.id || S.screen, +el.dataset.v),
  showAll: () => A.setSub(S.screen, stepsOf(S.screen) - 1)
});
function toggleFocus() { document.body.classList.toggle('focus'); if (document.body.classList.contains('focus')) $('#drawer').classList.remove('on'); paintTop(); }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = A.act[el.dataset.a]; if (!fn) return;
  e.preventDefault(); fn(el, e);
});
['input', 'change'].forEach(type => document.addEventListener(type, e => {
  const el = e.target.closest('[data-in]'); if (!el) return;
  const fn = A.inp[el.dataset.in]; if (fn) fn(el, e);
}));
$('#modal') && $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => {
  const m = $('#modal');
  if (e.key === 'Escape') { if (m.classList.contains('on')) { closeModal(); return; } if ($('#drawer').classList.contains('on')) { $('#drawer').classList.remove('on'); return; } if (document.body.classList.contains('railopen')) { document.body.classList.remove('railopen'); return; } }
  if (m.classList.contains('on')) {
    if (e.key === 'Tab') { const f = $$('button, [href], input, select, textarea', m).filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    return;
  }
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); next(); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); }
  else if (k === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); next(); }
  else if (k === 'f' || k === 'F') toggleFocus();
  else if (k === 't' || k === 'T') toggleDrawer('notes');
  else if (k === 'p' || k === 'P') toggleDrawer('students');
  else if (k === 'c' || k === 'C') A.act.cheat();
  else if (k === 'v' || k === 'V') A.act.vocab();
  else if (k === 'q' || k === 'Q') A.act.quick();
  else if (k === 'g' || k === 'G') go('s9-zone');
  else if (k === 'm' || k === 'M') A.act.sound();
  else if ((k === 'r' || k === 'R') && A.hot && A.hot.reveal) A.hot.reveal();
  else if ((k === 'h' || k === 'H') && A.hot && A.hot.hint) A.hot.hint();
  else if ((k === 'd' || k === 'D') && A.hot && A.hot.done) A.hot.done();
});
window.addEventListener('storage', e => { if (e.key === KEY && A.audience) { S = load() || S; makeEngine(); draw(); } });

/* ════════════ СТАРТ ════════════ */
A.boot = () => {
  if (!S.settings.anim) document.body.classList.add('noanim');
  if (A.live && A.live.boot && A.live.boot()) return;  /* сторінка учня */
  if (window.innerWidth <= 860) document.body.classList.add('norail');
  draw(true);
};
})();
