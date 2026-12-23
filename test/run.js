const{chromium}=require('playwright');(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:393,height:850}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///tmp/mock.html');
const go=async(e,w)=>{await p.fill('#email',e);await p.fill('#pw',w);await p.click('#go');await p.waitForTimeout(700)};
await go('a@a.co','bad');console.log(await p.innerText('#err'));
await go('a@a.co','good1');console.log(await p.innerText('#hello'),await p.innerText('ul'),'|',await p.innerText('#toast'));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/s1.png'});
await p.click('.house:nth-child(2)');await p.waitForTimeout(200);console.log(await p.innerText('#toast'),await p.evaluate(()=>W));
await p.click('#out');await p.evaluate(()=>{window.STR=1});await go('x@x.co','good1');console.log(await p.innerText('#hello'),await p.innerText('ul'));
await p.goto('file:///home/claude/famville/index.html');await p.waitForTimeout(800);console.log('real signin visible',await p.isVisible('#form'));await go('a@a.co','whatever');await p.waitForTimeout(3000);console.log('offline:',await p.innerText('#err'));await p.screenshot({path:'/tmp/s2.png'});
await b.close()})()
