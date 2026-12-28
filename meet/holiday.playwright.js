// Regression (12-15): 'Next week (Mon–Fri)' in late December silently included Dec 25 → poll on a day guests can't attend.
// Days card now shows a holiday note with a one-tap 'Skip' that removes those days. Clock is faked (no live data touched).
// Usage: node meet/holiday.playwright.js [meetBase] [shotdir]   (default LIVE)
const {chromium}=require('playwright');
const base=(process.argv[2]||'https://kyj5482.github.io/helpful-studio/meet/').replace(/\/?$/,'/');const shots=process.argv[3];
(async()=>{const b=await chromium.launch();let ok=true;const say=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)ok=false;};
// 12-15b: with a London/Sydney guest, Mon Dec 28 (Boxing Day observed) is named too; without one it is not.
for(const [w,now,expect,hash] of [[390,'2026-12-15T10:00:00',['Dec 25']],[1000,'2026-12-22T10:00:00',['Jan 1']],[390,'2027-02-10T10:00:00',[]],[390,'2026-12-22T10:00:00',['Dec 28','Jan 1'],'#/?g=Europe/London&g=Australia/Sydney'],[1000,'2026-12-15T10:00:00',['Dec 25'],'#/?g=Europe/London'],[390,'2026-12-22T10:00:00',['Jan 1'],'#/?g=Europe/Dublin'],[390,'2026-12-29T10:00:00',['Jan 4 (day off in Auckland)'],'#/?tz=Australia/Sydney&g=Pacific/Auckland'],[1000,'2026-12-29T10:00:00',[],'#/?g=Europe/London'],[390,'2027-02-10T10:00:00',['Feb 15 (day off in'],'#/?g=America/New_York&g=America/Toronto'],[1000,'2027-01-13T10:00:00',['Jan 18 (day off in'],'#/?g=America/Los_Angeles'],[1000,'2027-01-20T10:00:00',['Jan 26 (day off in'],'#/?g=Australia/Sydney'],[390,'2027-01-13T10:00:00',[],'#/?g=Europe/London'],
  // 12-22 W14: Mar–Dec 2027, Korea, and one day off in two countries from different lists (names both)
  [390,'2027-02-03T10:00:00',['Feb 8 (day off in Seoul)','Feb 9 (day off in Seoul)'],'#/?g=Asia/Seoul'],[1000,'2027-10-05T10:00:00',['Oct 11 (day off in Tokyo, Seoul +1)'],'#/?g=Asia/Tokyo&g=Asia/Seoul&g=America/Toronto&g=Europe/London'],[390,'2027-12-21T10:00:00',['Dec 27 (day off in London, Seoul)','Dec 28 (day off in London)'],'#/?g=Europe/London&g=Asia/Seoul'],[390,'2027-10-05T10:00:00',[],'#/?g=America/New_York']]){
  const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.clock.setFixedTime(new Date(now));await p.goto(base+(hash||''));
  await p.getByRole('button',{name:'Next week (Mon–Fri)'}).click();await p.waitForTimeout(300);
  const n=p.locator('.holn');const vis=await n.isVisible();
  if(!expect.length){say(!vis,`${w}px ${now.slice(0,10)}: no holiday note`);await p.close();continue;}
  const t=vis?await n.innerText():'';say(vis&&expect.every(x=>t.includes(x))&&((hash&&!/Dublin/.test(hash))||!t.includes('Dec 28'))&&(!expect.includes('Dec 28')||/day off in London, Sydney/.test(t)),`${w}px ${now.slice(0,10)}${hash?' +guests':''}: note names ${expect.join(', ')} → "${t.replace(/\n/g,' ')}"`);
  if(shots)await n.screenshot({path:`${shots}/holiday-${w}.png`}).catch(()=>{});
  const before=await p.locator('.dsum b').innerText();
  await n.getByRole('button').click();await p.waitForTimeout(300);
  const after=await p.locator('.dsum b').innerText();
  say(!(await n.isVisible())&&parseInt(after)===parseInt(before)-expect.length,`${w}px skip: ${before} → ${after}, note hidden`);
  const sw=await p.evaluate(()=>document.documentElement.scrollWidth);say(sw<=w,`${w}px no sideways scroll (${sw})`);
  say(!errs.length,`${w}px no page errors ${errs.join('|')}`);await p.close();}
// 12-15d: a quick-pick that lands in the next month must move the calendar there (was: December shown, 0 days marked).
for(const [w,now,btn,mon,nsel] of [[390,'2026-12-29T10:00:00','Next week (Mon–Fri)','January 2027',5],[1000,'2026-12-30T10:00:00','Next 5 weekdays','January 2027',4],[390,'2026-12-15T10:00:00','Next week (Mon–Fri)','December 2026',5]]){
  const p=await b.newPage({viewport:{width:w,height:900}});await p.clock.setFixedTime(new Date(now));await p.goto(base);
  await p.getByRole('button',{name:btn}).click();await p.waitForTimeout(300);
  const head=await p.locator('.calhead b').innerText(),sel=await p.locator('.cal button.sel').count();
  say(head===mon&&sel===nsel,`${w}px ${now.slice(0,10)} '${btn}': calendar shows ${head} with ${sel} picked (want ${mon}, ${nsel})`);
  if(shots&&w===390&&nsel===5&&mon.startsWith('Jan'))await p.locator('.cal').screenshot({path:`${shots}/cal-jump-390.png`}).catch(()=>{});
  await p.close();}
// 12-18 QA: holiday note text + 'Skip' link must meet WCAG AA (4.5:1) on the tinted note in light AND dark.
for(const scheme of ['light','dark']){
  const p=await b.newPage({viewport:{width:390,height:900},colorScheme:scheme});await p.clock.setFixedTime(new Date('2027-02-10T10:00:00'));
  await p.goto(base+'#/?g=America/New_York');await p.getByRole('button',{name:'Next week (Mon–Fri)'}).click();await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const rgb=s=>{const m=s.match(/[\d.]+/g).map(Number);return {c:m.slice(0,3),a:m.length>3?m[3]:1};};
    const lum=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2];};
    const bgOf=e=>{const st=[];for(let n=e;n;n=n.parentElement){const k=rgb(getComputedStyle(n).backgroundColor);if(k.a>0)st.push(k);if(k.a>=1)break;}
      let c=[255,255,255];for(const k of st.reverse())c=c.map((x,i)=>x*(1-k.a)+k.c[i]*k.a);return c;};
    const cr=e=>{if(!e)return 0;const f=rgb(getComputedStyle(e).color).c,g=bgOf(e);const a=lum(f),z=lum(g);return (Math.max(a,z)+.05)/(Math.min(a,z)+.05);};
    const n=document.querySelector('.holn');return {txt:cr(n&&n.querySelector('span')),btn:cr(n&&n.querySelector('button'))};});
  say(r.txt>=4.5&&r.btn>=4.5,`${scheme} 390px holiday note contrast text ${r.txt.toFixed(2)} / Skip ${r.btn.toFixed(2)} (≥4.5)`);
  if(shots)await p.locator('.holn').screenshot({path:`${shots}/holiday-${scheme}.png`}).catch(()=>{});await p.close();}
await b.close();console.log(ok?'HOLIDAY PASS':'HOLIDAY FAIL');process.exit(ok?0:1)})();
