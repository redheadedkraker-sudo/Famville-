/* Drawing tools for an angled room. 1 tile = 40 px. x runs down-right, y runs down-left, z is up in px. */
export const A = 40, WALL = 132, K = '#33241f';
let G = [], gid = 0;
/* which picture of a moving item is being drawn */
export const fx = { f: 0, off: false };
/* what is being painted: which colors belong to the main fabric, and what the frame is made of */
export const ink = { tag: null, frame: null, main: null, set: null };
export const defs = s => { G.push(s); }, nextId = () => 'g' + (gid++);
export const iso = (x, y, z = 0) => [(x - y) * A, (x + y) * A / 2 - z];
export const f1 = n => Math.round(n * 10) / 10;
export function sh(c, f) { if (ink.frame && c !== ink.main && ink.set.has(c)) c = ink.frame; const o = '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.max(0, Math.min(255, Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)))).toString(16).padStart(2, '0'); }).join(''); if (ink.tag && ink.tag.has(c)) ink.tag.add(o); return o; }
export function lg(a, b, x = 0, y = 1) { const id = 'g' + (gid++); G.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`); const u = `url(#${id})`; if (ink.tag && (ink.tag.has(a) || ink.tag.has(b))) ink.tag.add(u); return u; }
export const poly = (ps, fill, st, ex = '') => `<path d="M${ps.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}z" fill="${fill}"${st ? ` stroke="${st}" stroke-linejoin="round"` : ''} ${ex}/>`;
export const R = (x, y, w, h, f, s, sw = 1, ex = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${sw}"` : ''} ${ex}/>`;
export function wrap(inner, x, y, w, h) { const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"><defs>${G.join('')}</defs>${inner}</svg>`; G = []; return { svg: s, x, y, w, h }; }
/* back to front; parts have x0,y0,x1,y1 and maybe z0,z1 */
export function order(a) {
  const n = a.length, out = [], st = new Uint8Array(n), e = .012, beh = (p, q) => p.x1 <= q.x0 + e || p.y1 <= q.y0 + e || (p.z1 !== undefined && q.z0 !== undefined && p.z1 <= q.z0 + .01);
  a.sort((p, q) => p.x0 + p.x1 + p.y0 + p.y1 - q.x0 - q.x1 - q.y0 - q.y1 || (p.z0 || 0) - (q.z0 || 0));
  const go = i => { if (st[i]) return; st[i] = 1; for (let j = 0; j < n; j++) if (j !== i && !st[j] && beh(a[j], a[i]) && !beh(a[i], a[j])) go(j); out.push(a[i]); }; for (let i = 0; i < n; i++) go(i); return out;
}
/* A pen draws an item facing any of four ways. In its own terms the item's back is at y=0 and it faces +y.
   r: 0 faces down-left, 1 faces down-right, 2 and 3 are the same two seen from behind. */
export function pen(r, W, D) {
  const parts = []; let under = '';
  const m = (x, y, dx = 0, dy = 0) => r === 0 ? [x, y, dx, dy] : r === 1 ? [y, x, dy, dx] : r === 2 ? [W - x - dx, D - y - dy, dx, dy] : [D - y - dy, W - x - dx, dy, dx];
  const g = {
    r, W, D, at: (x, y, z = 0) => { const p = m(x, y); return iso(p[0], p[1], z); },
    box(x, y, z, dx, dy, dz, c, top) { [x, y, dx, dy] = m(x, y, dx, dy); const X = x + dx, Y = y + dy, Z = z + dz, s = sh(c, .42);
      parts.push({ x0: x, y0: y, x1: X, y1: Y, z0: z, z1: Z, s: poly([iso(x, Y, z), iso(X, Y, z), iso(X, Y, Z), iso(x, Y, Z)], lg(sh(c, 1.06), sh(c, .86)), s, 'data-f="l"') + poly([iso(X, y, z), iso(X, Y, z), iso(X, Y, Z), iso(X, y, Z)], lg(sh(c, .8), sh(c, .62)), s, 'data-f="r"') + poly([iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)], top || lg(sh(c, 1.34), sh(c, 1.12)), s, 'data-f="t"') }); return g; },
    front(x, y, z, w, inner) { if (r > 1) return g; const [a, b] = r ? iso(y, x + w, z) : iso(x, y, z), q = m(x, y, w, 0); parts.push({ x0: q[0], y0: q[1], x1: q[0] + q[2], y1: q[1] + q[3], z0: z, z1: z + 1, s: `<g transform="matrix(1 ${r ? -.5 : .5} 0 1 ${f1(a)} ${f1(b)})">${inner}</g>` }); return g; },
    cyl(x, y, z, rad, dz, c, top) { const q = m(x, y), [a, b] = iso(q[0], q[1], z), rx = rad * A * 1.36, ry = rx / 2, s = sh(c, .42); parts.push({ x0: q[0] - rad, y0: q[1] - rad, x1: q[0] + rad, y1: q[1] + rad, z0: z, z1: z + dz, s: `<path d="M${f1(a - rx)} ${f1(b - dz)}v${dz}a${f1(rx)} ${f1(ry)} 0 0 0 ${f1(rx * 2)} 0v${-dz}z" fill="${lg(sh(c, 1.08), sh(c, .66), 1, 0)}" stroke="${s}"/><ellipse cx="${f1(a)}" cy="${f1(b - dz)}" rx="${f1(rx)}" ry="${f1(ry)}" data-f="t" fill="${top || lg(sh(c, 1.34), sh(c, 1.12))}" stroke="${s}"/>` }); return g; },
    art(x, y, z, inner, rad = .2, h = 40) { const q = m(x, y), [a, b] = iso(q[0], q[1], z); parts.push({ x0: q[0] - rad, y0: q[1] - rad, x1: q[0] + rad, y1: q[1] + rad, z0: z, z1: z + h, s: `<g transform="translate(${f1(a)} ${f1(b)})">${inner}</g>` }); return g; },
    legs(x, y, w, d, h, c, t = .1) { for (const [a, b] of [[0, 0], [w - t, 0], [0, d - t], [w - t, d - t]]) g.box(x + a, y + b, 0, t, t, h, c); return g; },
    shadow(x = .05, y = .05, dx = W - .05, dy = D - .05, o = .2) { const q = m(x, y, dx, dy); under += poly([iso(q[0], q[1]), iso(q[0] + q[2], q[1]), iso(q[0] + q[2], q[1] + q[3]), iso(q[0], q[1] + q[3])], '#000', '', `opacity="${o}"`); return g; },
    round(rad = .4, o = .2) { const q = m(W / 2, D / 2), [a, b] = iso(q[0], q[1]); under += `<ellipse cx="${f1(a)}" cy="${f1(b)}" rx="${f1(rad * 56)}" ry="${f1(rad * 28)}" opacity="${o}"/>`; return g; },
    /* half 'a' is what sits behind a person in the seat, half 'b' is what passes in front of them */
    done(half, seats) { let l = order(parts); if (half) { const over = p => p.z1 > seats[0][2] + 3.5 && seats.every(([a, b]) => { const [x, y] = m(a, b); return (p.x0 >= x + .1 || p.y0 >= y + .1) && p.x1 > x - .1 && p.y1 > y - .1; }); l = l.filter(p => over(p) === (half === 'b')); } return (half === 'b' ? '' : under) + l.map(p => p.s).join(''); }
  };
  return g;
}
