// N4 DST check card on /meet/clock/ (#dst): weekly meeting → dated local-time shifts per city, pin switch, poll deep link ref=dst, no overflow 390/1000. Usage: node meet/dst.playwright.js [siteBase] [shotdir]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2]||'https://kyj5482.github.io/helpful-studio/',dir=process.argv[3]||require('os').tmpdir();let fails=0;
for(const [w,h] of [[1000,900],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(base+'meet/clock/#c=Asia/Seoul,America/New_York,Europe/London,Australia/Sydney');await p.waitForSelector('#dstl li');
await p.click('#dstw button:has-text("Wed")');
const items=await p.$$eval('#dstl li',l=>l.map(x=>x.innerText.replace(/\n/g,' | ')));console.log(w,items);
const s=await p.textContent('#dsts');console.log(s);
const href=await p.getAttribute('#dstpoll','href');console.log(href);
// W176: the date is computed, not typed: the first Wednesday whose New York offset differs from the Wednesday before it
const ny=t=>new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',timeZoneName:'longOffset'}).formatToParts(t).find(x=>x.type==='timeZoneName').value;let q=new Date();while(q.getUTCDay()!==3)q=new Date(+q+864e5);q.setUTCHours(18,0,0,0);const o0=ny(q);while(ny(q)===o0)q=new Date(+q+7*864e5);
const day=q.toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});console.log('New York expected on',day);
const ok=items.some(t=>t.includes(day)&&/New York/.test(t))&&items.some(t=>/London/.test(t))&&items.some(t=>/Sydney/.test(t))&&href.includes('ref=dst')&&href.includes('g=America')&&errs.length===0;
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
if(!ok||ov){fails++;console.log('FAIL',errs,ov)}
// switch pin to New York: Seoul should now move
await p.click('#cvz button:has-text("New York")');const it2=await p.$$eval('#dstl li',l=>l.map(x=>x.innerText.replace(/\n/g,' | ')));console.log('pinNY',it2.slice(0,2));if(!(await p.textContent('#dsts')).includes('New York'))fails++;
await p.locator('#dst').screenshot({path:dir+'/dst-'+w+'.png'});await p.close()}
// E6: BC stays on UTC-7 all year (tz 2026e) -> Los Angeles shifts, Vancouver never listed
{const p=await b.newPage({viewport:{width:1000,height:900}});await p.goto(base+'meet/clock/#c=Asia/Seoul,America/Vancouver,America/Los_Angeles');await p.waitForSelector('#dstl li');await p.click('#dstw button:has-text("Wed")');
const it=await p.$$eval('#dstl li',l=>l.map(x=>x.innerText));const v=it.some(t=>/Los Angeles/.test(t))&&!it.some(t=>/Vancouver/.test(t));console.log('vancouver',v?'ok':'FAIL',it.length);if(!v)fails++;await p.close()}
// 12-14 distribution: inbound links go to clock/#dst (guides, llms, kit replies) — the card must be on screen, not the page top
for(const [w,h] of [[390,844],[1000,900]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.route('**/api/v?**',r=>r.fulfill({status:204,body:''}));await p.goto(base+'meet/clock/?ref=social#dst');await p.waitForSelector('#dstl li');await p.waitForTimeout(800);
const top=await p.evaluate(()=>Math.round(document.getElementById('dst').getBoundingClientRect().top));const ok=top>=-4&&top<h*0.5;console.log(w,'#dst landing top',top,ok?'ok':'FAIL');if(!ok)fails++;await p.close()}
await b.close();console.log(fails?'FAIL':'PASS');process.exit(fails)})();
