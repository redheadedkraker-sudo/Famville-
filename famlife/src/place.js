/* The places: rooms you decorate, and Main Street. */
import { A, WALL, K, iso, sh, lg, poly, R, wrap, f1, pen } from './iso.js';
import { WALLS, FLOORS } from './items.js';
export const ROOMS = {
  main: { n: 'Living room', W: 12, D: 12, p: 0, wall: 'mint', floor: 'oak' },
  bed: { n: 'Bedroom', W: 10, D: 9, p: 1500, wall: 'sky', floor: 'white', d: 'A quiet spot for that dream bed.' },
  den: { n: 'Den', W: 13, D: 10, p: 3800, wall: 'plum', floor: 'dark', d: 'Big enough for a pool table and a dance floor.' },
  deck: { n: 'Rooftop deck', W: 11, D: 9, p: 7000, out: 1, wall: 'brick', floor: 'deck', d: 'Open air, with the city all lit up.' }
};
export const STREET = { n: 'Main Street', W: 23, D: 11, street: 1 };
const onY = (x, z, i) => { const [a, b] = iso(x, 0, z); return `<g transform="matrix(1 .5 0 1 ${f1(a)} ${f1(b)})">${i}</g>`; };
const onF = (x, y, i) => { const [a, b] = iso(x, y); return `<g transform="matrix(1 .5 -1 .5 ${f1(a)} ${f1(b)})">${i}</g>`; };
const door = R(0, -92, 50, 92, '#fff8ea', '#8b7a66') + R(5, -87, 40, 87, 'DOOR', '#6a5a4a') + R(11, -80, 28, 32, 'none', '#0004') + R(11, -42, 28, 34, 'none', '#0004') + '<circle cx="40" cy="-44" r="2.400" fill="#e0b03a"/>';
function floorArt(fk, W, D) {
  const [, , fl, pt] = FLOORS[fk] || FLOORS.oak, w = W * A, d = D * A; let q = '', s = 11; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (pt === 'plank') for (let i = 0; i < d; i += 16) { for (let k = 0; k < 2; k++) q += R(Math.floor(rn() * (w - 90)), i, 40 + Math.floor(rn() * 50), 16, sh(fl, rn() < .5 ? .88 : 1.14), '', 1, 'opacity=".35" stroke="none"'); q += `<path d="M0 ${i}H${w}"/>`; for (let j = 10 + rn() * 80; j < w; j += 70 + rn() * 70) q += `<path d="M${f1(j)} ${i}v${Math.min(16, d - i)}"/>`; }
  else if (pt === 'grass') for (let i = 0; i < 260; i++) { const x = f1(8 + rn() * (w - 16)), y = f1(8 + rn() * (d - 16)); q += i % 13 ? `<path d="M${x} ${y}l-3-4M${x} ${y}l1-5" stroke="${sh(fl, .78)}"/>` : `<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="none"/><circle cx="${x}" cy="${y}" r="1.200" fill="#ffd05c" stroke="none"/>`; }
  else for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) q += pt.startsWith('check') ? ((i + j) % 2 ? R(i * A, j * A, A, A, pt.slice(6)) : '') : R(i * A, j * A, A, A, sh(fl, .94 + rn() * .1));
  return poly([iso(0, 0), iso(W, 0), iso(W, D), iso(0, D)], lg(sh(fl, .9), sh(fl, 1.12))) + `<g transform="matrix(1 .5 -1 .5 0 0)" stroke="${sh(fl, pt === 'tile' ? .72 : .6)}" stroke-opacity="${pt === 'grass' ? 1 : .6}" fill="none" clip-path="url(#fl)">${q}</g><clipPath id="fl"><rect width="${w}" height="${d}"/></clipPath>`;
}
function wallArt(wk, L) {
  const [, , c, a, pt] = WALLS[wk] || WALLS.mint; let m = '';
  if (pt === 'leaf') for (let j = 0; j < 4; j++) for (let u = 20 + (j % 2) * 20; u < L; u += 40) m += `<path d="M${u} ${-14 - j * 28}q6-8 0-16q-6 8 0 16z"/>`;
  if (pt === 'dot') for (let j = 0; j < 5; j++) for (let u = 14 + (j % 2) * 14; u < L; u += 28) m += `<circle cx="${u}" cy="${-20 - j * 23}" r="4"/>`;
  if (pt === 'stripe') for (let u = 0; u < L; u += 32) m += R(u, -WALL, 16, WALL, a);
  if (pt === 'plank') for (let u = 0; u < L; u += 20) m += R(u, -WALL, 18.500, WALL, a);
  if (pt === 'brick') for (let j = 0; j < 9; j++) for (let u = -(j % 2) * 15; u < L; u += 30) { const x = Math.max(0, u + 1), e = Math.min(L, u + 28.500); if (e > x) m += R(x, -WALL + j * 15 + 1, e - x, 13, a); }
  return `<g fill="${a}" opacity=".62">${m}</g>`;
}
export function roomSprite(id, wk, fk) {
  const { W, D, out } = ROOMS[id], c = (WALLS[wk] || WALLS.mint)[2], p0 = iso(0, 0), pl = iso(0, D), pr = iso(W, 0), up = (p, h) => [p[0], p[1] - h], tr = '#f4ead8', ts = sh(tr, .5);
  const onL = i => `<g transform="matrix(1 -.5 0 1 ${pl[0]} ${pl[1]})">${i}</g>`, H = out ? 46 : WALL; let d = '';
  if (out) { let s = 9; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = pl[0] + (pr[0] - pl[0]) * i / 25, y = Math.abs(x) / 2 - 20, h = 60 + rn() * 90, w = 38; d += R(x - w / 2, y - h, w, h + 40, ['#3d3560', '#4a3f72', '#352e55'][i % 3]); for (let k = 0; k < 9; k++) if (rn() < .55) d += R(x - 13 + (k % 3) * 10, y - h + 8 + Math.floor(k / 3) * 14, 5, 7, rn() < .7 ? '#ffe08a' : '#ff9fc2'); } }
  d += poly([pl, p0, up(p0, H), up(pl, H)], lg(sh(c, .82), sh(c, 1.02), 1, 0), sh(c, .4)) + poly([p0, pr, up(pr, H), up(p0, H)], lg(sh(c, 1.12), sh(c, .94), 1, 0), sh(c, .4));
  const clip = (n, L) => `<clipPath id="c${n}"><rect y="${-H}" width="${L}" height="${H}"/></clipPath>`; d += clip(1, D * A) + clip(2, W * A) + onL(`<g clip-path="url(#c1)">${wallArt(wk, D * A)}</g>`) + onY(0, 0, `<g clip-path="url(#c2)">${wallArt(wk, W * A)}</g>`);
  d += floorArt(fk, W, D);
  if (out) { d += onL(R(0, -H, D * A, 7, tr, ts)) + onY(0, 0, R(0, -H, W * A, 7, '#fff8ea', ts)); d += poly([up(p0, 0), iso(3, 0), up(iso(3, 0), WALL), up(p0, WALL)], lg(sh(c, 1.1), sh(c, .92)), sh(c, .4)) + `<clipPath id="c3"><rect y="${-WALL}" width="120" height="${WALL}"/></clipPath>` + onY(0, 0, `<g clip-path="url(#c3)">${wallArt(wk, 120)}</g>` + R(0, -WALL, 120, 7, '#fff8ea', ts)); }
  else d += onL(R(0, -11, D * A, 11, tr, ts) + R(0, -WALL, D * A, 7, tr, ts)) + onY(0, 0, R(0, -11, W * A, 11, '#fff8ea', ts) + R(0, -WALL, W * A, 7, '#fff8ea', ts));
  d += onY(0, 0, `<g transform="translate(35 0)">${door.replace('DOOR', lg('#ffffff', '#dcd8d2'))}</g>`);
  return wrap(d, pl[0] - 30, -WALL - 60, pr[0] - pl[0] + 60, (W + D) * A / 2 + WALL + 66);
}

/* ---------- Main Street ---------- */
export const SHOPS = [
  { id: 'shop', n: 'Sofa So Good', x: 1, w: 4.6, h: 114, c: '#4fa79a', s: '#b8353a', a: '#e8706f' },
  { id: 'cafe', n: 'Cupcake Café', x: 6, w: 4.4, h: 108, c: '#f49ac0', s: '#7a4a9c', a: '#ff8fb8' },
  { id: 'pets', n: 'Pip’s Pets', x: 10.8, w: 4, h: 104, c: '#f0c060', s: '#3f7a4a', a: '#8fdb9b' },
  { id: 'work', n: 'Candy Factory', x: 15.2, w: 5.4, h: 124, c: '#8f99c0', s: '#33568c', a: '#ffd37a' }
];
export const doorX = s => s.x + s.w - .7;
export const PROJECTS = {
  fountain: { n: 'Cocoa fountain', goal: 1500, x: 2, y: 7.2, w: 2, d: 2, say: 'A chocolate fountain for the park.' },
  play: { n: 'Gumdrop playground', goal: 5000, x: 8, y: 7.2, w: 3, d: 2, say: 'A slide and swings, right on the grass.' },
  screen: { n: 'Movie night screen', goal: 12000, x: 15, y: 7.2, w: 3, d: 2, say: 'A big screen under the stars.' }
};
const inside = {
  shop: '<path d="M22-14v-16q0-6 6-6h54q6 0 6 6v16z" fill="#d94f52" stroke="#5e1c22"/><path d="M16-14v-12q0-5 6-5t6 5v12zM82-14v-12q0-5 6-5t6 5v12z" fill="#e8706f" stroke="#5e1c22"/>',
  cafe: [[20, '#ff8fb8'], [48, '#8fd9ff'], [76, '#ffd37a']].map(([x, c]) => `<path d="M${x}-14l-4-11h18l-4 11z" fill="#8d5128" stroke="#3a200f"/><path d="M${x - 5}-25q10-17 20 0z" fill="${c}" stroke="#3a200f"/>`).join(''),
  pets: '<g stroke="#33241f"><circle cx="34" cy="-26" r="11" fill="#e8d3b0"/><path d="M23-30q-7 4-4 14 6-1 6-9zM45-30q7 4 4 14-6-1-6-9z" fill="#8a5a3a"/><circle cx="30" cy="-27" r="1.500"/><circle cx="38" cy="-27" r="1.500"/><path d="M32-22h4l-2 3z"/><circle cx="70" cy="-26" r="11" fill="#f0a04a"/><path d="M60-31l0-11 8 6zM80-31l0-11-8 6z" fill="#f0a04a"/><circle cx="66" cy="-27" r="1.500"/><circle cx="74" cy="-27" r="1.500"/></g>',
  work: '<path d="M10-19h134" stroke="#54515f" stroke-width="7"/>' + ['#ff8fb8', '#ffd37a', '#8fdb9b', '#5bc0e0', '#b79af0'].map((c, i) => `<circle cx="${24 + i * 26}" cy="-30" r="6.500" fill="${c}" stroke="#33241f"/>`).join('')
};
export function streetSprite() {
  const { W, D } = STREET, P = (x, y, z = 0) => iso(x, y, z), X0 = -14, X1 = W + 14; let d = poly([P(X0, -9), P(X1, -9), P(X1, D + 5), P(X0, D + 5)], '#7dbb6a');
  let s = 21; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647; const tuft = []; for (let i = 0; i < 260; i++) { const x = X0 + rn() * (X1 - X0), y = rn() < .35 ? -8 + rn() * 5 : 7 + rn() * (D - 3), [a, b] = P(x, y); tuft.push(`M${f1(a)} ${f1(b)}l-3-5M${f1(a)} ${f1(b)}l2-6`); } d += `<path d="${tuft.join('')}" stroke="#5f9a50" stroke-width="1.500" fill="none"/>`;
  const strip = (a, b, c, st) => poly([P(X0, a), P(X1, a), P(X1, b), P(X0, b)], c, st), L = (X1 - X0) * A, dash = (st, w, f) => { let q = ''; for (let i = 0; i < L; i += st) q += f(i, w); return q; };
  d += strip(0, 1.8, '#d9d2c6', '#a39a8b') + onF(X0, 0, dash(32, 0, i => `<path d="M${i} 0v72" stroke="#b5ab9b"/>`)) + strip(1.8, 1.95, '#a39a8b') + strip(1.95, 5.4, '#565462') + onF(X0, 3.6, dash(70, 0, i => R(i, 0, 36, 4, '#ffe59a'))) + strip(5.4, 6.6, '#d9d2c6', '#a39a8b') + onF(X0, 5.4, dash(32, 0, i => `<path d="M${i} 0v48" stroke="#b5ab9b"/>`));
  d += onF(9.6, 1.95, [6, 26, 46, 66, 86, 106, 126].map(i => R(0, i, 60, 9, '#fff', '', 1, 'opacity=".85"')).join(''));
  const tree = (x, y, k) => { const [a, b] = P(x, y); return `<g transform="translate(${f1(a)} ${f1(b)}) scale(${k})" stroke="#28502c"><ellipse rx="22" ry="8" opacity=".18" stroke="none"/><path d="M-4 0v-30h8v30z" fill="#8d5a34"/><path d="M-26-34q-8-20 10-26 4-20 20-16 20-2 18 18 14 12-4 24-22 10-44 0z" fill="${lg('#74c069', '#3f8a46')}"/><path d="M-14-50q4-8 12-8M4-62q8 0 10 6" fill="none" stroke="#a5dc94" stroke-width="2"/></g>`; };
  for (const [x, y, k] of [[-4, -4, 1.3], [0, -7, 1.2], [5, -7, 1.4], [10, -6, 1.2], [14, -7.5, 1.4], [19, -7, 1.3], [24, -5, 1.4], [27, -3, 1.2], [-3, -1.5, 1.2], [22.500, -1.5, 1.2]]) d += tree(x, y, k);
  for (const b of SHOPS) {
    const w = b.w * A, x2 = b.x + b.w, dp = 3, e = sh(b.c, .35), dx = w - 46;
    d += poly([P(x2, 0), P(x2, -dp), P(x2, -dp, b.h), P(x2, 0, b.h)], lg(sh(b.c, .72), sh(b.c, .55)), e) + poly([P(b.x, 0, b.h), P(x2, 0, b.h), P(x2, -dp, b.h), P(b.x, -dp, b.h)], sh(b.c, .78), e);
    let f = R(0, -b.h, w, b.h, lg(sh(b.c, 1.12), sh(b.c, .92)), e) + R(-3, -b.h - 6, w + 6, 9, sh(b.c, .75), e) + R(8, -58, w - 64, 48, lg('#e4f7ff', '#8fc6de'), K) + inside[b.id] + R(dx, -64, 36, 64, '#6b4526', '#2a180a') + R(dx + 6, -58, 24, 34, lg('#fff3c8', '#f0c878'), '#2a180a'); const q = (w - 4) / 8;
    for (let i = 0; i < 8; i++) f += `<path d="M${f1(2 + i * q)}-78h${f1(q)}v13q-${f1(q / 2)} 8-${f1(q)} 0z" fill="${i % 2 ? '#fff' : b.a}" stroke="${K}" stroke-width=".8"/>`;
    f += R(8, -100, w - 16, 21, b.s, K) + `<text x="${w / 2}" y="-84" text-anchor="middle" font-family="Lilita, Arial Black, sans-serif" font-size="15" textLength="${Math.min(w - 40, b.n.length * 8.500)}" lengthAdjust="spacingAndGlyphs" fill="#fff">${b.n}</text>`;
    d += onY(b.x, 0, f);
  }
  const a = P(X0, D + 5), b = P(X1, D + 5); return wrap(d, -900, -330, 2060, 1130);
}
export function projectSprite(id, built) {
  const t = PROJECTS[id], g = pen(0, t.w, t.d);
  if (!built) g.shadow(.2, .2, t.w - .4, t.d - .4, .12).box(.2, t.d - .5, 0, .1, .1, 34, '#8d5a34').box(t.w - .3, t.d - .5, 0, .1, .1, 34, '#8d5a34').box(.05, t.d - .45, 20, t.w - .1, .06, 26, '#fff3da').front(.05, t.d - .39, 20, t.w - .1, `<text x="${(t.w - .1) * 20}" y="-9" text-anchor="middle" font-family="Lilita, Arial Black, sans-serif" font-size="12" textLength="${(t.w - .1) * 34}" lengthAdjust="spacingAndGlyphs" fill="#7a3a5a">COMING SOON</text>`);
  else if (id === 'fountain') g.cyl(1, 1, 0, .92, 12, '#d9cfe6', '#6b3a2a').cyl(1, 1, 12, .14, 26, '#d9cfe6').cyl(1, 1, 38, .46, 6, '#d9cfe6', '#6b3a2a').cyl(1, 1, 44, .1, 14, '#d9cfe6').art(1, 1, 58, '<path d="M0 0q-6-22-24 6M0 0q6-22 24 6M0 0q-14-14-20 26M0 0q14-14 20 26M0-2v-12" fill="none" stroke="#8a4a34" stroke-width="4" stroke-linecap="round"/><circle cy="-14" r="5" fill="#ff8fb8"/>', .4, 30);
  else if (id === 'play') g.shadow().box(.1, .4, 0, .1, .1, 70, '#ff8fb8').box(.1, 1.4, 0, .1, .1, 70, '#ff8fb8').box(1, .4, 0, .1, .1, 70, '#ff8fb8').box(1, 1.4, 0, .1, .1, 70, '#ff8fb8').box(.1, .4, 40, 1, 1.1, 5, '#ffd05c').box(.02, .32, 70, 1.16, 1.26, 6, '#7fcfe8').art(1.9, 1, 0, '<path d="M-30-42q10 2 20 24t26 18" fill="none" stroke="#4a7f96" stroke-width="17" stroke-linecap="round"/><path d="M-30-43q10 2 20 24t26 18" fill="none" stroke="#8fdb9b" stroke-width="12" stroke-linecap="round"/>', .5, 60).art(2.6, .5, 0, '<path d="M-16 6L-4-60 8 0M-4-60L26-46M14 20L26-46 38 14" fill="none" stroke="#b79af0" stroke-width="5" stroke-linecap="round"/><path d="M4-56v40M18-49v40M2-15l18 9" stroke="#5a4a7a" stroke-width="2.500"/>', .4, 70);
  else g.shadow().box(.15, .5, 0, .16, .16, 26, '#54515f').box(2.7, .5, 0, .16, .16, 26, '#54515f').box(0, .5, 26, 3, .16, 84, '#2b2932').front(0, .66, 26, 3, R(5, -79, 110, 74, lg('#5f4aa8', '#ff9fb8')) + '<circle cx="86" cy="-60" r="9" fill="#fff3c0"/><path d="M5-22l24-22 18 15 26-24 42 32v16H5z" fill="#3a2f66"/><path d="M40-20q12-14 24 0-12 9-24 0z" fill="#ff8fb8"/>').box(.4, 1.5, 0, .8, .4, 12, '#d94f52').box(1.8, 1.5, 0, .8, .4, 12, '#ffd05c');
  return wrap(g.done(), -t.d * A - 30, -130, (t.w + t.d) * A + 60, (t.w + t.d) * A / 2 + 160);
}
export function boxSprite() { const g = pen(0, 1, 1); g.shadow(.05, .05, .95, .95).box(.12, .12, 0, .76, .76, 28, '#d9a867').box(.44, .1, 0, .12, .8, 29, '#ff8fb8').front(.12, .9, 0, .76, '<path d="M9-15q6-12 12 0-6 8-12 0z" fill="#fff" opacity=".9"/>').art(.5, .5, 29, '<path d="M0 0q-14-14-16-4 2 8 16 4zM0 0q14-14 16-4-2 8-16 4z" fill="#ff8fb8" stroke="#a03a66"/><circle r="3.500" fill="#ffc2d8" stroke="#a03a66"/>', .2, 14); return wrap(g.done(), -46, -56, 92, 104); }
