/* The people: every look is a mix of these parts. */
import { sh, lg, wrap, K } from './iso.js';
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

/* ---------- moving people: each part is its own picture, and the game bends them at the joints ---------- */
const STR = `stroke="${K}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"`;
const lookOf = l => { l = { ...LOOK0, ...l }; const hc = pick(HAIRC, l.hc), sk = pick(SKINS, l.skin), tc = pick(CLOTH, l.tc); return { l, hc, sk, tc, pc: pick(PANTC, l.pc), ec: pick(EYEC, l.eye), long: l.top === 'hood', tint: s => s.replaceAll('"H"', `"${lg(sh(hc, 1.12), sh(hc, .72))}"`).replaceAll('"L"', `"${sh(hc, 1.4)}"`).replaceAll('"T"', `"${tc}"`) }; };
const tonesC = new Map(); export function tones(l) { const k = JSON.stringify(l || 0); if (!tonesC.has(k)) { const o = lookOf(l); tonesC.set(k, { pants: o.pc, skin: o.sk, top: o.tc }); } return tonesC.get(k); }
export const PART = {
  /* hangs down from the shoulder at 0,0 */
  arm(look) { const { sk, tc, long } = lookOf(look), p = 'M0 0q3.500 6 2.500 14'; return wrap(`<g ${STR}><path d="${p}" fill="none" stroke="${K}" stroke-width="7"/><path d="${p}" fill="none" stroke="${long ? tc : sk}" stroke-width="4.800"/>${long ? '' : `<path d="${p}" pathLength="100" stroke-dasharray="40 200" fill="none" stroke="${tc}" stroke-width="5.400" stroke-linecap="butt"/>`}<circle r="2.900" fill="${tc}" stroke="none"/><circle cx="2.500" cy="14.500" r="3.200" fill="${sk}"/></g>`, -8, -7, 20, 28); },
  /* hangs down from the hip at 0,0; outer side to the right */
  leg(look) { const { pc } = lookOf(look); return wrap(`<g ${STR}><path d="M-4.300-2h9l-.7 15.500h-7.200z" fill="${lg(pc, sh(pc, .72), 1, 0)}"/><path d="M-3.600 17v-5h5q5 0 4.400 5z" fill="${lg('#ffffff', '#cfd3da')}"/></g>`, -8, -5, 18, 25); },
  torso(look, back) { const { l, tc } = lookOf(look); return wrap(`<g ${STR}><path d="M-5-35Q-11-34-11-29L-10-16Q0-14 10-16L11-29Q11-34 5-35Q0-32-5-35z" fill="${lg(tc, sh(tc, .76))}"/>${back ? (l.top === 'hood' ? '<path d="M-7-33q7 9 14 0" fill="none"/>' : l.top === 'stripe' ? TOPS.stripe[1] : '') : (TOPS[l.top] || TOPS.plain)[1]}</g>`, -15, -39, 30, 28); },
  /* the neck is at 0,0 */
  head(look, eyes, mouth) {
    const { l, hc, sk, ec, tint } = lookOf(look), [bk, fr] = (HAIRS[l.hair] || HAIRS.messy).map(tint), x = tint((XTRA[l.x] || XTRA.none)[1]), beard = l.x === 'beard';
    const ey = eyes === 'shut' ? '<path d="M-19-164q7 5 14 0M5-164q7 5 14 0" fill="none" stroke-width="2.800"/>' : eyes === 'happy' ? '<path d="M-19-161q7-8 14 0M5-161q7-8 14 0" fill="none" stroke-width="3"/>' : [-12, 12].map(e => `<ellipse cx="${e}" cy="-164" rx="7.500" ry="${eyes === 'wide' ? 9.5 : 8.5}" fill="#fff" stroke-width="1.600"/><circle cx="${e + 1}" cy="-163" r="${eyes === 'wide' ? 4.3 : 5.2}" fill="${ec}" stroke="none"/><circle cx="${e + 1}" cy="-163" r="2.600" fill="${K}" stroke="none"/><circle cx="${e + 3}" cy="-166" r="1.800" fill="#fff" stroke="none"/><path d="M${e - 8}-${eyes === 'wide' ? 168.5 : 167}q8-9 16 0" fill="none" stroke-width="3"/>`).join('');
    const mo = { smile: '<path d="M-8-146q8 6 16 0" fill="none"/>', grin: '<path d="M-9-148q9 3 18 0-2 9-9 9t-9-9z" fill="#fff"/>', oh: '<ellipse cy="-144" rx="5" ry="6" fill="#8c2f39"/>', talk: '<path d="M-6-147q6-2 12 0-1 7-6 7t-6-7z" fill="#8c2f39"/>' }[mouth || 'smile'], br = eyes === 'wide' ? -4 : 0;
    return wrap(`<g transform="scale(.74) translate(0 134)" ${STR}><g stroke-width="2">${bk}<circle cx="-28" cy="-162" r="5" fill="${sk}"/><circle cx="28" cy="-162" r="5" fill="${sk}"/><path d="M-29-172Q-29-200 0-200T29-172Q30-150 16-139Q0-131-16-139Q-30-150-29-172z" fill="${lg(sk, sh(sk, .9))}"/><g fill="#ff7f7f" opacity=".22" stroke="none"><circle cx="-19" cy="-151" r="5"/><circle cx="19" cy="-151" r="5"/></g>${ey}<path d="M-20 ${-179 + br}q8-5 14-1M6 ${-180 + br}q6-4 14 1" fill="none" stroke="${sh(hc, .7)}" stroke-width="2.800"/><path d="M-1-155q3 2 0 3" fill="none" stroke="${sh(sk, .72)}"/>${mo}${beard ? x : ''}${fr}${beard ? '' : x}</g></g>`, -41, -74, 82, 94);
  },
  headBack(look) {
    const { l, hc, sk, tint } = lookOf(look), bald = l.hair === 'bald', f = bald ? sk : 'H', tail = { pony: '<path d="M-5-186q-10 22-3 50 5 6 10-2 6-26-1-48z" fill="H"/><circle cy="-187" r="4.500" fill="#ff8fb8"/>', long: '<path d="M-31-172q-4 34-8 52 10 9 20 5h38q10 4 20-5-4-18-8-52z" fill="H"/><path d="M-12-130v-22M4-128v-28M17-132v-18" fill="none" stroke="L" stroke-width="2"/>', bun: '<circle cy="-212" r="13" fill="H"/>', curly: '<path d="M-34-140a10 10 0 0 1-4-20 12 12 0 0 1 4-22 14 14 0 0 1 16-18 16 16 0 0 1 26-5 15 15 0 0 1 22 12 13 13 0 0 1 8 20 11 11 0 0 1 2 22 9 9 0 0 1-6 11z" fill="H"/>', spiky: '<path d="M-31-164l-8-16 11 0-5-18 15 5 1-16 15 9 9-15 8 15 14-8-1 17 13 0-8 27z" fill="H"/>' }[l.hair] || '';
    const cap = { cap: '<path d="M-32-172q0-34 32-34t32 34z" fill="T"/>', crown: XTRA.crown[1], bow: '<path d="M-14-198l14-8v16zM-14-198l-14-8v16z" fill="#ff5f8f"/><circle cx="-14" cy="-198" r="4" fill="#ff8fb8"/>' }[l.x] || '';
    return wrap(`<g transform="scale(.74) translate(0 134)" ${STR}><g stroke-width="2"><circle cx="-28" cy="-162" r="5" fill="${sk}"/><circle cx="28" cy="-162" r="5" fill="${sk}"/><path d="M-29-172Q-29-200 0-200T29-172Q30-150 16-139Q0-131-16-139Q-30-150-29-172z" fill="${sk}"/>${tint(`<path d="M-31-164q-5-41 31-41t31 41q-1 17-8 21-23 7-46 0-7-4-8-21z" fill="${f}"/>${bald ? '' : '<path d="M-14-194q14-7 27 2" fill="none" stroke="L" stroke-width="2.500"/>'}${tail}${cap}`)}</g></g>`, -41, -74, 82, 94);
  }
};
