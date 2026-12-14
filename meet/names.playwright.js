// N6 team clock: optional person name per clock city, kept in #c=…&n=… + localStorage, never sent; ref-attributed clock beacon (?ref=). Usage: node meet/names.playwright.js [siteBase] [shotdir]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2]||'https://kyj5482.github.io/helpful-studio/',dir=process.argv[3]||require('os').tmpdir();let fails=0;const F=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}};
for(const [w,h] of [[1000,900],[390,844]]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[],beacons=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route('**/api/v?**',r=>{beacons.push(r.request().url());r.fulfill({status:204,body:''})});
await p.goto(base+'meet/clock/?ref=reddit#c=Asia/Seoul,America/New_York,Europe/London');await p.waitForSelector('#list .row');
F(beacons.some(u=>u.includes('p=clock')&&u.includes('r=reddit')),'beacon with r=reddit '+beacons);
// add a name to New York via tap + Enter
await p.click('button[aria-label="Add a person’s name for New York"]');await p.fill('#list input.nmi','Tom, <b>');await p.keyboard.press('Enter');
await p.waitForFunction(()=>location.hash.includes('&n='));
const t=await p.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));console.log(w,t);
F(t.some(x=>/^Tom b · New York/.test(x)),'row label (sanitised) '+t);
const hash=await p.evaluate(()=>location.hash);console.log(hash);F(/#c=Asia\/Seoul,America\/New_York,Europe\/London&n=,Tom%20b,$/.test(hash),'hash '+hash);
F(!beacons.some(u=>/Tom/.test(u)),'name never sent');
// the 15 s tick must not destroy an open editor: open London editor, wait, still focused
await p.click('button[aria-label="Add a person’s name for London"]');await p.waitForTimeout(300);F(await p.evaluate(()=>document.activeElement&&document.activeElement.classList.contains('nmi')),'editor focused');
await p.keyboard.press('Escape');F(!(await p.$('#list input.nmi')),'escape closes editor');
// DST list uses the person label
await p.click('#dstw button:has-text("Wed")');const d=await p.$$eval('#dstl li',l=>l.map(x=>x.innerText).join(' | '));F(/Tom b · New York:/.test(d),'dst uses name');
F(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no overflow');
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:dir+'/names-'+w+'.png'});
// shared link opens with names; clearing the name removes &n=
const p2=await ctx.newPage();await p2.route('**/api/v?**',r=>r.fulfill({status:204,body:''}));await p2.goto(base+'meet/clock/#c=Asia/Seoul,America/New_York&n=Mina,Tom');await p2.waitForSelector('#list .row');
const t2=await p2.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));F(/^Mina · Seoul/.test(t2[0])&&/^Tom · New York/.test(t2[1]),'shared names '+t2);
await p2.click('button[aria-label="Edit the name for New York"]');await p2.fill('#list input.nmi','');await p2.keyboard.press('Enter');await p2.click('button[aria-label="Edit the name for Seoul"]');await p2.fill('#list input.nmi','');await p2.keyboard.press('Enter');
F(!(await p2.evaluate(()=>location.hash)).includes('&n='),'cleared names drop &n=');
// QA 12-14: hostile shared link — markup in n=, an over-long name and a fake zone must render as plain text / be dropped (no element injection, no dialog)
const p3=await ctx.newPage();let dlg=0;p3.on('dialog',d=>{dlg++;d.dismiss()});await p3.route('**/api/v?**',r=>r.fulfill({status:204,body:''}));
await p3.goto(base+'meet/clock/#c=Asia/Seoul,America/New_York,Evil/Zone,Europe/London&n='+encodeURIComponent('<img src=x onerror=alert(1)>')+','+encodeURIComponent('"><svg onload=alert(2)>')+',x,AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');await p3.waitForSelector('#list .row');await p3.click('#dstw button:has-text("Wed")');await p3.waitForTimeout(300);
const t3=await p3.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));console.log(w,'hostile',t3);
F(t3.length===3,'fake zone dropped '+t3);F(!t3.join('').includes('<'),'no raw markup in labels '+t3);
F(await p3.evaluate(()=>!document.querySelector('#list img,#dstl img,[onerror],[onload]')),'no injected elements');
F(t3.every(x=>x.split(' · ')[0].length<=24),'names capped at 24 chars '+t3);F(dlg===0,'no dialog');await p3.close();
F(errs.length===0,'errors '+errs);await ctx.close()}
await b.close();console.log(fails?'FAIL '+fails:'PASS names');process.exit(fails?1:0)})();
