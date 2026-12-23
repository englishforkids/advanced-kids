/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · FX — фони етапів і анімації. Лише оформлення: нічого не
   зберігає й не змінює в уроці; без цього файлу урок працює так само.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const K = window.L40K, { $, $$, ACT, money } = K, S = () => K.S(), off = () => K.motionOff();
const app = $('#app'), view = $('#view'), BG = K.CFG.MEDIA.backgrounds || {};

/* ── фон етапу ── */
const bg = document.createElement('div'); bg.id = 'bg'; bg.setAttribute('aria-hidden', 'true');
bg.innerHTML = '<div class="bgl"></div><div class="bgl"></div><div id="dust">' + Array.from({ length: 18 }, (_, i) => { const r = n => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1, u = n => Math.abs(r(n)), z = 2 + u(1) * 5; return `<i style="left:${(u(2) * 100).toFixed(1)}%;top:${(35 + u(3) * 70).toFixed(1)}%;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;--t:${(13 + u(4) * 12).toFixed(1)}s;--d:-${(u(5) * 20).toFixed(1)}s;--x:${Math.round(u(6) * 180 - 60)}px;--o:${(.18 + u(7) * .32).toFixed(2)}"></i>`; }).join('') + '</div>';
app.insertBefore(bg, app.firstChild);
let layer = 0, curBg = null;
function setBg(part) {
  const src = BG[part] || BG.building; if (!src || src === curBg) return; curBg = src;
  const im = new Image(); im.onload = () => { if (curBg !== src) return; const L = $$('.bgl', bg); layer = 1 - layer; L[layer].style.backgroundImage = `url("${im.src}")`; L[layer].className = 'bgl on' + (off() ? '' : ' move'); L[1 - layer].classList.remove('on'); }; im.src = src;
}

/* ── двері між етапами ── */
function doors(p) {
  const o = $('#doors'); if (o) o.remove(); if (off()) return;
  const d = document.createElement('div'); d.id = 'doors'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i class="l"></i><i class="r"></i><p><span></span><b></b></p>';
  $('span', d).textContent = 'Stage ' + p.n; $('b', d).textContent = p.t; app.appendChild(d); setTimeout(() => d.remove(), 1500);
}

/* ── літери відповіді ── */
function letters(el) {
  if (!el || off()) return; const t = el.textContent; if (t.length > 46) return; let i = 0;
  el.setAttribute('aria-label', t); el.textContent = '';
  t.split(' ').forEach((w, k) => { if (k) el.append(' '); const s = document.createElement('span'); s.className = 'w'; [...w].forEach(c => { const l = document.createElement('span'); l.className = 'lt'; l.style.setProperty('--i', i++); l.textContent = c; s.append(l); }); el.append(s); });
}
/* ── іскри ── */
function sparks(r, n) {
  if (off() || !r) return; const x = r.left + r.width / 2, y = r.top + r.height / 2, C = ['#2dd4bf', '#fbbf24', '#a78bfa', '#f1f5f9'];
  for (let i = 0; i < (n || 14); i++) { const s = document.createElement('div'), a = Math.PI * 2 * i / (n || 14) + Math.random() * .4, d = 46 + Math.random() * 58; s.className = 'spark'; s.style.cssText = `left:${x}px;top:${y}px;background:${C[i % 4]}`; document.body.append(s);
    s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .8 + 14}px) rotate(${240 + i * 30}deg) scale(.3)`, opacity: 0 }], { duration: 620 + Math.random() * 200, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove(); }
}

/* ── після кожного малювання екрана ── */
let part = null, scr = null, tid = null, ans = null, mile = null, left = null, raf = 0;
function after() {
  const s = S(), sc = K.curScreen(), p = K.partOf(sc.p), quiet = off();
  if (sc.p !== part) { setBg(sc.p); if (part && part !== 'setup' && p.n && p.n < 10 && s.started) doors(p); part = sc.p; }
  const t = ($('.tk[data-tid]', view) || {}).dataset, sp = sc.id === 's7-zones' && K.eng.current('speaking'), id = t ? t.tid : sp ? sp.tid : null;
  view.classList.toggle('newtask', !quiet && !!id && id !== tid); if (id !== tid) ans = null; tid = id;
  const a = $('.ansline.on, .blank.on', view), key = a ? id : null; if (a && key !== ans) letters(a); ans = key;
  const m = $('.mile, .final', view), mk = m ? sc.id : null;
  if (m) { $$('.fz, .f-c li', m).forEach((e, i) => e.style.setProperty('--n', i % 5)); if (mk !== mile && !quiet) { m.classList.add('anim'); m.dataset.new = sc.p; } } mile = mk;
  $$('.icard', view).forEach((e, i) => e.style.setProperty('--n', i));
  document.body.classList.toggle('dusty', !quiet && (!!m || ['s1-chat', 's7-confirm', 's9-exit'].includes(sc.id)));
  const b = $('.bg-n b', view); cancelAnimationFrame(raf);
  if (b) { const to = K.BUILD.left(s.sel), from = left; left = to; if (from != null && from !== to && !quiet) { const t0 = performance.now(); b.classList.toggle('up', to > from); const f = n => { const k = Math.min(1, (n - t0) / 520), e = 1 - Math.pow(1 - k, 3); b.textContent = money(Math.round((from + (to - from) * e) / 50) * 50); if (k < 1) raf = requestAnimationFrame(f); else b.classList.remove('up'); }; b.textContent = money(from); raf = requestAnimationFrame(f); } } else left = null;
  scr = sc.id;
}
new MutationObserver(after).observe(view, { childList: true });

/* ── дії: іскри, «гроші», тремтіння картки ── */
const wrap = (n, f) => { const o = ACT[n]; if (o) ACT[n] = (el, e) => f(el, () => o(el, e)); };
wrap('tDone', (el, run) => { const r = el.getBoundingClientRect(); run(); sparks(r); });
wrap('pDone', (el, run) => { const r = el.getBoundingClientRect(); run(); sparks(r, 26); });
wrap('bConfirm', (el, run) => { const r = el.getBoundingClientRect(); run(); if (S().plan && !S().editing) sparks(r, 26); });
wrap('vOpt', (el, run) => { const r = el.getBoundingClientRect(), t = K.eng.task('vocab', el.dataset.id), ok = t && t.o[+el.dataset.i] === t.a; run(); if (ok) sparks(r); else if (!off()) { const b = $$('.opt', view)[+el.dataset.i]; if (b) shake(b); } });
const shake = el => el.animate([0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340 });
wrap('zPick', (el, run) => {
  const n = S().sel.length, had = S().sel.includes(el.dataset.z), card = el.closest('.zc'), c = $('.zc-t em', el).getBoundingClientRect(); run();
  if (off()) return; if (S().sel.length === n) return void (card.isConnected && shake(card));
  const b = $('.bg-n b', view); if (!b) return; const t = b.getBoundingClientRect(), A = had ? t : c, Z = had ? c : t, f = document.createElement('div'); f.className = 'fly'; f.textContent = (had ? '+' : '−') + money(K.zone(el.dataset.z).price); f.style.left = A.left + 'px'; f.style.top = A.top + 'px'; document.body.append(f);
  f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Z.left - A.left) * .5}px,${Math.min(0, Z.top - A.top) * .5 - 46}px) scale(1.25)`, opacity: 1, offset: .5 }, { transform: `translate(${Z.left - A.left}px,${Z.top - A.top}px) scale(.6)`, opacity: 0 }], { duration: 620, easing: 'ease-in-out' }).onfinish = () => f.remove();
});
setBg('building');
})();
