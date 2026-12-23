import { famville, practice } from './net.js';
import { A, WALL, iso, order, wrap } from './iso.js';
import { ITEMS, SETS, WALLS, FLOORS, T, norm, colorOf, itemSprite, thumb, petSprite, chickenArt } from './items.js';
import { ROOMS, STREET, SHOPS, PROJECTS, doorX, roomSprite, streetSprite, projectSprite, boxSprite } from './place.js';
import * as Man from './people.js';
const $ = id => document.getElementById(id), cv = $('stage'); let cx = cv.getContext('2d');
const el = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k === 'on' ? e.addEventListener('click', p[k]) : k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c.flat().filter(x => x != null)); return e; };
const pic = (svg, w, h) => { const s = el('span', { className: 'pic' }); s.innerHTML = svg; const v = s.firstChild; v.setAttribute('width', w); v.setAttribute('height', h); v.setAttribute('aria-hidden', 'true'); return s; };
const DAY = 864e5, ADMIN = '1ZbSEeGBkxa8zpsiviAHABrnXUT2', FIRST = 150, DAILY = 75, FULL = 3;
const START = { items: { a: { k: 'lumpy_0', x: 4, y: 0, r: 0 }, b: { k: 'window_0', x: 0, y: 5, r: 1 } }, wall: 'mint', floor: 'oak' }, STARTINV = { plant_0: 1, pic_0: 1, cake_0: 1 };

let net, me, members = {}, P = {}, L = {}, place, house = {}, homeData = {}, mine = {}, pranks = {}, funds = {}, unsub = [], W, H, dpr, zoom = 1, cam = { x: 0, y: 200 }, follow = true;
let deco = null, people = {}, petsAt = {}, sheetOpen = null, started = false, mute = false, lastT = 0, news0 = {}, floats = [];
try { mute = localStorage.getItem('famlife-mute') === '1'; } catch (e) {}
const owner = () => place.split('~')[0], rid = () => place.split('~')[1] || 'main', street = () => place === 'street', home = () => owner() === me, spec = () => street() ? STREET : ROOMS[rid()] || ROOMS.main;
const base = (u, r) => 'town/houses/' + u + (r === 'main' ? '' : '/rooms/' + r);

/* ---------- small helpers ---------- */
let toastT; function toast(t, ms = 3400) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); }
let ac; function beep(...n) { if (mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); let t = ac.currentTime + .01; for (const [f, d, f2, ty] of n) { if (f) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } t += d * .7; } } catch (e) {} }
const SND = { coin: () => beep([880, .1], [1320, .18]), put: () => beep([220, .09, 150]), squeak: () => beep([700, .12, 1500, 'sawtooth'], [1400, .2, 600, 'sawtooth']), pop: () => beep([520, .07, 760]), no: () => beep([240, .16, 160]), win: () => beep([523, .14], [659, .14], [784, .14], [1047, .34]), pet: () => beep([620, .1, 900], [820, .14, 1100]) };
const TUNES = { 1: [523, 659, 784, 659, 880, 784, 659, 523, 587, 698, 880, 698, 784], 2: [659, 523, 587, 392, 0, 392, 587, 659, 523], 3: [392, 523, 659, 784, 659, 523, 440, 587, 698, 880, 784, 659, 523] };
const fail = e => { console.error('save', e); toast(/permission/i.test(String(e && (e.code || e.message))) ? 'Famville refused that. The rules may need a look.' : "That didn't save. Check your internet."); };
const mineP = () => P[me] || {}, coins = () => mineP().coins || 0, nameOf = u => members[u] || 'Someone', poss = n => n + "'s";
const online = u => !!(L[u] && L[u].on && L[u].room);
const saveMe = o => net.update('town/players/' + me, o).catch(fail);
const setLive = o => net.update('town/live/' + me, { on: true, at: net.stamp(), ...o }).catch(fail);
const count = k => (mineP().inv || {})[k] || 0;
function inv(k, d) { const i = { ...(mineP().inv || {}) }; i[k] = Math.max(0, (i[k] || 0) + d); if (!i[k]) delete i[k]; return i; }
const today = () => Math.floor((net.now() - new Date().getTimezoneOffset() * 6e4) / DAY);
const uid = () => net.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function party() { if (calm.matches) return; const b = el('div', { className: 'party' }); for (let i = 0; i < 46; i++) { const s = el('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${['#ff8fb8', '#ffd05c', '#7fcfe8', '#8fdb9b', '#b79af0'][i % 5]};animation-delay:${Math.random() * .5}s;--r:${Math.random() * 900 - 450}deg;--x:${Math.random() * 120 - 60}px`; b.append(s); } document.body.append(b); setTimeout(() => b.remove(), 3200); }

/* ---------- prices, deals and wishes ---------- */
const sellable = Object.keys(ITEMS).filter(id => !ITEMS[id].hide);
function deals() { let s = today() * 7919 % 2147483647 + 1; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647, a = sellable.filter(id => ITEMS[id].p >= 80), o = []; for (let i = 0; i < 5; i++) rn(); while (o.length < 4) { const id = a[Math.floor(rn() * a.length)]; if (!o.some(k => k.startsWith(id + '_'))) o.push(id + '_' + Math.floor(rn() * ITEMS[id].cols.length)); } return o; }
const cost = k => { const p = T(k).p; return deals().some(d => d.split('_')[0] === k.split('_')[0]) ? Math.round(p * .75 / 5) * 5 : p; };
/* a wish is an item key, or room:bed */
function wishInfo(w) { if (!w) return null; if (w.startsWith('room:')) { const r = ROOMS[w.slice(5)]; return r && r.p && !(mineP().own || {})['room_' + w.slice(5)] ? { n: r.n, p: r.p, go: roomsShop } : null; } const k = norm(w); return k ? { n: T(k).n, p: cost(k), k, go: () => itemSheet(k) } : null; }
function setWish(w) { saveMe({ wish: w }); toast(`Saving up for: ${wishInfo(w).n}`); SND.pop(); }

/* ---------- sprites ---------- */
let cache = new Map();
function sprite(key, make, cap = 3) { let s = cache.get(key); if (s) return s; const o = make(); s = { x: o.x, y: o.y, w: o.w, h: o.h, c: null }; cache.set(key, s); const S = Math.min(cap, zoom * dpr), im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = Math.ceil(o.w * S); c.height = Math.ceil(o.h * S); c.getContext('2d', { willReadFrequently: cap === 3 }).drawImage(im, 0, 0, c.width, c.height); s.S = S; s.c = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg); return s; }
const itemSpr = (k, r) => sprite('i' + k + r, () => itemSprite(k, r)), lookKey = l => JSON.stringify(l || 0), manSpr = (l, f) => sprite('p' + f + lookKey(l), () => Man.personArt(l, f));
const PR = { chicken: { n: 'Rubber chicken', p: 15, keep: 'chicken_0', art: () => wrap(chickenArt(.5), -20, -44, 40, 56) }, slime: { n: 'Sour slime', p: 10, art: () => wrap('<path d="M-26 2q-6-9 6-11 4-8 14-5 12-6 18 3 14 0 12 9 2 8-14 8-6 6-16 2-16 3-20-6z" fill="#a6e04a" stroke="#4f7a1a" stroke-width="1.500"/><g fill="#e2ffb0"><circle cx="-8" cy="-4" r="4"/><circle cx="8" cy="-1" r="3"/><circle cx="1" cy="-9" r="2.500"/></g>', -34, -22, 68, 36) }, balloons: { n: 'Balloon bunch', p: 10, art: () => wrap('<g stroke="#33241f"><path d="M0 2q-4-20-13-34M0 2q0-24 1-44M0 2q4-20 14-32" fill="none"/><ellipse cx="-14" cy="-44" rx="10" ry="12" fill="#ff8fb8"/><ellipse cx="14" cy="-42" rx="10" ry="12" fill="#7fcfe8"/><ellipse cx="1" cy="-54" rx="11" ry="13" fill="#ffd05c"/><path d="M-18-50l3-3M10-48l3-3M-3-61l3-3" stroke="#fff" stroke-width="2.500"/></g>', -30, -72, 60, 80) } };
function blit(s, x, y, flip) { if (!s.c) return; if (flip) { cx.save(); cx.translate(x, y); cx.scale(-1, 1); cx.drawImage(s.c, s.x, s.y, s.w, s.h); cx.restore(); } else cx.drawImage(s.c, x + s.x, y + s.y, s.w, s.h); }
function hit(d, wx, wy) { const s = d.s, u = (d.flip ? -(wx - d.o[0]) : wx - d.o[0]) - s.x, v = wy - d.o[1] - s.y; if (!s.c || u < 0 || v < 0 || u >= s.w || v >= s.h) return false; try { return s.c.getContext('2d').getImageData(u * s.S, v * s.S, 1, 1).data[3] > 90; } catch (e) { return true; } }

/* ---------- room geometry ---------- */
const kind = it => T(it.k).kind;
const size = it => { const t = T(it.k); return kind(it) === 'wall' ? (it.r % 2 ? [0, t.w] : [t.w, 0]) : it.r % 2 ? [t.d, t.w] : [t.w, t.d]; };
const org = it => { const t = T(it.k); if (t.kind !== 'wall') return iso(it.x, it.y); return it.r % 2 ? [-(it.y + t.w) * A, it.y * A / 2 - t.z] : iso(it.x, 0, t.z); };
let listOf = null, listC = [];
const list = () => { if (listOf !== house.items) { listOf = house.items; listC = Object.entries(house.items || {}).map(([id, i]) => i && ({ ...i, id, k: norm(i.k), r: i.r || 0 })).filter(i => i && i.k && !T(i.k).pet); } return listC; };
const under = it => { if (!T(it.k).small) return null; const mx = it.x + .25, my = it.y + .25; return list().find(o => o.id !== it.id && T(o.k).top && !kind(o) && mx > o.x + .1 && my > o.y + .1 && mx < o.x + size(o)[0] - .1 && my < o.y + size(o)[1] - .1) || null; };
const lap = (a, b, e = .02) => { const [aw, ad] = size(a), [bw, bd] = size(b); return a.x < b.x + bw - e && b.x < a.x + aw - e && a.y < b.y + bd - e && b.y < a.y + ad - e; };
function fits(it, skip = []) {
  const [w, d] = size(it), k = kind(it), S = spec(), o = list().filter(o => o.id !== it.id && !skip.includes(o.id));
  if (it.x < 0 || it.y < 0 || it.x + w > S.W || it.y + d > S.D) return false;
  if (k === 'wall') { if (S.out || (!(it.r % 2) && it.x < 2.3)) return false; const z = T(it.k).z, h = T(it.k).h; return !o.some(q => kind(q) === 'wall' && q.r % 2 === it.r % 2 && z < T(q.k).z + T(q.k).h && T(q.k).z < z + h && (it.r % 2 ? it.y < q.y + size(q)[1] - .02 && q.y < it.y + d - .02 : it.x < q.x + size(q)[0] - .02 && q.x < it.x + w - .02)); }
  if (k !== 'rug' && it.x < 2.5 && it.y < 1.5) return false;
  if (k === 'rug') return !o.some(q => kind(q) === 'rug' && lap(it, q));
  const on = under(it); if (on) return !o.some(q => T(q.k).small && lap(it, q) && (under(q) || {}).id === on.id);
  return !o.some(q => !kind(q) && !(T(q.k).small && under(q)) && lap(it, q));
}
function blocked() { const b = new Set(), put = (x, y, w, d) => { for (let i = Math.floor(x + .34); i < x + w - .34; i++) for (let j = Math.floor(y + .34); j < y + d - .34; j++) b.add(i + ',' + j); }; if (street()) for (const p of Object.values(PROJECTS)) put(p.x, p.y, p.w, p.d); else for (const it of list()) if (!kind(it) && !T(it.k).small) put(it.x, it.y, ...size(it)); return b; }
function route(from, to) {
  const S = spec(), b = blocked(), lim = (v, m) => Math.max(0, Math.min(m - 1, Math.floor(v))), s = [lim(from.x, S.W), lim(from.y, S.D)], g = [lim(to.x, S.W), lim(to.y, S.D)], seen = new Map([[s + '', null]]), q = [s]; let best = s, bd = 1e9;
  while (q.length) { const c = q.shift(), d = Math.hypot(c[0] - g[0], c[1] - g[1]); if (d < bd && !b.has(c + '')) { bd = d; best = c; } if (!d) break;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [c[0] + i, c[1] + j], k = n + ''; if (n[0] < 0 || n[1] < 0 || n[0] >= S.W || n[1] >= S.D || seen.has(k) || b.has(k) || (i && j && (b.has([c[0] + i, c[1]] + '') || b.has([c[0], c[1] + j] + '')))) continue; seen.set(k, c); q.push(n); } }
  const path = []; for (let c = best; c && c + '' !== s + ''; c = seen.get(c + '')) path.unshift({ x: c[0] + .5, y: c[1] + .5 }); return path;
}
function seatPos(it, i) { const t = T(it.k), s = t.seats[i] || t.seats[0], [a, b] = [s[0], s[1]], q = [[a, b], [b, a], [t.w - a, t.d - b], [t.d - b, t.w - a]][it.r % 4]; return { x: it.x + q[0], y: it.y + q[1], z: s[2] }; }

/* ---------- people and pets ---------- */
function person(u) { return people[u] = people[u] || { x: 1.5, y: 1.5, path: [], flip: false, frame: 'st', born: performance.now() }; }
function goTo(q, t) { q.sit = null; q.path = route(q, t); }
function syncPeople() {
  for (const u in people) if (u !== me && !(online(u) && L[u].room === place)) delete people[u];
  for (const u in L) {
    if (u === me || !members[u] || !online(u) || L[u].room !== place) continue; const l = L[u], fresh = !people[u], q = person(u), key = [l.x, l.y, l.sit ? l.sit.i + l.sit.s : ''] + '';
    if (fresh) { q.x = l.x || 1.5; q.y = l.y || 1.5; q.key = key; q.say0 = l.say && l.say.id; q.act0 = l.act && l.act.id; q.sit = l.sit || null; if (l.say && net.now() - l.say.t < 7000) q.say0 = 0; }
    if (key !== q.key) { q.key = key; q.want = l.sit || null; goTo(q, { x: l.x, y: l.y }); if (!q.path.length && q.want) { q.sit = q.want; q.want = null; } }
    if (l.say && l.say.id !== q.say0) { q.say0 = l.say.id; q.say = String(l.say.m).slice(0, 90); q.sayT = performance.now(); SND.pop(); }
    if (l.act && l.act.id !== q.act0) { q.act0 = l.act.id; q.act = l.act.k; q.actT = performance.now(); }
  }
}
function stride(q, m) { while (m > 0 && q.path.length) { const g = q.path[0], dx = g.x - q.x, dy = g.y - q.y, d = Math.hypot(dx, dy); if (Math.abs(dx - dy) > .05) q.flip = dx - dy < 0; if (d <= m) { q.x = g.x; q.y = g.y; q.path.shift(); m -= d; } else { q.x += dx / d * m; q.y += dy / d * m; m = 0; } } }
const petList = () => street() || rid() !== 'main' ? [] : Object.entries(homeData.pets || {}).map(([id, p]) => p && norm(p.k) && T(p.k).pet && { id, k: norm(p.k), n: p.n }).filter(Boolean);
function step(dt, t) {
  for (const u in people) { const q = people[u]; if (q.path.length) { stride(q, 3.7 * dt); if (!q.path.length) { if (q.want) { q.sit = q.want; q.want = null; } if (q.then) { const f = q.then; q.then = null; f(); } } }
    if (q.sit) { const it = list().find(i => i.id === q.sit.i); if (!it || !T(it.k).seats) { q.sit = null; if (u === me) setLive({ sit: null }); } }
    const act = q.act && t - q.actT < 2600 ? q.act : null; q.hop = 0; q.frame = q.sit ? 'sit' : q.path.length ? (Math.floor(t / 140) % 2 ? 'w1' : 'w2') : (t + q.born * 7) % 3900 < 130 ? 'blink' : 'st';
    if (act && !q.path.length && !q.sit) { if (act === 'wave') q.frame = Math.floor(t / 220) % 2 ? 'up' : 'st'; if (act === 'jump') { q.frame = 'jump'; q.hop = Math.abs(Math.sin(t / 130)) * 16; } if (act === 'dance') { q.frame = ['up', 'w1', 'jump', 'w2'][Math.floor(t / 240) % 4]; q.flip = Math.floor(t / 480) % 2 === 1; q.hop = Math.abs(Math.sin(t / 120)) * 5; } if (act === 'gasp') q.frame = 'oh'; } }
  const ps = petList(); for (const id in petsAt) if (!ps.some(p => p.id === id)) delete petsAt[id];
  for (const p of ps) { const q = petsAt[p.id] = petsAt[p.id] || { x: 3 + Math.random() * 6, y: 3 + Math.random() * 6, path: [], next: t + Math.random() * 3000 }; if (q.path.length) { stride(q, 1.7 * dt); if (!q.path.length) q.next = t + 1500 + Math.random() * 6000; } else if (t > q.next && !deco) { const pal = Object.values(people)[0]; q.path = route(q, Math.random() < .35 && pal ? { x: pal.x + 1, y: pal.y } : { x: Math.random() * 12, y: Math.random() * 12 }); q.next = t + 2500; } q.o = q.path.length ? Math.floor(t / 160) % 2 : 0; }
}
function walkTo(x, y, sit, then) { const q = person(me); q.want = sit || null; q.then = then || null; goTo(q, { x, y }); if (!q.path.length) { if (sit) { q.sit = sit; q.want = null; } if (then) { q.then = null; then(); } } const e = q.path.length ? q.path[q.path.length - 1] : q; follow = true; setLive({ room: place, x: e.x, y: e.y, sit: sit || null }); }
const act = k => { const q = person(me); q.act = k; q.actT = performance.now(); setLive({ room: place, act: { k, id: net.now() } }); };
function say(m) { m = m.trim().slice(0, 90); if (!m) return; const q = person(me); q.say = m; q.sayT = performance.now(); setLive({ room: place, say: { m, t: net.now(), id: net.now() } }); }
const hearts = (x, y, n = 3) => { for (let i = 0; i < n; i++) floats.push({ x: x + (Math.random() - .5) * 26, y: y - i * 9, t: performance.now() + i * 120 }); };

/* ---------- drawing ---------- */
function resize() { const r = cv.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2.5, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const z = W > H ? Math.max(.66, Math.min(1.25, H / 430)) : Math.max(.74, Math.min(1.2, H / 640)); if (Math.abs(z - zoom) > .01 || !cache.size) { zoom = z; cache = new Map(); } }
let drawn = [];
function scene(t, plain) {
  const S = spec(); drawn = [];
  if (street()) blit(sprite('street', streetSprite, 1.7), 0, 0); else { const w = house.wall && WALLS[house.wall] ? house.wall : S.wall, f = house.floor && FLOORS[house.floor] ? house.floor : S.floor; blit(sprite('room' + rid() + w + f, () => roomSprite(ROOMS[rid()] ? rid() : 'main', w, f)), 0, 0); }
  const sel = deco && deco.sel, its = street() ? [] : list().filter(i => !(sel && sel.id === i.id)); if (sel) its.push(sel);
  const flat = i => { const d = { i, s: itemSpr(i.k, i.r), o: org(i) }; blit(d.s, ...d.o); drawn.push(d); };
  its.filter(i => kind(i) === 'rug').forEach(flat); its.filter(i => kind(i) === 'wall').forEach(flat);
  if (deco) { cx.strokeStyle = 'rgba(255,255,255,.22)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i <= S.W; i++) { cx.moveTo(...iso(i, 0)); cx.lineTo(...iso(i, S.D)); } for (let i = 0; i <= S.D; i++) { cx.moveTo(...iso(0, i)); cx.lineTo(...iso(S.W, i)); } cx.stroke(); if (sel && kind(sel) !== 'wall' && !under(sel)) { const [w, d] = size(sel); cx.fillStyle = fits(sel, deco.kids.map(k => k.id)) ? 'rgba(110,230,140,.55)' : 'rgba(255,90,90,.6)'; cx.beginPath(); cx.moveTo(...iso(sel.x, sel.y)); cx.lineTo(...iso(sel.x + w, sel.y)); cx.lineTo(...iso(sel.x + w, sel.y + d)); cx.lineTo(...iso(sel.x, sel.y + d)); cx.fill(); } }
  const sol = [], onTop = {}; for (const i of its) if (!kind(i)) { const u = under(i); if (u) { (onTop[u.id] = onTop[u.id] || []).push(i); continue; } const [w, d] = size(i); sol.push({ x0: i.x, y0: i.y, x1: i.x + w, y1: i.y + d, i }); }
  const dot = (x, y, r, o) => sol.push({ x0: x - r, y0: y - r, x1: x + r, y1: y + r, ...o });
  if (street()) for (const id in PROJECTS) { const p = PROJECTS[id]; sol.push({ x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.d, pj: id }); }
  if (!deco) { for (const id in pranks) { const p = pranks[id]; if (p.k !== 'heart' && (p.rm || 'main') === rid()) dot(p.x, p.y, .2, { pr: id }); } for (const u in people) if (!people[u].sit) dot(people[u].x, people[u].y, .22, { u }); for (const p of petList()) if (petsAt[p.id]) dot(petsAt[p.id].x, petsAt[p.id].y, .3, { pet: p }); if (!street() && rid() === 'main' && Object.keys((P[owner()] || {}).box || {}).length) sol.push({ x0: .05, y0: .4, x1: .85, y1: 1.3, box: 1 }); }
  const body = (u, x, y, z = 0) => { const p = people[u], o = iso(x, y, z + (p.hop || 0)), s = manSpr((P[u] || {}).look, p.frame); if (u === me && !p.sit && !plain) { const f = iso(x, y); cx.strokeStyle = 'rgba(255,226,150,.85)'; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(f[0], f[1], 21, 9, 0, 0, 7); cx.stroke(); } blit(s, ...o, p.flip); p.at = iso(x, y, z); drawn.push({ u, s, o, flip: p.flip }); };
  const simple = (o, s, c, flip) => { blit(s, ...c, flip); drawn.push({ ...o, s, o: c, flip }); };
  for (const o of order(sol)) {
    if (o.i) { const back = o.i.r > 1, sit = () => { if (!deco) for (const u in people) { const q = people[u]; if (q.sit && q.sit.i === o.i.id) { const c = seatPos(o.i, q.sit.s); body(u, c.x, c.y, c.z); } } }; if (back) sit(); flat(o.i); if (!back) sit(); for (const k of (onTop[o.i.id] || []).sort((a, b) => a.x + a.y - b.x - b.y)) { const c = iso(k.x, k.y, T(o.i.k).top); simple({ i: k }, itemSpr(k.k, k.r), c); } }
    else if (o.pr) simple({ pr: o.pr }, sprite('pr' + pranks[o.pr].k, PR[pranks[o.pr].k].art), iso(pranks[o.pr].x, pranks[o.pr].y));
    else if (o.pet) { const q = petsAt[o.pet.id]; simple({ pet: o.pet }, sprite('pet' + o.pet.k + (q.o || 0), () => petSprite(o.pet.k, q.o || 0)), iso(q.x, q.y), !q.flip); q.at = iso(q.x, q.y); }
    else if (o.pj) simple({ pj: o.pj }, sprite('pj' + o.pj + built(o.pj), () => projectSprite(o.pj, built(o.pj))), iso(o.x0, o.y0));
    else if (o.box) simple({ box: 1 }, sprite('box', boxSprite), iso(.05, .45));
    else body(o.u, people[o.u].x, people[o.u].y);
  }
}
function backdrop(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); if (street()) { g.addColorStop(0, '#74b262'); g.addColorStop(1, '#86c472'); } else { g.addColorStop(0, '#2a2140'); g.addColorStop(1, '#15111f'); } c.fillStyle = g; c.fillRect(0, 0, w, h); }
function drawAll(t) {
  const S = spec(); cx.setTransform(dpr, 0, 0, dpr, 0, 0); backdrop(cx, W, H);
  const q = people[me]; if (follow && q) { const [a, b] = iso(q.x, q.y); cam.x += (a - cam.x) * .09; cam.y += (b - 40 - cam.y) * .09; }
  const hw = W / 2 / zoom, hh = H / 2 / zoom, lim = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); if (street()) { cam.x = lim(cam.x, -S.D * A + hw * .6, S.W * A - hw * .5); cam.y = lim(cam.y, hh - 170, (S.W + S.D) * A / 2 - hh * .6); } else { cam.x = lim(cam.x, -S.D * A - 20 + hw, S.W * A + 20 - hw); cam.y = lim(cam.y, -WALL - 12 - 34 / zoom + hh, (S.W + S.D) * A / 2 + 24 - hh); }
  cx.save(); cx.translate(W / 2, H / 2); cx.scale(zoom, zoom); cx.translate(-cam.x, -cam.y); scene(t);
  floats = floats.filter(f => t - f.t < 1300); for (const f of floats) { const a = (t - f.t) / 1300; if (a < 0) continue; cx.globalAlpha = 1 - a; heart(f.x + Math.sin(a * 7) * 5, f.y - a * 46, 7); cx.globalAlpha = 1; } cx.restore();
  if (!deco) labels(t);
}
function heart(x, y, r) { cx.fillStyle = '#ff5f8f'; cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(x, y + r); cx.bezierCurveTo(x - r * 2, y - r * .4, x - r, y - r * 1.5, x, y - r * .4); cx.bezierCurveTo(x + r, y - r * 1.5, x + r * 2, y - r * .4, x, y + r); cx.fill(); cx.stroke(); }
function labels(t) {
  const sc = (p, dy) => [(p[0] - cam.x) * zoom + W / 2, (p[1] - cam.y) * zoom + H / 2 + dy]; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const tag = (n, p, c) => { cx.font = '800 12px Nunito, sans-serif'; const [x, y] = sc(p, 15), w = cx.measureText(n).width + 16; cx.fillStyle = c; rr(x - w / 2, y - 9, w, 18, 9); cx.fillStyle = '#fff'; cx.fillText(n, x, y + .5); };
  for (const p of petList()) if (petsAt[p.id] && petsAt[p.id].at && p.n) tag(p.n, petsAt[p.id].at, 'rgba(150,80,40,.85)');
  if (!street() && rid() === 'main') { const n = Object.keys((P[owner()] || {}).box || {}).length; if (n && home()) tag(n > 1 ? `${n} deliveries!` : 'Delivery!', iso(.45, 1), '#c43a72'); }
  if (street()) for (const id in PROJECTS) { const p = PROJECTS[id]; tag(built(id) ? p.n : `${p.n}: ${Math.floor(raised(id) / p.goal * 100)}%`, iso(p.x + p.w / 2, p.y + p.d), 'rgba(60,90,50,.9)'); }
  for (const u in people) if (people[u].at) tag(nameOf(u), people[u].at, 'rgba(30,22,44,.8)');
  for (const u in people) { const p = people[u]; if (!p.at || !p.say || t - p.sayT > 7000) continue; cx.font = '800 14px Nunito, sans-serif'; const ls = wrapText(p.say, 176), k = (P[u] || {}).look, w = Math.max(...ls.map(l => cx.measureText(l).width)) + 24, h = ls.length * 18 + 12; let [x, y] = sc(p.at, -(k && k.kid ? 78 : 90) * zoom - 8); const tx = x; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); y = Math.max(h + 8, y); cx.fillStyle = '#fffdf8'; cx.strokeStyle = '#4b3b66'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect ? cx.roundRect(x - w / 2, y - h, w, h, 13) : cx.rect(x - w / 2, y - h, w, h); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(tx - 6, y - 1.5); cx.lineTo(tx, y + 7); cx.lineTo(tx + 6, y - 1.5); cx.fill(); cx.stroke(); cx.fillRect(tx - 5, y - 4, 10, 3); cx.fillStyle = '#2b2140'; ls.forEach((l, i) => cx.fillText(l, x, y - h + 15.5 + i * 18)); }
}
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); cx.fill(); }
function wrapText(s, m) { const o = []; let l = ''; for (let w of s.split(' ')) { while (cx.measureText(w).width > m) { let n = w.length; while (n > 1 && cx.measureText(w.slice(0, n)).width > m) n--; if (l) { o.push(l); l = ''; } o.push(w.slice(0, n)); w = w.slice(n); } if (l && cx.measureText(l + ' ' + w).width > m) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) o.push(l); return o.slice(0, 5); }
function frame(t) { const dt = Math.min(.1, (t - lastT) / 1000); lastT = t; if (started && W) { step(dt, t); drawAll(t); } requestAnimationFrame(frame); }

/* ---------- touch ---------- */
const world = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - W / 2) / zoom + cam.x, (e.clientY - r.top - H / 2) / zoom + cam.y]; };
const tile = ([wx, wy]) => ({ x: (wx / A + wy / (A / 2)) / 2, y: (wy / (A / 2) - wx / A) / 2 });
let ptr = null; const snap = v => Math.round(v * 4) / 4, clamp = (v, m) => Math.max(0, Math.min(m, v));
cv.addEventListener('pointerdown', e => { if (!started || ptr) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} const w = world(e); ptr = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, w, moved: false }; hidePop();
  if (deco) { const top = [...drawn].reverse().find(d => d.i && hit(d, ...w)); if (top) { if (!deco.sel || deco.sel.id !== top.i.id) { drop(); pickUp({ ...top.i }); } const i = deco.sel, u = under(i), c = tile([w[0], w[1] + (u ? T(u.k).top : 0)]); ptr.drag = { dx: c.x - i.x, dy: c.y - i.y }; } } });
cv.addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; if (Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 8) ptr.moved = true; if (!ptr.moved) return; const w = world(e), S = spec();
  if (ptr.drag && deco && deco.sel) { const i = deco.sel, t = T(i.k), ox = i.x, oy = i.y; if (kind(i) === 'wall') { const right = w[0] > 0; i.r = right ? 0 : 1; if (right) { i.x = clamp(snap(w[0] / A - t.w / 2), S.W - t.w); i.y = 0; } else { i.y = clamp(snap(-w[0] / A - t.w / 2), S.D - t.w); i.x = 0; } }
    else { let c = tile(w), [sw, sd] = size(i); if (t.small) { const s = list().filter(o => T(o.k).top && !kind(o)).find(o => { const q = tile([w[0], w[1] + T(o.k).top]); return q.x > o.x && q.y > o.y && q.x < o.x + size(o)[0] && q.y < o.y + size(o)[1]; }); if (s) c = tile([w[0], w[1] + T(s.k).top]); i.x = clamp(snap(c.x - .25), S.W - sw); i.y = clamp(snap(c.y - .25), S.D - sd); } else { i.x = clamp(snap(c.x - ptr.drag.dx), S.W - sw); i.y = clamp(snap(c.y - ptr.drag.dy), S.D - sd); } }
    if (i.x !== ox || i.y !== oy) shiftKids(i.x - ox, i.y - oy); tools(); }
  else { follow = false; cam.x = ptr.cx - (e.clientX - ptr.sx) / zoom; cam.y = ptr.cy - (e.clientY - ptr.sy) / zoom; } });
const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const p = ptr; ptr = null; if (deco) { if (p.drag) { if (p.moved) settle(); } else if (!p.moved) drop(); return; } if (p.moved || e.type === 'pointercancel') return; tap(p.w, e); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function tap(w, e) {
  if (home() && !street() && rid() === 'main' && Object.keys(mineP().box || {}).length && Math.abs(w[0] + 18) < 32 && w[1] > -12 && w[1] < 62) return openBox();
  const rev = [...drawn].reverse(), mess = home() && rev.find(d => d.pr && hit(d, ...w)); if (mess) return grab(mess.pr, e);
  for (const d of rev) {
    if (!hit(d, ...w)) continue;
    if (d.u) return d.u === me ? movesPop(e) : personPop(d.u, e);
    if (d.pet) { const q = petsAt[d.pet.id]; hearts(q.at[0], q.at[1] - 44); SND.pet(); q.next = performance.now() + 2500; q.path = []; if (home()) petPop(d.pet, e); return; }
    if (d.box) return home() ? openBox() : toast(`${nameOf(owner())} has a delivery waiting!`);
    if (d.pr) return grab(d.pr, e); if (d.pj) return projectSheet(d.pj);
    if (kind(d.i) === 'rug') break; return itemTap(d.i, w, e);
  }
  if (street()) { const x = w[0] / A, z = w[0] / 2 - w[1], s = z > 0 && SHOPS.find(s => x > s.x && x < s.x + s.w && z < s.h); if (s) return walkTo(doorX(s), .5, null, () => SHOPGO[s.id]()); }
  else if (w[0] > 38 && w[0] < 82 && w[1] < w[0] / 2 && w[1] > w[0] / 2 - 90) return goSheet();
  const c = tile(w), S = spec(); if (c.x > -.4 && c.y > -.4 && c.x < S.W + .4 && c.y < S.D + .4) walkTo(clamp(c.x, S.W - .01), clamp(c.y, S.D - .01));
}
const lovers = id => Object.values(pranks).filter(p => p.k === 'heart' && p.i === id && (p.rm || 'main') === rid()).map(p => p.from);
function itemTap(i, w, e) {
  const t = T(i.k), sit = () => { const taken = Object.entries(people).filter(([u, q]) => u !== me && ((q.sit || q.want) || {}).i === i.id).map(([, q]) => (q.sit || q.want).s), free = t.seats.map((s, n) => n).filter(n => !taken.includes(n)); if (!free.length) return toast("Someone's already sitting there."); const c = tile(w), n = free.sort((a, b) => { const p = seatPos(i, a), q = seatPos(i, b); return Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y); })[0], s = seatPos(i, n); walkTo(s.x, s.y, { i: i.id, s: n }); };
  const lv = lovers(i.id); if (home() && t.seats && !lv.length) return sit(); const b = []; if (t.seats) b.push(['Sit', sit]); if (t.tune) b.push(['Play it', () => beep(...TUNES[t.tune].map(f => [f, .24])), 'good']); if (t.squeak) b.push(['Squeak', SND.squeak, 'good']);
  if (!home()) { if (!lv.includes(me)) b.push(['Love it', () => love(i), 'bad']); if (!t.hide) b.push(['Want one', () => itemSheet(i.k)]); } else b.push(['Move it', () => { decorate(true); if (deco) pickUp({ ...i }); }]);
  pop(e, t.n, b, lv.length ? `Loved by ${lv.map(u => u === me ? 'you' : nameOf(u)).join(', ')}` : '');
}
async function love(i) { try { await net.set(`town/pranks/${owner()}/h_${me}_${i.id}`, { from: me, k: 'heart', i: i.id, rm: rid(), at: net.stamp() }); const o = org(i); hearts(o[0], o[1] - 20, 4); SND.pet(); toast(`${nameOf(owner())} will see you love it.`); } catch (e) { fail(e); } }

/* ---------- pop-ups and sheets ---------- */
function hidePop() { $('pop').hidden = true; }
function pop(e, title, btns, note) { const p = $('pop'); p.replaceChildren(...[el('strong', { textContent: title }), note ? el('p', { textContent: note }) : null, el('div', { className: 'g2' }, ...btns.map(([t, f, c]) => el('button', { textContent: t, className: c || '', on: () => { hidePop(); f(); } })))].filter(Boolean)); p.hidden = false; const r = p.getBoundingClientRect(), b = $('game').getBoundingClientRect(); p.style.left = Math.max(8, Math.min(b.width - r.width - 8, e.clientX + 14)) + 'px'; p.style.top = Math.max(48, Math.min(b.height - r.height - 66, e.clientY - r.height / 2)) + 'px'; }
const MOVES = [['Wave', () => act('wave')], ['Dance', () => act('dance')], ['Jump', () => act('jump')], ['Gasp', () => act('gasp')], ['Photo', photo, 'good']];
function movesPop(e) { pop(e, 'Show off', MOVES); }
function personPop(u, e) { pop(e, nameOf(u), [['Wave', () => act('wave')], ['Dance', () => act('dance')], ['Give a gift', () => giftSheet(u), 'good'], u === owner() ? ['Leave a prank', prankSheet, 'bad'] : ['Their place', () => enter(u)]]); }
function petPop(p, e) { pop(e, p.n || T(p.k).n, [['Rename', () => namePet(p.id, p.k, p.n)], ['Cuddle', () => { const q = petsAt[p.id]; if (q) hearts(q.at[0], q.at[1] - 44, 5); SND.pet(); }, 'good']]); }
let closing = null;
function sheet(title, ...c) { hidePop(); if (closing) { const f = closing; closing = null; f(); } if (sheetOpen !== title) $('toast').classList.remove('on'); sheetOpen = title; $('sheetT').textContent = title; $('sheetB').replaceChildren(...c.flat().filter(Boolean)); $('sheet').hidden = false; $('sheetX').hidden = false; $('purse').textContent = coins().toLocaleString(); $('sheetB').scrollTop = 0; }
function closeSheet() { sheetOpen = null; $('sheet').hidden = true; if (closing) { const f = closing; closing = null; f(); } }
$('sheetX').onclick = closeSheet; $('sheet').addEventListener('click', e => { if (e.target === $('sheet') && !$('sheetX').hidden && !closing) closeSheet(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheetX').hidden) closeSheet(); });
const SPR = '<svg viewBox="0 0 22 22" stroke-width="4.500" stroke-linecap="round"><path d="M4 15l5 4" stroke="#4fb6ec"/><path d="M5 4l3 6" stroke="#ff6fa3"/><path d="M13 9l5-5" stroke="#f0a21e"/><path d="M14 17l5-3" stroke="#57b96a"/></svg>';
const price = (n, was) => el('span', { className: 'pr' }, pic(SPR, 15, 15), was && was !== n ? el('s', { textContent: was.toLocaleString() }) : null, n.toLocaleString());
const note = t => el('p', { className: 'note', textContent: t }), big = (t, on, c = '') => el('button', { className: 'big ' + c, on }, t);
const row = (head, a, b, btn, on, f) => el('article', { className: 'row' }, head, el('div', {}, el('h3', { textContent: a }), el('p', { textContent: b })), btn == null ? null : el('button', { className: 'buy', disabled: !on, on: f }, btn));
const meter = (n, of) => { const b = el('i'); b.style.width = Math.min(100, n / of * 100) + '%'; return el('span', { className: 'meter' }, b); };

/* ---------- shop ---------- */
let shopTab = 'deals';
const card = (k, f) => { const p = cost(k), n = Object.entries(mineP().inv || {}).reduce((a, [q, c]) => a + (q.split('_')[0] === k.split('_')[0] ? c : 0), 0); return el('button', { className: 'card', on: f || (() => itemSheet(k)), 'aria-label': `${T(k).n}, ${p}` }, pic(thumb(k), 104, 74), el('h3', { textContent: T(k).n }), el('small', { textContent: n ? `${n} in storage` : T(k).cols.length > 1 ? `${T(k).cols.length} colors` : ' ' }), el('span', { className: 'buy' + (coins() < p ? ' far' : '') }, price(p, T(k).p))); };
function shopSheet(tab) {
  if (tab) shopTab = tab; const tabs = el('div', { className: 'tabs scroll' }, ...[['deals', "Today's deals"], ...Object.entries(SETS), ['paint', 'Walls & floors'], ['rooms', 'Rooms']].map(([k, n]) => el('button', { textContent: n, className: k === shopTab ? 'on' : '', on: () => shopSheet(k) })));
  const g = el('div', { className: 'cards' });
  if (shopTab === 'deals') g.append(...deals().map(k => card(k))); else if (shopTab === 'paint') paintCards(g); else if (shopTab === 'rooms') return sheet('Shop', tabs, roomRows()); else g.append(...sellable.filter(id => ITEMS[id].set === shopTab).map(id => card(id + '_0')));
  sheet('Shop', tabs, shopTab === 'deals' ? note('A quarter off, today only. Everything here comes back to the regular shelves tomorrow.') : null, g); const on = tabs.querySelector('.on'); if (on) tabs.scrollLeft = on.offsetLeft - 60;
}
const roomsShop = () => shopSheet('rooms');
function roomRows() { const own = mineP().own || {}; return Object.entries(ROOMS).filter(([, r]) => r.p).map(([id, r]) => { const has = own['room_' + id], w = mineP().wish === 'room:' + id; return el('article', { className: 'row' }, el('div', {}, el('h3', { textContent: r.n }), el('p', { textContent: r.d }), has ? null : meter(coins(), r.p)), has ? el('button', { className: 'buy', textContent: 'Go in', on: () => { closeSheet(); enter(me, id); } }) : coins() >= r.p ? el('button', { className: 'buy', on: () => { if (coins() < r.p) return; saveMe({ coins: coins() - r.p, ['own/room_' + id]: true, ...(w ? { wish: null } : {}), news: { id: uid(), m: `just added a ${r.n.toLowerCase()}!`, t: net.now() } }); closeSheet(); party(); SND.win(); toast(`Your ${r.n.toLowerCase()} is ready!`); setTimeout(() => enter(me, id), 900); } }, price(r.p)) : el('button', { className: 'buy' + (w ? '' : ' far'), disabled: w, on: () => { setWish('room:' + id); shopSheet('rooms'); } }, w ? 'Saving up' : el('span', {}, 'Save up', el('br'), price(r.p)))); }); }
function paintCards(g) {
  const own = mineP().own || {}, r = !street() && home() ? rid() : 'main', cur = r === 'main' ? mine : (mine.rooms || {})[r] || {}, S = ROOMS[r];
  for (const [set, key] of [[WALLS, 'wall'], [FLOORS, 'floor']]) for (const k in set) { const [n, p, col] = set[k], id = key + '_' + k, has = !p || own[id], used = (cur[key] || S[key]) === k, sw = el('span', { className: 'sw' }); sw.style.background = col; g.append(el('article', { className: 'card' }, sw, el('h3', { textContent: n }), el('small', { textContent: key === 'wall' ? 'Walls' : 'Floor' }), el('button', { className: 'buy', disabled: used || (!has && coins() < p), on: () => { if (!has) { if (coins() < p) return; saveMe({ coins: coins() - p, ['own/' + id]: true }); SND.coin(); } net.update(base(me, r), { [key]: k }).catch(fail); toast(`${n} is up in your ${S.n.toLowerCase()}.`); setTimeout(() => sheetOpen === 'Shop' && shopSheet(), 90); } }, used ? 'In use' : has ? 'Use it' : price(p)))); }
}
function itemSheet(k) {
  const t = T(k), id = k.split('_')[0], p = cost(k), w = mineP().wish, saving = w && w.split('_')[0] === id, sw = t.cols.length > 1 ? el('div', { className: 'sws', role: 'group', 'aria-label': 'Color' }, ...t.cols.map((c, i) => { const b = el('button', { className: k === id + '_' + i ? 'on' : '', 'aria-label': 'Color ' + (i + 1), on: () => itemSheet(id + '_' + i) }); b.style.background = c; return b; })) : null;
  sheet(t.n, el('div', { className: 'maker' }, el('div', { className: 'prev' }, pic(thumb(k), 164, 170)), el('div', { className: 'mk2' }, el('p', { className: 'note', textContent: `${SETS[t.set]}. ${t.pet ? 'Wanders around your living room.' : t.seats ? `Seats ${t.seats.length}.` : t.small ? 'Fits on tables and shelves.' : t.top ? 'Little things can sit on top.' : t.kind === 'wall' ? 'Hangs on the wall.' : t.kind === 'rug' ? 'Goes under your furniture.' : t.tune ? 'You can play it.' : 'Takes up ' + t.w + ' by ' + t.d + ' tiles.'}${count(k) ? ` You have ${count(k)} in storage.` : ''}` }), sw, coins() >= p ? null : el('div', {}, el('p', { textContent: `${(p - coins()).toLocaleString()} more to go` }), meter(coins(), p)), big([price(p, t.p), coins() >= p ? ' Buy it' : ''], () => buy(k), coins() < p ? 'off' : ''), saving ? big('Stop saving for this', () => { saveMe({ wish: null }); setTimeout(() => itemSheet(k), 60); }, 'plain') : big('Save up for this', () => { setWish(k); setTimeout(() => itemSheet(k), 60); }, 'plain'), big('Back to the shop', () => shopSheet(shopTab), 'plain'))));
}
function buy(k) {
  const t = T(k), p = cost(k); if (coins() < p) { SND.no(); return toast(`You need ${(p - coins()).toLocaleString()} more. Tap Save up to track it.`); }
  const w = (mineP().wish || '').split('_')[0] === k.split('_')[0], o = { coins: coins() - p, ...(w ? { wish: null } : {}) };
  if (p >= 300 || t.pet || w) { o['box/' + uid()] = k; o.news = { id: uid(), m: `just bought ${/^[aeiou]/i.test(t.n) ? 'an' : 'a'} ${t.n.toLowerCase()}!`, t: net.now() }; saveMe(o); SND.win(); closeSheet(); if (w) party(); toast(home() && rid() === 'main' ? 'A box just landed by your front door!' : 'A box is waiting by your front door at home!'); }
  else { o.inv = inv(k, 1); saveMe(o); SND.coin(); toast(`${t.n} is in your storage. Tap Decorate to place it.`); setTimeout(() => itemSheet(k), 70); }
}
let claiming = new Set();
function openBox() {
  const [id, raw] = Object.entries(mineP().box || {})[0] || [], k = raw && norm(raw); if (!id) return; if (!k) return saveMe({ ['box/' + id]: null });
  const b = el('button', { className: 'gift', 'aria-label': 'Open the box' }, pic(boxSprite().svg, 170, 190)), t = T(k); b.onclick = () => { if (claiming.has(id)) return; claiming.add(id); b.classList.add('shake'); beep([200, .1], [260, .1], [320, .1], [400, .1]); setTimeout(() => { SND.win(); party();
    if (t.pet) { saveMe({ ['box/' + id]: null }); const pid = 'p' + uid(); net.set(`town/houses/${me}/pets/${pid}`, { k, n: '' }).catch(fail); return namePet(pid, k, ''); }
    saveMe({ ['box/' + id]: null, inv: inv(k, 1) }); sheet(t.n + '!', el('div', { className: 'reveal' }, pic(thumb(k), 230, 190)), big('Place it now', () => { closeSheet(); if (!home() || street()) enter(me); decorate(true); setTimeout(() => deco && count(k) && fromTray(k), 120); }), big('Keep it in storage', closeSheet, 'plain')); }, 850); };
  sheet('Special delivery', el('div', { className: 'reveal' }, b), note('Tap the box to open it.'));
}
function namePet(pid, k, cur) { const i = el('input', { maxLength: 16, value: cur || '', 'aria-label': 'Name', placeholder: 'Give it a name' }), done = () => { net.set(`town/houses/${me}/pets/${pid}`, { k, n: i.value.trim().slice(0, 16) }).catch(fail); closeSheet(); SND.pet(); }; sheet(cur ? 'Rename' : `Meet your ${T(k).n.toLowerCase()}!`, el('div', { className: 'reveal' }, pic(petSprite(k, 0).svg, 190, 174)), i, big('Welcome home', done)); }

/* ---------- jobs ---------- */
const palsOn = () => Object.keys(L).filter(u => u !== me && members[u] && online(u)).length, shiftsLeft = () => { const j = mineP().job || {}; return j.d === today() ? Math.max(0, FULL - j.n) : FULL; };
const payFor = raw => Math.max(1, Math.round(raw * (shiftsLeft() ? 1 : .1) * (1 + .25 * palsOn())));
function jobsSheet() {
  const l = shiftsLeft(), ready = mineP().day !== today(), n = palsOn();
  sheet('Jobs', note(l ? `${l} full-pay ${l === 1 ? 'shift' : 'shifts'} left today. ${n ? `Family bonus: +${n * 25}% right now.` : 'Pay goes up 25% for each family member who is on.'}` : 'All 3 full-pay shifts are done for today. You can keep playing for a little overtime.'),
    row(pic(candy(0), 46, 46), 'Candy Factory', 'Sort the candy before time runs out.', 'Clock in', true, factory), row(pic(thumb('cake_0'), 50, 50), 'Cupcake Café', 'Remember the order, then serve it.', 'Clock in', true, cafe),
    row(pic(boxSprite().svg, 44, 50), 'Daily treat', ready ? 'Just for dropping by.' : 'Come back tomorrow for another.', ready ? price(DAILY) : 'Collected', ready, () => { if (mineP().day === today()) return; saveMe({ coins: coins() + DAILY, day: today() }); SND.coin(); toast(`Daily treat: ${DAILY} Sprinkles!`); closeSheet(); }), note('These are practice Sprinkles until FamLife is connected to Sweet Swap.'));
}
const CANDY = [['#ff8fb8', '<circle r="15"/>'], ['#5bc0e0', '<rect x="-14" y="-14" width="28" height="28" rx="5"/>'], ['#ffc83c', '<path d="M0-18l5 12 13 1-10 8 3 13L0 9l-11 7 3-13-10-8 13-1z"/>'], ['#7ed492', '<path d="M0-18L17 13h-34z"/>']];
const candy = i => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 48 48"><g fill="${CANDY[i][0]}" stroke="#33241f" stroke-width="2.500" stroke-linejoin="round">${CANDY[i][1]}</g><path d="M-6-5q3-5 8-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function finish(name, raw, line, again) { const p = payFor(raw), j = mineP().job || {}, w = wishInfo(mineP().wish), c = coins() + p; saveMe({ coins: c, job: { d: today(), n: (j.d === today() ? j.n : 0) + 1 } }); SND.win(); sheet('Shift done!', el('div', { className: 'paid' }, price(p)), note(line), w ? el('div', {}, el('p', { textContent: c >= w.p ? `You can get your ${w.n.toLowerCase()} now!` : `${w.n}: ${c.toLocaleString()} of ${w.p.toLocaleString()}` }), meter(c, w.p)) : null, w && c >= w.p ? big('Go get it', () => w.go()) : null, big('Another shift', again, w && c >= w.p ? 'plain' : ''), big('Done', closeSheet, 'plain')); }
function factory() {
  let score = 0, end = performance.now() + 30000, cur = 0, stop = false; const now = el('div', { className: 'candy' }), left = el('b'), sc = el('b', { textContent: '0' }), bar = meter(1, 1), next = () => { let n; do n = Math.floor(Math.random() * 4); while (n === cur && Math.random() < .6); cur = n; now.replaceChildren(pic(candy(n), 104, 104)); };
  const bins = el('div', { className: 'bins' }, ...CANDY.map((c, i) => { const b = el('button', { 'aria-label': ['Round', 'Square', 'Star', 'Triangle'][i] + ' candy bin', on: () => { if (stop) return; if (i === cur) { score++; sc.textContent = score; SND.pop(); next(); } else { end -= 1500; SND.no(); now.classList.remove('shake'); void now.offsetWidth; now.classList.add('shake'); } } }, pic(candy(i), 48, 48)); b.style.background = CANDY[i][0] + '55'; return b; }));
  sheet('Candy Factory', el('div', { className: 'stat' }, el('span', {}, 'Sorted ', sc), el('span', {}, left, ' seconds')), bar, now, bins, note('Tap the bin that matches.')); next(); closing = () => { stop = true; };
  const tick = () => { if (stop) return; const l = end - performance.now(); left.textContent = Math.max(0, Math.ceil(l / 1000)); bar.firstChild.style.width = Math.max(0, l / 300) + '%'; if (l <= 0) { stop = true; closing = null; return finish('factory', Math.min(100, 10 + score * 3), `You sorted ${score} candies.${score >= 30 ? ' That is top pay!' : ''}`, factory); } requestAnimationFrame(tick); }; tick();
}
const MENU = ['#ff8fb8', '#5bc0e0', '#ffd05c', '#b79af0'].map(c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -32 48 48"><path d="M-12 12l-4-16h32l-4 16q-12 4-24 0z" fill="#8d5128" stroke="#33241f"/><path d="M-18-3q3-12 9-13 9-15 18 0 6 1 9 13-18 8-36 0z" fill="${c}" stroke="#33241f"/><circle cy="-21" r="4" fill="#d94f52" stroke="#33241f"/></svg>`).concat(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -32 48 48"><path d="M-9-8h18l-3 20h-12z" fill="#ffd9e6" stroke="#33241f"/><path d="M-11-8q0-12 11-12t11 12z" fill="#fff" stroke="#33241f"/><path d="M3-18l6-11" stroke="#d94f52" stroke-width="3"/><circle cx="-2" cy="-21" r="3" fill="#d94f52"/></svg>', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -32 48 48"><circle cy="-8" r="16" fill="#c98850" stroke="#33241f"/><circle cy="-8" r="13" fill="#6b3a2a"/><circle cy="-8" r="5" fill="#fff8ec" stroke="#33241f"/><path d="M-8-15l3 2M7-16l-2 3M9-5l-3-1M-9-3l3-1M-1-20l1 3" stroke="#ffd05c" stroke-width="2.500"/></svg>']);
const MN = ['Pink cupcake', 'Blue cupcake', 'Yellow cupcake', 'Purple cupcake', 'Milkshake', 'Donut'];
function cafe() {
  let round = 0, miss = 0, stop = false, T0; const looks = Object.keys(Man.HAIRS), who = () => Man.personArt({ hair: looks[Math.floor(Math.random() * looks.length)], hc: Math.floor(Math.random() * 9), skin: Math.floor(Math.random() * 6), eye: Math.floor(Math.random() * 5) }, 'st', true); closing = null;
  const head = el('div', { className: 'stat' }), cust = el('div', { className: 'cust' }), order_ = el('div', { className: 'order' }), menu = el('div', { className: 'bins six' }), msg = note('');
  const show = () => { if (stop) return; const n = Math.min(7, 2 + round), want = Array.from({ length: n }, () => Math.floor(Math.random() * 6)); let i = 0; head.replaceChildren(el('span', {}, 'Customer ', el('b', { textContent: round + 1 + ' of 6' })), el('span', { textContent: miss ? 'Last chance' : 'One mistake allowed' })); cust.replaceChildren(pic(who(), 74, 82)); order_.replaceChildren(...want.map(w => pic(MENU[w], 46, 46))); msg.textContent = 'Remember this order…'; menu.classList.add('wait');
    T0 = setTimeout(() => { if (stop) return; order_.replaceChildren(...want.map(() => el('span', { className: 'blank', textContent: '?' }))); msg.textContent = 'Now serve it in the same order.'; menu.classList.remove('wait');
      menu.replaceChildren(...MENU.map((m, k) => el('button', { 'aria-label': MN[k], on: () => { if (menu.classList.contains('wait')) return; if (k === want[i]) { order_.children[i].replaceWith(pic(m, 46, 46)); SND.pop(); if (++i === n) { menu.classList.add('wait'); round++; SND.coin(); msg.textContent = 'Perfect!'; T0 = setTimeout(round >= 6 ? over : show, 750); } } else { SND.no(); if (miss++) { menu.classList.add('wait'); order_.replaceChildren(...want.map(w => pic(MENU[w], 46, 46))); msg.textContent = 'That was the order. Nice try!'; T0 = setTimeout(over, 1500); } else msg.textContent = 'Oops, not that one. Try again.'; } } }, pic(m, 50, 50)))); }, 900 + n * 520); };
  const over = () => { if (stop) return; stop = true; closing = null; finish('cafe', Math.min(100, 10 + round * 15), `You served ${round} ${round === 1 ? 'customer' : 'customers'}.${round >= 6 ? ' A perfect shift!' : ''}`, cafe); };
  sheet('Cupcake Café', head, el('div', { className: 'counter' }, cust, order_), msg, menu); closing = () => { stop = true; clearTimeout(T0); }; menu.replaceChildren(...MENU.map((m, k) => el('button', { 'aria-label': MN[k] }, pic(m, 50, 50)))); show();
}
const SHOPGO = { shop: () => shopSheet(shopTab === 'pet' ? 'deals' : shopTab), pets: () => shopSheet('pet'), cafe: () => sheet('Cupcake Café', note(shiftsLeft() ? `${shiftsLeft()} full-pay shifts left today.` : 'Overtime pay only for the rest of today.'), big('Work a shift', cafe), big('Not now', closeSheet, 'plain')), work: () => sheet('Candy Factory', note(shiftsLeft() ? `${shiftsLeft()} full-pay shifts left today.` : 'Overtime pay only for the rest of today.'), big('Work a shift', factory), big('Not now', closeSheet, 'plain')) };

/* ---------- family projects ---------- */
const raised = id => Object.values(funds[id] || {}).reduce((a, n) => a + (Number(n) || 0), 0), built = id => raised(id) >= PROJECTS[id].goal;
function projectSheet(id) {
  const p = PROJECTS[id], r = raised(id), done = built(id), who = Object.entries(funds[id] || {}).filter(([u]) => members[u]).sort((a, b) => b[1] - a[1]);
  sheet(p.n, el('div', { className: 'reveal small' }, pic(projectSprite(id, true).svg, 200, 150)), note(done ? 'Built by the whole family. Nice work!' : p.say + ' Everyone can chip in.'), done ? null : el('div', {}, el('p', { textContent: `${r.toLocaleString()} of ${p.goal.toLocaleString()} Sprinkles` }), meter(r, p.goal)),
    done ? null : el('div', { className: 'tabs' }, ...[25, 100, 500].map(n => el('button', { disabled: coins() < n, on: async () => { const g = Math.min(n, p.goal - raised(id)); if (g <= 0 || coins() < g) return; try { await net.set(`town/projects/${id}/${me}`, ((funds[id] || {})[me] || 0) + g); await saveMe({ coins: coins() - g }); SND.coin(); setTimeout(() => sheetOpen === p.n && projectSheet(id), 90); } catch (e) { fail(e); } } }, 'Give ', price(n)))),
    ...who.map(([u, n]) => row(pic(Man.personArt((P[u] || {}).look, 'st', true), 44, 48), nameOf(u), `Gave ${Number(n).toLocaleString()}`)));
}

/* ---------- places to go ---------- */
function family() { return Object.keys(members).sort((a, b) => (b === me) - (a === me) || online(b) - online(a) || nameOf(a).localeCompare(nameOf(b))); }
const roomsOf = u => ['main', ...Object.keys(ROOMS).filter(r => r !== 'main' && ((P[u] || {}).own || {})['room_' + r])];
const placeName = pl => pl === 'street' ? 'on Main Street' : (u => u === me ? 'at your place' : `at ${poss(nameOf(u))} place`)(pl.split('~')[0]);
function goSheet() {
  const go = (u, r) => () => { closeSheet(); enter(u, r); }, chips = (u, l) => el('div', { className: 'tabs' }, ...roomsOf(u).map(r => el('button', { textContent: ROOMS[r].n, className: place === u + (r === 'main' ? '' : '~' + r) ? 'on' : '', on: go(u, r) })), l);
  const n = Object.keys(L).filter(u => u !== me && members[u] && online(u) && L[u].room === 'street').length;
  sheet('Where to?', el('h3', { textContent: 'Your place' }), chips(me, roomsOf(me).length < 4 ? el('button', { className: 'dash', textContent: '+ Add a room', on: roomsShop }) : null),
    row(pic(projectSprite('fountain', true).svg, 58, 50), 'Main Street', n ? `${n} ${n === 1 ? 'person is' : 'people are'} there now.` : 'Shops, jobs and the family park.', street() ? 'Here' : 'Go', !street(), () => { closeSheet(); enter('street'); }),
    ...family().filter(u => u !== me).flatMap(u => [row(pic(Man.personArt((P[u] || {}).look, 'st', true), 50, 54), poss(nameOf(u)) + ' place', !P[u] ? "Hasn't moved in yet." : (online(u) ? `On now, ${L[u].room.split('~')[0] === u ? 'at home' : placeName(L[u].room)}.` : 'Out, but you can drop by.') + (P[u].val ? ` Worth ${P[u].val.toLocaleString()}.` : ''), owner() === u ? 'Here' : 'Go', !!P[u] && owner() !== u, go(u, 'main')), owner() === u && roomsOf(u).length > 1 ? chips(u) : null]));
}
function enter(u, r = 'main') {
  if (deco) decorate(false); if (!started) return; unsub.forEach(f => f()); unsub = []; place = u + (r === 'main' ? '' : '~' + r); people = {}; petsAt = {}; house = {}; homeData = {}; pranks = {}; floats = []; follow = true; const q = person(me); [q.x, q.y] = street() ? [7.5, 1.5] : [2.1, 1.1]; const c = iso(q.x, q.y); cam.x = c[0]; cam.y = c[1]; let ready = false;
  setLive({ room: place, x: q.x, y: q.y, sit: null }); hud(); syncPeople(); if (street()) return;
  unsub.push(net.on('town/houses/' + u, v => { homeData = v || {}; house = r === 'main' ? homeData : (homeData.rooms || {})[r] || {}; }), net.on('town/pranks/' + u, v => { const vis = p => p.k !== 'heart', was = Object.values(pranks).filter(vis).length, hw = Object.values(pranks).length - was; pranks = {}; for (const k in v || {}) { const p = v[k]; if (p && members[p.from] && (p.k === 'heart' || PR[p.k] && Number.isFinite(p.x) && Number.isFinite(p.y))) pranks[k] = p; } const a = Object.values(pranks).filter(vis), hn = Object.values(pranks).length - a.length; if (home() && a.length > was) { toast(`${[...new Set(a.map(p => nameOf(p.from)))].join(' and ')} left you a surprise! Tap to clean up.`); SND.squeak(); } else if (home() && ready && hn > hw) toast('Someone loves your stuff!'); ready = true; }));
}

/* ---------- gifts, mail and pranks ---------- */
function giftSheet(u) { const iv = mineP().inv || {}, ks = Object.keys(iv).filter(k => iv[k] > 0 && norm(k)); sheet('Gift for ' + nameOf(u), ks.length ? el('div', { className: 'cards' }, ...ks.map(k => el('article', { className: 'card' }, pic(thumb(k), 104, 74), el('h3', { textContent: T(k).n }), el('small', { textContent: iv[k] + ' in storage' }), el('button', { className: 'buy', textContent: 'Give', on: async () => { closeSheet(); if (!count(k)) return; const i = inv(k, -1); try { await net.push('mail/' + u, { from: me, type: 'fl_gift', k, at: net.stamp() }); await saveMe({ inv: i }); SND.coin(); toast(`${T(k).n} sent to ${nameOf(u)}.`); } catch (e) { fail(e); } } })))) : note('Your storage is empty. Buy something in the Shop, then come back.')); }
function noteSheet(u) { const t = el('textarea', { maxLength: 200, rows: 3, 'aria-label': 'Note' }); sheet('Note for ' + nameOf(u), t, big('Leave note', async () => { const m = t.value.trim(); if (!m) return; try { await net.push('mail/' + u, { from: me, type: 'fl_note', m, at: net.stamp() }); closeSheet(); toast('Note left for ' + nameOf(u) + '.'); } catch (e) { fail(e); } })); }
let mail = {}; const letters = () => Object.entries(mail || {}).filter(([, m]) => m && (m.type === 'fl_gift' && norm(m.k) || m.type === 'fl_note'));
function mailSheet() { const l = letters(); sheet('Mail', ...(l.length ? l.map(([id, m]) => { const g = m.type === 'fl_gift', k = g && norm(m.k); return row(g ? pic(thumb(k), 74, 56) : pic(Man.personArt((P[m.from] || {}).look, 'st', true), 50, 54), g ? `${T(k).n} from ${nameOf(m.from)}` : 'Note from ' + nameOf(m.from), g ? 'A present for your place!' : String(m.m).slice(0, 200), g ? 'Keep it' : 'Done', true, async () => { if (claiming.has(id)) return; claiming.add(id); try { await net.remove('mail/' + me + '/' + id); if (g) { if (T(k).pet) await saveMe({ ['box/' + uid()]: k }); else await saveMe({ inv: inv(k, 1) }); SND.coin(); } } catch (e) { claiming.delete(id); fail(e); } }); }) : [note('No mail right now.')]), el('h3', { textContent: 'Write to' }), el('div', { className: 'tabs' }, ...family().filter(u => u !== me).map(u => el('button', { textContent: nameOf(u), on: () => noteSheet(u) })))); }
function prankSheet() { sheet('Leave a prank', ...Object.entries(PR).map(([k, p]) => { const c = p.keep ? count(p.keep) : 0; return row(pic(p.art().svg, 50, 50), p.n, c ? `You have ${c}.` : p.keep ? 'They get to keep it, so watch out.' : 'They have to clean it up.', c ? 'Use one' : price(p.p), c > 0 || coins() >= p.p, () => { closeSheet(); prank(k); }); })); }
async function prank(k) {
  if (home() || street()) return; if (Object.values(pranks).filter(p => p.k !== 'heart').length >= 30) return toast('This place is already a mess.'); const t = PR[k], use = t.keep && count(t.keep); if (!use && coins() < t.p) return; const q = person(me), S = spec(), j = v => Math.round((v + (Math.random() - .5) * .7) * 100) / 100;
  try { await net.push('town/pranks/' + owner(), { from: me, k, rm: rid(), x: Math.min(S.W - .3, Math.max(.3, j(q.x))), y: Math.min(S.D - .3, Math.max(.3, j(q.y))), at: net.stamp() }); await saveMe(use ? { inv: inv(t.keep, -1) } : { coins: coins() - t.p }); k === 'slime' ? beep([300, .2, 90, 'sine']) : SND.squeak(); toast(`${t.n} planted. ${nameOf(owner())} will find it.`); } catch (e) { fail(e); }
}
async function grab(id) { const p = pranks[id]; if (!home()) { p.k === 'chicken' ? SND.squeak() : SND.pop(); return toast(`Only ${nameOf(owner())} can clean that up.`); } if (claiming.has(id)) return; claiming.add(id); const t = PR[p.k]; p.k === 'balloons' ? beep([900, .06, 200, 'square'], [1000, .06, 200, 'square'], [1100, .08, 200, 'square']) : SND.squeak(); try { await net.remove('town/pranks/' + me + '/' + id); if (t.keep) { await saveMe({ inv: inv(t.keep, 1) }); toast(`You kept ${poss(nameOf(p.from))} chicken. Use it for revenge.`); } } catch (e) { claiming.delete(id); fail(e); } }

/* ---------- decorating ---------- */
const worth = () => { let n = 0; const all = [mine.items, ...Object.values(mine.rooms || {}).map(r => r && r.items)]; for (const s of all) for (const i of Object.values(s || {})) { const k = i && norm(i.k); if (k) n += T(k).p; } for (const p of Object.values(mine.pets || {})) if (p && norm(p.k)) n += T(p.k).p; return n; };
function decorate(on) {
  if (on && (!home() || street())) return toast('You can only decorate your own place.');
  if (!on) { drop(); deco = null; const q = person(me); if (blocked().has(Math.floor(q.x) + ',' + Math.floor(q.y))) { q.x = q.y = 1.5; q.path = []; setLive({ room: place, x: 1.5, y: 1.5, sit: null }); } setTimeout(() => { const v = worth(); if (v !== mineP().val) saveMe({ val: v }); }, 400); } else { deco = { sel: null, kids: [] }; follow = false; const q = person(me); if (q.sit) { q.sit = null; setLive({ sit: null }); } }
  document.body.classList.toggle('deco', !!on); hidePop(); tray(); tools(); setTimeout(resize, 0);
}
const kidsOf = i => T(i.k).top ? list().filter(o => T(o.k).small && (under(o) || {}).id === i.id).map(o => ({ id: o.id, dx: o.x - i.x, dy: o.y - i.y })) : [];
function pickUp(i) { deco.kids = i.fresh ? [] : kidsOf(i); deco.sel = i; deco.was = i.fresh ? null : { x: i.x, y: i.y, r: i.r }; tools(); }
function local(id, v) { const it = { ...(house.items || {}) }; if (v) it[id] = v; else delete it[id]; house.items = it; }
const ipath = id => base(me, rid()) + '/items/' + id;
function writeItem(i) { const v = { k: i.k, x: i.x, y: i.y, r: i.r || 0 }; local(i.id, v); return net.set(ipath(i.id), v).catch(fail); }
function shiftKids(dx, dy) { for (const k of deco.kids) { const o = (house.items || {})[k.id]; if (o) local(k.id, { ...o, x: o.x + dx, y: o.y + dy }); } }
function placeKids(i) { /* keep little things on the table they were on, or put them away */ let m = null; for (const k of deco.kids) { const o = (house.items || {})[k.id]; if (!o) continue; const q = { ...o, id: k.id, k: norm(o.k), x: i.x + k.dx, y: i.y + k.dy }; if ((under(q) || {}).id === i.id) writeItem(q); else { local(k.id, null); net.remove(ipath(k.id)).catch(fail); m = m || { ...(mineP().inv || {}) }; m[q.k] = (m[q.k] || 0) + 1; } } if (m) { saveMe({ inv: m }); setTimeout(tray, 60); } deco.kids = kidsOf(i); }
function settle() { const i = deco && deco.sel; if (!i) return; if (fits(i, deco.kids.map(k => k.id))) { if (i.fresh) { delete i.fresh; saveMe({ inv: inv(i.k, -1) }); setTimeout(tray, 60); } deco.was = { x: i.x, y: i.y, r: i.r }; writeItem(i); placeKids(i); SND.put(); } tools(); }
function drop() { const i = deco && deco.sel; if (!i) return; if (!fits(i, deco.kids.map(k => k.id))) { if (i.fresh) toast(`${T(i.k).n} went back to storage.`); else { shiftKids(deco.was.x - i.x, deco.was.y - i.y); Object.assign(i, deco.was); writeItem(i); placeKids(i); } } else if (i.fresh || i.x !== deco.was.x || i.y !== deco.was.y || i.r !== deco.was.r) settle(); deco.sel = null; deco.kids = []; tools(); }
function turn() { const i = deco.sel; if (!i) return; const S = spec(), o = { x: i.x, y: i.y, r: i.r }; if (kind(i) === 'wall') { i.r = i.r ? 0 : 1; const v = i.r ? i.x : i.y; i.r ? (i.y = clamp(v, S.D - T(i.k).w), i.x = 0) : (i.x = clamp(v, S.W - T(i.k).w), i.y = 0); if (!fits(i)) { const p = spot(i); Object.assign(i, p || o); } return settle(); }
  const [ow, od] = size(i); i.r = (i.r + 1) % 4; const [w, d] = size(i); i.x = clamp(snap(i.x + (ow - w) / 2), S.W - w); i.y = clamp(snap(i.y + (od - d) / 2), S.D - d); for (const k of deco.kids) { const cx = k.dx + .25 - ow / 2, cy = k.dy + .25 - od / 2; k.dx = snap(w / 2 - cy - .25); k.dy = snap(d / 2 + cx - .25); local(k.id, { ...house.items[k.id], x: i.x + k.dx, y: i.y + k.dy }); } if (fits(i, deco.kids.map(k => k.id))) settle(); tools(); }
function store() { const i = deco.sel; if (!i) return; if (!i.fresh) { const m = { ...(mineP().inv || {}) }; m[i.k] = (m[i.k] || 0) + 1; for (const k of deco.kids) { const o = (house.items || {})[k.id]; if (o) { const q = norm(o.k); m[q] = (m[q] || 0) + 1; local(k.id, null); net.remove(ipath(k.id)).catch(fail); } } local(i.id, null); net.remove(ipath(i.id)).catch(fail); saveMe({ inv: m }); } deco.sel = null; deco.kids = []; SND.pop(); tools(); setTimeout(tray, 60); }
function paint() { const i = deco.sel; if (!i || i.fresh) return; const t = T(i.k), id = i.k.split('_')[0], p = Math.max(5, Math.round(t.p * .1 / 5) * 5); sheet('New color', note(`A new color for your ${t.n.toLowerCase()} costs ${p}.`), el('div', { className: 'cards' }, ...t.cols.map((c, n) => { const k = id + '_' + n; return el('button', { className: 'card', disabled: k === i.k || coins() < p, on: () => { if (coins() < p) return; saveMe({ coins: coins() - p }); i.k = k; writeItem(i); SND.coin(); closeSheet(); tools(); } }, pic(thumb(k), 104, 74), el('span', { className: 'buy' }, k === i.k ? 'Now' : price(p))); }))); }
function spot(i) { const S = spec(), t = { ...i }; for (const r of [i.r || 0, i.r ? 0 : 1]) { t.r = r; const [w, d] = size(t), c = [], wl = kind(i) === 'wall'; for (let x = 0; x <= S.W - w; x += .5) for (let y = 0; y <= S.D - d; y += .5) if (!wl || (r ? x === 0 : y === 0)) c.push([x, y]); const m = 4.5; c.sort((a, b) => Math.hypot(a[0] + w / 2 - m, a[1] + d / 2 - m) - Math.hypot(b[0] + w / 2 - m, b[1] + d / 2 - m)); if (T(i.k).small) c.sort((a, b) => !!under({ ...t, x: b[0], y: b[1] }) - !!under({ ...t, x: a[0], y: a[1] })); for (const [x, y] of c) { t.x = x; t.y = y; if (fits(t)) return { x, y, r }; } } return null; }
function fromTray(k) { drop(); const i = { id: 'i' + uid(), k, x: 0, y: 0, r: 0, fresh: true }, p = spot(i); if (!p) return toast(kind(i) === 'wall' ? 'There is no wall space for that here.' : "There's no room for that. Store something first."); Object.assign(i, p); pickUp(i); settle(); }
function tray() { const iv = mineP().inv || {}, ks = Object.keys(iv).filter(k => iv[k] > 0 && norm(k)); $('tray').replaceChildren(...(ks.length ? ks.map(k => el('button', { className: 'ti', 'aria-label': `Place ${T(k).n}`, on: () => fromTray(k) }, pic(thumb(k), 78, 54), el('span', { textContent: T(k).n + (iv[k] > 1 ? ` x${iv[k]}` : '') }))) : [el('p', { textContent: 'Storage is empty. Tap a piece in your room to move it, or buy more in the Shop.' })])); }
function tools() { const i = deco && deco.sel; $('tools').hidden = !i; if (i) { $('tname').textContent = T(i.k).n; $('tname').className = fits(i, deco.kids.map(k => k.id)) ? '' : 'no'; $('bTurn').hidden = !!T(i.k).small; $('bPaint').hidden = T(i.k).cols.length < 2 || !!i.fresh; } }
$('bTurn').onclick = turn; $('bStore').onclick = store; $('bPaint').onclick = paint; $('bDone').onclick = () => decorate(false);

/* ---------- photos ---------- */
function photo() {
  const S = spec(), c = document.createElement('canvas'), k = 2, st = street(), w = st ? W : (S.W + S.D) * A + 50, h = st ? H : (S.W + S.D) * A / 2 + WALL + 60, z = Math.min(1.4, 1500 / w) * (st ? zoom : 1); c.width = w * z * (st ? k / zoom : 1); c.height = h * z * (st ? k / zoom : 1); const x = c.getContext('2d'), s = c.width / w;
  x.setTransform(s, 0, 0, s, 0, 0); backdrop(x, w, h); if (st) { x.translate(W / 2, H / 2); x.scale(zoom, zoom); x.translate(-cam.x, -cam.y); } else x.translate(S.D * A + 25, WALL + 34);
  const real = cx, keep = drawn; cx = x; try { scene(performance.now(), true); } finally { cx = real; drawn = keep; } x.setTransform(1, 0, 0, 1, 0, 0); x.font = `800 ${Math.round(c.width / 46)}px Nunito, sans-serif`; x.fillStyle = '#fff'; x.textAlign = 'right'; x.fillText(`FamLife · ${$('place').textContent}`, c.width - 18, c.height - 16); SND.pop();
  c.toBlob(b => { if (!b) return toast("The photo didn't come out. Try again."); const u = URL.createObjectURL(b), f = new File([b], 'famlife.png', { type: 'image/png' }), im = el('img', { src: u, alt: 'Your photo', className: 'photo' }); sheet('Photo', im, navigator.canShare && navigator.canShare({ files: [f] }) ? big('Share', () => navigator.share({ files: [f] }).catch(() => {})) : null, el('a', { href: u, download: 'famlife.png', className: 'big plain', textContent: 'Save photo' })); });
}

/* ---------- making your person ---------- */
function creator(first) {
  let l = { ...Man.LOOK0, ...(mineP().look || {}) }, tab = 'Hair'; const prev = el('div', { className: 'prev' }), body = el('div', { className: 'opts' }), tabs = el('div', { className: 'tabs' }), h3 = t => el('h3', { textContent: t });
  const draw = () => { prev.replaceChildren(pic(Man.personArt(l, 'st').svg, 156, 200)); const sw = (arr, key, lab) => el('div', { className: 'sws', role: 'group', 'aria-label': lab }, ...arr.map((c, i) => { const b = el('button', { className: l[key] === i ? 'on' : '', 'aria-label': `${lab} ${i + 1}`, on: () => { l[key] = i; draw(); } }); b.style.background = c; return b; })), ch = (o, key, nm) => el('div', { className: 'heads' }, ...Object.keys(o).map(k => el('button', { className: l[key] === k ? 'on' : '', on: () => { l[key] = k; draw(); } }, pic(key === 'top' ? Man.personArt({ ...l, top: k }, 'st').svg : Man.personArt({ ...l, [key]: k }, 'st', true), 50, 56), el('span', { textContent: nm(k) }))));
    tabs.replaceChildren(...['Hair', 'Face', 'Clothes', 'Extras'].map(t => el('button', { textContent: t, className: t === tab ? 'on' : '', on: () => { tab = t; draw(); } })));
    body.replaceChildren(...{ Hair: () => [ch(Man.HAIRS, 'hair', k => Man.HAIRN[k]), sw(Man.HAIRC, 'hc', 'Hair color')], Face: () => [h3('Skin'), sw(Man.SKINS, 'skin', 'Skin'), h3('Eyes'), sw(Man.EYEC, 'eye', 'Eyes'), h3('Size'), el('div', { className: 'tabs' }, el('button', { textContent: 'Grown-up', className: l.kid ? '' : 'on', on: () => { l.kid = 0; draw(); } }), el('button', { textContent: 'Kid', className: l.kid ? 'on' : '', on: () => { l.kid = 1; draw(); } }))], Clothes: () => [ch(Man.TOPS, 'top', k => Man.TOPS[k][0]), h3('Top'), sw(Man.CLOTH, 'tc', 'Top color'), h3('Pants'), sw(Man.PANTC, 'pc', 'Pants color')], Extras: () => [ch(Man.XTRA, 'x', k => Man.XTRA[k][0])] }[tab]()); };
  draw(); sheet(first ? 'Make your person' : 'Change your look', el('div', { className: 'maker' }, prev, el('div', { className: 'mk2' }, tabs, body)), big(first ? 'Move in' : 'Save', async () => { if (first) { try { await net.set('town/players/' + me, { v: 2, look: l, coins: FIRST, inv: STARTINV, at: net.stamp() }); await net.update('town/houses/' + me, START); } catch (e) { return fail(e); } } else saveMe({ look: l }); closeSheet(); if (first) { begin(); toast('Welcome home! Tap the floor to walk. Tap Jobs to earn your first Sprinkles.', 6000); } }, 'stick')); $('sheetX').hidden = !!first;
}
function youSheet() { const v = worth(), w = wishInfo(mineP().wish); sheet('You', row(pic(Man.personArt(mineP().look, 'st', true), 54, 58), nameOf(me), `Your place is worth ${v.toLocaleString()} Sprinkles.${w ? ` Saving up for: ${w.n}.` : ''}`), big('Change your look', () => creator(false)), me === ADMIN || !net.live ? big('Add a player', addSheet, 'plain') : null, big(mute ? 'Turn sound on' : 'Turn sound off', () => { mute = !mute; try { localStorage.setItem('famlife-mute', mute ? '1' : '0'); } catch (e) {} youSheet(); }, 'plain'), big(net.live ? 'Sign out' : 'Leave practice', async () => { await net.update('town/live/' + me, { on: false }).catch(() => {}); await net.signOut(); location.href = location.pathname; }, 'plain')); }
function addSheet() { const n = el('input', { maxLength: 20, autocomplete: 'off' }), p = el('input', { type: 'password', minLength: 6, autocomplete: 'new-password' }), er = el('p', { className: 'err', role: 'alert' }); sheet('Add a player', note('They sign in with this name and password. Write the password down, because it can’t be looked up later.'), el('label', {}, 'Name', n), el('label', {}, 'Password (6 or more characters)', p), er, big('Add them', async ev => { const nm = n.value.trim(), b = ev.currentTarget; er.textContent = !nm ? 'They need a name.' : !/[a-z0-9]/i.test(nm) ? 'Use some letters or numbers.' : Object.values(members).some(m => m.toLowerCase() === nm.toLowerCase()) ? 'That name is taken.' : p.value.length < 6 ? 'The password needs 6 or more characters.' : ''; if (er.textContent) return; b.disabled = true; try { await net.addPlayer(nm, p.value); closeSheet(); toast(`${nm} can sign in now.`); } catch (e) { b.disabled = false; const c = String(e.code || e.message); er.textContent = /in-use/.test(c) ? 'That name already has a login. Try another.' : /permission/i.test(c) ? "Famville didn't allow that. The add-player rule may not be published yet." : "That didn't work. Check your internet and try again."; } })); }

/* ---------- the bar at the top and bottom ---------- */
function hud() {
  $('coins').textContent = coins().toLocaleString(); if (sheetOpen) $('purse').textContent = coins().toLocaleString(); $('place').textContent = street() ? 'Main Street' : (home() ? 'Your ' : poss(nameOf(owner())) + ' ') + (rid() === 'main' ? 'place' : spec().n.toLowerCase()); $('bHome').hidden = home(); $('bPrank').hidden = home() || street(); $('bDeco').hidden = !home();
  const w = wishInfo(mineP().wish), b = $('wish'); b.hidden = !w; if (w) { const ok = coins() >= w.p; b.className = ok ? 'ok' : ''; $('wishN').textContent = ok ? `Get your ${w.n.toLowerCase()}!` : w.n; $('wishP').textContent = ok ? '' : `${coins().toLocaleString()} of ${w.p.toLocaleString()}`; $('wishB').style.width = Math.min(100, coins() / w.p * 100) + '%'; b.onclick = () => { if (deco) decorate(false); w.go(); }; }
  const n = letters().length; $('mailN').hidden = !n; $('mailN').textContent = n;
  const f = $('faces'), key = family().map(u => u + online(u) + lookKey((P[u] || {}).look)).join(); if (f.dataset.k !== key) { f.dataset.k = key; f.replaceChildren(...family().filter(u => u !== me).slice(0, 5).map(u => el('button', { className: online(u) ? 'on' : '', 'aria-label': `${nameOf(u)}, ${online(u) ? 'on now' : 'not on'}`, on: () => goSheet() }, pic(Man.personArt((P[u] || {}).look, 'st', true), 36, 40)))); }
}
function gossip() { for (const u in P) { const n = P[u] && P[u].news; if (!n) continue; if (u !== me && news0[u] !== undefined && news0[u] !== n.id && members[u] && net.now() - n.t < 6e4) toast(`${nameOf(u)} ${String(n.m).slice(0, 80)}`); news0[u] = n.id; } for (const u in P) if (news0[u] === undefined) news0[u] = null; }
const open = f => () => { if (deco) decorate(false); f(); };
$('bDeco').onclick = () => decorate(true); $('bShop').onclick = open(() => shopSheet()); $('bGo').onclick = open(goSheet); $('bMail').onclick = open(mailSheet); $('bJobs').onclick = open(jobsSheet); $('bYou').onclick = open(youSheet); $('bHome').onclick = () => enter(me); $('bPrank').onclick = prankSheet; $('bAct').onclick = e => $('pop').hidden ? movesPop({ clientX: e.clientX, clientY: innerHeight - 150 }) : hidePop();
$('chat').onsubmit = e => { e.preventDefault(); say($('msg').value); $('msg').value = ''; $('msg').blur(); };

/* ---------- starting ---------- */
function begin() {
  started = true; $('gate').hidden = true; $('game').hidden = false; resize(); net.bye('town/live/' + me, { on: false }); enter(me);
  let was = true; net.onLink(on => { if (on && !was) { net.bye('town/live/' + me, { on: false }); const q = person(me); setLive({ room: place, x: q.x, y: q.y, sit: q.sit || null }); toast("You're back online."); } if (!on && was) toast('Lost the connection. Trying again…'); was = on; });
}
async function upgrade(p) { /* saves from the first version: keep everything they bought, start the new economy fresh */
  const iv = {}; for (const k in p.inv || {}) { const n = norm(k); if (n) iv[n] = (iv[n] || 0) + p.inv[k]; } const o = { v: 2, inv: iv, coins: Math.min(p.coins || 0, FIRST) }; await net.update('town/players/' + me, o); return { ...p, ...o };
}
async function login(id) {
  me = net.uid = id; let first;
  try { members = await Promise.race([net.get('members'), new Promise((_, r) => setTimeout(() => r({ code: 'network' }), 15000))]) || {}; if (!members[me]) throw { code: 'permission' }; first = await net.get('town/players/' + me); if (first && first.look && first.v !== 2) { first = await upgrade(first); setTimeout(() => toast('Big update! You kept everything you own. Now the saving up begins.', 6000), 1500); } }
  catch (e) { gate(/permission/i.test(String(e.code || e.message)) ? "This login isn't on the Famville family list yet." : "Can't reach Famville. Check your internet, then reload."); return; }
  P[me] = first || undefined; net.on('members', v => { if (v) { members = v; if (started) hud(); } });
  net.on('town/players', v => { P = v || {}; if (started) { hud(); if (deco) tray(); } gossip(); }); net.on('town/live', v => { L = v || {}; if (started) { syncPeople(); hud(); } }); net.on('town/houses/' + me, v => { mine = v || {}; });
  net.on('town/projects', v => { const had = Object.keys(PROJECTS).filter(built), one = Object.keys(funds).length; funds = v || {}; const nw = Object.keys(PROJECTS).filter(p => built(p) && !had.includes(p)); if (one && nw.length && started) { party(); SND.win(); toast(`The family finished the ${PROJECTS[nw[0]].n.toLowerCase()}! See it on Main Street.`, 6000); } });
  net.on('mail/' + me, v => { const n = letters().length; mail = v || {}; if (started) { hud(); if (letters().length > n) toast('You have mail!'); if (sheetOpen === 'Mail') mailSheet(); } });
  $('gate').hidden = true; $('game').hidden = false; if (first && first.look) begin(); else creator(true);
}
function gate(msg) { $('game').hidden = true; $('gate').hidden = false; $('form').hidden = false; $('wait').hidden = true; $('err').textContent = msg || ''; }
$('form').onsubmit = async e => { e.preventDefault(); $('err').textContent = ''; $('go').disabled = true; try { await net.signIn($('email').value.trim(), $('pw').value); $('pw').value = ''; } catch (x) { const c = String(x.code || x.message); $('err').textContent = /invalid|wrong|not-found/.test(c) ? "That name and password don't match. Check for typos." : /too-many/.test(c) ? 'Too many tries. Wait a few minutes.' : "Can't reach Famville. Check your internet, then try again."; } $('go').disabled = false; };
$('try').onclick = () => { location.search = '?practice'; };
addEventListener('resize', () => started && resize()); if (window.ResizeObserver) new ResizeObserver(() => started && resize()).observe(cv);
document.addEventListener('visibilitychange', () => { if (started && !document.hidden) { const q = person(me); setLive({ room: place, x: q.x, y: q.y, sit: q.sit || null }); } });
requestAnimationFrame(frame);
const qs = new URLSearchParams(location.search);
if (qs.has('practice')) { net = practice(qs.get('practice') || 'you'); login(net.uid); }
else { net = famville(); net.onUser(u => u ? login(u) : gate()); setTimeout(() => { if (!me) gate(); }, 9000); }
if (qs.has('test')) window.__fl = { get s() { return { place, house, pranks, people, P, L, deco, cam, zoom, W, H, mail, petsAt, funds, mine }; }, iso, walkTo, enter, fits, list, under, buy, cost, decorate, fromTray, payFor, deals, saveMe, photo };
