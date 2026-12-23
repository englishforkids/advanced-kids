/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · LOFT MODEL — ізометрична модель молодіжного центру (SVG, без картинок)
   LOFT.room(id)      — окрема зона (картка Hangout Builder, якщо фото ще не додано)
   LOFT.model({...})  — увесь лофт: порожній → світло → опитування → проєкт →
                        правила → відвідувачі → три вибрані зони → відкриття
   Це умовна схема вибору групи, а не архітектурний план.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
const C = Math.cos(Math.PI / 6), f1 = n => n.toFixed(1);
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); const m = v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => m(v).toString(16).padStart(2, '0')).join('');
}
function Pen(U) {
  const out = []; let ox = 0, oy = 0;
  const b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  const p = (x, y, z) => { const X = (x + ox - y - oy) * C * U, Y = (x + ox + y + oy) * .5 * U - (z || 0) * U; b.x0 = Math.min(b.x0, X); b.x1 = Math.max(b.x1, X); b.y0 = Math.min(b.y0, Y); b.y1 = Math.max(b.y1, Y); return [X, Y]; };
  const s = pts => pts.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L');
  const poly = (pts, fill, ex) => out.push(`<path d="M${s(pts)}Z" fill="${fill}" ${ex || ''}/>`);
  const line = (pts, st, w, ex) => out.push(`<path d="M${s(pts)}" fill="none" stroke="${st}" stroke-width="${f1(w * U / 40)}" stroke-linecap="round" stroke-linejoin="round" ${ex || ''}/>`);
  const g = {
    U, p, poly, line, raw: t => out.push(t), at: (x, y) => { ox = x; oy = y; },
    floor: (x, y, w, d, col, ex) => poly([p(x, y), p(x + w, y), p(x + w, y + d), p(x, y + d)], col, ex),
    top: (x, y, z, w, d, col, ex) => poly([p(x, y, z), p(x + w, y, z), p(x + w, y + d, z), p(x, y + d, z)], col, ex),
    /* площини, паралельні стінам: wy — задня права (y = const), wx — задня ліва (x = const) */
    wy: (x0, x1, z0, z1, col, y, ex) => poly([p(x0, y || 0, z0), p(x1, y || 0, z0), p(x1, y || 0, z1), p(x0, y || 0, z1)], col, ex),
    wx: (y0, y1, z0, z1, col, x, ex) => poly([p(x || 0, y0, z0), p(x || 0, y1, z0), p(x || 0, y1, z1), p(x || 0, y0, z1)], col, ex),
    box: (x, y, z, w, d, h, col, o) => {
      o = o || {};
      poly([p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)], o.l || shade(col, .8), o.ex);
      poly([p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)], o.r || shade(col, .58), o.ex);
      poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], o.t || shade(col, 1.1), o.ex);
    },
    disc: (x, y, z, r, col, ex) => { const q = p(x, y, z), a = r * U * 1.2247; p(x - r, y - r, z); p(x + r, y + r, z); out.push(`<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(a)}" ry="${f1(a * .577)}" fill="${col}" ${ex || ''}/>`); },
    cyl: (x, y, z, r, h, col, tcol) => {
      const q = p(x, y, z), t = p(x, y, z + h), a = r * U * 1.2247, e = a * .577;
      out.push(`<path d="M${f1(q[0] - a)} ${f1(q[1])}A${f1(a)} ${f1(e)} 0 0 0 ${f1(q[0] + a)} ${f1(q[1])}V${f1(t[1])}H${f1(q[0] - a)}Z" fill="${shade(col, .72)}"/><path d="M${f1(q[0])} ${f1(q[1] + e)}A${f1(a)} ${f1(e)} 0 0 0 ${f1(q[0] + a)} ${f1(q[1])}V${f1(t[1])}H${f1(q[0])}Z" fill="${shade(col, .55)}"/><ellipse cx="${f1(t[0])}" cy="${f1(t[1])}" rx="${f1(a)}" ry="${f1(e)}" fill="${tcol || shade(col, 1.08)}"/>`);
    },
    ball: (x, y, z, r, col, ex) => { const q = p(x, y, z); out.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * U)}" fill="${col}" ${ex || ''}/>`); },
    shadow: (x, y, r) => g.disc(x, y, .01, r, '#000', 'opacity=".22"'),
    person: (x, y, col, o) => {
      o = o || {}; const u = U, z = o.z || 0, q = p(x, y, z), X = q[0], Y = q[1], sit = o.sit;
      const skin = o.skin || '#e8b48f', hair = o.hair || '#3a261c', leg = o.leg || '#26313d', H = sit ? .1 : .62;
      if (!sit) { g.shadow(x, y, .26); out.push(`<path d="M${f1(X - .15 * u)} ${f1(Y)}v${f1(-H * u - 2)}h${f1(.3 * u)}v${f1(H * u + 2)}h${f1(-.12 * u)}v${f1(-.4 * u)}h${f1(-.06 * u)}v${f1(.4 * u)}z" fill="${leg}"/>`); }
      out.push(`<rect x="${f1(X - .24 * u)}" y="${f1(Y - (H + .66) * u)}" width="${f1(.48 * u)}" height="${f1(.7 * u)}" rx="${f1(.17 * u)}" fill="${col}"/><path d="M${f1(X)} ${f1(Y - (H + .66) * u)}h${f1(.07 * u)}a${f1(.17 * u)} ${f1(.17 * u)} 0 0 1 ${f1(.17 * u)} ${f1(.17 * u)}v${f1(.36 * u)}a${f1(.17 * u)} ${f1(.17 * u)} 0 0 1 ${f1(-.17 * u)} ${f1(.17 * u)}h${f1(-.07 * u)}z" fill="#000" opacity=".16"/>`);
      const hy = Y - (H + .86) * u; p(x, y, z + H + 1.2);
      if (o.back) out.push(`<circle cx="${f1(X)}" cy="${f1(hy)}" r="${f1(.19 * u)}" fill="${hair}"/>`);
      else out.push(`<circle cx="${f1(X)}" cy="${f1(hy)}" r="${f1(.18 * u)}" fill="${skin}"/><path d="M${f1(X - .2 * u)} ${f1(hy + .03 * u)}a${f1(.2 * u)} ${f1(.2 * u)} 0 1 1 ${f1(.4 * u)} 0q${f1(-.1 * u)} ${f1(-.13 * u)} ${f1(-.2 * u)} ${f1(-.1 * u)}t${f1(-.2 * u)} ${f1(.1 * u)}z" fill="${hair}"/>`);
      if (o.bun) out.push(`<circle cx="${f1(X)}" cy="${f1(hy - .22 * u)}" r="${f1(.1 * u)}" fill="${hair}"/>`);
      if (o.phones) out.push(`<path d="M${f1(X - .2 * u)} ${f1(hy + .04 * u)}a${f1(.2 * u)} ${f1(.2 * u)} 0 0 1 ${f1(.4 * u)} 0" fill="none" stroke="${o.phones}" stroke-width="${f1(.06 * u)}"/>`);
    },
    plant: (x, y, k, col) => { k = k || 1; g.shadow(x, y, .3 * k); g.cyl(x, y, 0, .2 * k, .35 * k, '#c9a27e'); [[0, 0, 1.05, .3], [-.22, .12, .8, .24], [.24, -.1, .82, .24], [.05, .1, .68, .25], [0, -.02, 1.35, .2]].forEach((l, i) => g.ball(x + l[0] * k, y + l[1] * k, l[2] * k, l[3] * k, shade(col || '#3f9c6d', [.9, .74, .8, 1.1, 1.2][i]))); },
    lamp: (x, y, z, col, len) => { const a = p(x, y, z + (len || 1.2)), c = p(x, y, z); line([a, c], '#0c1218', 1.6); out.push(`<path d="M${f1(c[0] - .34 * U)} ${f1(c[1])}q${f1(.34 * U)} ${f1(-.42 * U)} ${f1(.68 * U)} 0z" fill="#1a232d"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(.34 * U)}" ry="${f1(.1 * U)}" fill="${col || '#ffe2a0'}"/>`); g.disc(x, y, .82, .9, col || '#ffe2a0', 'opacity=".16"'); },
    beanbag: (x, y, col) => { g.shadow(x, y, .5); const q = p(x, y, 0), u = U; out.push(`<path d="M${f1(q[0] - .56 * u)} ${f1(q[1])}q${f1(.02 * u)} ${f1(-.75 * u)} ${f1(.5 * u)} ${f1(-.72 * u)}t${f1(.62 * u)} ${f1(.7 * u)}q${f1(-.1 * u)} ${f1(.32 * u)} ${f1(-.56 * u)} ${f1(.32 * u)}t${f1(-.56 * u)} ${f1(-.3 * u)}z" fill="${col}"/><path d="M${f1(q[0] - .3 * u)} ${f1(q[1] - .3 * u)}q${f1(.34 * u)} ${f1(.26 * u)} ${f1(.66 * u)} ${f1(.02 * u)}" fill="none" stroke="${shade(col, .65)}" stroke-width="${f1(.05 * u)}"/>`); },
    svg: (cls, label, pad) => { pad = pad == null ? 8 : pad; return `<svg class="${cls || ''}" viewBox="${f1(b.x0 - pad)} ${f1(b.y0 - pad)} ${f1(b.x1 - b.x0 + 2 * pad)} ${f1(b.y1 - b.y0 + 2 * pad)}" role="img" aria-label="${label || ''}" preserveAspectRatio="xMidYMid meet">${out.join('')}</svg>`; },
    b, out
  };
  return g;
}

/* ───────── вісім зон: підлога 6 × 6 ───────── */
const Z = {
  gaming: { a: '#a78bfa', wall: '#2b2a4a', floor: '#242b3f',
    rug: g => { g.floor(.4, 1.2, 5.2, 3.2, '#312e58'); g.floor(.6, 1.4, 4.8, 2.8, '#28274a'); },
    wallY: g => { g.wy(.3, 5.7, 2.5, 2.58, '#a78bfa'); g.wy(.3, 5.7, .95, 1.0, '#2dd4bf'); [['#f472b6', 1.0], ['#fbbf24', 2.6], ['#2dd4bf', 4.2]].forEach(k => { g.wy(k[1], k[1] + .8, 1.85, 2.35, '#171d33'); g.wy(k[1] + .1, k[1] + .7, 1.95, 2.25, k[0]); }); },
    wallX: g => { g.wx(1.2, 4.6, 1.1, 2.4, '#141a2e'); g.wx(1.35, 4.45, 1.22, 2.28, '#4c3fa8'); g.wx(1.35, 2.6, 1.22, 1.7, '#2dd4bf'); g.wx(3.1, 4.1, 1.6, 2.1, '#f472b6'); },
    items: g => {
      g.box(.5, .25, 0, 5, .9, .8, '#3b4256');
      [.8, 2.5, 4.2].forEach((x, i) => { g.wy(x - .05, x + 1.15, .86, 1.66, '#0c1020', .6); g.wy(x + .03, x + 1.07, .93, 1.6, ['#38bdf8', '#f472b6', '#4ade80'][i], .6); g.wy(x + .12, x + .6, 1.0, 1.25, '#ffffff', .6, 'opacity=".35"'); g.box(x + .15, .78, .8, .8, .26, .05, '#1a2032'); });
      [.95, 2.65, 4.35].forEach((x, i) => { const c = ['#ef4444', '#a78bfa', '#2dd4bf'][i]; g.shadow(x + .4, 2.2, .5); g.cyl(x + .4, 2.2, .1, .1, .35, '#11161f'); g.box(x, 1.75, .45, .8, .8, .16, c); if (i !== 1) g.person(x + .4, 2.1, ['#e2e8f0', '#334155', '#fbbf24'][i], { sit: 1, z: .6, back: 1, phones: c, hair: ['#2b1b12', '', '#8a5a35'][i] }); g.box(x + .02, 2.5, .5, .76, .16, i === 1 ? 1.1 : .8, c); g.wy(x + .28, x + .52, .55, (i === 1 ? 1.55 : 1.25), '#11161f', 2.67); });
      g.box(.35, 4.1, 0, .95, 1, 1.9, '#4c3fa8'); g.wx(4.25, 4.95, 1.05, 1.65, '#2dd4bf', 1.31); g.wx(4.35, 4.6, 1.15, 1.35, '#fff', 1.32, 'opacity=".6"'); g.box(1.3, 4.15, .78, .3, .9, .08, '#1a2032'); g.wx(4.1, 5.1, 1.72, 1.86, '#fbbf24', 1.31);
      g.beanbag(3.2, 4.9, '#7c6ae0'); g.beanbag(4.7, 4.7, '#2a9d92');
    } },
  boardgames: { a: '#f59e0b', wall: '#5a3a2c', floor: '#6b4a34',
    rug: g => { for (let i = 0; i < 6; i++) g.floor(i, 0, .96, 6, i % 2 ? '#6b4a34' : '#73513a'); g.disc(3, 3.4, .01, 2.05, '#8f2f3a'); g.disc(3, 3.4, .015, 1.8, '#a33c47'); },
    wallY: g => { [.7, 1.4, 2.1].forEach(z => g.wy(.4, 5.6, z - .06, z, '#2c1a10')); },
    wallX: g => { g.wx(1.4, 4.4, 1.2, 2.3, '#1f2937'); g.wx(1.55, 4.25, 1.32, 2.18, '#111827'); [[1.8, 1.9], [2.4, 1.5], [3.3, 1.85], [3.7, 1.5]].forEach((q, i) => g.wx(q[0], q[0] + .32, q[1], q[1] + .22, ['#fbbf24', '#2dd4bf', '#f87171', '#a78bfa'][i])); },
    items: g => {
      const cs = ['#ef4444', '#fbbf24', '#2dd4bf', '#a78bfa', '#38bdf8', '#f472b6', '#84cc16', '#fb923c'];
      [.7, 1.4, 2.1].forEach((z, r) => { let x = .5, i = r * 3; while (x < 5.4) { const w = .22 + ((i * 7) % 5) * .07, h = .3 + ((i * 5) % 4) * .06; g.box(x, .05, z, w, .32, h, cs[i % 8]); x += w + .05; i++; } g.box(.4, 0, z - .08, 5.2, .45, .07, '#4a2e1d'); });
      g.shadow(3, 3.4, 1.5);
      [[1.55, 2.5, '#2dd4bf', '#1f140e'], [3.2, 1.75, '#f472b6', '#8a5a35']].forEach(q => { g.cyl(q[0], q[1], 0, .3, .45, '#3b2a1e'); g.person(q[0], q[1], q[2], { sit: 1, z: .45, hair: q[3], bun: q[2] === '#f472b6' }); });
      g.cyl(3, 3.4, 0, .22, .75, '#3b2a1e'); g.cyl(3, 3.4, .75, 1.18, .1, '#a9744a');
      g.top(2.45, 2.85, .87, 1.1, 1.1, '#f1f5f9'); [[0, 0], [1, 1], [2, 0], [0, 2], [2, 2], [1, 0], [2, 1]].forEach((q, i) => g.top(2.52 + q[0] * .34, 2.92 + q[1] * .34, .875, .3, .3, cs[i])); g.box(3.75, 3.3, .87, .16, .16, .16, '#fff'); g.top(2.05, 3.7, .875, .26, .36, '#a78bfa'); g.top(3.6, 2.7, .875, .26, .36, '#ef4444');
      g.cyl(4.55, 3.1, 0, .3, .45, '#3b2a1e'); g.person(4.55, 3.1, '#fbbf24', { sit: 1, z: .45, hair: '#111' , skin: '#9a6242' });
      g.cyl(2.6, 4.95, 0, .3, .45, '#3b2a1e'); g.person(2.6, 4.95, '#60a5fa', { sit: 1, z: .45, back: 1, hair: '#5b3a22' }); g.cyl(4.3, 4.6, 0, .3, .45, '#3b2a1e');
      g.lamp(3, 3.4, 2.35, '#ffd98a', .9); g.plant(.6, 5.3, .8);
    } },
  creative: { a: '#f472b6', wall: '#e4ddd1', floor: '#8b9299',
    rug: g => { g.floor(0, 0, 6, 6, '#7d858d'); [['#f472b6', 1.6, 4.6, .4], ['#38bdf8', 4.4, 4.9, .3], ['#fbbf24', 3.1, 5.3, .22], ['#2dd4bf', 5.2, 3.4, .3], ['#a78bfa', .8, 3.2, .25]].forEach(q => g.disc(q[1], q[2], .01, q[3], q[0], 'opacity=".8"')); },
    wallY: g => { const P = (a) => a.map(q => g.p(q[0], 0, q[1])); g.wy(.4, 5.6, .5, 2.45, '#fff7ed'); g.poly(P([[.4, .5], [.4, 1.5], [1.4, 1.9], [2.4, 1.3], [3.4, 1.8], [4.6, 1.2], [5.6, 1.7], [5.6, .5]]), '#38bdf8'); g.poly(P([[.4, .5], [.4, 1.1], [1.6, 1.4], [2.8, .9], [4, 1.3], [5.6, 1.0], [5.6, .5]]), '#7c5ce0'); g.poly(P([[.4, .5], [1.2, .95], [2.4, .7], [3.6, .95], [5.6, .6], [5.6, .5]]), '#f472b6'); const s = g.p(4.5, 0, 2.05); g.raw(`<circle cx="${f1(s[0])}" cy="${f1(s[1])}" r="${f1(.3 * g.U)}" fill="#fbbf24"/>`); },
    wallX: g => { [[1, 1.4, '#f472b6'], [2.2, 1.2, '#2dd4bf'], [3.4, 1.5, '#fbbf24'], [4.6, 1.25, '#a78bfa']].forEach(q => { g.wx(q[0], q[0] + .85, q[1], q[1] + .85, '#3f3a36'); g.wx(q[0] + .08, q[0] + .77, q[1] + .08, q[1] + .77, q[2]); }); },
    items: g => {
      g.box(.5, 1.0, 0, 2.3, 1, .75, '#c08457', { t: '#d9a06f' }); [['#ef4444', .8], ['#fbbf24', 1.15], ['#2dd4bf', 1.5], ['#a78bfa', 1.85]].forEach(q => g.cyl(q[1], 1.35, .75, .11, .2, '#e2e8f0', q[0])); g.top(1.6, 1.55, .76, .7, .38, '#fff'); g.top(1.7, 1.62, .765, .3, .2, '#f472b6');
      const leg = '#6b4a2f'; g.shadow(4.2, 2.4, .6); g.line([g.p(3.7, 2.6), g.p(4.05, 2.3, 2.1)], leg, 4); g.line([g.p(4.75, 2.2), g.p(4.3, 2.25, 2.1)], leg, 4); g.wy(3.55, 4.85, .8, 1.95, '#fff', 2.4); g.poly([[3.55, .8], [3.55, 1.3], [4.1, 1.6], [4.85, 1.2], [4.85, .8]].map(q => g.p(q[0], 2.4, q[1])), '#2dd4bf'); g.poly([[3.55, .8], [4.2, 1.15], [4.85, .8]].map(q => g.p(q[0], 2.4, q[1])), '#a78bfa'); g.ball(4.5, 2.4, 1.62, .13, '#fb923c');
      g.person(5.1, 3.15, '#fbbf24', { hair: '#8a5a35', bun: 1, leg: '#3b5b8c' });
      g.box(.7, 4.1, 0, 1.3, 1.1, .5, '#4b5563'); g.box(.85, 4.25, .5, .5, .4, .32, '#1f2937'); g.disc(1.6, 4.7, .51, .22, '#1f2937'); g.ball(1.35, 4.45, .7, .1, '#93c5fd');
      g.cyl(3.2, 4.2, 0, .26, .5, '#c08457'); g.person(2.9, 5.2, '#f472b6', { hair: '#1f140e', skin: '#9a6242' }); g.lamp(3, 1.8, 2.5, '#fff3c4', .7);
    } },
  music: { a: '#fb7185', wall: '#3a2230', floor: '#4a3428',
    rug: g => { for (let i = 0; i < 6; i++) g.floor(0, i, 6, .96, i % 2 ? '#4a3428' : '#52392c'); g.floor(1.5, 1.3, 3.8, 3, '#7f1d3a'); g.floor(1.7, 1.5, 3.4, 2.6, '#94264a'); },
    wallY: g => { for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) g.wy(.4 + i * .75, 1.05 + i * .75, 1.05 + j * .7, 1.65 + j * .7, (i + j) % 2 ? '#1f1420' : '#2b1a29'); g.wy(.3, 5.7, 2.5, 2.57, '#fb7185'); },
    wallX: g => { [[1.2, '#fb923c'], [2.4, '#38bdf8'], [3.6, '#f1f5f9']].forEach(q => { const a = g.p(0, q[0] + .3, 1.25), c = g.p(0, q[0] + .3, 2.35), u = g.U; g.line([a, c], '#c9a27e', 4); g.raw(`<ellipse cx="${f1(a[0])}" cy="${f1(a[1])}" rx="${f1(.26 * u)}" ry="${f1(.32 * u)}" fill="${q[1]}"/><ellipse cx="${f1(a[0])}" cy="${f1(a[1] - .3 * u)}" rx="${f1(.19 * u)}" ry="${f1(.22 * u)}" fill="${q[1]}"/><circle cx="${f1(a[0])}" cy="${f1(a[1] - .1 * u)}" r="${f1(.08 * u)}" fill="#1f1420"/>`); }); },
    items: g => {
      g.box(4.8, .4, 0, .9, .7, 1.1, '#1f2430'); g.wy(4.9, 5.6, .15, .8, '#374151', 1.11); g.box(.5, .5, 0, .8, .7, 1.5, '#1f2430'); { const q = g.p(.9, 1.21, .5), r = g.p(.9, 1.21, 1.1); g.raw(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(.24 * g.U)}" fill="#4b5563"/><circle cx="${f1(r[0])}" cy="${f1(r[1])}" r="${f1(.16 * g.U)}" fill="#4b5563"/>`); }
      g.shadow(3.3, 2.2, 1.1); g.person(3.1, 1.5, '#38bdf8', { sit: 1, z: .55, hair: '#111', skin: '#9a6242' });
      g.cyl(2.3, 2.1, .35, .32, .3, '#e11d48', '#f8fafc'); g.cyl(4.0, 1.9, .35, .3, .3, '#e11d48', '#f8fafc'); g.cyl(3.2, 2.45, 0, .55, .75, '#e11d48', '#be123c'); g.cyl(2.75, 2.2, .8, .22, .22, '#e11d48', '#f8fafc'); g.cyl(3.5, 2.1, .8, .22, .22, '#e11d48', '#f8fafc');
      g.line([g.p(1.9, 1.6), g.p(1.9, 1.6, 1.35)], '#9ca3af', 2); g.disc(1.9, 1.6, 1.36, .36, '#fbbf24'); g.line([g.p(4.5, 1.6), g.p(4.5, 1.6, 1.5)], '#9ca3af', 2); g.disc(4.5, 1.6, 1.5, .4, '#fcd34d');
      g.line([g.p(1.0, 4.1), g.p(2.7, 4.6, .75)], '#6b7280', 3); g.line([g.p(2.7, 4.1), g.p(1.0, 4.6, .75)], '#6b7280', 3); g.box(.7, 3.95, .75, 2.2, .7, .16, '#111827', { t: '#f8fafc' }); for (let i = 0; i < 7; i++) g.top(.9 + i * .28, 3.95, .915, .14, .4, '#111827');
      g.shadow(4.6, 4.3, .3); g.line([g.p(4.6, 4.3), g.p(4.6, 4.3, 1.45)], '#cbd5e1', 2.4); g.ball(4.6, 4.3, 1.52, .11, '#e5e7eb'); g.person(5.1, 4.7, '#a78bfa', { hair: '#7a3b1d', bun: 1 }); g.person(1.7, 5.3, '#fbbf24', { back: 1, hair: '#2b1b12' });
    } },
  chill: { a: '#4ade80', wall: '#2f4a45', floor: '#8a6a4d',
    rug: g => { for (let i = 0; i < 6; i++) g.floor(i, 0, .96, 6, i % 2 ? '#7d5f45' : '#86674b'); g.disc(3.4, 3.5, .01, 1.9, '#e7dcc8'); g.disc(3.4, 3.5, .015, 1.5, '#d8c8ab'); g.disc(3.4, 3.5, .018, .9, '#e7dcc8'); },
    wallY: g => { g.wy(3.4, 5.4, 1.2, 2.3, '#1f332f'); g.wy(3.5, 5.3, 1.3, 2.2, '#fbbf24'); g.poly([[3.5, 1.3], [3.5, 1.65], [4.1, 1.95], [4.7, 1.6], [5.3, 1.85], [5.3, 1.3]].map(q => g.p(q[0], 0, q[1])), '#2a9d92'); },
    wallX: g => { [.9, 1.5, 2.1].forEach((z, r) => { let y = 1; for (let i = 0; y < 4.7; i++) { const w = .1 + ((i * 7 + r * 3) % 4) * .035; g.wx(y, y + w, z, z + .3 + ((i * 3 + r) % 3) * .06, ['#ef4444', '#f1f5f9', '#fbbf24', '#38bdf8', '#a78bfa', '#4ade80'][(i + r) % 6]); y += w + .02; } g.wx(.9, 4.8, z - .07, z, '#4a2e1d'); }); },
    items: g => {
      g.box(.4, .4, 0, 2.7, .3, 1.05, '#3f7f76'); g.box(.4, .7, 0, 2.7, .95, .45, '#4f9a90'); g.box(.4, .7, .45, .25, .95, .25, '#3f7f76'); g.box(.8, .72, .45, .55, .2, .5, '#fbbf24'); g.box(1.9, .72, .45, .55, .2, .5, '#f472b6'); g.person(2.55, 1.2, '#e2e8f0', { sit: 1, z: .4, hair: '#8a5a35', bun: 1, phones: '#a78bfa' });
      g.plant(4.9, .9, 1.25); g.line([g.p(3.7, .7), g.p(3.7, .7, 1.8)], '#1f2937', 3); g.cyl(3.7, .7, 1.65, .3, .35, '#ffe2a0'); g.disc(3.7, .7, .02, .9, '#ffe2a0', 'opacity=".18"');
      g.cyl(3.3, 3.3, 0, .6, .38, '#a9744a'); g.cyl(3.1, 3.2, .38, .1, .16, '#f8fafc'); g.box(3.35, 3.35, .38, .4, .28, .06, '#ef4444'); g.box(3.38, 3.36, .44, .36, .26, .05, '#38bdf8');
      g.beanbag(1.7, 3.8, '#e07a5f'); g.person(1.7, 3.85, '#38bdf8', { sit: 1, z: .25, hair: '#111', skin: '#9a6242' }); g.beanbag(4.9, 3.1, '#81b29a'); g.beanbag(3.7, 5.1, '#a78bfa'); g.plant(.6, 5.3, .9, '#5fae57');
    } },
  tech: { a: '#38bdf8', wall: '#d3dbe2', floor: '#4a5663',
    rug: g => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.floor(i * 2 + .03, j * 2 + .03, 1.94, 1.94, (i + j) % 2 ? '#46525f' : '#505d6b'); },
    wallY: g => { g.wy(.5, 3.4, 1.25, 2.4, '#64748b'); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const q = g.p(.75 + i * .3, 0, 1.45 + j * .33); g.raw(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(.03 * g.U)}" fill="#334155"/>`); } [['#ef4444', .8, 1.8], ['#fbbf24', 1.5, 1.6], ['#38bdf8', 2.1, 1.9], ['#f1f5f9', 2.8, 1.65]].forEach(q => g.wy(q[1], q[1] + .16, q[2] - .2, q[2] + .3, q[0])); g.wy(3.9, 5.6, 1.35, 2.35, '#0b1220'); [[4.0, 1.5, 1.0, '#2dd4bf'], [4.0, 1.7, .6, '#a78bfa'], [4.2, 1.9, .9, '#38bdf8'], [4.0, 2.1, .7, '#fbbf24']].forEach(q => g.wy(q[0] + .05, q[0] + .05 + q[2], q[1] - .03, q[1] + .05, q[3])); },
    wallX: g => { g.wx(1.5, 4.5, 1.2, 2.35, '#0f2747'); [1.8, 2.4, 3, 3.6, 4.2].forEach(y => g.wx(y, y + .02, 1.2, 2.35, '#2b5a92')); [1.5, 1.8, 2.1].forEach(z => g.wx(1.5, 4.5, z, z + .02, '#2b5a92')); g.wx(2.2, 3.7, 1.55, 2.0, '#38bdf8', 0, 'opacity=".55"'); },
    items: g => {
      g.box(.5, .3, 0, 5, 1, .85, '#e2e8f0', { l: '#94a3b8', r: '#64748b' });
      g.box(.8, .45, .85, .95, .7, .08, '#1f2937'); g.box(.98, .6, .93, .55, .4, .22, '#fb923c'); [[.8, .45], [1.7, .45], [.8, 1.1], [1.7, 1.1]].forEach(q => g.line([g.p(q[0], q[1], .9), g.p(q[0], q[1], 1.75)], '#1f2937', 3)); g.box(.76, .42, 1.72, 1, .74, .08, '#1f2937'); g.box(1.15, .7, 1.4, .18, .18, .32, '#38bdf8');
      g.wy(2.5, 3.6, .92, 1.6, '#0c1020', .6); g.wy(2.57, 3.53, .98, 1.54, '#0f766e', .6); g.wy(2.65, 3.2, 1.3, 1.36, '#99f6e4', .6); g.wy(2.65, 3.4, 1.15, 1.21, '#99f6e4', .6);
      g.cyl(4.6, .8, .85, .24, .14, '#f59e0b'); g.line([g.p(4.6, .8, .95), g.p(4.3, .8, 1.55), g.p(4.9, .95, 1.85)], '#f59e0b', 8); g.ball(4.3, .8, 1.55, .1, '#1f2937'); g.ball(4.9, .95, 1.85, .09, '#1f2937'); g.line([g.p(4.9, .95, 1.85), g.p(5.1, 1.05, 1.55)], '#1f2937', 4);
      g.person(3.0, 2.0, '#38bdf8', { back: 1, hair: '#7a3b1d', bun: 1 });
      g.box(1.4, 3.3, 0, 2.6, 1.5, .7, '#334155', { t: '#475569' }); g.top(1.7, 3.6, .71, 1.0, .7, '#22c55e'); [[1.85, 3.75], [2.3, 3.9], [2.05, 4.05]].forEach(q => g.box(q[0], q[1], .71, .16, .14, .07, '#111827'));
      g.box(3.1, 3.7, .75, .5, .5, .38, '#f1f5f9'); g.box(3.18, 3.78, 1.13, .34, .34, .26, '#cbd5e1'); g.wx(3.86, 3.94, 1.2, 1.3, '#2dd4bf', 3.53); g.wx(4.0, 4.08, 1.2, 1.3, '#2dd4bf', 3.53);
      g.person(4.7, 4.2, '#fbbf24', { hair: '#111', skin: '#9a6242' }); g.person(1.0, 5.1, '#a78bfa', { back: 1, hair: '#2b1b12' }); g.lamp(2.6, 4, 2.4, '#dbeafe', .8);
    } },
  sports: { a: '#fb923c', wall: '#374b5e', floor: '#b98552',
    rug: g => { for (let i = 0; i < 12; i++) g.floor(0, i * .5, 6, .47, i % 2 ? '#b07c4a' : '#bb8854'); g.line([g.p(.3, .3), g.p(5.7, .3), g.p(5.7, 5.7), g.p(.3, 5.7), g.p(.3, .3)], '#f1f5f9', 3); },
    wallY: g => { g.wy(.4, 5.6, .3, .55, '#fb923c'); g.wy(1.7, 4.3, 1.3, 2.35, '#0c1218'); [[1.95, '#ef4444'], [3.25, '#2dd4bf']].forEach(q => g.wy(q[0], q[0] + .8, 1.5, 2.15, q[1])); [[2.95, 1.65], [2.95, 1.95]].forEach(q => g.wy(q[0], q[0] + .1, q[1], q[1] + .1, '#fbbf24')); },
    wallX: g => { g.wx(.4, 5.6, .3, .55, '#fb923c'); g.wx(2, 2.9, 1.2, 2.2, '#fbbf24'); g.wx(3.2, 4.1, 1.2, 2.2, '#2dd4bf'); },
    items: g => {
      g.person(1.1, 1.3, '#ef4444', { hair: '#2b1b12' });
      g.shadow(2.7, 2.1, 1.2); [[1.4, 1.4], [4.1, 1.4], [1.4, 2.9], [4.1, 2.9]].forEach(q => g.line([g.p(q[0], q[1]), g.p(q[0], q[1], .75)], '#1f2937', 4)); g.box(1.2, 1.2, .72, 3.2, 1.9, .08, '#1d6f8a', { t: '#2389a8' }); g.line([g.p(1.2, 2.15, .81), g.p(4.4, 2.15, .81)], '#fff', 2); g.line([g.p(1.2, 1.2, .81), g.p(4.4, 1.2, .81), g.p(4.4, 3.1, .81), g.p(1.2, 3.1, .81), g.p(1.2, 1.2, .81)], '#fff', 2.4); g.wx(1.1, 3.2, .8, 1.05, '#f8fafc', 2.8, 'opacity=".75"'); g.ball(3.6, 1.9, 1.35, .07, '#fff');
      g.person(5.2, 2.5, '#2dd4bf', { hair: '#8a5a35', bun: 1 });
      g.shadow(2.2, 4.7, .9); g.box(1.2, 4.1, .45, 2.1, 1.2, .5, '#7c2d12', { t: '#16a34a' }); [[1.3, 4.2], [3.2, 4.2], [1.3, 5.2], [3.2, 5.2]].forEach(q => g.line([g.p(q[0], q[1]), g.p(q[0], q[1], .5)], '#111827', 5)); [1.6, 2.0, 2.4, 2.8].forEach((x, i) => { g.line([g.p(x, 3.85, 1.0), g.p(x, 5.55, 1.0)], '#cbd5e1', 2.4); [4.35, 4.7, 5.05].forEach(y => g.box(x - .06, y, .9, .12, .1, .2, i % 2 ? '#ef4444' : '#38bdf8')); });
      g.person(4.5, 5.0, '#a78bfa', { hair: '#111', skin: '#9a6242' });
    } },
  cinema: { a: '#f87171', wall: '#2a1a22', floor: '#33212a',
    rug: g => { g.floor(0, 0, 6, 6, '#2d1d25'); g.floor(2.6, .4, .8, 5.6, '#7f1d1d'); },
    wallY: g => { g.wy(.2, 5.8, .7, 2.5, '#0b0b10'); g.wy(.35, 5.65, .82, 2.38, '#1e3a5f'); const P = a => a.map(q => g.p(q[0], 0, q[1])); g.poly(P([[.35, .82], [.35, 1.4], [1.5, 1.9], [2.5, 1.35], [3.6, 1.85], [4.7, 1.3], [5.65, 1.6], [5.65, .82]]), '#0f766e'); g.poly(P([[.35, .82], [.35, 1.1], [2, 1.35], [3.8, 1.0], [5.65, 1.2], [5.65, .82]]), '#134e4a'); const s = g.p(4.3, 0, 2.0); g.raw(`<circle cx="${f1(s[0])}" cy="${f1(s[1])}" r="${f1(.24 * g.U)}" fill="#fde68a"/>`); g.wy(0, .2, 0, 2.6, '#991b1b'); g.wy(5.8, 6, 0, 2.6, '#991b1b'); },
    wallX: g => { [[1.2, '#fbbf24'], [2.7, '#2dd4bf'], [4.2, '#f87171']].forEach(q => { g.wx(q[0], q[0] + .9, 1, 2.2, '#111'); g.wx(q[0] + .08, q[0] + .82, 1.08, 2.12, q[1]); g.wx(q[0] + .2, q[0] + .7, 1.2, 1.35, '#111', 0, 'opacity=".5"'); }); },
    items: g => {
      const seat = (x, y, c, per) => { g.box(x, y, 0, .85, .75, .42, c); if (per) g.person(x + .42, y + .4, per[0], { sit: 1, z: .42, back: 1, hair: per[1] }); g.box(x, y + .75, 0, .85, .2, .95, shade(c, .92)); };
      g.box(0.1, 2.05, 0, 5.8, .05, .02, '#fbbf24');
      seat(.5, 2.0, '#b91c1c', ['#38bdf8', '#2b1b12']); seat(1.55, 2.0, '#b91c1c', ['#fbbf24', '#8a5a35']); seat(3.6, 2.0, '#b91c1c'); seat(4.65, 2.0, '#b91c1c', ['#a78bfa', '#111']);
      seat(.5, 3.7, '#b91c1c'); seat(1.55, 3.7, '#b91c1c', ['#4ade80', '#7a3b1d']); seat(3.6, 3.7, '#b91c1c', ['#f472b6', '#3a261c']); seat(4.65, 3.7, '#b91c1c');
      g.poly([g.p(3, 5.6, 2.35), g.p(.35, 0, 2.38), g.p(.35, 0, .82), g.p(5.65, 0, .82), g.p(5.65, 0, 2.38)], '#fef3c7', 'opacity=".07"'); g.box(2.7, 5.3, 2.2, .6, .5, .28, '#1f2937'); g.ball(3, 5.3, 2.35, .08, '#fef3c7');
      g.cyl(3.0, 4.9, 0, .2, .5, '#f8fafc', '#fde68a');
    } }
};
const ROOM_H = 2.75;
function roomWalls(g, z, L) {
  g.box(-.18, -.18, -.14, 6.36, 6.36, .14, '#1a232d'); g.floor(0, 0, 6, 6, z.floor);
  g.box(-.18, -.18, 0, .18, 6.18, ROOM_H, z.wall, { l: shade(z.wall, .5) }); g.box(0, -.18, 0, 6, .18, ROOM_H, z.wall, { r: shade(z.wall, .5) });
  g.wx(0, 6, 0, ROOM_H, shade(z.wall, .82)); g.wy(0, 6, 0, ROOM_H, z.wall); g.wy(0, 6, 0, .14, shade(z.wall, .6)); g.wx(0, 6, 0, .14, shade(z.wall, .5));
}
function room(id, label) {
  const z = Z[id]; if (!z) return '';
  const g = Pen(40); roomWalls(g, z); z.rug(g); z.wallX(g); z.wallY(g); z.items(g);
  return g.svg('iso room', label || id, 10);
}

/* ───────── увесь лофт ───────── */
const W = 20.5, D = 9.2, H = 3.6, BAY = [[.7, .3], [7.25, .3], [13.8, .3]];
function windowY(g, x, w, warm) {
  g.wy(x - .08, x + w + .08, 1.0, 3.1, '#0c1218'); g.wy(x, x + w, 1.08, 3.02, warm ? '#ffd58a' : '#7f97a8'); if (warm) g.wy(x, x + w, 1.08, 1.7, '#ffe9bd', 0, 'opacity=".6"');
  for (let i = 1; i < 4; i++) g.line([g.p(x + w * i / 4, 0, 1.08), g.p(x + w * i / 4, 0, 3.02)], '#0c1218', 2.6); [1.7, 2.35].forEach(z => g.line([g.p(x, 0, z), g.p(x + w, 0, z)], '#0c1218', 2.6));
}
function model(o) {
  o = Object.assign({ lights: false, survey: false, proposal: false, rules: false, visitors: false, zones: [], open: false, label: 'Model of the loft', labels: true }, o || {});
  const g = Pen(26), warm = o.lights, br = warm ? '#7a4633' : '#54403a', fl = warm ? '#5d6570' : '#48525d';
  g.box(-.25, -.25, -.22, W + .5, D + .5, .22, '#141c25'); g.floor(0, 0, W, D, fl);
  for (let i = 1; i < 7; i++) g.line([g.p(W * i / 7, 0), g.p(W * i / 7, D)], '#000', .8, 'opacity=".18"');
  g.box(-.25, -.25, 0, .25, D + .25, H, br, { l: shade(br, .45), t: '#241a17' }); g.box(0, -.25, 0, W + .25, .25, H, br, { r: shade(br, .45), t: '#241a17' });
  g.wx(0, D, 0, H, shade(br, .74)); g.wy(0, W, 0, H, br);
  for (let z = .24; z < H; z += .24) { g.line([g.p(0, 0, z), g.p(W, 0, z)], '#000', .7, 'opacity=".16"'); g.line([g.p(0, 0, z), g.p(0, D, z)], '#000', .7, 'opacity=".16"'); }
  g.raw('<g class="lg-win">'); [1.2, 4.3, 7.8, 10.9, 14.4, 17.5].forEach(x => windowY(g, x, 2, warm));
  if (warm) [1.2, 4.3, 7.8, 10.9, 14.4, 17.5].forEach(x => g.poly([g.p(x, .1), g.p(x + 2, .1), g.p(Math.min(W - .2, x + 4.6), 5.2), g.p(Math.min(W - 1.2, x + 2.6), 5.2)], '#ffd58a', 'opacity=".13"'));
  g.raw('</g>');
  /* стіна ліворуч: опитування і проєкт */
  if (o.survey) { g.raw('<g class="lg lg-survey">'); g.wx(5.6, 8.3, 1.0, 2.7, '#2c1a10'); g.wx(5.72, 8.18, 1.1, 2.6, '#c99a63'); [[5.9, 1.9, '#fbbf24'], [6.6, 2.05, '#2dd4bf'], [7.35, 1.85, '#f472b6'], [6.1, 1.3, '#a78bfa'], [6.85, 1.35, '#f1f5f9'], [7.5, 1.25, '#84cc16']].forEach(q => g.wx(q[0], q[0] + .5, q[1], q[1] + .45, q[2])); g.raw('</g>'); }
  if (o.proposal) { g.raw('<g class="lg lg-proposal">'); g.wx(1.6, 4.8, 1.0, 2.7, '#e2e8f0'); g.wx(1.72, 4.68, 1.1, 2.6, '#123a63'); g.wx(2.0, 3.0, 1.4, 2.3, '#7dd3fc', 0, 'opacity=".45"'); g.wx(3.1, 4.4, 1.9, 2.3, '#7dd3fc', 0, 'opacity=".45"'); g.wx(3.1, 3.7, 1.4, 1.8, '#7dd3fc', 0, 'opacity=".45"'); const q = g.p(0, 4.2, 1.5); g.raw(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(.32 * g.U)}" fill="none" stroke="#fbbf24" stroke-width="3"/>`); g.raw('</g>'); }
  const pick = o.zones || [];
  BAY.forEach((b, i) => {
    const id = pick[i], z = Z[id]; g.at(b[0], b[1]);
    if (z) {
      g.floor(0, 0, 6, 6, z.floor); z.rug(g);
      g.wy(0, 6, 0, 2.75, z.wall, 0); z.wallY(g);
      if (i) { g.wx(0, 6, 0, 1.3, '#cfe8ee', 0, 'opacity=".16"'); g.line([g.p(0, 0, 1.3), g.p(0, 6, 1.3), g.p(0, 6, 0)], '#0c1218', 2.4); }
      g.raw(`<g class="bay" style="--i:${i}">`); z.items(g); g.raw('</g>');
    } else {
      const a = [g.p(.2, .4), g.p(5.8, .4), g.p(5.8, 5.8), g.p(.2, 5.8)]; g.poly(a, warm ? '#fbbf24' : '#94a3b8', `fill-opacity=".05" stroke="${warm ? '#fbbf24' : '#94a3b8'}" stroke-width="1.6" stroke-dasharray="7 6"`);
      if (o.labels) { const q = g.p(3, 3.1); g.raw(`<text x="${f1(q[0])}" y="${f1(q[1] + 12)}" text-anchor="middle" font-family="Big Shoulders Display,sans-serif" font-weight="900" font-size="40" fill="${warm ? '#fbbf24' : '#94a3b8'}" opacity=".75">${i + 1}</text>`); }
    }
    g.at(0, 0);
  });
  if (o.open) { const pt = []; for (let i = 0; i <= 24; i++) { const x = W * i / 24; pt.push(g.p(x, 0, 3.95 - .5 * Math.abs(Math.sin(i / 24 * Math.PI * 4)))); } g.line(pt, '#1a1410', 1.4); pt.forEach((q, i) => i % 1 === 0 && g.raw(`<circle class="bulb" style="--i:${i}" cx="${f1(q[0])}" cy="${f1(q[1] + 3)}" r="3.2" fill="#ffe2a0"/>`)); }
  if (o.rules) { g.raw('<g class="lg lg-rules">'); g.shadow(1.9, 8.2, .5); g.line([g.p(1.5, 8.2), g.p(1.5, 8.2, 1)], '#cbd5e1', 3); g.line([g.p(2.7, 8.2), g.p(2.7, 8.2, 1)], '#cbd5e1', 3); g.wy(1.2, 3.0, .75, 2.05, '#0c1218', 8.2); g.wy(1.3, 2.9, .85, 1.95, '#2dd4bf', 8.2); [1.65, 1.4, 1.15].forEach((z, i) => g.wy(1.45, 2.7 - i * .2, z, z + .1, '#06302b', 8.2)); g.raw('</g>'); }
  if (o.visitors) { g.raw('<g class="lg-visitors">'); [[5.2, 7.7, '#fbbf24', '#2b1b12'], [6.2, 8.3, '#f472b6', '#8a5a35', 1], [9.0, 7.6, '#60a5fa', '#111', 0, '#9a6242'], [12.2, 8.2, '#f1f5f9', '#7a3b1d', 1], [13.1, 7.7, '#4ade80', '#2b1b12'], [17.2, 8.0, '#a78bfa', '#111', 0, '#9a6242'], [18.3, 7.5, '#fb923c', '#5b3a22', 1]].forEach((q, i) => { g.raw(`<g class="wk" style="--i:${i}">`); g.person(q[0], q[1], q[2], { hair: q[3], bun: q[4], skin: q[5] }); g.raw('</g>'); }); g.raw('</g>'); }
  if (o.team) { g.raw('<g class="lg-team"><g class="wk" style="--i:0">'); g.person(9.4, 8.3, '#22272e', { hair: '#4a2f1f', leg: '#2a2622' }); g.raw('</g><g class="wk" style="--i:2">'); g.person(10.4, 8.1, '#cdb9c4', { hair: '#2b1b16', bun: 1, leg: '#15181d' }); g.raw('</g></g>'); }
  return g.svg('iso loft', o.label, 6);
}
/* креслення для «Official Proposal» — та сама модель лінями */
function blueprint() {
  const g = Pen(26), L = (a, w, ex) => g.line(a.map(q => g.p(q[0], q[1], q[2] || 0)), '#7dd3fc', w || 1.6, ex);
  L([[0, 0], [W, 0], [W, D], [0, D], [0, 0]], 2.4); L([[0, 0, H], [W, 0, H]], 2.4); L([[0, 0, H], [0, D, H]], 2.4); [[0, 0], [W, 0], [0, D]].forEach(q => L([[q[0], q[1], 0], [q[0], q[1], H]], 2.4));
  BAY.forEach((b, i) => { L([[b[0], b[1]], [b[0] + 6, b[1]], [b[0] + 6, b[1] + 6], [b[0], b[1] + 6], [b[0], b[1]]], 1.6, 'stroke-dasharray="6 5"'); const q = g.p(b[0] + 3, b[1] + 3); g.raw(`<text x="${f1(q[0])}" y="${f1(q[1] + 10)}" text-anchor="middle" font-family="Big Shoulders Display,sans-serif" font-weight="900" font-size="34" fill="#fbbf24">${i + 1}</text>`); });
  [1.2, 4.3, 7.8, 10.9, 14.4, 17.5].forEach(x => { L([[x, 0, 1.1], [x + 2, 0, 1.1], [x + 2, 0, 3], [x, 0, 3], [x, 0, 1.1]], 1.2); L([[x + 1, 0, 1.1], [x + 1, 0, 3]], .8); L([[x, 0, 2], [x + 2, 0, 2]], .8); });
  L([[0, D + .8], [W, D + .8]], 1); L([[0, D + .55], [0, D + 1.05]], 1); L([[W, D + .55], [W, D + 1.05]], 1);
  return g.svg('iso blue', 'Blueprint of the loft with three empty zones', 14);
}
root.LOFT = { room, model, blueprint, accent: id => (Z[id] || {}).a || '#2dd4bf', ids: Object.keys(Z) };
})(window);
