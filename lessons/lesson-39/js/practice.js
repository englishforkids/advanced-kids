/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · SELF-PRACTICE MODE (practice.html)
   Самостійне повторення: словник · статті · підписи (граматика) ·
   інтерв’ю (Listening) · Speaking-підказки · самооцінка.
   Миттєва перевірка лише для завдань із однією правильною відповіддю;
   для відкритих — приклади відповідей (без «автоматичного оцінювання»).
   Прогрес — окремо від уроку з групою: localStorage 'lesson39-practice-v1'.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L39, B = window.L39_BANKS, CFG = window.L39_CONFIG, MEDIA = CFG.MEDIA;
const PKEY = 'lesson39-practice-v1';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => esc(s).replace(/\[\[a:(.+?)\]\]/g, '<span class="ga">$1</span>').replace(/\[\[p:(.+?)\]\]/g, '<span class="gp">$1</span>').replace(/\{\{(.+?)\}\}/g, '<span class="vx">$1</span>');
let P; try { P = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { P = null; }
P = Object.assign({ v: 1, tab: 'vocab', res: {}, reflect: null, fc: 0 }, P || {});
const save = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { /* */ } };
function img(id) {
  const m = MEDIA.images[id];
  const fb = `<div class="fb" role="img" aria-label="${esc(m ? m.alt : id)}"><span class="fbk">FLOW · PHOTO DESK</span><p>${esc(m ? m.scene : id)}</p></div>`;
  if (!m) return fb;
  return `<img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy" onerror="this.outerHTML=this.dataset.fb" data-fb="${esc(fb)}">`;
}
const TABS = [['vocab', 'Vocabulary'], ['articles', 'Articles'], ['captions', 'Captions'], ['listen', 'Listening'], ['speak', 'Speaking'], ['reflect', 'Reflection']];
const arts = B.vocab.filter(t => t.type === 'article');
const gram = B.grammar.filter(t => t.type !== 'create');
const lis = B.listening.filter(t => t.type === 'mc' || t.type === 'tf');
const score = (prefix, list) => list.filter(t => P.res[prefix + t.id] === 'ok').length;

function head() {
  const tot = arts.length + gram.length + lis.length, ok = score('a:', arts) + score('g:', gram) + score('l:', lis);
  return `<header class="pr-top"><div><h1 class="mast"><span>FLOW</span><small>MAGAZINE</small></h1></div><div><span class="kick">Lesson 39 · Self-practice</span><h2>Revise at your own pace</h2>
    <p class="muted sm">${ok} / ${tot} checked tasks correct · saved on this device only</p></div></header>
    <nav class="seg pr-tabs" aria-label="Practice sections">${TABS.map(([k, t]) => `<button class="${P.tab === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</nav>`;
}
function vocab() {
  const v = L.vocab[P.fc % 10];
  return `<section class="pr-sec"><div class="flash"><span class="kick" style="color:#3f6212">${P.fc % 10 + 1} / 10</span><b>${esc(v.w)}</b>
    <details><summary style="justify-content:center;color:#3f6212">Show meaning</summary><p>${esc(v.def)}</p><p class="ex">“${esc(v.ex)}”</p><p lang="uk" class="muted">${esc(v.ua)}</p></details></div>
    <div class="row center"><button class="btn ghost" data-fc="-1">Previous</button><button class="btn pri" data-fc="1">Next phrase</button></div></section>`;
}
function articles() {
  return `<section class="pr-sec">${arts.map(t => { const r = P.res['a:' + t.id]; let i = 0;
    const txt = esc(t.text).replace(/\{(\d)\}/g, () => { const k = i++; return `<select data-art="${t.id}" data-k="${k}" aria-label="Blank ${k + 1}"><option value="">— choose —</option>${t.bank.map(w => `<option ${((P.res['af:' + t.id] || [])[k] === w) ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select>`; });
    return `<article class="mag noimg pr-art"><div class="mag-body"><span class="kick">${esc(t.title)}</span><p class="txt" style="font-size:20px">${txt}</p>
      <div class="row wrap"><button class="btn pri sm" data-chk-art="${t.id}">Check</button>${r ? `<span class="${r === 'ok' ? 'okt' : 'warnt'}">${r === 'ok' ? '✓ Correct' : 'Not yet — try again'}</span>` : ''}</div>
      ${r === 'ok' ? `<p class="muted sm">${esc(t.why)}</p>` : ''}</div></article>`; }).join('')}</section>`;
}
function captions() {
  return `<section class="pr-sec">${gram.map(t => { const r = P.res['g:' + t.id];
    let q;
    if (t.type === 'choose') q = `<p class="sent">${esc(t.s)}</p><div class="opts">${t.o.map((o, i) => `<button class="opt" data-gopt="${t.id}" data-i="${i}"><i>${'ABC'[i]}</i>${esc(o)}</button>`).join('')}</div>`;
    else { const orig = t.s.replace(/\[\[|\]\]/g, ''); q = `<p class="sent">${esc(orig)}</p><p class="ins">${t.type === 'fix' ? 'Write the corrected sentence:' : 'Write the shorter sentence:'}</p><input class="inp" data-gin="${t.id}" value="${esc(P.res['gi:' + t.id] || '')}" aria-label="Your sentence"><div class="row" style="margin-top:8px"><button class="btn pri sm" data-gchk="${t.id}">Check</button></div>`; }
    return `<div class="cap noimg pr-cap"><div class="cap-body"><span class="kick">${esc(t.label)}</span>${q}${r ? `<p class="${r === 'ok' ? 'okt' : 'warnt'}">${r === 'ok' ? '✓ Correct' : 'Not yet'} </p>` : ''}${r ? `<p class="muted sm">${esc(t.a)} — ${esc(t.why)}</p>` : ''}</div></div>`; }).join('')}
    <div class="cap noimg pr-cap"><div class="cap-body"><span class="kick">Create your own caption</span>${B.grammar.filter(t => t.type === 'create').map(t => `<p class="ins">${esc(t.ins)}</p><details><summary>Example answers</summary><ul>${t.pa.map(p => `<li>${esc(p)}</li>`).join('')}</ul></details>`).join('')}</div></div></section>`;
}
function listen() {
  const a = MEDIA.audio['sophie-interview'];
  return `<section class="pr-sec"><div class="player"><span class="kick" style="color:#3f6212">${esc(a.title)}</span><audio controls preload="none" src="${esc(a.src)}" style="width:100%;margin-top:8px"></audio>
    <details><summary>Transcript</summary><ol class="trans">${L.interview.lines.map(l => `<li><b>${esc(l.who)}:</b> ${fmt(l.t)}</li>`).join('')}</ol></details></div>
    ${lis.map(t => { const r = P.res['l:' + t.id]; const opts = t.type === 'tf' ? [['true', 'True'], ['false', 'False']] : t.o.map((o, i) => [String(i), o]);
      return `<div class="tk" style="margin-bottom:12px"><div class="qbig" style="font-size:24px">${esc(t.q)}</div><div class="opts ${t.type === 'tf' ? 'two' : ''}">${opts.map(([v, l]) => `<button class="opt" data-lopt="${t.id}" data-v="${v}">${esc(l)}</button>`).join('')}</div>
        ${r ? `<p class="${r === 'ok' ? 'okt' : 'warnt'}">${r === 'ok' ? '✓ Correct — ' + esc(t.a) : 'Not yet — listen again'}</p>` : ''}</div>`; }).join('')}</section>`;
}
function speak() {
  return `<section class="pr-sec">${B.speaking.filter(t => t.tier !== 'extra').map(t => `<div class="tk" style="margin-bottom:12px"><span class="kick">${esc(t.title)}</span><div class="qbig" style="font-size:24px">${esc(t.q)}</div>
    <p class="muted sm">Say your answer aloud (30–40 seconds). Try to use: ${t.help.map(h => `<span class="vx">${esc(h)}</span>`).join(', ')}.</p>
    <details><summary>Example answer</summary><p>${esc(t.pa)}</p></details></div>`).join('')}</section>`;
}
function reflect() {
  return `<section class="pr-sec"><h3 class="mp-sit" style="font-family:var(--serif);font-size:28px">How confident do you feel after this lesson?</h3>
    <div class="rgrid">${L.summary.reflect.map((r, i) => `<button class="ropt" style="border:${P.reflect === i ? '3px solid var(--lime)' : '0'}" data-ref="${i}"><i>${i + 1}</i><span>${esc(r)}</span></button>`).join('')}</div>
    <p class="muted sm">Saved only on this device. Your teacher does not see it here.</p></section>`;
}
function draw() {
  const views = { vocab, articles, captions, listen, speak, reflect };
  $('#pr').innerHTML = head() + views[P.tab]();
}
const norm = s => String(s).toLowerCase().replace(/[“”".,!?]/g, '').replace(/\s+/g, ' ').trim();
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.tab) { P.tab = t.dataset.tab; save(); draw(); return; }
  if (t.dataset.fc) { P.fc = (P.fc + +t.dataset.fc + 10) % 10; save(); draw(); return; }
  if (t.dataset.chkArt) { const task = arts.find(x => x.id === t.dataset.chkArt); const vals = $$(`select[data-art="${task.id}"]`).map(s => s.value); P.res['af:' + task.id] = vals; P.res['a:' + task.id] = vals.every((v, i) => v === task.ans[i]) ? 'ok' : 'no'; save(); draw(); return; }
  if (t.dataset.gopt) { const task = gram.find(x => x.id === t.dataset.gopt); P.res['g:' + task.id] = +t.dataset.i === task.c ? 'ok' : 'no'; save(); draw(); return; }
  if (t.dataset.gchk) { const task = gram.find(x => x.id === t.dataset.gchk); const v = $(`[data-gin="${task.id}"]`).value; P.res['gi:' + task.id] = v; P.res['g:' + task.id] = norm(v) === norm(task.a) ? 'ok' : 'no'; save(); draw(); return; }
  if (t.dataset.lopt) { const task = lis.find(x => x.id === t.dataset.lopt); const v = task.type === 'tf' ? t.dataset.v === 'true' : +t.dataset.v; P.res['l:' + task.id] = v === task.c ? 'ok' : 'no'; save(); draw(); return; }
  if (t.dataset.ref) { P.reflect = +t.dataset.ref; save(); draw(); }
});
document.addEventListener('change', e => { const s = e.target; if (s.dataset && s.dataset.art) { const f = P.res['af:' + s.dataset.art] = P.res['af:' + s.dataset.art] || []; f[+s.dataset.k] = s.value; save(); } });
draw();
})();
