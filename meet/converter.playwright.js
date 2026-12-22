// Clock converter: custom date/time steppers (no native inputs), quick times, midnight wrap, convert + live update, no overflow. Usage: node meet/converter.playwright.js [clockUrl] [shotdir]
const {chromium}=require('playwright');const base=process.argv[2]||'https://kyj5482.github.io/helpful-studio/meet/clock/';const out=process.argv[3];
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const [w,scheme] of [[390,'dark'],[1000,'light']]){const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme,timezoneId:'America/Los_Angeles'});
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'#c=America/Los_Angeles,Asia/Seoul');await p.waitForTimeout(500);
ok(await p.locator('input[type=date],input[type=time]').count()===0,'no native date/time inputs '+w);
ok(await p.evaluate(()=>{const l=document.querySelector("label[for=q]").getBoundingClientRect(),i=document.getElementById("q").getBoundingClientRect();return i.top-l.bottom>=6}),"gap between Add a city label and input (founder 12-12) "+w);
await p.click('#cvq button[data-h="9"]');ok((await p.textContent('#cvt'))==='9:00 AM','quick 9 AM');
await p.click('#cvtp');ok((await p.textContent('#cvt'))==='9:30 AM','+30');
await p.click('#cvq button[data-h="21"]');for(let i=0;i<6;i++)await p.click('#cvtp');ok((await p.textContent('#cvt'))==='12:00 AM','wrap past midnight');
const d1=await p.textContent('#cvd');await p.click('#cvdm');await p.click('#cvdp');await p.click('#cvdm');
await p.click('#cvq button[data-h="9"]');await p.click('#cvgo');await p.waitForTimeout(300);
const txt=await p.textContent('#list');ok(/9:00/.test(txt),'list shows 9:00 after convert');
// Seoul row: LA 9 AM in Dec = Seoul 2 AM next day
ok(/2:00/.test(txt),'Seoul 2:00 AM shown');
await p.click('#cvdp');await p.waitForTimeout(200);ok((await p.textContent('#list'))!==txt,'live update after convert');
const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,'no overflow sw='+sw);
ok(errs.length===0,'no console errors '+errs.join('|'));
if(out){await p.locator('#conv').screenshot({path:`${out}/conv-${w}.png`});}
await p.close()}
// 12-22: every zone named in the half-hour guide (it links here) can be added; browsers that report old zone names (Chrome in India = Asia/Calcutta) get one correctly named row.
{const p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Calcutta'});await p.goto(base);await p.waitForSelector('#list .row');
const rows=()=>p.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));
ok(/^Mumbai \/ Delhi/.test((await rows())[0]),'India visitor sees Mumbai / Delhi first: '+(await rows())[0]);
await p.fill('#q','India');await p.waitForTimeout(200);ok(await p.locator('#res li').count()===0,'India not offered twice');
for(const [q,name] of [['Nepal','Kathmandu'],['Iran','Tehran'],['Adelaide','Adelaide'],['Newfoundland',"St. John's"],['Taipei','Taipei']]){await p.fill('#q',q);await p.waitForTimeout(200);const n=await p.locator('#res li').count();if(n)await p.locator('#res li').first().click();ok(n>0&&(await rows()).some(t=>t.startsWith(name)),'can add '+name+' by typing '+q)}
if(out)await p.screenshot({path:`${out}/conv-halfhour-390.png`,fullPage:true});
await p.close()}
await b.close();process.exit(fails)})();
