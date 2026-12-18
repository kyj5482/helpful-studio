// Regression (12-15): 'Next week (Mon–Fri)' in late December silently included Dec 25 → poll on a day guests can't attend.
// Days card now shows a holiday note with a one-tap 'Skip' that removes those days. Clock is faked (no live data touched).
// Usage: node meet/holiday.playwright.js [meetBase] [shotdir]   (default LIVE)
const {chromium}=require('playwright');
const base=(process.argv[2]||'https://kyj5482.github.io/helpful-studio/meet/').replace(/\/?$/,'/');const shots=process.argv[3];
(async()=>{const b=await chromium.launch();let ok=true;const say=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)ok=false;};
// 12-15b: with a London/Sydney guest, Mon Dec 28 (Boxing Day observed) is named too; without one it is not.
for(const [w,now,expect,hash] of [[390,'2026-12-15T10:00:00',['Dec 25']],[1000,'2026-12-22T10:00:00',['Jan 1']],[390,'2027-02-10T10:00:00',[]],[390,'2026-12-22T10:00:00',['Dec 28','Jan 1'],'#/?g=Europe/London&g=Australia/Sydney'],[1000,'2026-12-15T10:00:00',['Dec 25'],'#/?g=Europe/London'],[390,'2026-12-29T10:00:00',['Jan 4 (day off in Auckland)'],'#/?g=Pacific/Auckland'],[1000,'2026-12-29T10:00:00',[],'#/?g=Europe/London'],[390,'2027-02-10T10:00:00',['Feb 15 (day off in'],'#/?g=America/New_York&g=America/Toronto'],[1000,'2027-01-13T10:00:00',['Jan 18 (day off in'],'#/?g=America/Los_Angeles'],[1000,'2027-01-20T10:00:00',['Jan 26 (day off in'],'#/?g=Australia/Sydney'],[390,'2027-01-13T10:00:00',[],'#/?g=Europe/London']]){
  const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.clock.setFixedTime(new Date(now));await p.goto(base+(hash||''));
  await p.getByRole('button',{name:'Next week (Mon–Fri)'}).click();await p.waitForTimeout(300);
  const n=p.locator('.holn');const vis=await n.isVisible();
  if(!expect.length){say(!vis,`${w}px ${now.slice(0,10)}: no holiday note`);await p.close();continue;}
  const t=vis?await n.innerText():'';say(vis&&expect.every(x=>t.includes(x))&&(hash||!t.includes('Dec 28'))&&(!expect.includes('Dec 28')||/day off in London, Sydney/.test(t)),`${w}px ${now.slice(0,10)}${hash?' +guests':''}: note names ${expect.join(', ')} → "${t.replace(/\n/g,' ')}"`);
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
await b.close();console.log(ok?'HOLIDAY PASS':'HOLIDAY FAIL');process.exit(ok?0:1)})();
