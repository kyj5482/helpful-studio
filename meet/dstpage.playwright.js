// W46 /meet/dst/: the recurring-meeting check on its own page. JS dates = the no-JS table (browser tz data vs Python zoneinfo), tap + keyboard paths,
// link keeps every choice, clock card hands its choice over, bad links are harmless, tool on the first screen, no overflow. API mocked.
// Usage: node meet/dstpage.playwright.js [siteBase] [shotdir]
const {chromium}=require('playwright');const B=process.argv[2]||'https://kyj5482.github.io/helpful-studio/',S=process.argv[3]||require('os').tmpdir();
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};const U=B+'meet/dst/',NY='#c=America/New_York,America/Los_Angeles,Europe/London,Asia/Seoul&d=3&t=540';
(async()=>{const b=await chromium.launch();
await Promise.all([[390,844],[1000,900]].map(async([w,h])=>{
  // own browser per width: windows of one browser share the clipboard, so 390 could read what 1000 copied (12-24)
  const b=await chromium.launch(),c=await b.newContext({viewport:{width:w,height:h},timezoneId:'America/Chicago',permissions:['clipboard-read','clipboard-write'],deviceScaleFactor:1});const hits=[];await c.route('**/api/v?**',r=>{hits.push(new URL(r.request().url()).search);r.fulfill({status:204,body:''})});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  const list=()=>p.$$eval('#list li',l=>l.map(x=>[...x.children].map(y=>y.textContent)));
  await p.goto(U+'?ref=reddit');await p.waitForSelector('#list li');
  ok(await p.textContent('#zs .on')==='Chicago'&&!p.url().includes('#'),w+' starts in the visitor’s own zone, address untouched');
  ok((await p.textContent('#verdict')).startsWith('Yes. It moves for London and Seoul, first on Wed, Mar 17, 2027')||Date.now()>Date.UTC(2027,2,10),w+' verdict: '+await p.textContent('#verdict'));
  const top=await p.evaluate(()=>['days','zs','sum'].map(i=>Math.round(document.getElementById(i).getBoundingClientRect().bottom)));ok(top[1]<h,w+' day, time and cities on the first screen '+top);
  await p.screenshot({path:`${S}/dstpage-${w}.png`,fullPage:true});
  await p.goto(U+NY);await p.reload();await p.waitForSelector('#list li');const L=await list();
  // the table lists a row per changed date with all cities; the tool lists only what moved
  const T=await p.$$eval('table tr',r=>r.slice(1).map(x=>({d:x.children[0].textContent,ch:[...x.querySelectorAll('td b')].map(y=>y.textContent)})));
  ok(L.length>=3&&JSON.stringify(L.map(x=>[x[0].replace(/^From \w+, /,'From '),...x.slice(1).map(s=>s.split(' → ')[1])]))===JSON.stringify(T.slice(1).map(t=>[t.d,...t.ch])),w+' tool = table: '+JSON.stringify(L));
  await p.click('#zs button:has-text("Seoul")');ok((await list()).some(x=>x.some(s=>/^New York: /.test(s)))&&await p.evaluate(()=>document.activeElement.textContent)==='Seoul',w+' tap a city = set there; New York moves; focus kept');
  await p.click('#days button:has-text("Fri")');await p.click('#tp');await p.fill('#q','barcelona');await p.keyboard.press('Enter');
  ok(/Every Fri at 9:30 AM Seoul time/.test(await p.textContent('#sum'))&&(await p.textContent('#zs')).includes('Barcelona'),w+' day, time, typed city: '+await p.textContent('#sum'));
  await p.click('#cpl');await p.waitForFunction(()=>/Copied ✓/.test(document.querySelector('#cpl').textContent),null,{timeout:4000}).catch(()=>{});const url=await p.evaluate(()=>navigator.clipboard.readText()),L1=JSON.stringify(await list());await p.click('#cpd');await p.waitForFunction(()=>/Copied ✓/.test(document.querySelector('#cpd').textContent),null,{timeout:4000}).catch(()=>{});const txt=await p.evaluate(()=>navigator.clipboard.readText());
  ok(txt.startsWith('Every Fri at 9:30 AM Seoul time. Local times that change:\nFrom ')&&txt.includes(url),w+' copied dates carry the link');
  const p2=await c.newPage();await p2.goto(url);await p2.waitForSelector('#list li');ok(JSON.stringify(await p2.$$eval('#list li',l=>l.map(x=>[...x.children].map(y=>y.textContent))))===L1&&(await p2.textContent('#zs')).includes('Barcelona'),w+' link reopens the same check');await p2.close();
  const href=await p.getAttribute('#poll','href');ok(/ref=dst#\/\?tz=America%2FChicago&g=Asia%2FSeoul&g=America%2FNew_York/.test(href)&&href.includes('k=Barcelona'),w+' poll link '+href);
  await p.fill('#q','seoul');ok(/already in your list/.test(await p.textContent('#res')),w+' city already there: says so');await p.keyboard.press('Escape');
  await p.goto(U+'#c=Asia/Seoul,Asia/Tokyo&d=1&t=600');await p.waitForFunction(()=>/^No\./.test(document.getElementById('verdict').textContent));ok(!await p.isVisible('#cpd'),w+' nothing moves: says No, no dates to copy; hash change is followed');
  await p.click('#zs .x >> nth=1');ok(/Add a second city/.test(await p.textContent('#verdict'))&&!await p.locator('#zs .x').count(),w+' last city cannot be removed');
  await p.goto(U+'?x=1#c=Evil/Zone,<img src=x>&d=9&t=99999&k=<b>x');await p.waitForSelector('#list li');ok(/^Every Wed at 9:00 AM Chicago time/.test(await p.textContent('#sum')),w+' broken link falls back to a normal start');
  ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),w+' no overflow');ok(hits[0]==='?p=dst&r=reddit',w+' one view beacon '+hits[0]);
  // W54: western Canada FAQ, its ready link shows the checker with the right dates; also when the same link is pressed twice
  await p.goto(U);const ld=await p.$$eval('script[type="application/ld+json"]',s=>s.map(x=>JSON.parse(x.textContent)).find(x=>x['@type']==='FAQPage').mainEntity.map(q=>q.name)),h3=await p.$$eval('.faq h3',x=>x.map(y=>y.textContent));
  ok(h3.filter(x=>/Vancouver, Calgary or Winnipeg/.test(x)).length===2&&JSON.stringify(ld)===JSON.stringify(h3),w+' two western Canada questions, JSON-LD = visible FAQ ('+ld.length+')');
  for(const n of [1,2]){await p.click('.faq .try');await p.waitForFunction(()=>/Los Angeles time/.test(document.getElementById('sum').textContent));
    const y=await p.evaluate(()=>['days','sum'].map(i=>document.getElementById(i).getBoundingClientRect()).map(r=>[r.top,r.bottom]).flat());ok(y[0]>=0&&y[3]<=h,w+' ready link '+n+': checker on screen '+y.map(Math.round))}
  const van=await list();ok(van.some(x=>x[0]==='From Wed, Mar 17, 2027'&&/^Vancouver: .*10:00 AM → .*9:00 AM/.test(x[1]))||Date.now()>Date.UTC(2027,2,10),w+' LA–Vancouver '+JSON.stringify(van));
  await p.screenshot({path:`${S}/dstpage-try-${w}.png`});await p.locator('.faq').screenshot({path:`${S}/dstpage-faq-${w}.png`});
  // the clock card hands its choice over
  await p.goto(B+'meet/clock/#c=Europe/London,America/New_York');await p.waitForSelector('#dstl li');await p.click('#dstw button:has-text("Tue")');await p.click('#cvq button:has-text("3 PM")');const cl=await p.$$eval('#dstl li b',l=>l.map(x=>x.textContent));await p.click('#dstmore');await p.waitForSelector('#list li');
  ok(/Every Tue at 3:00 PM London time/.test(await p.textContent('#sum'))&&JSON.stringify((await list()).map(x=>x[0]))===JSON.stringify(cl),w+' clock card → same check here');
  ok(!errs.length,w+' no errors '+errs.join(' | '));await b.close()}));
const c=await b.newContext({javaScriptEnabled:false});const p=await c.newPage();await p.goto(U);ok(await p.isVisible('table')&&!await p.isVisible('#tool')&&(await p.locator('tbody tr').count())>=3,'without JavaScript: table, no dead controls');
await b.close();console.log(bad?'FAIL '+bad:'PASS');process.exit(bad?1:0)})();
