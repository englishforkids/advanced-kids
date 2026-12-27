/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · FX — фони сцен і «годинник дня» між розділами. Лише оформлення:
   нічого не зберігає; без цього файлу урок працює так само.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L42K, { $, $$, ACT } = K, S = () => K.S(), off = () => K.motionOff();
const app = $('#app'), view = $('#view'), BG = K.CFG.MEDIA.backgrounds;
const bg = document.createElement('div'); bg.id = 'bg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<div class="bgl"></div><div class="bgl"></div>';
app.insertBefore(bg, app.firstChild);
let layer = 0, cur = null;
function setBg(k) { const src = BG[k] || BG.morning; if (src === cur) return; cur = src; const im = new Image(); im.onload = () => { if (cur !== src) return; const l = $$('.bgl', bg); layer = 1 - layer; l[layer].style.backgroundImage = `url("${im.src}")`; l[layer].classList.add('on'); l[1 - layer].classList.remove('on'); }; im.src = src; }
/* сонце проходить дугою, годинник показує час нового розділу */
function dayClock(p, from) {
  const o = $('#gate'); if (o) o.remove(); if (off()) return;
  const d = document.createElement('div'); d.id = 'gate'; d.dataset.part = p.k; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<svg viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax slice"><path d="M40 400Q500 -190 960 400" fill="none"/></svg><i class="gsun"></i><p><time></time><b></b></p>';
  const tm = $('time', d), a = from && /^\d/.test(from.at || '') ? from.at.split(':').map(Number) : null, z = /^\d/.test(p.at) ? p.at.split(':').map(Number) : null;
  $('b', d).textContent = p.t; app.appendChild(d);
  const pos = q => { const t = Math.max(0, Math.min(1, ((q ? q[0] * 60 + q[1] : 840) - 420) / 840)); return t; }, t0 = a ? pos(a) : 0, t1 = p.k === 'next' ? .12 : pos(z), sun = $('.gsun', d), st = performance.now(), D = 1000;
  const m0 = a ? a[0] * 60 + a[1] : null, m1 = z ? z[0] * 60 + z[1] + (p.k === 'next' && m0 != null ? 1440 : 0) : null;
  (function tick(now) { const k = Math.min(1, (now - st) / D), e = 1 - Math.pow(1 - k, 3), t = p.k === 'next' ? t1 * e : t0 + (t1 - t0) * e, x = (1 - t) ** 2 * 40 + 2 * (1 - t) * t * 500 + t * t * 960, y = (1 - t) ** 2 * 400 + 2 * (1 - t) * t * -190 + t * t * 400;
    const s = $('svg', d); if (!s) return; const r = d.getBoundingClientRect(), sc = Math.max(r.width / 1000, r.height / 420), ox = (r.width - 1000 * sc) / 2, oy = r.height - 420 * sc; sun.style.transform = `translate(${ox + x * sc}px,${oy + y * sc}px)`;
    if (m0 != null && m1 != null) { const m = Math.round(m0 + (m1 - m0) * e) % 1440; tm.textContent = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); } else tm.textContent = p.at;
    if (k < 1 && d.isConnected) requestAnimationFrame(tick); })(st);
  setTimeout(() => d.classList.add('out'), 1500); setTimeout(() => d.remove(), 1950);
}
function sparks(r, n) { if (off() || !r) return; const x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) { const s = document.createElement('div'), a = Math.PI * 2 * i / n, d = 36 + Math.random() * 44; s.className = 'spark'; s.style.cssText = `left:${x}px;top:${y}px`; document.body.append(s); s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.3)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove(); } }
let part = null, tid = null;
function after() { const sc = K.curScreen(), p = K.partOf(sc.p); setBg(sc.bg || p.bg); if (sc.p !== part) { const from = part && K.partOf(part); if (from && from.n && p.n > from.n && p.n < 9 && S().started) dayClock(p, from); part = sc.p; }
  const t = $('.tk[data-tid]', view), id = t && t.dataset.tid; view.classList.toggle('newtask', !off() && !!id && id !== tid); tid = id; }
new MutationObserver(after).observe(view, { childList: true });
['tDone', 'bDone', 'pDone'].forEach(n => { const f = ACT[n]; ACT[n] = (el, e) => { const r = el.getBoundingClientRect(); f(el, e); sparks(r, 12); }; });
setBg('morning');
})();
