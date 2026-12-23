/* Two players in practice mode, sharing one browser. Every save is then checked against the real Famville rules. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const T = process.env.RULES && require('targaryen'); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok ' : 'BAD', n, v ? '' : JSON.stringify(x) ?? ''); };
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(path.join(__dirname, '../index.html'))); }).listen(0), base = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, deviceScaleFactor: 2 });
  const A = await c.newPage(), B = await c.newPage(), errs = []; for (const p of [A, B]) { p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); }
  const S = (p, f, a) => p.evaluate(f, a), shot = (p, n) => p.screenshot({ path: `/tmp/fl-${n}.png` }), w = ms => new Promise(r => setTimeout(r, ms));
  const at = (p, x, y, z = 0) => S(p, ([x, y, z]) => { const s = __fl.s, [a, b] = __fl.iso(x, y, z); return [(a - s.cam.x) * s.zoom + s.W / 2, (b - s.cam.y) * s.zoom + s.H / 2]; }, [x, y, z]);
  await A.goto(base + '?practice=you&test'); await A.waitForSelector('.maker'); await w(200); await shot(A, 'maker');
  await A.click('.heads button:nth-child(5)'); await A.click('text=Move in'); await w(1500); await shot(A, 'home');
  await B.goto(base + '?practice=pal&test'); await B.click('text=Clothes'); await B.click('.heads button:nth-child(4)'); await B.click('text=Face'); await B.click('button:text-is("Kid")'); await B.click('text=Move in'); await w(800);
  // walk around furniture, then sit
  await A.bringToFront(); await w(300); let p = await at(A, 5.5, 3.5); await A.mouse.click(...p); await w(2800); let me = await S(A, () => { const q = __fl.s.people.you; return [q.x, q.y]; }); ok('walks to tapped tile', me[0] === 5.5 && me[1] === 3.5, me);
  p = await at(A, 4.75, .62, 22); await A.mouse.click(...p); await w(3200); ok('sits on the chair', await S(A, () => !!__fl.s.people.you.sit));
  // decorate
  await A.click('#bDeco'); await w(500); for (const n of ['Blue sofa', 'Coffee table', 'Red rug', 'Candy picture']) { await A.click(`#tray button[aria-label="Place ${n}"]`); await w(200); }
  await w(300); await shot(A, 'deco'); let it = await S(A, () => __fl.list().map(i => ({ ...i, ok: __fl.fits(i) }))); ok('7 pieces placed, none overlapping', it.length === 7 && it.every(i => i.ok), it);
  const sofa = it.find(i => i.k === 'sofaB'); p = await at(A, sofa.x + 1.5, sofa.y + .6, 16); const p2 = await at(A, 1.5 + 6, .6 + 7, 16); await A.mouse.move(...p); await A.mouse.down(); await A.mouse.move(p[0] + 20, p[1] + 10, { steps: 3 }); await A.mouse.move(...p2, { steps: 8 }); await A.mouse.up(); await w(200);
  let s2 = await S(A, () => __fl.list().find(i => i.k === 'sofaB')); ok('drag moves the sofa', s2.x !== sofa.x || s2.y !== sofa.y, [sofa, s2]); await A.click('#bTurn'); await w(150); ok('turn', (await S(A, () => __fl.list().find(i => i.k === 'sofaB'))).r === (sofa.r ? 0 : 1));
  await A.click('#bStore'); await w(200); ok('store', !(await S(A, () => __fl.list().some(i => i.k === 'sofaB')))); await A.click('#tray button[aria-label="Place Blue sofa"]'); await w(200); await A.click('#bDone'); await w(700);
  p = await at(A, 1.5, 0, 45); await A.mouse.click(...p); await w(200); ok('the door opens the visit list', await A.locator('#sheetT').innerText() === 'Visit'); await A.click('#sheetX');
  // shop, earn
  await A.click('#bShop'); await A.click('text=Things'); await w(200); await shot(A, 'shop'); await A.click('button[aria-label^="Buy Mini arcade"]'); await w(200); ok('buying takes coins', await S(A, () => __fl.s.P.you.coins === 100 && __fl.s.P.you.inv.arcade === 1)); await A.click('#sheetX');
  await A.click('#bEarn'); await w(150); const e = A.locator('#sheetB .buy'); await e.nth(0).click(); await w(150); await A.click('#bEarn'); ok('shift pays once, with a family bonus', await S(A, () => __fl.s.P.you.coins === 225) && await e.nth(0).isDisabled()); await shot(A, 'earn'); await A.click('#sheetX');
  // B visits, chats, waves, sits, pranks, gifts
  await B.bringToFront(); await B.click('#bVisit'); await w(200); await shot(B, 'visit'); await B.locator('.row', { hasText: "Robin's place" }).locator('button').click(); await w(900);
  ok('both see each other', await S(A, () => !!__fl.s.people.pal) && await S(B, () => !!__fl.s.people.you)); ok("visitor can't decorate", await B.locator('#bDeco').isHidden());
  await S(B, () => __fl.walkTo(4.5, 4.5)); await w(2600); ok('other player sees the walk', await S(A, () => __fl.s.people.pal.x + ',' + __fl.s.people.pal.y) === await S(B, () => __fl.s.people.pal.x + ',' + __fl.s.people.pal.y) && await S(A, () => __fl.s.people.pal.x > 4), await S(A, () => __fl.s.people.pal));
  await B.fill('#msg', 'I like what you did with the place'); await B.press('#msg', 'Enter'); await w(300); ok('chat arrives', await S(A, () => __fl.s.people.pal.say) === 'I like what you did with the place');
  await B.click('#bPrank'); await B.click('#bPrank'); await w(300); ok('two chickens', await S(A, () => Object.keys(__fl.s.pranks).length) === 2); await A.bringToFront(); await A.fill('#msg', 'Hey! What is that?'); await A.press('#msg', 'Enter'); await w(900); await shot(A, 'both'); await A.evaluate(() => document.querySelector('#msg').blur());
  const pr = await S(A, () => Object.values(__fl.s.pranks)[0]); await w(500); p = await at(A, pr.x, pr.y, 14); await A.mouse.click(...p); await w(400); ok('owner picks one up', await S(A, () => Object.keys(__fl.s.pranks).length === 1 && __fl.s.P.you.inv.chicken === 1));
  const you = await S(B, () => [__fl.s.people.you.x, __fl.s.people.you.y]); await B.bringToFront(); await w(500); p = await at(B, ...you, 40); await B.mouse.click(...p); await w(200); ok('tapping a person opens choices', await B.locator('#pop').isVisible()); await shot(B, 'pop');
  if (await B.locator('#pop').isVisible()) { await B.click('text=Give a gift'); await B.locator('.cards article', { hasText: 'Leafy plant' }).locator('button').click(); await w(300); const n0 = await S(A, () => __fl.s.P.you.inv.plant || 0); await A.bringToFront(); await A.click('#bMail'); await w(200); await A.click('text=Keep it'); await w(300); ok('gift arrives once', await S(A, () => __fl.s.P.you.inv.plant) === n0 + 1 && await S(B, () => __fl.s.P.pal.inv.plant) === 1); await A.click('#sheetX'); }
  global.logs = [...await S(A, () => __writes), ...await S(B, () => __writes)];
  await B.close({ runBeforeUnload: true }); await w(600); ok('leaving clears them from the room', !(await S(A, () => __fl.s.people.pal)));
  await A.setViewportSize({ width: 393, height: 780 }); await w(900); await shot(A, 'tall'); await A.click('#bDeco'); await w(600); await shot(A, 'talldeco'); await A.click('#bDone');
  await A.reload(); await w(1300); ok('everything is still there after reload', await S(A, () => __fl.list().length === 7), await S(A, () => __fl.list().length));
  if (T) { const rules = JSON.parse(fs.readFileSync(process.env.RULES)); let db = T.database(rules, { members: { you: 'Robin', pal: 'Pat', bud: 'Sam' } }); const all = await S(A, () => JSON.parse(localStorage.getItem('famlife-practice'))); const logs = global.logs; for (const [u, p, v] of logs) { const r = db.as({ uid: u }).write('/' + p, v); if (!r.allowed) ok('rules allow ' + u + ' -> ' + p, false); else db = r.newDatabase || db; } ok(`all ${logs.length} kinds of save are allowed by the rules`, logs.length > 5); const x = db.as({ uid: 'stranger' }); ok('strangers see nothing', !x.read('/town').allowed); ok("visitors can't move your furniture", !db.as({ uid: 'pal' }).write('/town/houses/you/items/a', null).allowed); }
  ok('no errors', !errs.length, errs); console.log(bad ? bad + ' FAILED' : 'ALL GOOD'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e.message.slice(0, 600)); process.exit(1); });
