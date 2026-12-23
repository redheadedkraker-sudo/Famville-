/* FamLife artwork. Everything is drawn from code: solids on an angled grid, plus people. Units: 1 tile = 40 px. */
export const A = 40, N = 12, WALL = 132;
let G = [], gid = 0;
const K = '#33241f';
export const iso = (x, y, z = 0) => [(x - y) * A, (x + y) * A / 2 - z];
const f1 = n => Math.round(n * 10) / 10;
export function sh(c, f) {
  return '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.max(0, Math.min(255, Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)))).toString(16).padStart(2, '0'); }).join('');
}
function lg(a, b, x = 0, y = 1) { const id = 'g' + (gid++); G.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`); return `url(#${id})`; }
const poly = (ps, fill, st, ex = '') => `<path d="M${ps.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}z" fill="${fill}"${st ? ` stroke="${st}" stroke-linejoin="round"` : ''} ${ex}/>`;
const R = (x, y, w, h, f, s, sw = 1, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${sw}"` : ''} ${ex}/>`;
export function wrap(inner, x, y, w, h) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"><defs>${G.join('')}</defs>${inner}</svg>`;
  G = []; return { svg: s, x, y, w, h };
}
/* A pen that can draw an item facing either way: r=0 backs onto the right wall, r=1 onto the left wall */
function pen(r) {
  const p = (x, y, z = 0) => r ? iso(y, x, z) : iso(x, y, z);
  return {
    r, p,
    box(x, y, z, dx, dy, dz, c, top) {
      if (r) { [x, y] = [y, x]; [dx, dy] = [dy, dx]; }
      const X = x + dx, Y = y + dy, Z = z + dz, s = sh(c, .42);
      return poly([iso(x, Y, z), iso(X, Y, z), iso(X, Y, Z), iso(x, Y, Z)], lg(sh(c, 1.06), sh(c, .86)), s) + poly([iso(X, y, z), iso(X, Y, z), iso(X, Y, Z), iso(X, y, Z)], lg(sh(c, .8), sh(c, .62)), s) + poly([iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)], top || lg(sh(c, 1.34), sh(c, 1.12)), s);
    },
    /* flat art on the front face, w tiles wide, starting at x; u runs left to right on screen */
    front(x, y, z, w, inner) {
      const [a, b] = r ? iso(y, x + w, z) : iso(x, y, z);
      return `<g transform="matrix(1 ${r ? -.5 : .5} 0 1 ${f1(a)} ${f1(b)})">${inner}</g>`;
    },
    shadow(x, y, dx, dy, o = .2) { return poly([p(x, y), p(x + dx, y), p(x + dx, y + dy), p(x, y + dy)], '#000', '', `opacity="${o}"`); }
  };
}
const legs = (g, x, y, w, d, h, c) => [[0, 0], [w - .1, 0], [0, d - .1], [w - .1, d - .1]].map(([a, b]) => g.box(x + a, y + b, 0, .1, .1, h, c)).join('');
const sofa = c => (g, w) => {
  let s = g.shadow(.05, .05, w - .05, .98) + g.box(.08, .05, 0, w - .16, .26, 38, c) + g.box(.08, .08, 0, .26, .86, 26, c);
  const n = Math.max(1, w - 1), q = (w - .68) / n;
  s += g.box(.34, .28, 0, w - .68, .64, 13, sh(c, .9));
  for (let i = 0; i < n; i++) s += g.box(.34 + i * q, .28, 13, q, .66, 6, sh(c, 1.14));
  return s + g.box(w - .34, .08, 0, .26, .86, 26, c);
};
const table = (c, h = 16) => (g, w, d) => g.shadow(.1, .1, w - .15, d - .15, .17) + legs(g, .12, .12, w - .24, d - .24, h, sh(c, .8)) + g.box(.06, .06, h, w - .12, d - .12, 4, c);
const leaf = (dx, dy, c) => `<path d="M0-16q${f1(dx * .3)} ${f1(dy * 1.1)} ${dx} ${dy}q${f1(-dx * .2)} ${f1(-dy * .2 + 10)} ${-dx} ${-dy}z" fill="${c}"/>`;
const mid = (g, w, d, inner) => { const [a, b] = g.p(w / 2, d / 2); return `<g transform="translate(${f1(a)} ${f1(b)})">${inner}</g>`; };
const rug = c => (g, w, d) => {
  const W = w * A, D = d * A, m = g.r ? `matrix(-1 .5 1 .5 0 0)` : `matrix(1 .5 -1 .5 0 0)`;
  let q = R(3, 3, W - 6, D - 6, c, sh(c, .45)) + R(9, 9, W - 18, D - 18, 'none', '#f7dcae', 3) + R(16, 16, W - 32, D - 32, sh(c, .84));
  for (let u = 32; u < W - 24; u += 28) for (let v = 28; v < D - 20; v += 28) q += `<path d="M${u} ${v - 6}l6 6-6 6-6-6z" fill="#f7dcae" opacity=".8"/>`;
  return `<g transform="${m}">${q}</g>`;
};
const frame = (w, h, inner) => R(-3, -h - 3, w + 6, h + 6, '#8a5a30', '#3a200f') + inner;

/* id: name, price, w (tiles along the wall), d (tiles out), h (px tall), draw, seats [[x,y,z]], kind */
export const ITEMS = {
  sofaB: { n: 'Blue sofa', p: 350, w: 3, d: 1, h: 46, draw: sofa('#4f7fc0'), seats: [[1, .62, 17], [2, .62, 17]] },
  sofaR: { n: 'Red sofa', p: 350, w: 3, d: 1, h: 46, draw: sofa('#c9444a'), seats: [[1, .62, 17], [2, .62, 17]] },
  chairG: { n: 'Lumpy armchair', p: 120, w: 1.5, d: 1, h: 46, draw: sofa('#8f9a5a'), seats: [[.75, .62, 17]] },
  chairP: { n: 'Pink armchair', p: 200, w: 1.5, d: 1, h: 46, draw: sofa('#e884ac'), seats: [[.75, .62, 17]] },
  table: { n: 'Coffee table', p: 140, w: 2, d: 1, h: 24, draw: table('#a96b3a') },
  round: { n: 'Cupcake table', p: 260, w: 2, d: 2, h: 60, draw: (g, w, d) => mid(g, w, d, `<ellipse cy="2" rx="42" ry="19" opacity=".18"/><g stroke="#4a3a33"><path d="M-4 0v-24h8v24z" fill="#8f8a96"/><ellipse cy="1" rx="16" ry="7" fill="#a9a5b2"/><path d="M-40-27v4q40 33 80 0v-4z" fill="#c9c4cf"/><ellipse cy="-27" rx="40" ry="18" fill="${lg('#ffffff', '#dfe6ee')}"/><path d="M-10-30v-9h20v9q-10 5-20 0z" fill="#8d5128"/><path d="M-11-38q11-16 22 0-11 6-22 0z" fill="#ff8fb8"/><circle cy="-46" r="2.6" fill="#d94f52"/></g>`) },
  stool: { n: 'Wooden chair', p: 60, w: 1, d: 1, h: 44, draw: g => g.shadow(.2, .2, .65, .65) + g.box(.2, .18, 0, .6, .09, 40, '#b8723c') + legs(g, .2, .2, .6, .6, 16, '#8d5128') + g.box(.18, .25, 16, .64, .58, 4, '#c98850'), seats: [[.5, .55, 18]] },
  bed: { n: 'Comfy bed', p: 480, w: 2, d: 3, h: 50, draw: g => g.shadow(.05, .05, 1.95, 2.95) + g.box(.05, .04, 0, 1.9, .14, 46, '#8d5a34') + g.box(.08, .18, 4, 1.84, 2.7, 14, '#f4ead8') + g.box(.25, .28, 18, .66, .5, 7, '#ffffff') + g.box(1.08, .28, 18, .66, .5, 7, '#ffffff') + g.box(.05, .95, 6, 1.9, 1.96, 15, '#7a68c4'), seats: [[1, 2.2, 20]] },
  shelf: { n: 'Bookshelf', p: 300, w: 2, d: 1, h: 100, draw: g => {
    let q = '', s = 7; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647, cs = ['#d94f52', '#3f6fb5', '#e6b04a', '#3f9a6b', '#f4ead8', '#8a69c4', '#ff8fb8'];
    for (let r = 0; r < 4; r++) { q += R(4, -90 + r * 22, 66, 18, '#4d2c14'); let u = 6; while (u < 63) { const w = 4 + Math.floor(rn() * 3), h = 11 + Math.floor(rn() * 3) * 2; q += R(u, -90 + r * 22 + 18 - h, w, h, cs[Math.floor(rn() * 7)], K, .5); u += w + .6 + (rn() < .12 ? 8 : 0); } }
    return g.shadow(.05, .05, 1.95, .7) + g.box(.06, .04, 0, 1.86, .5, 94, '#9a6236') + g.front(.06, .54, 0, 1.86, q); } },
  tv: { n: 'Big TV', p: 420, w: 2, d: 1, h: 72, draw: g => g.shadow(.05, .05, 1.95, .8) + g.box(.05, .05, 0, 1.9, .65, 18, '#8d5a34') + g.front(.05, .7, 0, 1.9, R(5, -15, 30, 11, '#6d4122', '#3a200f') + R(40, -15, 30, 11, '#6d4122', '#3a200f')) + g.box(.2, .24, 18, 1.6, .14, 46, '#2b2932') + g.front(.2, .38, 18, 1.6, R(3, -43, 58, 38, lg('#58c3e6', '#2c5fa0')) + '<circle cx="32" cy="-24" r="9" fill="#ff8fb8"/><path d="M23-24l-7-5v10zM41-24l7-5v10z" fill="#ffc2d8"/>') },
  arcade: { n: 'Mini arcade', p: 900, w: 1, d: 1, h: 84, draw: g => g.shadow(.02, .02, .98, .98) + g.box(.04, .06, 0, .92, .8, 78, '#3f5fb0') + g.front(.04, .86, 0, .92, R(3, -75, 31, 11, '#ff6fa8', K) + R(5, -60, 27, 24, lg('#1c1b2a', '#3a2f66'), '#111') + '<circle cx="13" cy="-46" r="3" fill="#ffd37a"/><circle cx="22" cy="-52" r="3" fill="#8fdb9b"/><circle cx="26" cy="-43" r="3" fill="#ff8fb8"/>' + R(3, -33, 31, 8, '#ffd37a', K) + R(12, -18, 13, 10, '#23222b')) },
  fridge: { n: 'Mint fridge', p: 380, w: 1, d: 1, h: 92, draw: g => g.shadow(.02, .02, .98, .98) + g.box(.05, .05, 0, .9, .8, 88, '#8fd0c0') + g.front(.05, .85, 0, .9, '<path d="M0-56h36" stroke="#3a6b60" stroke-width="1.5"/><path d="M6-74v12M6-50v18" stroke="#f4f4f6" stroke-width="3" stroke-linecap="round"/><path d="M20-40l5 2 4-4 1 6 5 2-5 3 0 6-4-4-6 1 3-5z" fill="#ffd37a" stroke="#7a5310" stroke-width=".7"/>') },
  stove: { n: 'Stove', p: 340, w: 1, d: 1, h: 52, draw: g => { const [a, b] = g.p(.5, .45, 38); return g.shadow(.02, .02, .98, .98) + g.box(.05, .04, 0, .9, .12, 50, '#d9d6de') + g.box(.05, .1, 0, .9, .78, 38, '#eceaf0', '#4a4752') + g.front(.05, .88, 0, .9, R(6, -28, 24, 18, '#33303b', '#111') + '<path d="M6-32h24" stroke="#77737f" stroke-width="2.500"/>') + `<g transform="translate(${a} ${b})"><ellipse cy="-1" rx="11" ry="5" fill="#c23a3e" stroke="#4a1416"/><path d="M-11-1v-8q11-7 22 0v8q-11 7-22 0z" fill="#d94f52" stroke="#4a1416"/><ellipse cy="-9" rx="11" ry="4.500" fill="#f2b134" stroke="#4a1416"/></g>`; } },
  desk: { n: 'Desk and computer', p: 360, w: 2, d: 1, h: 58, draw: g => table('#8d6a4a', 24)(g, 2, 1) + g.box(.7, .3, 28, .6, .12, 3, '#54515f') + g.box(.55, .32, 31, .9, .08, 25, '#2b2932') + g.front(.55, .4, 31, .9, R(2, -23, 32, 20, lg('#ffd9e6', '#ff8fb8')) + '<path d="M8-9l7-8 5 5 8-7v10z" fill="#7a4a9c"/>') + g.box(.65, .58, 28, .7, .2, 2, '#e4e2ea') },
  lamp: { n: 'Floor lamp', p: 90, w: 1, d: 1, h: 90, draw: (g, w, d) => mid(g, w, d, `<ellipse cy="-62" rx="40" ry="36" fill="#ffe59a" opacity=".2"/><g stroke="#5a4326"><ellipse rx="12" ry="5" fill="#b98a35"/><path d="M-1.500 0v-68h3v68z" fill="#d9ab52"/><path d="M-16-62l7-24h18l7 24q-16 8-32 0z" fill="${lg('#fff6cf', '#efbf62')}"/></g>`) },
  lava: { n: 'Lava lamp', p: 160, w: 1, d: 1, h: 74, draw: (g, w, d) => mid(g, w, d, `<ellipse cy="2" rx="16" ry="7" opacity=".2"/><g stroke="#4a4552" transform="scale(1.2)"><path d="M-9 0l4-12h10l4 12q-9 5-18 0z" fill="${lg('#e8e6ee', '#8d8997', 1, 0)}"/><path d="M-5-12l-4-20 5-20h8l5 20-4 20z" fill="${lg('#ffb0d0', '#e0559a')}"/><g fill="#fff2a8" stroke="none"><circle cy="-26" r="4.500"/><circle cx="2" cy="-39" r="3"/></g><path d="M-4-52l2-7h4l2 7z" fill="#cfccd8"/></g>`) },
  plant: { n: 'Leafy plant', p: 80, w: 1, d: 1, h: 72, draw: (g, w, d) => mid(g, w, d, `<g stroke="#1f4a28" stroke-width=".9"><ellipse rx="15" ry="6" opacity=".2" stroke="none"/>${[[-24, -22, '#2f7a3f'], [24, -22, '#2a6d38'], [-18, -40, '#3f9a4f'], [18, -40, '#38894a'], [-6, -52, '#4fae5c'], [8, -50, '#45a053'], [-28, -8, '#2a6d38'], [28, -8, '#2f7a3f']].map(l => leaf(...l)).join('')}<path d="M-12-16h24l-4 16q-8 4-16 0z" fill="${lg('#cf7a4a', '#96502c', 1, 0)}" stroke="#5a2f18"/><ellipse cy="-16" rx="12" ry="4.500" fill="#e08c5a" stroke="#5a2f18"/></g>`) },
  throne: { n: "Baron's throne", p: 2500, w: 1.5, d: 1, h: 92, draw: g => g.shadow(.05, .05, 1.45, 1) + g.front(.15, .26, 0, 1.2, '<path d="M0-66l-2-14 11 7 6-13 9 10 9-10 6 13 11-7-2 14z" fill="#ffd86a" stroke="#7a5310"/>') + g.box(.15, .06, 0, 1.2, .2, 66, '#d9a032') + g.front(.15, .26, 0, 1.2, R(9, -60, 30, 34, '#8a4fb8', '#4a2368')) + g.box(.15, .24, 0, .18, .72, 32, '#d9a032') + g.box(.33, .24, 0, .84, .72, 20, '#8a4fb8') + g.box(1.17, .24, 0, .18, .72, 32, '#d9a032'), seats: [[.75, .62, 19]] },
  chicken: { n: 'Rubber chicken', p: 15, w: 1, d: 1, h: 46, draw: (g, w, d) => mid(g, w, d, chickenArt(.5)) },
  rugR: { n: 'Red rug', p: 180, w: 4, d: 3, h: 0, kind: 'rug', draw: rug('#b8454c') },
  rugB: { n: 'Blue rug', p: 180, w: 4, d: 3, h: 0, kind: 'rug', draw: rug('#3f6fa8') },
  rugS: { n: 'Little green mat', p: 70, w: 2, d: 2, h: 0, kind: 'rug', draw: rug('#4f8f62') },
  window: { n: 'City window', p: 150, w: 3, h: 84, kind: 'wall', z: 38, draw: () => R(12, -70, 96, 74, '#fff8ea', '#8b7a66') + R(16, -66, 88, 66, lg('#7fc4ec', '#fbd9b0')) + '<g transform="translate(17 0)"><path d="M4 0v-26h14v26zM20 0v-40h16v40zM38 0v-20h12v20zM52 0v-34h15v34zM69 0v-24h13v24z" fill="#5d6f95"/>' + [[8, -20], [12, -12], [24, -34], [29, -24], [24, -14], [41, -14], [56, -28], [61, -18], [73, -18]].map(q => R(q[0], q[1], 3, 4, '#ffe59a')).join('') + '</g><path d="M60-66V0M16-34h88" stroke="#fff8ea" stroke-width="3"/>' + `<path d="M4-76q3 48-4 90h24q-2-54 10-90zM116-76q-3 48 4 90h-24q2-54-10-90z" fill="${lg('#cf4f52', '#96303a', 1, 0)}" stroke="#5e1c22"/><path d="M-1-77h122" stroke="#6b4526" stroke-width="4"/>` },
  picC: { n: 'Candy picture', p: 60, w: 2, h: 46, kind: 'wall', z: 56, draw: () => `<g transform="translate(14 0)">${frame(52, 40, R(0, -40, 52, 40, '#ffd9e6') + '<circle cx="26" cy="-20" r="9" fill="#ff7fae"/><path d="M17-20l-9-6v12zM35-20l9-6v12z" fill="#ff9fc2"/><path d="M23-27q7 7 0 15" fill="none" stroke="#fff" stroke-width="2"/>')}</g>` },
  picS: { n: 'Sunset picture', p: 60, w: 1, h: 50, kind: 'wall', z: 52, draw: () => `<g transform="translate(5 0)">${frame(30, 42, R(0, -42, 30, 42, lg('#f7a84a', '#c9486a')) + '<circle cx="15" cy="-26" r="7" fill="#fff0b8"/><path d="M0-12l9-7 8 5 13-9V0H0z" fill="#4a2f66"/>')}</g>` },
  clock: { n: 'Wall clock', p: 50, w: 1, h: 34, kind: 'wall', z: 78, draw: () => '<circle cx="20" cy="-16" r="15" fill="#fff" stroke="#8a5a30" stroke-width="4"/><path d="M20-16v-9M20-16l6 4" stroke="#33241f" stroke-width="2" stroke-linecap="round"/>' }
};
export const WALLS = { mint: ['Mint leaves', 0, '#8fbfa6', '#a9d4bd'], peach: ['Peach', 120, '#e8b08f', '#f3c6a8'], sky: ['Sky', 120, '#8fb6dc', '#a9cbea'], plum: ['Plum', 160, '#8d76b0', '#a08bc2'], candy: ['Candy pink', 160, '#eea0bd', '#f8bfd3'] };
export const FLOORS = { oak: ['Oak boards', 0, '#c08a52', 1], dark: ['Dark boards', 150, '#7d5238', 1], tile: ['Grey tile', 150, '#aeb2bb', 0], check: ['Diner check', 220, '#e9e4da', 2] };

export function chickenArt(s = .5) {
  return `<g transform="scale(${s})" stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><ellipse cy="12" rx="22" ry="7" opacity=".2" stroke="none"/><path d="M-6 0l-3 12M8 0l3 12" stroke="#e2785a" stroke-width="5"/><path d="M-17-18q-2 20 18 20t18-22q0-12-8-18V-66q0-13-11-13t-11 13v28q-6 8-6 20z" fill="#ffd84d"/><path d="M-10-76q-2-10 5-8 2-8 8-4 7-3 7 8z" fill="#d94f52"/><path d="M-10-66l-13 4 12 6z" fill="#e2785a"/><circle cx="-2" cy="-68" r="3" fill="${K}" stroke="none"/><path d="M4-24q14 2 14-8" fill="none"/></g>`;
}
export function itemSprite(id, r) {
  const t = ITEMS[id];
  if (t.kind === 'wall') {
    const w = t.w * A, m = r ? `matrix(1 -.5 0 1 0 ${w / 2})` : 'matrix(1 .5 0 1 0 0)';
    return wrap(`<g transform="${m}">${t.draw()}</g>`, -8, -t.h - 12, w + 16, t.h + w / 2 + 40);
  }
  const w = r ? t.d : t.w, d = r ? t.w : t.d;
  return wrap(t.draw(pen(r), t.w, t.d), -d * A - 14, -t.h - 14, (w + d) * A + 28, (w + d) * A / 2 + t.h + 30);
}
export function thumb(id) { const s = itemSprite(id, 0); return s.svg; }
export function roomSprite(wk, fk) {
  const [, , wall, w2] = WALLS[wk] || WALLS.mint, [, , fl, plank] = FLOORS[fk] || FLOORS.oak, L = N * A;
  const p0 = iso(0, 0), pl = iso(0, N), pr = iso(N, 0), pf = iso(N, N), up = p => [p[0], p[1] - WALL];
  let d = poly([pl, p0, up(p0), up(pl)], lg(sh(wall, .82), sh(wall, 1.02), 1, 0), sh(wall, .4)) + poly([p0, pr, up(pr), up(p0)], lg(sh(wall, 1.12), sh(wall, .94), 1, 0), sh(wall, .4));
  let m = ''; for (let j = 0; j < 4; j++) for (let u = 20 + (j % 2) * 20; u < L; u += 40) m += `<path d="M${u} ${-14 - j * 28}q6-8 0-16q-6 8 0 16z"/>`;
  const onL = i => `<g transform="matrix(1 -.5 0 1 ${pl[0]} ${pl[1]})">${i}</g>`, onR = i => `<g transform="matrix(1 .5 0 1 0 0)">${i}</g>`;
  d += onL(`<g fill="${w2}" opacity=".6">${m}</g>`) + onR(`<g fill="${w2}" opacity=".7">${m}</g>`);
  d += poly([p0, pr, pf, pl], lg(sh(fl, .9), sh(fl, 1.12)));
  let q = '', s = 11; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (plank === 1) for (let i = 0; i < L; i += 16) {
    for (let k = 0; k < 2; k++) q += R(Math.floor(rn() * (L - 90)), i, 40 + Math.floor(rn() * 50), 16, sh(fl, rn() < .5 ? .88 : 1.14), '', 1, 'opacity=".35" stroke="none"');
    q += `<path d="M0 ${i}H${L}"/>`; for (let j = 10 + rn() * 80; j < L; j += 70 + rn() * 70) q += `<path d="M${f1(j)} ${i}v16"/>`;
  } else for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) q += plank === 2 ? ((i + j) % 2 ? R(i * A, j * A, A, A, '#4b4955') : '') : R(i * A, j * A, A, A, sh(fl, .94 + rn() * .1));
  d += `<g transform="matrix(1 .5 -1 .5 0 0)" stroke="${sh(fl, plank === 0 ? .72 : .6)}" stroke-opacity=".6" fill="none">${q}</g>`;
  const tr = '#f4ead8', ts = sh(tr, .5);
  d += onL(R(0, -11, L, 11, tr, ts) + R(0, -WALL, L, 7, tr, ts)) + onR(R(0, -11, L, 11, '#fff8ea', ts) + R(0, -WALL, L, 7, '#fff8ea', ts));
  d += onR(`<g transform="translate(35 0)">${R(0, -92, 50, 92, '#fff8ea', '#8b7a66') + R(5, -87, 40, 87, lg('#ffffff', '#dcd8d2'), '#9a9086') + R(11, -80, 28, 32, 'none', '#b5aca1') + R(11, -42, 28, 34, 'none', '#b5aca1')}<circle cx="40" cy="-44" r="2.4" fill="#c9a03c"/></g>`);
  return wrap(d, -L - 4, -WALL - 6, 2 * L + 8, L + WALL + 12);
}

/* ---------- people ---------- */
export const SKINS = ['#fbdcc0', '#f4c6a0', '#e0a878', '#c08355', '#93603c', '#694026'];
export const HAIRC = ['#2e2a33', '#4a3020', '#7a4a2c', '#b8743c', '#e3b95a', '#b5402f', '#ef7fae', '#4f8fd0', '#9a9aa5'];
export const EYEC = ['#5b3b25', '#4f7f4a', '#4b83b0', '#7a7f8a', '#8a69c4'];
export const CLOTH = ['#e6b04a', '#d94f52', '#ff8fb8', '#8a69c4', '#4a8fc4', '#3f9a6b', '#f4f1ea', '#3a3843'];
export const PANTC = ['#4c638c', '#33363f', '#8a7458', '#5aa6b0', '#c9444a', '#6a4aa5'];
export const HAIRS = {
  short: ['', '<path d="M-31-162q-6-42 31-42t31 42q-6-6-8-18-20 8-46 0-2 12-8 18z" fill="H"/>'],
  messy: ['', '<path d="M-30-160q-7-30 8-40 12-14 30-9 22 1 23 26 1 12-2 23l-4-1q0-14-6-24-10 5-22 2 3 4 4 6-14-1-20-6-5 8-6 23z" fill="H"/><path d="M-14-201q8-5 18-4M12-202q9 3 12 13" fill="none" stroke="L" stroke-width="2"/>'],
  swoop: ['', '<path d="M-31-158q-8-36 13-46 26-12 44 6 10 12 5 40l-5-2q1-14-2-22-22 2-40-8 2 8-2 12-7 6-7 20z" fill="H"/><path d="M-10-200q18-4 30 8" fill="none" stroke="L" stroke-width="2"/>'],
  spiky: ['', '<path d="M-31-160l-8-18 11 1-5-18 15 5 1-16 15 9 9-15 8 15 14-8-1 17 13 0-8 28q-5-8-7-18-22 7-44 0-5 8-8 18z" fill="H"/>'],
  long: ['<path d="M-32-168q-3-38 32-38t32 38q0 34 7 54-10 9-18 4h-42q-8 5-18-4 7-20 7-54z" fill="H"/>', '<path d="M-31-158q-4-46 31-46t31 46q-8-12-12-26-14 14-36 13-9 1-14 13z" fill="H"/><path d="M-14-198q14-6 26 4" fill="none" stroke="L" stroke-width="2"/>'],
  pony: ['<path d="M14-198q26-10 32 16 2 28-8 46-6-6-4-22-2-18-20-26z" fill="H"/>', '<path d="M-31-158q-4-46 31-46t31 46q-4-18-14-28-10 8-26 8-16 2-22 20z" fill="H"/><circle cx="21" cy="-197" r="4.500" fill="#ff8fb8"/>'],
  bun: ['<circle cy="-210" r="13" fill="H"/>', '<path d="M-31-158q-4-46 31-46t31 46q-8-22-31-24-23 2-31 24z" fill="H"/>'],
  curly: ['<path d="M-34-140a10 10 0 0 1-4-20 12 12 0 0 1 4-22 14 14 0 0 1 16-18 16 16 0 0 1 26-5 15 15 0 0 1 22 12 13 13 0 0 1 8 20 11 11 0 0 1 2 22 9 9 0 0 1-6 11z" fill="H"/>', '<path d="M-31-160q-2-12 7-14 1-9 11-9 6-7 13-2 8-5 14 1 10-1 11 9 7 3 6 15 5-44-31-44t-31 44z" fill="H"/>'],
  bald: ['', '<path d="M-14-190q8-6 18-5" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>']
};
export const HAIRN = { short: 'Short', messy: 'Messy', swoop: 'Swoop', spiky: 'Spiky', long: 'Long', pony: 'Ponytail', bun: 'Bun', curly: 'Curly', bald: 'Bald' };
export const TOPS = { plain: ['Plain tee', ''], stripe: ['Stripes', '<path d="M-10-25h20M-10-21h20" stroke="#fff" stroke-width="1.8" opacity=".85"/>'], hood: ['Hoodie', '<path d="M-6-34q6 7 12 0" fill="none" stroke-width="2.4"/><path d="M-5-23h10l1 5h-12z" fill="none"/><path d="M-2-31v4M2-31v4" stroke="#fff" stroke-width="1.2"/>'], star: ['Star', '<path d="M0-29l1.600 3 3.400.4-2.500 2.400.7 3.400-3.200-1.700-3.200 1.700.7-3.400-2.500-2.400 3.400-.4z" fill="#ffe08a" stroke-width=".8"/>'], heart: ['Heart', '<path d="M0-18q-8-5-5-9 3-2 5 1 2-3 5-1 3 4-5 9z" fill="#ff6f8f" stroke-width=".8"/>'] };
export const XTRA = { none: ['Nothing', ''], glasses: ['Glasses', '<g fill="#fff" fill-opacity=".18" stroke="#23222b" stroke-width="2.600"><circle cx="-12" cy="-164" r="10.500"/><circle cx="12" cy="-164" r="10.500"/><path d="M-1.500-165h3"/></g>'], beard: ['Beard', '<path d="M-28-160q0 26 28 30 28-4 28-30-4 10-14 10-8-6-14-1-6-5-14 1-10 0-14-10z" fill="H"/><path d="M-7-144q7 5 14 0" fill="none" stroke="#fff" stroke-width="2.400"/>'], cap: ['Cap', '<path d="M-32-178q0-28 32-28t32 28z" fill="T"/><path d="M-34-178q30-9 72 2-34 6-72-2z" fill="T"/>'], bow: ['Bow', '<path d="M14-198l-14-8v16zM14-198l14-8v16z" fill="#ff5f8f"/><circle cx="14" cy="-198" r="4" fill="#ff8fb8"/>'], crown: ['Crown', '<path d="M-22-196l-4-20 13 9 13-15 13 15 13-9-4 20q-22-7-44 0z" fill="#ffd86a"/>'] };
export const LOOK0 = { hair: 'messy', hc: 2, skin: 1, eye: 1, top: 'stripe', tc: 0, pc: 0, x: 'none', kid: 0 };
const pick = (a, i) => a[i] ?? a[0];
export function personArt(l, f = 'st', headOnly) {
  l = { ...LOOK0, ...l };
  const hc = pick(HAIRC, l.hc), sk = pick(SKINS, l.skin), sk2 = sh(sk, .9), tc = pick(CLOTH, l.tc), pc = pick(PANTC, l.pc), ec = pick(EYEC, l.eye);
  const tint = s => s.replaceAll('"H"', `"${lg(sh(hc, 1.12), sh(hc, .72))}"`).replaceAll('"L"', `"${sh(hc, 1.4)}"`).replaceAll('"T"', `"${tc}"`);
  const [bk, fr] = (HAIRS[l.hair] || HAIRS.messy).map(tint), x = tint((XTRA[l.x] || XTRA.none)[1]);
  const lng = l.top === 'hood', slv = lng ? tc : sk;
  const arm = (s, k) => { const p = { down: `M${s * 10}-31q${s * 5} 6 ${s * 4} 14`, up: `M${s * 10}-31q${s * 9}-1 ${s * 13}-13`, fwd: `M${s * 10}-31q${s * 3} 8 ${s * -1} 12` }[k], e = { down: [14, -16], up: [23, -45], fwd: [8, -17] }[k]; return `<path d="${p}" fill="none" stroke="${K}" stroke-width="7"/><path d="${p}" fill="none" stroke="${slv}" stroke-width="4.800"/>${lng ? '' : `<path d="${p}" pathLength="100" stroke-dasharray="38 200" fill="none" stroke="${tc}" stroke-width="5.400" stroke-linecap="butt"/>`}<circle cx="${s * e[0]}" cy="${e[1]}" r="3.200" fill="${sk}"/>`; };
  const eyes = f === 'blink' ? '<path d="M-19-164q7 5 14 0M5-164q7 5 14 0" fill="none" stroke-width="2.800"/>' : [-12, 12].map(e => `<ellipse cx="${e}" cy="-164" rx="7.500" ry="8.500" fill="#fff" stroke-width="1.600"/><circle cx="${e + 1}" cy="-163" r="5.200" fill="${ec}" stroke="none"/><circle cx="${e + 1}" cy="-163" r="2.800" fill="${K}" stroke="none"/><circle cx="${e + 3}" cy="-166" r="1.800" fill="#fff" stroke="none"/><path d="M${e - 8}-167q8-9 16 0" fill="none" stroke-width="3"/>`).join('');
  const mo = f === 'up' || f === 'jump' ? '<path d="M-9-148q9 3 18 0-2 9-9 9t-9-9z" fill="#fff"/>' : f === 'oh' ? '<ellipse cy="-144" rx="5" ry="6" fill="#8c2f39"/>' : '<path d="M-8-146q8 6 16 0" fill="none"/>';
  const head = `<g stroke-width="2">${bk}<circle cx="-28" cy="-162" r="5" fill="${sk}"/><circle cx="28" cy="-162" r="5" fill="${sk}"/><path d="M-29-172Q-29-200 0-200T29-172Q30-150 16-139Q0-131-16-139Q-30-150-29-172z" fill="${lg(sk, sk2)}"/><g fill="#ff7f7f" opacity=".22" stroke="none"><circle cx="-19" cy="-151" r="5"/><circle cx="19" cy="-151" r="5"/></g>${eyes}<path d="M-20-179q8-5 14-1M6-180q6-4 14 1" fill="none" stroke="${sh(hc, .7)}" stroke-width="2.800"/><path d="M-1-155q3 2 0 3" fill="none" stroke="${sh(sk, .72)}"/>${mo}${l.x === 'beard' ? x : ''}${fr}${l.x === 'beard' ? '' : x}</g>`;
  const base = `stroke="${K}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"`;
  if (headOnly) return wrap(`<g ${base}>${head}</g>`, -46, -228, 92, 104).svg;
  const pg = lg(pc, sh(pc, .7), 1, 0), sg = lg('#ffffff', '#cfd3da');
  const shoe = (x, y, s) => `<path transform="translate(${x} ${y})" d="M${s * -5} 0q-1-5 4-5h${s > 0 ? 6 : 2}V0z" fill="${sg}"/>`;
  const legs = {
    w1: `<path d="M-9-18L-12-5l6 1L0-13 5-5l6-3L9-18z" fill="${pg}"/><path d="M-15-2q0-4 4-4l6 1-1 4zM3-3q0-4 4-4l6-1-1 5z" fill="${sg}"/>`,
    w2: `<path d="M-9-18L-11-8l6 3L0-13 6-4l6-1L9-18z" fill="${pg}"/><path d="M-13-5q0-4 4-3l6 1-1 4zM5 0q0-5 4-5l6 1-1 4z" fill="${sg}"/>`,
    sit: `<path d="M-10-18L-11-9-10-1h7L-2-9 2-9 3-1h7L11-9 10-18z" fill="${pg}"/><path d="M-12 3q-1-5 4-5h6v5zM12 3q1-5-4-5H2v5z" fill="${sg}"/>`
  }[f] || `<path d="M-9-18L-9-3H-1.500L0-12 1.500-3H9L9-18z" fill="${pg}"/><path d="M-11 0q-1-5 4-5h6V0zM11 0q1-5-4-5H1V0z" fill="${sg}"/>`;
  const la = f === 'jump' ? 'up' : f === 'sit' ? 'fwd' : 'down', ra = f === 'up' || f === 'jump' || f === 'oh' ? 'up' : f === 'sit' ? 'fwd' : 'down', k = l.kid ? .86 : 1;
  return wrap(`<g transform="scale(${k})" ${base}>${f === 'sit' ? '' : '<ellipse rx="17" ry="6" opacity=".25" stroke="none"/>'}${legs}${arm(-1, la)}${arm(1, ra)}<path d="M-5-35Q-11-34-11-29L-10-16H10L11-29Q11-34 5-35Q0-32-5-35z" fill="${lg(tc, sh(tc, .76))}"/>${(TOPS[l.top] || TOPS.plain)[1]}<g transform="translate(0 -33) scale(.74) translate(0 134)">${head}</g></g>`, -46, -108, 92, 118);
}
