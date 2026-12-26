/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · FX — фони сцен і перехід між сценами. Лише оформлення:
   нічого не зберігає; без цього файлу урок працює так само.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L19K, { $, $$, ACT } = K, S = () => K.S(), off = () => K.motionOff();
const app = $('#app'), view = $('#view'), BG = K.CFG.MEDIA.backgrounds;
const bg = document.createElement('div'); bg.id = 'bg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<div class="bgl"></div><div class="bgl"></div>';
app.insertBefore(bg, app.firstChild);
let layer = 0, cur = null;
function setBg(k) { const src = BG[k] || BG.s1; if (src === cur) return; cur = src; const im = new Image(); im.onload = () => { if (cur !== src) return; const l = $$('.bgl', bg); layer = 1 - layer; l[layer].style.backgroundImage = `url("${im.src}")`; l[layer].classList.add('on'); l[1 - layer].classList.remove('on'); }; im.src = src; }
/* перехід «перемотування» на початку кожної сцени */
function gate(p) { const o = $('#gate'); if (o) o.remove(); if (off()) return; const d = document.createElement('div'); d.id = 'gate'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<u></u><p><span></span><b></b></p>'; $('span', d).textContent = 'Scene ' + p.n; $('b', d).textContent = p.t; app.appendChild(d); setTimeout(() => d.remove(), 1500); }
function sparks(r, n) { if (off() || !r) return; const x = r.left + r.width / 2, y = r.top + r.height / 2, C = ['#fbbf24', '#8b5cf6', '#34d399', '#60a5fa'];
  for (let i = 0; i < n; i++) { const s = document.createElement('div'), a = Math.PI * 2 * i / n, d = 40 + Math.random() * 54; s.className = 'spark'; s.style.cssText = `left:${x}px;top:${y}px;background:${C[i % 4]}`; document.body.append(s); s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.3)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove(); } }
let part = null, tid = null;
function after() { const sc = K.curScreen(), p = K.partOf(sc.p);
  setBg(sc.id === 's3-split' && S().tl === 'a' ? 'a' : sc.p);
  if (sc.p !== part) { if (part && p.n >= 1 && p.n <= K.LAST && S().started) gate(p); part = sc.p; }
  const t = $('.tk[data-tid]', view), id = t && t.dataset.tid; view.classList.toggle('newtask', !off() && !!id && id !== tid); tid = id; }
new MutationObserver(after).observe(view, { childList: true });
['tDone', 'pDone'].forEach(n => { const f = ACT[n]; ACT[n] = (el, e) => { const r = el.getBoundingClientRect(); f(el, e); sparks(r, 14); }; });
setBg('s1');
})();
