import { famville, practice } from './net.js';
import * as Art from './art.js';
const { A, N, WALL, iso, ITEMS } = Art;
const $ = id => document.getElementById(id), cv = $('stage'), cx = cv.getContext('2d');
const el = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k === 'on' ? e.addEventListener('click', p[k]) : k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c.filter(x => x != null)); return e; };
const pic = (svg, w, h) => { const s = el('span', { className: 'pic' }); s.innerHTML = svg; const v = s.firstChild; v.setAttribute('width', w); v.setAttribute('height', h); v.setAttribute('aria-hidden', 'true'); return s; };
const SHIFT = 4 * 3600e3, DAY = 864e5;
const START = { items: { a: { k: 'chairG', x: 4, y: 0, r: 0 }, b: { k: 'window', x: 0, y: 5, r: 1 }, c: { k: 'lamp', x: 6, y: 0, r: 0 } }, wall: 'mint', floor: 'oak' };
const STARTINV = { sofaB: 1, table: 1, rugR: 1, plant: 2, picC: 1 };

let net, me, members = {}, P = {}, L = {}, room, house = {}, pranks = {}, unsub = [], W, H, dpr, zoom = 1, cam = { x: 0, y: 200 }, follow = true;
let deco = null, people = {}, sheetOpen = null, started = false, mute = false, lastT = 0, announced = '';
try { mute = localStorage.getItem('famlife-mute') === '1'; } catch (e) {}

/* ---------- small helpers ---------- */
let toastT; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); }
let ac; function beep(...n) { if (mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); let t = ac.currentTime; for (const [f, d, f2, ty] of n) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .7; } } catch (e) {} }
const SND = { coin: () => beep([880, .1], [1320, .18]), put: () => beep([220, .09, 150]), squeak: () => beep([700, .12, 1500, 'sawtooth'], [1400, .2, 600, 'sawtooth']), pop: () => beep([520, .07, 760]) };
const fail = e => { console.error('save', e); toast(/permission/i.test(String(e && (e.code || e.message))) ? 'Famville refused that. The rules may need a look.' : "That didn't save. Check your internet."); };
const mineP = () => P[me] || {}, home = () => room === me, nameOf = u => members[u] || 'Someone', poss = n => n + "'s";
const online = u => !!(L[u] && L[u].on && L[u].room);
const saveMe = o => net.update('town/players/' + me, o).catch(fail);
const setLive = o => net.update('town/live/' + me, { on: true, at: net.stamp(), ...o }).catch(fail);
function pay(n) { saveMe({ coins: (mineP().coins || 0) + n }); }
function inv(k, d) { const i = { ...(mineP().inv || {}) }; i[k] = Math.max(0, (i[k] || 0) + d); if (!i[k]) delete i[k]; return i; }

/* ---------- sprites ---------- */
let cache = new Map();
function sprite(key, make) {
  let s = cache.get(key); if (s) return s; const o = make(); s = { x: o.x, y: o.y, w: o.w, h: o.h, c: null }; cache.set(key, s);
  const S = Math.min(3, zoom * dpr), im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = Math.ceil(o.w * S); c.height = Math.ceil(o.h * S); c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height); s.c = c; s.S = S; };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg); return s;
}
const itemSpr = (k, r) => sprite('i' + k + r, () => Art.itemSprite(k, r));
const lookKey = l => JSON.stringify(l || 0);
const manSpr = (l, f) => sprite('p' + f + lookKey(l), () => Art.personArt(l, f));
function blit(s, x, y, flip) { if (!s.c) return; if (flip) { cx.save(); cx.translate(x, y); cx.scale(-1, 1); cx.drawImage(s.c, s.x, s.y, s.w, s.h); cx.restore(); } else cx.drawImage(s.c, x + s.x, y + s.y, s.w, s.h); }
function hit(s, ox, oy, wx, wy) { const u = wx - ox - s.x, v = wy - oy - s.y; if (!s.c || u < 0 || v < 0 || u >= s.w || v >= s.h) return false; try { return s.c.getContext('2d').getImageData(u * s.S, v * s.S, 1, 1).data[3] > 90; } catch (e) { return true; } }

/* ---------- room geometry ---------- */
const kind = it => ITEMS[it.k] && ITEMS[it.k].kind;
const size = it => { const t = ITEMS[it.k]; return kind(it) === 'wall' ? (it.r ? [0, t.w] : [t.w, 0]) : it.r ? [t.d, t.w] : [t.w, t.d]; };
const org = it => { const t = ITEMS[it.k]; if (t.kind !== 'wall') return iso(it.x, it.y); return it.r ? [-(it.y + t.w) * A, it.y * A / 2 - t.z] : iso(it.x, 0, t.z); };
const list = () => Object.entries(house.items || {}).filter(([, i]) => i && ITEMS[i.k]).map(([id, i]) => ({ id, ...i }));
const DOOR = [0, 0, 2.5, 1.5];
function fits(it) {
  const [w, d] = size(it), k = kind(it);
  if (it.x < 0 || it.y < 0 || it.x + w > N || it.y + d > N) return false;
  if (k === 'wall') { if (!it.r && it.x < 2.3) return false; return !list().some(o => o.id !== it.id && kind(o) === 'wall' && !!o.r === !!it.r && (it.r ? it.y < o.y + size(o)[1] - .01 && o.y < it.y + d - .01 : it.x < o.x + size(o)[0] - .01 && o.x < it.x + w - .01)); }
  if (k !== 'rug' && it.x < DOOR[2] && it.y < DOOR[3]) return false;
  return !list().some(o => { if (o.id === it.id || kind(o) === 'wall' || (kind(o) === 'rug') !== (k === 'rug')) return false; const [ow, od] = size(o); return it.x < o.x + ow - .01 && o.x < it.x + w - .01 && it.y < o.y + od - .01 && o.y < it.y + d - .01; });
}
function blocked() { const b = new Set(); for (const it of list()) if (!kind(it)) { const [w, d] = size(it); for (let i = Math.floor(it.x + .3); i < it.x + w - .3; i++) for (let j = Math.floor(it.y + .3); j < it.y + d - .3; j++) b.add(i + ',' + j); } return b; }
function route(from, to) {
  const b = blocked(), s = [Math.floor(from.x), Math.floor(from.y)].map(v => Math.max(0, Math.min(N - 1, v))), g = [Math.floor(to.x), Math.floor(to.y)], seen = new Map([[s + '', null]]), q = [s]; let best = s, bd = 1e9;
  while (q.length) { const c = q.shift(), d = Math.hypot(c[0] - g[0], c[1] - g[1]); if (d < bd && !b.has(c + '')) { bd = d; best = c; } if (!d) break;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [c[0] + i, c[1] + j], k = n + ''; if (n[0] < 0 || n[1] < 0 || n[0] >= N || n[1] >= N || seen.has(k) || b.has(k) || (i && j && (b.has([c[0] + i, c[1]] + '') || b.has([c[0], c[1] + j] + '')))) continue; seen.set(k, c); q.push(n); } }
  const path = []; for (let c = best; c && c + '' !== s + ''; c = seen.get(c + '')) path.unshift({ x: c[0] + .5, y: c[1] + .5 }); return path;
}
function seatPos(it, i) { const s = ITEMS[it.k].seats[i] || ITEMS[it.k].seats[0]; return it.r ? { x: it.x + s[1], y: it.y + s[0], z: s[2] } : { x: it.x + s[0], y: it.y + s[1], z: s[2] }; }

/* ---------- people in the room ---------- */
function person(u) { return people[u] = people[u] || { x: 1.5, y: 1.5, path: [], flip: false, frame: 'st', born: performance.now() }; }
function goTo(q, t) { if (q.sit) { const p = route({ x: q.x, y: q.y }, t); q.sit = null; q.path = p; } else q.path = route(q, t); }
function syncPeople() {
  for (const u in people) if (u !== me && !(online(u) && L[u].room === room)) delete people[u];
  for (const u in L) {
    if (u === me || !members[u] || !online(u) || L[u].room !== room) continue; const l = L[u], fresh = !people[u], q = person(u), key = [l.x, l.y, l.sit || ''] + '';
    if (fresh) { q.x = l.x || 1.5; q.y = l.y || 1.5; q.key = key; q.say0 = l.say && l.say.id; q.act0 = l.act && l.act.id; q.sit = l.sit || null; if (l.say && net.now() - l.say.t < 7000) q.say0 = 0; }
    if (key !== q.key) { q.key = key; q.want = l.sit || null; goTo(q, { x: l.x, y: l.y }); }
    if (l.say && l.say.id !== q.say0) { q.say0 = l.say.id; q.say = String(l.say.m).slice(0, 90); q.sayT = performance.now(); SND.pop(); }
    if (l.act && l.act.id !== q.act0) { q.act0 = l.act.id; q.act = l.act.k; q.actT = performance.now(); }
  }
}
function step(dt, t) {
  for (const u in people) { const q = people[u];
    if (q.path.length) { let m = 3.7 * dt; while (m > 0 && q.path.length) { const g = q.path[0], dx = g.x - q.x, dy = g.y - q.y, d = Math.hypot(dx, dy); if (Math.abs(dx - dy) > .05) q.flip = dx - dy < 0; if (d <= m) { q.x = g.x; q.y = g.y; q.path.shift(); m -= d; } else { q.x += dx / d * m; q.y += dy / d * m; m = 0; } } if (!q.path.length && q.want) { q.sit = q.want; q.want = null; } }
    if (q.sit) { const it = (house.items || {})[q.sit.i]; if (!it || !ITEMS[it.k] || !ITEMS[it.k].seats) { q.sit = null; if (u === me) setLive({ sit: null }); } }
    const act = q.act && t - q.actT < 2600 ? q.act : null; q.hop = 0; q.frame = q.sit ? 'sit' : q.path.length ? (Math.floor(t / 140) % 2 ? 'w1' : 'w2') : (t + q.born * 7) % 3900 < 130 ? 'blink' : 'st';
    if (act && !q.path.length && !q.sit) { if (act === 'wave') q.frame = Math.floor(t / 220) % 2 ? 'up' : 'st'; if (act === 'jump') { q.frame = 'jump'; q.hop = Math.abs(Math.sin(t / 130)) * 16; } if (act === 'dance') { q.frame = ['up', 'w1', 'jump', 'w2'][Math.floor(t / 240) % 4]; q.flip = Math.floor(t / 480) % 2 === 1; q.hop = Math.abs(Math.sin(t / 120)) * 5; } if (act === 'gasp') q.frame = 'oh'; }
  }
}
function walkTo(x, y, sit) { const q = person(me); q.want = sit || null; goTo(q, { x, y }); if (!q.path.length && sit) { q.sit = sit; q.want = null; } const e = q.path.length ? q.path[q.path.length - 1] : q; follow = true; setLive({ room, x: e.x, y: e.y, sit: sit || null }); }
const act = k => { const q = person(me); q.act = k; q.actT = performance.now(); setLive({ room, act: { k, id: net.now() } }); };
function say(m) { m = m.trim().slice(0, 90); if (!m) return; const q = person(me); q.say = m; q.sayT = performance.now(); setLive({ room, say: { m, t: net.now(), id: net.now() } }); }

/* ---------- drawing ---------- */
function resize() { const r = cv.getBoundingClientRect(); dpr = Math.min(2.5, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const z = W > H ? Math.max(.62, Math.min(1.25, H / 455)) : Math.max(.72, Math.min(1.2, H / 660)); if (Math.abs(z - zoom) > .01 || !cache.size) { zoom = z; cache = new Map(); } }
function order(a) { /* back to front for solid footprints */
  const n = a.length, out = [], st = new Uint8Array(n), beh = (p, q) => p.x1 <= q.x0 + .02 || p.y1 <= q.y0 + .02; a.sort((p, q) => p.x0 + p.x1 + p.y0 + p.y1 - q.x0 - q.x1 - q.y0 - q.y1);
  const go = i => { if (st[i]) return; st[i] = 1; for (let j = 0; j < n; j++) if (j !== i && !st[j] && beh(a[j], a[i]) && !beh(a[i], a[j])) go(j); out.push(a[i]); }; for (let i = 0; i < n; i++) go(i); return out;
}
let drawn = [];
function drawAll(t) {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2140'); g.addColorStop(1, '#15111f'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  const q = people[me]; if (follow && q) { const [a, b] = iso(q.x, q.y); cam.x += (a - cam.x) * .09; cam.y += (b - 40 - cam.y) * .09; }
  const hw = W / 2 / zoom, hh = H / 2 / zoom, lim = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); cam.x = lim(cam.x, -N * A - 20 + hw, N * A + 20 - hw); cam.y = lim(cam.y, -WALL - 12 - 34 / zoom + hh, N * A + 24 - hh);
  cx.save(); cx.translate(W / 2, H / 2); cx.scale(zoom, zoom); cx.translate(-cam.x, -cam.y);
  blit(sprite('room' + (house.wall || 'mint') + (house.floor || 'oak'), () => Art.roomSprite(house.wall || 'mint', house.floor || 'oak')), 0, 0);
  const its = list().filter(i => !(deco && deco.sel && deco.sel.id === i.id)); if (deco && deco.sel) its.push(deco.sel);
  drawn = []; for (const i of its) if (kind(i) === 'rug') { const o = org(i), s = itemSpr(i.k, i.r); blit(s, ...o); drawn.push({ i, s, o }); }
  for (const i of its) if (kind(i) === 'wall') { const o = org(i), s = itemSpr(i.k, i.r); blit(s, ...o); drawn.push({ i, s, o }); }
  if (deco) { cx.strokeStyle = 'rgba(255,255,255,.22)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i <= N; i++) { cx.moveTo(...iso(i, 0)); cx.lineTo(...iso(i, N)); cx.moveTo(...iso(0, i)); cx.lineTo(...iso(N, i)); } cx.stroke(); if (deco.sel && kind(deco.sel) !== 'wall') { const i = deco.sel, [w, d] = size(i); cx.fillStyle = fits(i) ? 'rgba(110,230,140,.55)' : 'rgba(255,90,90,.6)'; cx.beginPath(); cx.moveTo(...iso(i.x, i.y)); cx.lineTo(...iso(i.x + w, i.y)); cx.lineTo(...iso(i.x + w, i.y + d)); cx.lineTo(...iso(i.x, i.y + d)); cx.fill(); } }
  const sol = []; for (const i of its) if (!kind(i)) { const [w, d] = size(i); sol.push({ x0: i.x, y0: i.y, x1: i.x + w, y1: i.y + d, i }); }
  for (const id in pranks) { const p = pranks[id]; if (p && !deco) sol.push({ x0: p.x - .2, y0: p.y - .2, x1: p.x + .2, y1: p.y + .2, pr: id }); }
  for (const u in people) if (!people[u].sit && !deco) { const p = people[u]; sol.push({ x0: p.x - .22, y0: p.y - .22, x1: p.x + .22, y1: p.y + .22, u }); }
  const body = (u, x, y, z = 0) => { const p = people[u], o = iso(x, y, z + (p.hop || 0)), s = manSpr((P[u] || {}).look, p.frame); if (u === me && !p.sit) { const f = iso(x, y); cx.strokeStyle = 'rgba(255,226,150,.8)'; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(f[0], f[1], 21, 9, 0, 0, 7); cx.stroke(); } blit(s, ...o, p.flip); p.at = iso(x, y, z); drawn.push({ u, s, o }); };
  for (const o of order(sol)) {
    if (o.i) { const p = org(o.i), s = itemSpr(o.i.k, o.i.r); blit(s, ...p); drawn.push({ i: o.i, s, o: p }); if (!deco) for (const u in people) { const q = people[u]; if (q.sit && q.sit.i === o.i.id) { const c = seatPos(o.i, q.sit.s); body(u, c.x, c.y, c.z); } } }
    else if (o.pr) { const p = pranks[o.pr], s = sprite('chick', () => Art.wrap(Art.chickenArt(.5), -20, -44, 40, 56)), c = iso(p.x, p.y); blit(s, ...c); drawn.push({ pr: o.pr, s, o: c }); }
    else body(o.u, people[o.u].x, people[o.u].y);
  }
  cx.restore();
  if (!deco) { const sc = (p, dy) => [(p[0] - cam.x) * zoom + W / 2, (p[1] - cam.y) * zoom + H / 2 + dy]; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (const u in people) { const p = people[u]; if (!p.at) continue; cx.font = '800 12px Nunito, sans-serif'; const [x, y] = sc(p.at, 15), n = nameOf(u), w = cx.measureText(n).width + 16; cx.fillStyle = 'rgba(30,22,44,.8)'; rr(x - w / 2, y - 9, w, 18, 9); cx.fillStyle = '#fff'; cx.fillText(n, x, y + .5); }
    for (const u in people) { const p = people[u]; if (!p.at || !p.say || t - p.sayT > 7000) continue; cx.font = '800 14px Nunito, sans-serif'; const ls = wrapText(p.say, 176), k = (P[u] || {}).look, w = Math.max(...ls.map(l => cx.measureText(l).width)) + 24, h = ls.length * 18 + 12; let [x, y] = sc(p.at, -(k && k.kid ? 78 : 90) * zoom - 8); const tx = x; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); y = Math.max(h + 8, y); cx.fillStyle = '#fffdf8'; cx.strokeStyle = '#4b3b66'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect ? cx.roundRect(x - w / 2, y - h, w, h, 13) : cx.rect(x - w / 2, y - h, w, h); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(tx - 6, y - 1.5); cx.lineTo(tx, y + 7); cx.lineTo(tx + 6, y - 1.5); cx.fill(); cx.stroke(); cx.fillRect(tx - 5, y - 4, 10, 3); cx.fillStyle = '#2b2140'; ls.forEach((l, i) => cx.fillText(l, x, y - h + 15.5 + i * 18)); }
  }
}
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); cx.fill(); }
function wrapText(s, m) { const o = []; let l = ''; for (let w of s.split(' ')) { while (cx.measureText(w).width > m) { let n = w.length; while (n > 1 && cx.measureText(w.slice(0, n)).width > m) n--; if (l) { o.push(l); l = ''; } o.push(w.slice(0, n)); w = w.slice(n); } if (l && cx.measureText(l + ' ' + w).width > m) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) o.push(l); return o.slice(0, 5); }
function frame(t) { const dt = Math.min(.1, (t - lastT) / 1000); lastT = t; if (started) { step(dt, t); drawAll(t); } requestAnimationFrame(frame); }

/* ---------- touch ---------- */
const world = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - W / 2) / zoom + cam.x, (e.clientY - r.top - H / 2) / zoom + cam.y]; };
const tile = ([wx, wy]) => ({ x: (wx / A + wy / (A / 2)) / 2, y: (wy / (A / 2) - wx / A) / 2 });
let ptr = null; const snap = v => Math.round(v * 2) / 2, clamp = (v, m) => Math.max(0, Math.min(m, v));
cv.addEventListener('pointerdown', e => { if (!started || ptr) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} const w = world(e); ptr = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, w, moved: false }; hidePop();
  if (deco) { const top = [...drawn].reverse().find(d => d.i && hit(d.s, ...d.o, ...w)); if (top) { if (!deco.sel || deco.sel.id !== top.i.id) { drop(); pickUp({ ...top.i }); } const c = tile(w), i = deco.sel; ptr.drag = { dx: c.x - i.x, dy: c.y - i.y, wx: w[0], wy: w[1], x0: i.x, y0: i.y }; } } });
cv.addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; if (Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 8) ptr.moved = true; if (!ptr.moved) return; const w = world(e);
  if (ptr.drag && deco && deco.sel) { const i = deco.sel, [sw, sd] = size(i); if (kind(i) === 'wall') { const right = w[0] > 0, t = ITEMS[i.k]; if (!!i.r === right) { i.r = right ? 0 : 1; i.x = i.y = 0; } if (right) { i.x = clamp(snap(w[0] / A - t.w / 2), N - t.w); i.y = 0; } else { i.y = clamp(snap(-w[0] / A - t.w / 2), N - t.w); i.x = 0; } } else { const c = tile(w); i.x = clamp(snap(c.x - ptr.drag.dx), N - sw); i.y = clamp(snap(c.y - ptr.drag.dy), N - sd); } tools(); }
  else { follow = false; cam.x = ptr.cx - (e.clientX - ptr.sx) / zoom; cam.y = ptr.cy - (e.clientY - ptr.sy) / zoom; } });
const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const p = ptr; ptr = null; if (deco) { if (p.drag) { if (p.moved) settle(); } else if (!p.moved) drop(); return; } if (p.moved || e.type === 'pointercancel') return; tap(p.w, e); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function tap(w, e) {
  for (const d of [...drawn].reverse()) {
    if (d.i && !ITEMS[d.i.k].seats && !kind(d.i)) { if (hit(d.s, ...d.o, ...w)) break; continue; }
    if (!hit(d.s, ...d.o, ...w)) continue;
    if (d.u) return d.u === me ? actionsPop(e) : personPop(d.u, e);
    if (d.pr) return home() ? grab(d.pr) : (SND.squeak(), toast(`Only ${nameOf(room)} can pick that up.`));
    if (d.i && ITEMS[d.i.k].seats) { const taken = Object.entries(people).filter(([u, q]) => u !== me && ((q.sit || q.want) || {}).i === d.i.id).map(([, q]) => (q.sit || q.want).s), free = ITEMS[d.i.k].seats.map((s, n) => n).filter(n => !taken.includes(n)); if (!free.length) return toast("Someone's already sitting there."); const c = tile(w), n = free.sort((a, b) => { const p = seatPos(d.i, a), q = seatPos(d.i, b); return Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y); })[0], s = seatPos(d.i, n); return walkTo(s.x, s.y, { i: d.i.id, s: n }); }
    if (kind(d.i) === 'rug') break;
  }
  if (w[0] > 38 && w[0] < 82 && w[1] < w[0] / 2 && w[1] > w[0] / 2 - 90) return home() ? visitSheet() : enter(me);
  const c = tile(w); if (c.x > -.4 && c.y > -.4 && c.x < N + .4 && c.y < N + .4) walkTo(clamp(c.x, N - .01), clamp(c.y, N - .01));
}

/* ---------- pop-ups and sheets ---------- */
function hidePop() { $('pop').hidden = true; }
function pop(e, title, btns) { const p = $('pop'); p.replaceChildren(el('strong', { textContent: title }), el('div', { className: 'g2' }, ...btns.map(([t, f, c]) => el('button', { textContent: t, className: c || '', on: () => { hidePop(); f(); } })))); p.hidden = false; const r = p.getBoundingClientRect(), b = $('game').getBoundingClientRect(); p.style.left = Math.max(8, Math.min(b.width - r.width - 8, e.clientX + 14)) + 'px'; p.style.top = Math.max(48, Math.min(b.height - r.height - 70, e.clientY - r.height / 2)) + 'px'; }
const ACTS = [['Wave', () => act('wave')], ['Dance', () => act('dance')], ['Jump', () => act('jump')], ['Gasp', () => act('gasp')]];
function actionsPop(e) { pop(e, 'Show off', ACTS); }
function personPop(u, e) { pop(e, nameOf(u), [['Wave', () => act('wave')], ['Dance', () => act('dance')], ['Give a gift', () => giftSheet(u), 'good'], u === room ? ['Leave a prank', prank, 'bad'] : ['Their place', () => enter(u)]]); }
function sheet(title, ...c) { hidePop(); sheetOpen = title; $('sheetT').textContent = title; $('sheetB').replaceChildren(...c); $('sheet').hidden = false; $('sheetX').focus({ preventScroll: true }); $('sheetB').scrollTop = 0; }
function closeSheet() { sheetOpen = null; $('sheet').hidden = true; }
$('sheetX').onclick = closeSheet; $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) closeSheet(); });
const thumb = k => { const t = pic(Art.thumb(k), 84, 60); return t; };
const price = n => el('span', { className: 'pr' }, pic(SPR, 15, 15), n.toLocaleString());
const SPR = '<svg viewBox="0 0 22 22" stroke-width="4.500" stroke-linecap="round"><path d="M4 15l5 4" stroke="#8fd9ff"/><path d="M5 4l3 6" stroke="#ff8fb8"/><path d="M13 9l5-5" stroke="#f2b134"/><path d="M14 17l5-3" stroke="#8ed67f"/></svg>';
let shopTab = 'Seats';
const TABS = { Seats: ['chairP', 'stool', 'sofaR', 'sofaB', 'bed', 'throne'], Things: ['plant', 'lamp', 'table', 'lava', 'round', 'shelf', 'stove', 'desk', 'fridge', 'tv', 'arcade'], 'Rugs & walls': ['clock', 'picC', 'picS', 'window', 'rugS', 'rugR', 'rugB'], Paint: [] };
function shopSheet() {
  const c = mineP().coins || 0, own = mineP().own || {}, tabs = el('div', { className: 'tabs' }, ...Object.keys(TABS).map(t => el('button', { textContent: t, className: t === shopTab ? 'on' : '', on: () => { shopTab = t; shopSheet(); } }))), g = el('div', { className: 'cards' });
  for (const k of TABS[shopTab]) { const t = ITEMS[k], n = (mineP().inv || {})[k] || 0; g.append(el('article', {}, thumb(k), el('h3', { textContent: t.n }), el('small', { textContent: n ? `${n} in storage` : t.seats ? `Seats ${t.seats.length}` : ' ' }), el('button', { className: 'buy', disabled: c < t.p, 'aria-label': `Buy ${t.n} for ${t.p}`, on: () => { if ((mineP().coins || 0) < t.p) return; saveMe({ coins: mineP().coins - t.p, inv: inv(k, 1) }); SND.coin(); toast(`${t.n} is in your storage. Tap Decorate to place it.`); setTimeout(() => sheetOpen === 'Shop' && shopSheet(), 60); } }, price(t.p)))); }
  if (shopTab === 'Paint') for (const [set, key, what] of [[Art.WALLS, 'wall', 'Walls'], [Art.FLOORS, 'floor', 'Floor']]) for (const k in set) { const [n, p, col] = set[k], id = key + '_' + k, has = !p || own[id], used = (P[me] && myHouse()[key] || (key === 'wall' ? 'mint' : 'oak')) === k; const sw = el('span', { className: 'sw' }); sw.style.background = col; g.append(el('article', {}, sw, el('h3', { textContent: n }), el('small', { textContent: what }), el('button', { className: 'buy', disabled: used || (!has && c < p), on: () => { if (!has) { saveMe({ coins: mineP().coins - p, ['own/' + id]: true }); SND.coin(); } net.update('town/houses/' + me, { [key]: k }).catch(fail); setTimeout(() => sheetOpen === 'Shop' && shopSheet(), 80); } }, used ? 'In use' : has ? 'Use it' : price(p)))); }
  sheet('Shop', tabs, g);
}
let mine = {}; const myHouse = () => mine || {};
function earnSheet() {
  const p = mineP(), t = net.now(), left = (p.shift || 0) + SHIFT - t, pals = Object.keys(L).filter(u => u !== me && members[u] && online(u)).length, amt = 100 + 25 * pals, day = Math.floor((t - new Date().getTimezoneOffset() * 6e4) / DAY), ready = p.day !== day;
  const row = (h, d, b, on, f) => el('article', { className: 'row' }, el('div', {}, el('h3', { textContent: h }), el('p', { textContent: d })), el('button', { className: 'buy', disabled: !on, on: f }, b));
  sheet('Earn', el('p', { className: 'note', textContent: 'These are practice Sprinkles for now. Your real Sweet Swap Sprinkles come in once the two games are connected.' }),
    row('Candy Factory shift', left > 0 ? `You can clock in again in ${(m => `${Math.floor(m / 60)}h ${m % 60}m`)(Math.ceil(left / 6e4))}.` : pals ? `100, plus ${25 * pals} because ${pals === 1 ? 'someone else is' : pals + ' others are'} on too.` : '100, plus 25 for each family member who is on at the same time.', left > 0 ? 'Resting' : price(amt), left <= 0, () => { saveMe({ coins: (p.coins || 0) + amt, shift: net.now() }); SND.coin(); toast(`Shift done! You earned ${amt}.`); closeSheet(); }),
    row('Daily bonus', ready ? 'Just for dropping by.' : 'Come back tomorrow for another one.', ready ? price(150) : 'Collected', ready, () => { saveMe({ coins: (p.coins || 0) + 150, day }); SND.coin(); toast('Daily bonus: 150!'); closeSheet(); }));
}
function family() { return Object.keys(members).sort((a, b) => (b === me) - (a === me) || online(b) - online(a) || nameOf(a).localeCompare(nameOf(b))); }
function visitSheet() {
  sheet('Visit', ...family().map(u => { const on = online(u), w = on && L[u].room; return el('article', { className: 'row' }, pic(Art.personArt((P[u] || {}).look, 'st', true), 54, 58), el('div', {}, el('h3', { textContent: u === me ? 'Your place' : poss(nameOf(u)) + ' place' }), el('p', { textContent: !P[u] ? "Hasn't moved in yet." : u === me ? (home() ? "You're here." : 'Head back home.') : on ? (w === u ? 'Home right now.' : w === me ? 'At your place right now!' : `At ${poss(nameOf(w))} place.`) : 'Out. You can still drop by.' })), el('button', { className: 'buy', disabled: !P[u] || room === u, on: () => { closeSheet(); enter(u); } }, room === u ? 'Here' : 'Go')); }));
}
function giftSheet(u) {
  const iv = mineP().inv || {}, ks = Object.keys(iv).filter(k => iv[k] > 0 && ITEMS[k]);
  sheet('Gift for ' + nameOf(u), ks.length ? el('div', { className: 'cards' }, ...ks.map(k => el('article', {}, thumb(k), el('h3', { textContent: ITEMS[k].n }), el('small', { textContent: iv[k] + ' in storage' }), el('button', { className: 'buy', textContent: 'Give', on: async () => { closeSheet(); if (!((mineP().inv || {})[k] > 0)) return; const i = inv(k, -1); try { await net.push('mail/' + u, { from: me, type: 'fl_gift', k, at: net.stamp() }); await saveMe({ inv: i }); SND.coin(); toast(`${ITEMS[k].n} sent to ${nameOf(u)}.`); } catch (e) { fail(e); } } })))) : el('p', { className: 'note', textContent: 'Your storage is empty. Buy something in the Shop, or store something from your room, then come back.' }));
}
function noteSheet(u) { const t = el('textarea', { maxLength: 200, rows: 3, 'aria-label': 'Note' }); sheet('Note for ' + nameOf(u), t, el('button', { className: 'big', textContent: 'Leave note', on: async () => { const m = t.value.trim(); if (!m) return; try { await net.push('mail/' + u, { from: me, type: 'fl_note', m, at: net.stamp() }); closeSheet(); toast('Note left for ' + nameOf(u) + '.'); } catch (e) { fail(e); } } })); }
let mail = {}, claiming = new Set();
const letters = () => Object.entries(mail || {}).filter(([, m]) => m && (m.type === 'fl_gift' && ITEMS[m.k] || m.type === 'fl_note'));
function mailSheet() {
  const l = letters();
  sheet('Mail', ...(l.length ? l.map(([id, m]) => el('article', { className: 'row' }, m.type === 'fl_gift' ? thumb(m.k) : pic(Art.personArt((P[m.from] || {}).look, 'st', true), 54, 58), el('div', {}, el('h3', { textContent: m.type === 'fl_gift' ? `${ITEMS[m.k].n} from ${nameOf(m.from)}` : 'Note from ' + nameOf(m.from) }), el('p', { textContent: m.type === 'fl_note' ? String(m.m).slice(0, 200) : 'A present for your place!' })), el('button', { className: 'buy', textContent: m.type === 'fl_gift' ? 'Keep it' : 'Done', on: async () => { if (claiming.has(id)) return; claiming.add(id); try { await net.remove('mail/' + me + '/' + id); if (m.type === 'fl_gift') { await saveMe({ inv: inv(m.k, 1) }); SND.coin(); } } catch (e) { claiming.delete(id); fail(e); } } }))) : [el('p', { className: 'note', textContent: 'No mail right now.' })]),
    el('h3', { textContent: 'Write to' }), el('div', { className: 'tabs' }, ...family().filter(u => u !== me).map(u => el('button', { textContent: nameOf(u), on: () => noteSheet(u) }))));
}

/* ---------- pranks ---------- */
async function prank() {
  if (home()) return; const n = Object.keys(pranks).length; if (n >= 25) return toast('This place is already full of chickens.');
  if (!((mineP().inv || {}).chicken > 0) && (mineP().coins || 0) < ITEMS.chicken.p) return toast(`A rubber chicken costs ${ITEMS.chicken.p} Sprinkles.`);
  const q = person(me), use = (mineP().inv || {}).chicken > 0;
  try { await net.push('town/pranks/' + room, { from: me, k: 'chicken', x: Math.round(q.x * 100) / 100 + (Math.random() - .5) * .5, y: Math.round(q.y * 100) / 100 + (Math.random() - .5) * .5, at: net.stamp() }); await saveMe(use ? { inv: inv('chicken', -1) } : { coins: mineP().coins - ITEMS.chicken.p }); SND.squeak(); toast(`Chicken planted. ${nameOf(room)} will find it.`); } catch (e) { fail(e); }
}
async function grab(id) { if (claiming.has(id)) return; claiming.add(id); const f = pranks[id].from; SND.squeak(); try { await net.remove('town/pranks/' + me + '/' + id); await saveMe({ inv: inv('chicken', 1) }); toast(`You kept ${poss(nameOf(f))} chicken. Use it for revenge.`); } catch (e) { claiming.delete(id); fail(e); } }

/* ---------- decorating ---------- */
function decorate(on) { if (on && !home()) return toast('You can only decorate your own place.'); if (!on) { drop(); deco = null; const q = person(me); if (blocked().has(Math.floor(q.x) + ',' + Math.floor(q.y))) { q.x = q.y = 1.5; q.path = []; setLive({ room, x: 1.5, y: 1.5, sit: null }); } } else { deco = { sel: null }; follow = false; const q = person(me); if (q.sit) { q.sit = null; setLive({ sit: null }); } } document.body.classList.toggle('deco', !!on); hidePop(); tray(); tools(); setTimeout(resize, 0); }
function pickUp(i) { deco.sel = i; deco.was = i.fresh ? null : { x: i.x, y: i.y, r: i.r || 0 }; tools(); }
function writeItem(i) { const v = { k: i.k, x: i.x, y: i.y, r: i.r || 0 }; house.items = { ...(house.items || {}), [i.id]: v }; return net.set(`town/houses/${me}/items/${i.id}`, v).catch(fail); }
function settle() { const i = deco && deco.sel; if (!i) return; if (fits(i)) { if (i.fresh) { delete i.fresh; saveMe({ inv: inv(i.k, -1) }); setTimeout(tray, 60); } deco.was = { x: i.x, y: i.y, r: i.r || 0 }; writeItem(i); SND.put(); } tools(); }
function drop() { const i = deco && deco.sel; if (!i) return; if (!fits(i)) { if (i.fresh) toast(`${ITEMS[i.k].n} went back to storage.`); else { Object.assign(i, deco.was); writeItem(i); } } else settle(); deco.sel = null; tools(); }
function turn() { const i = deco.sel; if (!i) return; const o = { ...i }; if (kind(i) === 'wall') { i.r = i.r ? 0 : 1; const v = i.r ? i.x : i.y; i.r ? (i.y = v, i.x = 0) : (i.x = v, i.y = 0); } else { i.r = i.r ? 0 : 1; const [w, d] = size(i); i.x = clamp(i.x, N - w); i.y = clamp(i.y, N - d); } if (fits(i)) settle(); else if (kind(i) === 'wall') { const p = spot(i); p ? (Object.assign(i, p), settle()) : Object.assign(i, o); } tools(); }
function store() { const i = deco.sel; if (!i) return; if (!i.fresh) { const it = { ...house.items }; delete it[i.id]; house.items = it; net.remove(`town/houses/${me}/items/${i.id}`).catch(fail); saveMe({ inv: inv(i.k, 1) }); } deco.sel = null; SND.pop(); tools(); setTimeout(tray, 60); }
function spot(i) { const t = { ...i }; for (const r of [i.r || 0, i.r ? 0 : 1]) { t.r = r; const [w, d] = size(t), c = []; for (let x = 0; x <= N - w; x += .5) for (let y = 0; y <= N - d; y += .5) if (kind(i) !== 'wall' || (r ? x === 0 : y === 0)) c.push([x, y]); const m = kind(i) === 'wall' ? 5 : 4; c.sort((a, b) => Math.hypot(a[0] + w / 2 - m, a[1] + d / 2 - m) - Math.hypot(b[0] + w / 2 - m, b[1] + d / 2 - m)); for (const [x, y] of c) { t.x = x; t.y = y; if (fits(t)) return { x, y, r }; } } return null; }
function fromTray(k) { drop(); const i = { id: 'i' + net.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), k, x: 0, y: 0, r: 0, fresh: true }, p = spot(i); if (!p) return toast("There's no room for that. Store something first."); Object.assign(i, p); pickUp(i); settle(); }
function tray() { const iv = mineP().inv || {}, ks = Object.keys(iv).filter(k => iv[k] > 0 && ITEMS[k]); $('tray').replaceChildren(...(ks.length ? ks.map(k => el('button', { className: 'ti', 'aria-label': `Place ${ITEMS[k].n}`, on: () => fromTray(k) }, thumb(k), el('span', { textContent: ITEMS[k].n + (iv[k] > 1 ? ` x${iv[k]}` : '') }))) : [el('p', { textContent: 'Storage is empty. Tap a piece in your room to move it, or buy more in the Shop.' })])); }
function tools() { const i = deco && deco.sel; $('tools').hidden = !i; if (i) { $('tname').textContent = ITEMS[i.k].n; $('tname').className = fits(i) ? '' : 'no'; } }
$('bTurn').onclick = turn; $('bStore').onclick = store; $('bDone').onclick = () => decorate(false);

/* ---------- making your person ---------- */
function creator(first) {
  let l = { ...Art.LOOK0, ...(mineP().look || {}) }, tab = 'Hair'; const prev = el('div', { className: 'prev' }), body = el('div', { className: 'opts' }), tabs = el('div', { className: 'tabs' });
  const draw = () => { prev.replaceChildren(pic(Art.personArt(l, 'st').svg, 156, 200)); const sw = (arr, key, lab) => el('div', { className: 'sws', role: 'group', 'aria-label': lab }, ...arr.map((c, i) => { const b = el('button', { className: l[key] === i ? 'on' : '', 'aria-label': `${lab} ${i + 1}`, on: () => { l[key] = i; draw(); } }); b.style.background = c; return b; })), ch = (o, key, nm) => el('div', { className: 'heads' }, ...Object.keys(o).map(k => el('button', { className: l[key] === k ? 'on' : '', on: () => { l[key] = k; draw(); } }, pic(key === 'top' ? Art.personArt({ ...l, top: k }, 'st').svg : Art.personArt({ ...l, [key]: k }, 'st', true), 50, 56), el('span', { textContent: nm(k) }))));
    tabs.replaceChildren(...['Hair', 'Face', 'Clothes', 'Extras'].map(t => el('button', { textContent: t, className: t === tab ? 'on' : '', on: () => { tab = t; draw(); body.scrollTop = 0; } })));
    body.replaceChildren(...{ Hair: () => [ch(Art.HAIRS, 'hair', k => Art.HAIRN[k]), sw(Art.HAIRC, 'hc', 'Hair color')], Face: () => [el('h3', { textContent: 'Skin' }), sw(Art.SKINS, 'skin', 'Skin'), el('h3', { textContent: 'Eyes' }), sw(Art.EYEC, 'eye', 'Eyes'), el('h3', { textContent: 'Size' }), el('div', { className: 'tabs' }, el('button', { textContent: 'Grown-up', className: l.kid ? '' : 'on', on: () => { l.kid = 0; draw(); } }), el('button', { textContent: 'Kid', className: l.kid ? 'on' : '', on: () => { l.kid = 1; draw(); } }))], Clothes: () => [ch(Art.TOPS, 'top', k => Art.TOPS[k][0]), el('h3', { textContent: 'Top' }), sw(Art.CLOTH, 'tc', 'Top color'), el('h3', { textContent: 'Pants' }), sw(Art.PANTC, 'pc', 'Pants color')], Extras: () => [ch(Art.XTRA, 'x', k => Art.XTRA[k][0])] }[tab]()); };
  draw(); sheet(first ? 'Make your person' : 'Change your look', el('div', { className: 'maker' }, prev, el('div', { className: 'mk2' }, tabs, body)), el('button', { className: 'big stick', textContent: first ? 'Move in' : 'Save', on: async () => { if (first) { try { await net.set('town/players/' + me, { look: l, coins: 1000, inv: STARTINV, at: net.stamp() }); await net.update('town/houses/' + me, START); } catch (e) { return fail(e); } } else saveMe({ look: l }); $('sheetX').hidden = false; closeSheet(); if (first) { begin(); toast('Welcome home! Tap the floor to walk, or tap your chair to sit.'); } } })); $('sheetX').hidden = !!first;
}
function youSheet() { sheet('You', el('button', { className: 'big', textContent: 'Change your look', on: () => creator(false) }), el('button', { className: 'big plain', textContent: mute ? 'Turn sound on' : 'Turn sound off', on: () => { mute = !mute; try { localStorage.setItem('famlife-mute', mute ? '1' : '0'); } catch (e) {} youSheet(); } }), el('button', { className: 'big plain', textContent: net.live ? 'Sign out' : 'Leave practice', on: async () => { await net.update('town/live/' + me, { on: false }).catch(() => {}); await net.signOut(); location.reload(); } })); }

/* ---------- moving between homes ---------- */
function enter(u) {
  if (deco) decorate(false); unsub.forEach(f => f()); unsub = []; room = u; people = {}; house = {}; pranks = {}; announced = ''; const q = person(me); q.x = q.y = 1.5; follow = true; cam.x = 0; cam.y = 120;
  setLive({ room: u, x: 1.5, y: 1.5, sit: null }); hud();
  unsub.push(net.on('town/houses/' + u, v => { house = v || {}; if (deco && deco.sel && !deco.sel.fresh && house.items && !house.items[deco.sel.id]) deco.sel = null; }), net.on('town/pranks/' + u, v => { const was = Object.keys(pranks).length; pranks = {}; for (const k in v || {}) if (v[k] && Number.isFinite(v[k].x) && Number.isFinite(v[k].y) && members[v[k].from]) pranks[k] = v[k]; const n = Object.keys(pranks).length; if (home() && n > was) { const by = [...new Set(Object.values(pranks).map(p => nameOf(p.from)))].join(' and '); toast(`${n === 1 ? 'A rubber chicken' : n + ' rubber chickens'}! ${by} was here. Tap to pick up.`); SND.squeak(); } })); syncPeople();
}
function hud() {
  $('coins').textContent = (mineP().coins || 0).toLocaleString(); $('place').textContent = home() ? 'Your place' : poss(nameOf(room)) + ' place'; $('bHome').hidden = home(); $('bPrank').hidden = home(); $('bDeco').hidden = !home();
  const n = letters().length; $('mailN').hidden = !n; $('mailN').textContent = n;
  const f = $('faces'), key = family().map(u => u + online(u) + lookKey((P[u] || {}).look)).join(); if (f.dataset.k !== key) { f.dataset.k = key; f.replaceChildren(...family().filter(u => u !== me).slice(0, 5).map(u => el('button', { className: online(u) ? 'on' : '', 'aria-label': `${nameOf(u)}, ${online(u) ? 'on now' : 'not on'}`, on: () => visitSheet() }, pic(Art.personArt((P[u] || {}).look, 'st', true), 36, 40)))); }
}
const open = f => () => { if (deco) decorate(false); f(); };
$('bDeco').onclick = () => decorate(true); $('bShop').onclick = open(shopSheet); $('bVisit').onclick = open(visitSheet); $('bMail').onclick = open(mailSheet); $('bEarn').onclick = open(earnSheet); $('bYou').onclick = open(youSheet); $('bHome').onclick = () => enter(me); $('bPrank').onclick = prank; $('bAct').onclick = e => $('pop').hidden ? actionsPop({ clientX: e.clientX, clientY: innerHeight - 140 }) : hidePop();
$('chat').onsubmit = e => { e.preventDefault(); say($('msg').value); $('msg').value = ''; $('msg').blur(); };

/* ---------- starting ---------- */
function begin() {
  started = true; $('gate').hidden = true; $('game').hidden = false; resize(); net.bye('town/live/' + me, { on: false });
  enter(me); let was = true; net.onLink(on => { if (on && !was) { net.bye('town/live/' + me, { on: false }); const q = person(me); setLive({ room, x: q.x, y: q.y, sit: q.sit || null }); toast("You're back online."); } if (!on && was) toast('Lost the connection. Trying again…'); was = on; });
}
async function login(uid) {
  me = net.uid = uid; let first;
  try { members = await Promise.race([net.get('members'), new Promise((_, r) => setTimeout(() => r({ code: 'network' }), 15000))]) || {}; if (!members[me]) throw { code: 'permission' }; first = await net.get('town/players/' + me); }
  catch (e) { gate(/permission/i.test(String(e.code || e.message)) ? "This login isn't on the Famville family list yet." : "Can't reach Famville. Check your internet, then reload."); return; }
  P[me] = first || undefined; net.on('members', v => { if (v) { members = v; if (started) hud(); } });
  net.on('town/players', v => { P = v || {}; if (started) { hud(); if (deco) tray(); } }); net.on('town/live', v => { L = v || {}; if (started) { syncPeople(); hud(); } }); net.on('mail/' + me, v => { const n = letters().length; mail = v || {}; if (started) { hud(); if (letters().length > n) toast('You have mail!'); if (sheetOpen === 'Mail') mailSheet(); } }); net.on('town/houses/' + me, v => { mine = v || {}; });
  $('gate').hidden = true; $('game').hidden = false; if (first && first.look) begin(); else creator(true);
}
function gate(msg) { $('game').hidden = true; $('gate').hidden = false; $('form').hidden = false; $('wait').hidden = true; $('err').textContent = msg || ''; }
$('form').onsubmit = async e => { e.preventDefault(); $('err').textContent = ''; $('go').disabled = true; try { await net.signIn($('email').value.trim(), $('pw').value); $('pw').value = ''; } catch (x) { const c = String(x.code || x.message); $('err').textContent = /invalid|wrong|not-found/.test(c) ? "That email and password don't match. Check for typos." : /too-many/.test(c) ? 'Too many tries. Wait a few minutes.' : "Can't reach Famville. Check your internet, then try again."; } $('go').disabled = false; };
$('try').onclick = () => { location.search = '?practice'; };
addEventListener('resize', () => started && resize()); if (window.ResizeObserver) new ResizeObserver(() => started && resize()).observe(cv);
document.addEventListener('visibilitychange', () => { if (started && !document.hidden) { const q = person(me); setLive({ room, x: q.x, y: q.y, sit: q.sit || null }); } });
requestAnimationFrame(frame);
const qs = new URLSearchParams(location.search);
if (qs.has('practice')) { net = practice(qs.get('practice') || 'you'); login(net.uid); }
else { net = famville(); net.onUser(u => u ? login(u) : gate()); setTimeout(() => { if (!me) gate(); }, 9000); }
if (qs.has('test')) window.__fl = { get s() { return { room, house, pranks, people, P, L, deco, cam, zoom, W, H, mail }; }, iso, walkTo, enter, fits, list, order };
