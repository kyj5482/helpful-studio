// W97 /meet/dst/ on a phone: any half hour in at most 4 taps (9 AM → 4 PM was 14), and removing a city keeps the search box
// unfocused, so a phone does not open its keyboard over the answer. View beacon mocked.
// Usage: node meet/dsttaps.playwright.js [siteBase] [shotdir]
const {chromium}=require('playwright');const B=process.argv[2]||'https://kyj5482.github.io/helpful-studio/',S=process.argv[3];
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
await Promise.all([[320,568,true],[390,844,true],[1000,900,false]].map(async([w,h,touch])=>{
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,timezoneId:'America/New_York'});await c.route('**/api/v?**',r=>r.fulfill({status:204,body:''}));
  const p=await c.newPage(),errs=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
  const press=l=>touch?l.tap():l.click(),mins=()=>p.evaluate(()=>+new URLSearchParams(location.hash.slice(1)).get('t')),day=1440;
  try{
  await p.goto(B+'meet/dst/#c=America/New_York,Europe/London,Asia/Seoul&d=3&t=540');await p.waitForSelector('#list li');
  const quick=await p.$$eval('#tq button',l=>l.map(x=>+x.dataset.m)).catch(()=>[]);
  const gap=(a,b)=>{const d=Math.abs(a-b)%day;return Math.min(d,day-d)/30},cost=t=>Math.min(gap(540,t),...quick.map(q=>1+gap(q,t)));
  // working and evening hours, when people hold calls: 7 AM to 10:30 PM
  const worst=Math.max(...Array.from({length:32},(_,i)=>cost(420+i*30)));ok(worst<=4,w+' most taps from 9 AM to any half hour, 7 AM to 10:30 PM: '+worst);
  if(quick.length){let n=0;await press(p.locator('#tq button',{hasText:'3 PM'}));n++;while(await mins()<960&&n<20){await press(p.locator('#tp'));n++}
    ok(n===3&&await p.textContent('#t')==='4:00 PM'&&/^Every Wed at 4:00 PM New York time/.test(await p.textContent('#sum')),w+' 4 PM reached in '+n+' taps, answer follows');
    ok(!await p.locator('#tq .on').count(),w+' 4 PM: no quick time marked');await press(p.locator('#tq button',{hasText:'6 PM'}));
    ok(await p.locator('#tq [aria-pressed=true]').textContent()==='6 PM',w+' 6 PM marked as chosen');
    const box=await p.$$eval('#tq button',l=>l.map(x=>x.getBoundingClientRect()).map(r=>[r.width,r.height,r.top]));ok(w<375||new Set(box.map(r=>r[2])).size===1,w+' quick times in one row');ok(box.every(r=>r[0]>=44&&r[1]>=36),w+' quick times are big enough to tap');}
  if(S)await p.screenshot({path:`${S}/dsttaps-${w}.png`});
  const focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.textContent);
  await press(p.locator('[aria-label="Remove London"]'));ok(await focus()==='Seoul',w+' London removed: focus on the next city, not the search box ('+await focus()+')');
  await press(p.locator('[aria-label="Remove Seoul"]'));ok(await focus()==='New York',w+' last one removed: focus on the city left ('+await focus()+')');
  const o=await p.evaluate(()=>['zs','q'].map(i=>Math.round(document.getElementById(i).getBoundingClientRect().bottom)));ok(w<390||o[1]<=h,w+' the city box is still on the first screen '+o);
  ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),w+' no overflow');
  }catch(e){ok(false,w+' '+e.message.split('\n')[0])}
  ok(!errs.length,w+' no errors '+errs.join(' | '));await c.close()}));
await b.close();console.log(bad?'FAIL '+bad:'PASS');process.exit(bad?1:0)})();
