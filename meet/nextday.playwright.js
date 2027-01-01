// W218: the world clock's converter and the Korean calculator in a tab left open until the next days. API mocked.
// Usage: node meet/nextday.playwright.js [siteBase] [shotdir]
const {chromium}=require('playwright');const B=process.argv[2]||'https://kyj5482.github.io/helpful-studio/',S=process.argv[3]||require('os').tmpdir();
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
const open=async(w,path,t0='2027-01-12T03:00:00Z')=>{const c=await b.newContext({viewport:{width:w,height:844},timezoneId:'Asia/Seoul',locale:'en-US'});await c.route('**/api/**',r=>r.fulfill({status:204,body:''}));
  const p=await c.newPage();p.on('pageerror',e=>ok(false,w+' '+path+' error: '+e.message));await p.clock.install({time:new Date(t0)});// Tue Jan 12, noon in Seoul
  await p.goto(B+path);await p.waitForFunction(()=>!document.querySelector('.nostart'));
  return{p,c,T:i=>p.textContent('#'+i),later:async t=>{await p.clock.setSystemTime(new Date(t));await p.clock.runFor(61000)}}};
await Promise.all([390,1000].flatMap(w=>[async()=>{// nothing chosen: the day moves on, the time stays
  const{p,T,later}=await open(w,'meet/korea-time/');ok(/1월 13일\(수\) 오전 9시/.test(await T('from')),w+' ko opens on '+await T('from'));
  await later('2027-01-13T08:00:00Z');ok(/1월 13일\(수\) 오전 9시/.test(await T('from')),w+' ko same day, nothing moves: '+await T('from'));
  await later('2027-01-15T03:00:00Z');ok(/1월 15일\(금\) 오전 9시/.test(await T('from')),w+' ko three days on: '+await T('from'));
  ok(await p.isDisabled('#dm'),w+' ko no day before today');await p.screenshot({path:`${S}/nextday-ko-${w}.png`});
  await p.click('#dp');ok(/1월 16일\(토\) 오전 9시/.test(await T('from')),w+' ko next day keeps 9 AM: '+await T('from'));
},async()=>{// a day the visitor picked stays; a press then goes to today at the same time, never to midnight
  const{p,T,later}=await open(w,'meet/korea-time/');await p.click('#dp');await later('2027-01-18T03:00:00Z');ok(/1월 14일\(목\) 오전 9시/.test(await T('from')),w+' ko picked day stays: '+await T('from'));
  await p.click('#dp');ok(/1월 18일\(월\) 오전 9시/.test(await T('from')),w+' ko next day = today, 9 AM: '+await T('from'));
  await later('2027-01-20T03:00:00Z');await p.click('#tp');ok(/1월 20일\(수\) 오전 9시 30분/.test(await T('from')),w+' ko half an hour later: '+await T('from'));
  await later('2027-01-22T03:00:00Z');await p.click('#tq [data-m="900"]');ok(/1월 22일\(금\) 오후 3시/.test(await T('from')),w+' ko 3 PM: '+await T('from'));
},async()=>{
  const{p,T,later}=await open(w,'meet/clock/');ok(await T('cvd')==='Tue, Jan 12',w+' clock opens on '+await T('cvd'));
  await later('2027-01-15T05:00:00Z');ok(await T('cvd')==='Fri, Jan 15'&&/^2:00\sPM$/.test(await T('cvt')),w+' clock three days on: '+await T('cvd')+' '+await T('cvt'));
  await p.click('#cvq [data-h="9"]');await p.click('#cvgo');const l=await p.innerText('#list');ok(/Fri, Jan 15/.test(l)&&!/Jan 1[123]/.test(l),w+' clock converts today: '+l.slice(0,30).replace(/\n/g,' | '));
  await p.screenshot({path:`${S}/nextday-clock-${w}.png`});
  await later('2027-01-17T05:00:00Z');ok(await T('cvd')==='Fri, Jan 15',w+' clock: a converted time on screen stays');
},async()=>{const{p,T,later}=await open(w,'meet/clock/');await p.click('#cvdp');await later('2027-01-15T05:00:00Z');ok(await T('cvd')==='Wed, Jan 13',w+' clock: a picked day stays: '+await T('cvd'))
},async()=>{// W219: opened at 11:54 PM: the nearest quarter hour is midnight of the next day
  const{p,c,T,later}=await open(w,'meet/clock/','2027-01-31T14:54:00Z'),at=async q=>(await q.textContent('#cvd')+' '+await q.textContent('#cvt')).replace(/\s/g,' ');
  ok(await at(p)==='Mon, Feb 1 12:00 AM',w+' clock at 11:54 PM opens on '+await at(p));
  await p.click('#cvgo');const l=await p.innerText('#list');ok(/Mon, Feb 1/.test(l.slice(0,30)),w+' clock converts '+l.slice(0,30).replace(/\n/g,' | '));
  ok(/at=2027-02-01T00:00,Asia\/Seoul/.test(p.url()),w+' link time: '+p.url().split('&at=')[1]);await p.screenshot({path:`${S}/midnight-${w}.png`,fullPage:true});
  const q=await c.newPage();await q.goto(p.url());await q.waitForFunction(()=>!document.querySelector('.nostart'));ok(await at(q)==='Mon, Feb 1 12:00 AM'&&await q.isVisible('#shd'),w+' the link opens on '+await at(q));await q.close();
  await p.click('#cvtm');ok(await at(p)==='Sun, Jan 31 11:30 PM',w+' half an hour earlier: '+await at(p));
},async()=>{const{p,T,later}=await open(w,'meet/clock/');await later('2027-01-14T14:54:00Z');ok(await T('cvd')==='Fri, Jan 15'&&/^12:00\sAM$/.test(await T('cvt')),w+' clock left open until 11:54 PM: '+await T('cvd')+' '+await T('cvt'))}].map(f=>f())));
await b.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
