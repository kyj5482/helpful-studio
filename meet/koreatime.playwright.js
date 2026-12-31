// W163 /meet/korea-time/: Korean time difference calculator. Tool = Intl for every city over a year of clock changes, tap paths, day edges, copy, poll link, no overflow. API mocked.
// Usage: node meet/koreatime.playwright.js [siteBase] [shotdir]
const {chromium}=require('playwright');const B=process.argv[2]||'https://kyj5482.github.io/helpful-studio/',S=process.argv[3]||require('os').tmpdir();
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};const U=B+'meet/korea-time/';
(async()=>{await Promise.all([[390,844],[1000,900]].map(async([w,h])=>{
  const b=await chromium.launch(),c=await b.newContext({viewport:{width:w,height:h},locale:'ko-KR',timezoneId:'Asia/Seoul',permissions:['clipboard-read','clipboard-write']});const hits=[];
  await c.route('**/api/v?**',r=>{hits.push(new URL(r.request().url()).search);r.fulfill({status:204,body:''})});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.clock.install({time:new Date('2027-01-12T03:00:00Z')});// Tue Jan 12, noon in Seoul
  const r=await p.goto(U);ok(r.status()===200,w+' page 200');if(r.status()!==200){await b.close();return}
  await p.waitForSelector('#tool:not([hidden])',{timeout:5000});const T=i=>p.textContent('#'+i),tap=(q,t)=>p.click(q+' button:text-is("'+t+'")');
  // first view: LA, 9 AM tomorrow in Seoul = 4 PM the day before in LA
  ok(await T('from')==='한국 1월 13일(수) 오전 9시는',w+' first view: '+await T('from'));
  ok(await T('to')==='로스앤젤레스 (LA) 1월 12일(화) 오후 4시',w+' LA: '+await T('to'));ok(/17시간 느려요/.test(await T('diff')),w+' '+await T('diff'));
  ok((await p.locator('#out').boundingBox()).y<h,w+' the answer starts on the first screen');
  await p.screenshot({path:`${S}/koreatime-${w}.png`,fullPage:true});
  // W168: the hour alone does not make it working time: Seoul's Monday morning is Sunday in LA, LA's Friday afternoon is Saturday in Seoul
  ok(/현지는 낮 근무 시간대예요\.$/.test(await T('diff')),w+' weekday on both sides: '+await T('diff'));
  for(const[d,re]of[[/^1월 16일\(토\)/,/현지는 낮 근무 시간대지만 한국은 토요일이에요\.$/],[/^1월 17일\(일\)/,/현지는 낮이지만 토요일이에요\.$/],[/^1월 18일\(월\)/,/현지는 낮이지만 일요일이에요\.$/],[/^1월 19일\(화\)/,/현지는 낮 근무 시간대예요\.$/]]){
    for(let i=0;i<9&&!d.test(await T('d'));i++)await p.click('#dp');ok(d.test(await T('d'))&&re.test(await T('diff')),w+' '+await T('d')+' 9 AM: '+await T('diff'));if(/18/.test(d))await p.screenshot({path:`${S}/koreatime-monday-${w}.png`})}
  for(let i=0;i<9&&!/^1월 13일/.test(await T('d'));i++)await p.click('#dm');
  await tap('#way','현지 시간');ok(/^로스앤젤레스 \(LA\) 1월 12일\(화\) 오후 4시/.test(await T('from'))&&await T('to')==='한국 1월 13일(수) 오전 9시',w+' other way round keeps the moment');
  await tap('#way','한국 시간');await tap('#tq','오후 9시');await tap('#zs','뉴욕');ok(await T('to')==='뉴욕 1월 13일(수) 오전 7시',w+' New York: '+await T('to'));
  await p.click('#tp');ok(await T('t')==='오후 9시 30분',w+' half an hour later');await tap('#tq','지금');ok(await T('t')==='낮 12시'&&/^1월 12일/.test(await T('d')),w+' now: '+await T('d')+' '+await T('t'));
  ok(await p.isDisabled('#dm'),w+' no day before today');await p.click('#tm');ok(await T('t')==='오전 11시 30분',w+' half an hour earlier');
  await tap('#zs','도시 더 보기');ok(await p.locator('#zs button').count()===22,w+' all 22 cities');await tap('#zs','인도 (뭄바이·델리)');ok(/3시간 30분 느려요/.test(await T('diff')),w+' India half hour');
  ok(await p.getAttribute('#poll','href')==='../?ref=ko#/?tz=Asia%2FSeoul&g=Asia/Kolkata&on='+Date.parse('2027-01-12T02:30Z')/6e4+'&h=2',w+' poll link carries the 11:30 AM chosen above (W198)');
  await p.click('#cp');await p.clock.runFor(100);const txt=await p.evaluate(()=>navigator.clipboard.readText());ok(/^한국: .+\n인도 \(뭄바이·델리\): .+/.test(txt),w+' copied: '+JSON.stringify(txt));
  // page data = the browser's own rules, 3 moments a week for a year; zones whose rules changed in 2026 are skipped (old browsers), bcrule.test.py checks them
  const diffs=await p.evaluate(()=>{const C=JSON.parse(document.getElementById('kd').textContent),out=[];let n=0;for(const[name,z,st]of C){if(z==='America/Vancouver')continue;const f=new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
    for(let u=st[0][0];u<st[0][0]+365*1440;u+=3360){const o={};for(const q of f.formatToParts(new Date(u*6e4)))o[q.type]=+q.value;const real=Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute)/6e4-u;let v=st[0][1];for(const[a,x]of st)if(u>=a)v=x;n++;if(v!==real)out.push([name,u,v,real])}}return[n,out.length,out.slice(0,3)]});
  ok(diffs[0]>3000&&!diffs[1],w+' data = Intl: '+JSON.stringify(diffs));
  // summer time night in New York, Mar 14 2027: 2:30 AM does not exist → 3:30 AM EDT = 4:30 PM in Seoul
  await tap('#zs','뉴욕');await tap('#way','현지 시간');for(let i=0;i<80&&!/^3월 14일/.test(await T('d'));i++)await p.click('#dp');
  await tap('#tq','오전 9시');for(let i=0;i<13;i++)await p.click('#tm');ok(await T('t')==='오전 2시 30분'&&await T('to')==='한국 3월 14일(일) 오후 4시 30분',w+' skipped hour: '+await T('t')+' → '+await T('to'));
  await tap('#tq','오전 9시');ok(await T('to')==='한국 3월 14일(일) 오후 10시',w+' after the change: '+await T('to'));
  // W165: every Seoul page the calculator has a city for links here, opened on that city; an unknown #city = the usual first view
  const go=async(path)=>{const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(B+path);return q};
  for(const[s,n]of[['seoul-and-london','런던'],['manila-and-seoul','마닐라']]){const q=await go('meet/time/'+s+'/'),l=q.locator('main a[lang=ko]');
    if(await l.count()!==1){ok(false,w+' '+s+' links to the calculator');await q.close();continue}
    const seen=()=>hits.filter(x=>/p=ko&r=pair/.test(x)).length,had=seen();
    await l.evaluate((x,B)=>{x.href=x.href.replace('https://kyj5482.github.io/helpful-studio/',B)},B);// the links are absolute: stay on the site under test
    await l.click();await q.waitForSelector('#tool:not([hidden])',{timeout:5000});ok(await q.textContent('#zs .on')===n&&(await q.textContent('#to')).startsWith(n),w+' '+s+' → '+await q.textContent('#to'));for(let i=0;i<50&&seen()===had;i++)await new Promise(r=>setTimeout(r,100));await q.close()}// v.js loads after the tool shows: wait for its count before closing
  for(const[s,k]of[['mexico-city-and-seoul',0],['city/seoul',1],['los-angeles-and-london',0]]){const q=await go('meet/time/'+s+'/');ok(await q.locator('main a[lang=ko]').count()===k,w+' '+s+': '+k+' link(s)');
    ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' '+s+' no sideways scroll');await q.close()}
  {const q=await go('meet/korea-time/#Nowhere/City');await q.waitForSelector('#tool:not([hidden])',{timeout:5000});ok(await q.textContent('#zs .on')==='로스앤젤레스 (LA)',w+' unknown #city = LA');await q.close()}
  // W166: a visitor abroad: the page opens on their own city and the poll starts from their own clock, never from Seoul; a link's #city still wins
  for(const[z,city,href]of[['America/New_York','뉴욕','tz=Asia%2FSeoul&g=America/New_York'],['Asia/Calcutta','인도 (뭄바이·델리)','tz=Asia%2FSeoul&g=Asia/Kolkata'],['America/Phoenix','로스앤젤레스 (LA)','tz=America%2FPhoenix&g=Asia/Seoul&g=America/Los_Angeles'],['UTC','로스앤젤레스 (LA)','tz=Asia%2FSeoul&g=America/Los_Angeles']]){
    const a=await b.newContext({viewport:{width:w,height:h},locale:'ko-KR',timezoneId:z});await a.route('**/api/**',r=>r.fulfill({status:204,body:''}));const q=await a.newPage();q.on('pageerror',e=>errs.push(e.message));
    await q.goto(U);await q.waitForSelector('#tool:not([hidden])',{timeout:5000});ok(await q.textContent('#zs .on')===city,w+' '+z+' opens on '+await q.textContent('#zs .on'));
    ok(await q.getAttribute('#poll','href')==='../?ref=ko#/?'+href,w+' '+z+' poll link '+await q.getAttribute('#poll','href'));
    if(z==='America/New_York'){await q.screenshot({path:`${S}/koreatime-ny-${w}.png`});await q.click('#zs button:text-is("런던")');await q.click('#poll');await q.waitForSelector('#title',{timeout:8000});
      const t=await q.locator('main').innerText();ok(/New York/.test(t)&&/Seoul/.test(t)&&/London/.test(t),w+' poll form has New York, Seoul, London');await q.screenshot({path:`${S}/koreatime-poll-${w}.png`});await q.goto('about:blank');
      await q.goto(U+'#Europe/Paris');await q.waitForSelector('#tool:not([hidden])',{timeout:5000});ok(await q.textContent('#zs .on')==='파리',w+' #city wins over the own city')}
    await a.close()}
  const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=0,w+' no sideways scroll '+o);
  ok(/p=ko/.test(hits[0])&&!/r=/.test(hits[0])&&hits.filter(x=>/p=ko&r=pair/.test(x)).length===2,w+' counts: kind ko, from Seoul pages with ref pair: '+hits);ok(!errs.length,w+' no errors '+errs);await b.close()}));
process.exit(bad)})();
