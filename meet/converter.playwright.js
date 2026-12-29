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
// Seoul row: LA 9 AM = Seoul 2 AM the next day in winter, 1 AM in summer (W176: the winter hour alone would FAIL from 14 March on)
const hr=/-07/.test(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',timeZoneName:'longOffset'}).formatToParts(new Date(new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'})+'T17:00:00Z')).find(x=>x.type==='timeZoneName').value)?1:2;ok(new RegExp('(^|\\D)'+hr+':00').test(txt),'Seoul '+hr+':00 AM shown');
await p.click('#cvdp');await p.waitForTimeout(200);ok((await p.textContent('#list'))!==txt,'live update after convert');
const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,'no overflow sw='+sw);
ok(errs.length===0,'no console errors '+errs.join('|'));
if(out){await p.locator('#conv').screenshot({path:`${out}/conv-${w}.png`});}
await p.close()}
// 12-22: every zone named in the half-hour guide (it links here) can be added; browsers that report old zone names (Chrome in India = Asia/Calcutta) get one correctly named row.
{const p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Calcutta'});await p.goto(base);await p.waitForSelector('#list .row');
const rows=()=>p.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));
ok(/^Mumbai \/ Delhi/.test((await rows())[0]),'India visitor sees Mumbai / Delhi first: '+(await rows())[0]);
await p.fill('#q','India');await p.waitForTimeout(200);ok(await p.locator('#res li[role=option]').count()===0,'India not offered twice');
for(const [q,name] of [['Nepal','Kathmandu'],['Iran','Tehran'],['Adelaide','Adelaide'],['Newfoundland',"St. John's"],['Taipei','Taipei']]){await p.fill('#q',q);await p.waitForTimeout(200);const n=await p.locator('#res li').count();if(n)await p.locator('#res li').first().click();ok(n>0&&(await rows()).some(t=>t.startsWith(name)),'can add '+name+' by typing '+q)}
if(out)await p.screenshot({path:`${out}/conv-halfhour-390.png`,fullPage:true});
await p.close()}
// W15 (12-22): 50 big cities found by name; typed name stays on the row, survives reload and the share link; no silent empty search.
for(const w of [390,1000]){const p=await b.newPage({viewport:{width:w,height:844},timezoneId:'Asia/Seoul'});await p.goto(base+'#c=Asia/Seoul,Pacific/Tahiti');await p.waitForSelector('#list .row');
const rows=()=>p.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));const miss=[];
for(const c of ['Calgary','Ottawa','Montreal','Atlanta','Austin','Washington','Philadelphia','Las Vegas','Salt Lake City','Hyderabad','Chennai','Pune','Shenzhen','Hanoi','Munich','Barcelona','Milan','Geneva','Edinburgh','Manchester','Tel Aviv','Abu Dhabi','Doha','Cape Town','Rio de Janeiro','Osaka','Busan','Cebu','Lahore','Krakow','Edmonton','Winnipeg','Kuala Lumpur','Seattle','Boston','Mumbai','Beijing','Toronto','Vancouver','Mexico City','Bogota','Lima','Berlin','Zurich','Warsaw','Istanbul','Nairobi','Jakarta','Melbourne','Auckland']){await p.fill('#q',c);const t=await p.evaluate(()=>document.getElementById('res').innerText);if(!t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').startsWith(c))miss.push(c)}
ok(!miss.length,w+' 50 big cities found by name (missing '+miss.length+': '+miss.join(', ')+')');
for(const [s,re] of [['Seoul',/Seoul is already in your list/],['Busan',/Busan has the same time as Seoul/],['xyzq',/No city found/]]){await p.fill('#q',s);const t=await p.innerText('#res').catch(()=>'');ok(re.test(t),w+' "'+s+'" is answered in words ('+t.split('\n')[0]+')')}
await p.fill('#q','la');ok(/^Los Angeles/.test(await p.innerText('#res')),w+' "la" = Los Angeles, not Las Vegas');
for(const c of ['Calgary','Barcelona']){await p.fill('#q',c);await p.press('#q','Enter')}
const has=async m=>{const r=await rows();ok(r.some(t=>t.startsWith('Calgary'))&&r.some(t=>t.startsWith('Barcelona')),w+' rows keep typed names '+m+' ('+r.join(' | ')+')')};await has('after adding');
const url=p.url();if(out)await p.screenshot({path:`${out}/conv-cities-${w}.png`,fullPage:true});
await p.goto(base.replace(/#.*/,'')+'?r=1');await p.waitForSelector('#list .row');await has('after reload');
const c2=await b.newContext({timezoneId:'Europe/London',viewport:{width:w,height:844}}),p2=await c2.newPage();await p2.goto(url);await p2.waitForSelector('#list .row');const r2=await p2.$$eval('#list .row .city',l=>l.map(x=>x.innerText.split('\n')[0]));ok(r2.some(t=>t.startsWith('Calgary')),w+' share link carries typed names ('+r2.join(' | ')+')');await c2.close();
ok(await p.evaluate(()=>document.documentElement.scrollWidth)<=w,w+' no overflow');
// W16 (12-22): both poll links keep the city names shown on the clock; an unknown name in a link is ignored.
await p.fill('#q','Tel Aviv');await p.press('#q','Enter');
for(const id of ['mkpoll','dstpoll']){const href=await p.locator('#'+id).evaluate(a=>a.href);const c3=await b.newContext({timezoneId:'Asia/Seoul',viewport:{width:w,height:844}}),p3=await c3.newPage();await p3.goto(href);await p3.waitForSelector('.linkcue');const t=await p3.innerText('.linkcue');
ok(['Calgary','Barcelona','Tel Aviv'].every(x=>t.includes(x))&&!/Madrid|Edmonton|Jerusalem/.test(t),w+' '+id+' keeps city names on /meet/ ('+t.split('\n')[0]+')');ok(await p3.evaluate(()=>document.documentElement.scrollWidth)<=w,w+' '+id+' /meet/ no overflow');
if(out&&id==='mkpoll')await p3.screenshot({path:`${out}/conv-topoll-${w}.png`,fullPage:true});await c3.close();
const c4=await b.newContext({timezoneId:'Asia/Seoul'}),p4=await c4.newPage();await p4.goto(href.replace('Barcelona','Evilville'));await p4.waitForSelector('.linkcue');const u=await p4.innerText('.linkcue');ok(u.includes('Madrid')&&!u.includes('Evilville'),w+' '+id+' ignores a name not on our list');await c4.close()}
// W20 (12-22): real spelling of zone cities; the clock's own 'Mumbai / Delhi' opens the poll as Mumbai, not Kolkata; a zone without a clear short name says the city.
{const c5=await b.newContext({timezoneId:'Asia/Seoul',viewport:{width:w,height:844}}),p5=await c5.newPage();await p5.goto(base.replace(/#.*/,'')+'#c=Asia/Seoul,Asia/Kolkata,America/Sao_Paulo,America/Cancun');await p5.waitForSelector('#list .row');
const l=await p5.innerText('#list');ok(/Cancún/.test(l)&&/São Paulo/.test(l),w+' clock spells Cancún, São Paulo');
await p5.goto(await p5.locator('#mkpoll').evaluate(a=>a.href));await p5.waitForSelector('.linkcue');const t=await p5.innerText('.linkcue');ok(/Mumbai/.test(t)&&!/Kolkata/.test(t)&&/São Paulo/.test(t)&&/Cancún/.test(t),w+' clock → poll says Mumbai, São Paulo, Cancún ('+t.split('\n')[0]+')');
ok(await p5.evaluate(()=>document.documentElement.scrollWidth)<=w,w+' accented names: no overflow');
const s=await p5.evaluate(()=>[zfmt('2027-01-12T00:00:00Z','Asia/Seoul'),zfmt('2027-01-12T00:00:00Z','Asia/Shanghai'),zfmt('2027-07-13T00:00:00Z','Europe/London')]);ok(/KST$/.test(s[0])&&/Shanghai time$/.test(s[1])&&/BST$/.test(s[2]),w+' zone names in voter labels: '+s.join(' | '));await c5.close()}
await p.close()}
await b.close();process.exit(fails)})();
