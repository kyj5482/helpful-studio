const CITIES=[['Asia/Seoul','Seoul','South Korea','kst korea 서울 한국'],['Asia/Tokyo','Tokyo','Japan','jst japan'],['Asia/Shanghai','Shanghai','China','cst china'],['Asia/Hong_Kong','Hong Kong','China','hkt'],['Asia/Taipei','Taipei','Taiwan',''],['Asia/Singapore','Singapore','Singapore','sgt'],['Asia/Bangkok','Bangkok','Thailand',''],['Asia/Ho_Chi_Minh','Ho Chi Minh City','Vietnam',''],['Asia/Manila','Manila','Philippines',''],['Asia/Jakarta','Jakarta','Indonesia',''],['Asia/Kolkata','Mumbai / Delhi','India','ist india'],['Asia/Kathmandu','Kathmandu','Nepal','npt'],['Asia/Colombo','Colombo','Sri Lanka',''],['Asia/Dhaka','Dhaka','Bangladesh',''],['Asia/Yangon','Yangon','Myanmar','rangoon burma'],['Asia/Karachi','Karachi','Pakistan',''],['Asia/Kabul','Kabul','Afghanistan',''],['Asia/Tehran','Tehran','Iran',''],['Asia/Dubai','Dubai','UAE','gst'],['Asia/Riyadh','Riyadh','Saudi Arabia',''],['Europe/Istanbul','Istanbul','Turkey',''],['Asia/Jerusalem','Tel Aviv','Israel',''],['Africa/Cairo','Cairo','Egypt',''],['Africa/Lagos','Lagos','Nigeria',''],['Africa/Accra','Accra','Ghana',''],['Africa/Nairobi','Nairobi','Kenya',''],['Africa/Johannesburg','Johannesburg','South Africa','sast'],['Europe/London','London','United Kingdom','gmt bst uk'],['Europe/Dublin','Dublin','Ireland',''],['Europe/Lisbon','Lisbon','Portugal',''],['Europe/Paris','Paris','France','cet cest'],['Europe/Berlin','Berlin','Germany','cet cest'],['Europe/Madrid','Madrid','Spain',''],['Europe/Rome','Rome','Italy',''],['Europe/Amsterdam','Amsterdam','Netherlands',''],['Europe/Stockholm','Stockholm','Sweden',''],['Europe/Warsaw','Warsaw','Poland',''],['Europe/Athens','Athens','Greece','eet'],['Europe/Kyiv','Kyiv','Ukraine',''],['Europe/Moscow','Moscow','Russia','msk'],['UTC','UTC','Coordinated Universal Time','utc gmt zulu'],['America/St_Johns','St. John\'s','Canada','newfoundland nst ndt'],['America/Halifax','Halifax','Canada','ast'],['America/New_York','New York','USA','est edt eastern nyc'],['America/Toronto','Toronto','Canada','est edt eastern'],['America/Chicago','Chicago','USA','cst cdt central'],['America/Mexico_City','Mexico City','Mexico',''],['America/Denver','Denver','USA','mst mdt mountain'],['America/Phoenix','Phoenix','USA','mst'],['America/Los_Angeles','Los Angeles','USA','pst pdt pacific la'],['America/Vancouver','Vancouver','Canada','pst pdt pacific'],['America/Anchorage','Anchorage','USA','akst akdt alaska'],['Pacific/Honolulu','Honolulu','USA','hst hawaii'],['America/Bogota','Bogotá','Colombia',''],['America/Lima','Lima','Peru',''],['America/Santiago','Santiago','Chile',''],['America/Sao_Paulo','São Paulo','Brazil','brt'],['America/Argentina/Buenos_Aires','Buenos Aires','Argentina',''],['Australia/Perth','Perth','Australia','awst'],['Australia/Adelaide','Adelaide','Australia','acst acdt'],['Australia/Sydney','Sydney','Australia','aest aedt'],['Australia/Brisbane','Brisbane','Australia','aest'],['Pacific/Auckland','Auckland','New Zealand','nzst nzdt']];
const $=id=>document.getElementById(id),CANON={'Asia/Calcutta':'Asia/Kolkata','Asia/Katmandu':'Asia/Kathmandu','Asia/Saigon':'Asia/Ho_Chi_Minh','Asia/Rangoon':'Asia/Yangon','Asia/Dacca':'Asia/Dhaka','Europe/Kiev':'Europe/Kyiv','America/Buenos_Aires':'America/Argentina/Buenos_Aires'},canon=z=>CANON[z]||z,MY=canon(Intl.DateTimeFormat().resolvedOptions().timeZone);// browsers may report old zone names; same map as /meet/app.js
for(const z in CITY2)if(!CITIES.some(c=>c[0]===z))CITIES.push([z,z.split('/').pop().replace(/_/g,' '),CITY2[z][0],'']);// W15: city list shared with /meet/
const nick={};// zone → the city the visitor typed ('Barcelona' on Europe/Madrid); kept like names: this browser + share link (&k=)
const info=id=>{const c=CITIES.find(c=>c[0]===id)||[id,id.split('/').pop().replace(/_/g,' '),'',''];return nick[id]?[id,nick[id],c[2],c[3]]:c};
const okNick=(z,v)=>v&&cityHit(z,v)===v?v:'';// only names from our own list are accepted from a link
const H0=location.hash;// links to clock/#dst (guides, llms, kit): save() rewrites the hash before the browser scrolls, so scroll ourselves
let zones=[],shift=0,conv=null,cvz=null,names={},editing=null;
// N6: optional person label per city ('Mina · Seoul'). Kept only in this browser and in the share link (#c=…&n=…); never sent to the server.
const clean=v=>String(v||'').replace(/[,<>\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,24);
try{const h=new URLSearchParams(location.hash.slice(1)).get('c');if(h){const raw=h.split(','),nn=(new URLSearchParams(location.hash.slice(1)).get('n')||'').split(','),kk=(new URLSearchParams(location.hash.slice(1)).get('k')||'').split(',');raw.forEach((z,i)=>{z=canon(z);try{Intl.DateTimeFormat('en',{timeZone:z});if(zones.length<12&&!zones.includes(z)){zones.push(z);const v=clean(nn[i]);if(v)names[z]=v;const k=okNick(z,kk[i]);if(k)nick[z]=k}}catch{}})}}catch{}
if(!zones.length)try{zones=[...new Set(JSON.parse(localStorage.getItem('clockZones')||'[]').map(canon))];const o=JSON.parse(localStorage.getItem('clockNames')||'{}');for(const k in o){const v=clean(o[k]);if(v)names[canon(k)]=v}const c=JSON.parse(localStorage.getItem('clockCities')||'{}');for(const k in c){const v=okNick(k,c[k]);if(v)nick[k]=v}}catch{}
if(!zones.length){zones=[...new Set([MY,'Asia/Seoul','America/Los_Angeles','America/New_York','Europe/London'])]}
// #add=<zone> (from city hub pages): merge one city into the visitor's saved clock instead of replacing it; keep their own zone first.
let added=null;try{const a=new URLSearchParams(location.hash.slice(1)).get('add');if(a){Intl.DateTimeFormat('en',{timeZone:a});added=a;zones=[...new Set([MY,...zones.filter(z=>z!==a),a])].slice(0,12)}}catch{}
const save=()=>{for(const k in names)if(!zones.includes(k))delete names[k];for(const k in nick)if(!zones.includes(k))delete nick[k];try{localStorage.setItem('clockCities',JSON.stringify(nick));localStorage.setItem('clockZones',JSON.stringify(zones));localStorage.setItem('clockNames',JSON.stringify(names))}catch{}const hn=zones.some(z=>names[z]);history.replaceState(null,'','#c='+zones.join(',')+(hn?'&n='+zones.map(z=>encodeURIComponent(names[z]||'')).join(','):'')+(zones.some(z=>nick[z])?'&k='+zones.map(z=>encodeURIComponent(nick[z]||'')).join(','):''))};
const who=z=>names[z]?names[z]+' · '+info(z)[1]:info(z)[1];
const FC={},DF=(tz,o)=>{const k=tz+JSON.stringify(o);return FC[k]||(FC[k]=new Intl.DateTimeFormat('en-US',Object.assign({timeZone:tz},o)))};
const fmt=(ms,tz,o)=>DF(tz,o).format(new Date(ms));
function parts(ms,tz){const o={};for(const p of DF(tz,{hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(new Date(ms)))o[p.type]=+p.value;return o}
function off(ms,tz){const p=parts(ms,tz);return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute)-Math.floor(ms/60000)*60000)/60000)}
// W16: city names shown here travel with the poll link (&k=Barcelona); /meet/ takes only names from the shared list.
const addK=(q,zs)=>zs.forEach(z=>{const k=okNick(z,info(z)[1]);if(k)q.append('k',k)});
// Deep link: 'Make a poll' opens /meet/ with these cities pre-filled (first = organizer zone, rest = guests).
function pollLink(){const a=$('mkpoll');if(!a||!zones.length)return;const q=new URLSearchParams();const me=zones.includes(MY)?MY:zones[0];q.set('tz',me);const gs=zones.filter(z=>z!==me).slice(0,8);gs.forEach(z=>q.append('g',z));addK(q,[me,...gs]);a.href='../?ref=clock#/?'+q.toString();a.textContent=zones.length>1?'Make a free poll with these '+Math.min(zones.length,9)+' cities →':'Make a free meeting poll →';const t=$('mkpolltop');if(t){t.setAttribute('href',a.getAttribute('href'));const sp=t.querySelector('span');if(sp)sp.textContent=zones.length>1?'Make a free poll with these '+Math.min(zones.length,9)+' cities':'Make a free meeting poll'}}
function draw(){pollLink();
  const ms=conv?conv.ms:Math.floor(Date.now()/60000)*60000+shift*60000,base=off(ms,zones[0]),box=$('list');box.replaceChildren();
  zones.forEach((z,i)=>{const [,city,country]=info(z),p=parts(ms,z),o=off(ms,z),d=o-base,row=document.createElement('div');row.className='row'+(z===MY?' mine':'')+(i===0?' home':'');
    const dd=(()=>{const a=parts(ms,zones[0]);const x=Date.UTC(p.year,p.month-1,p.day)-Date.UTC(a.year,a.month-1,a.day);return Math.round(x/864e5)})();
    const rel=i===0?'':(d===0?'same time':(d>0?'+':'−')+Math.floor(Math.abs(d)/60)+(Math.abs(d)%60?':'+String(Math.abs(d)%60).padStart(2,'0'):'')+' h')+(dd?(dd>0?' · tomorrow':' · yesterday'):'');
    const sign=o<0?'−':'+',ao=Math.abs(o);
    row.innerHTML='<div class="city"></div><div class="time"></div><div class="bar"><i></i></div>';
    const ce=row.querySelector('.city');
    if(editing===z){const inp=Object.assign(document.createElement('input'),{type:'text',className:'nmi',value:names[z]||'',maxLength:24,placeholder:'Name, e.g. Mina',autocomplete:'off'});inp.setAttribute('aria-label','Person in '+city+' (optional)');let done=false;const fin=ok=>{if(done)return;done=true;if(ok){const v=clean(inp.value);if(v)names[z]=v;else delete names[z]}editing=null;save();draw()};inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fin(true)}else if(e.key==='Escape')fin(false)};inp.onblur=()=>fin(true);ce.append(inp);setTimeout(()=>inp.focus(),0)}
    else{ce.append(names[z]?names[z]+' · '+city:city);const nb=document.createElement('button');nb.type='button';nb.className='nm';nb.textContent=names[z]?'Edit name':'+ Name';nb.setAttribute('aria-label',(names[z]?'Edit the name for ':'Add a person’s name for ')+city);nb.onclick=()=>{editing=z;draw()};setTimeout(()=>ce.append(nb),0)}
    ce.append(Object.assign(document.createElement('small'),{textContent:fmt(ms,z,{weekday:'short',month:'short',day:'numeric'})+' · UTC'+sign+Math.floor(ao/60)+(ao%60?':'+String(ao%60).padStart(2,'0'):'')+(rel?' · '+rel:'')}));
    const t=row.querySelector('.time');t.textContent=fmt(ms,z,{hour:'numeric',minute:'2-digit'}).replace(/\s?[AP]M/,'');t.append(Object.assign(document.createElement('small'),{textContent:fmt(ms,z,{hour:'numeric'}).match(/[AP]M/)[0]}));
    row.querySelector('i').style.left=((p.hour%24)*60+p.minute)/14.4+'%';
    if(zones.length>1){const b=document.createElement('button');b.className='rm';b.type='button';b.textContent='✕';b.title='Remove '+city;b.setAttribute('aria-label','Remove '+city);b.onclick=()=>{zones.splice(i,1);save();draw()};row.querySelector('.city').after(b);b.style.gridColumn=2;b.style.gridRow=1;t.style.gridColumn=2;t.style.gridRow=2}
    box.append(row)});
  $('shl').textContent=conv?'Showing the converted time (move the slider to go back to now)':'Time shift: '+(shift===0?'now':(shift>0?'+':'−')+Math.floor(Math.abs(shift)/60)+' h'+(Math.abs(shift)%60?' '+Math.abs(shift)%60+' min':''));$('sh').value=shift}
const q=$('q'),res=$('res');let hl=0,list=[];
const typed=(c,s)=>cityFold(c[1]).startsWith(cityFold(s))||c[3].split(' ').includes(cityFold(s))?'':cityHit(c[0],s);// other city of this zone that was typed, or ''
function find(s){const f=cityFold(s);if(!f)return[];return CITIES.map((c,i)=>{const n=cityFold(c[1]),h=cityFold(cityHit(c[0],s)),hay=cityFold(c[1]+' '+c[2]+' '+c[3]+' '+c[0]);return[n===f||h===f||cityFold(c[3]).split(' ').includes(f)?0:n.startsWith(f)||h?1:hay.includes(f)?2:9,i,c]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
function search(){const s=q.value.trim(),all=find(s),top=all[0],full=zones.length>=12;list=full?[]:all.filter(c=>!zones.includes(c[0])).slice(0,8);
  // The best match is already on the clock: say so instead of showing nothing (or only weaker matches).
  let msg='';if(s.length>=2){if(!top){if(s.length>=3)msg='No city found. Try a big nearby city or a zone like CET, IST'}else if(full)msg='12 cities is the maximum. Remove one first';else if(zones.includes(top[0])&&(!list.length||cityHit(top[0],s)&&cityFold(cityHit(top[0],s))===cityFold(s)||cityFold(info(top[0])[1])===cityFold(s))){const n=typed(top,s)||top[1],l=info(top[0])[1];msg=n===l?l+' is already in your list':n+' has the same time as '+l+', already in your list'}}
  res.replaceChildren(...list.map((c,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.textContent=(typed(c,s)||c[1])+' · '+c[2]+' · '+fmt(Date.now(),c[0],{hour:'numeric',minute:'2-digit'});li.onclick=()=>add(c[0]);if(i===hl)li.className='hl';return li}));
  if(msg){const li=document.createElement('li');li.className='nomatch';li.setAttribute('role','status');li.textContent=msg;res.prepend(li)}
  res.style.display=res.children.length?'block':'none';q.setAttribute('aria-expanded',!!list.length)}
function add(z){if(zones.length>=12)return;const n=typed(CITIES.find(c=>c[0]===z)||['',''],q.value);if(n)nick[z]=n;else delete nick[z];zones.push(z);q.value='';hl=0;search();save();draw()}
q.oninput=()=>{hl=0;search()};q.onkeydown=e=>{if(e.key==='ArrowDown'){hl=Math.min(hl+1,list.length-1);search();e.preventDefault()}else if(e.key==='ArrowUp'){hl=Math.max(hl-1,0);search();e.preventDefault()}else if(e.key==='Enter'&&list[hl]){add(list[hl][0])}};
$('sh').oninput=e=>{shift=+e.target.value;conv=null;draw()};$('now').onclick=()=>{shift=0;conv=null;draw()};document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(conv){shift=Math.round((conv.ms-Math.floor(Date.now()/60000)*60000)/60000);conv=null}shift=Math.max(-720,Math.min(1440,shift+ +b.dataset.d));draw()});
$('tom').onclick=()=>{shift=1440;conv=null;draw()};
$('share').onclick=async e=>{save();try{await navigator.clipboard.writeText(location.href);e.target.textContent='Copied ✓'}catch{e.target.textContent='Copy from address bar'}setTimeout(()=>e.target.textContent='Copy link',1800)};
function wall2ms(y,m,d,h,mi,tz){let g=Date.UTC(y,m-1,d,h,mi);for(let i=0;i<3;i++)g=Date.UTC(y,m-1,d,h,mi)-off(g,tz)*60000;return g}
function chipsDraw(){const w=$('cvz');w.replaceChildren();if(!zones.includes(cvz))cvz=zones[0];zones.forEach(z=>{const b=document.createElement('button');b.type='button';b.textContent=info(z)[1];b.className=z===cvz?'on':'';b.setAttribute('aria-pressed',z===cvz);b.onclick=()=>{cvz=z;if(conv)cvApply(false);else draw()};w.append(b)})}
const _draw=draw;draw=function(){_draw();chipsDraw()};
// Custom date/time steppers (no native date/time inputs): cv = wall-clock date + minutes in the chosen city.
const cv=(()=>{const n=parts(Date.now(),zones[0]);return{y:n.year,m:n.month,d:n.day,min:(n.hour%24)*60+Math.round(n.minute/15)*15}})();
function cvFmt(){const dt=new Date(Date.UTC(cv.y,cv.m-1,cv.d));$('cvd').textContent=dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});const h=Math.floor(cv.min/60),mi=cv.min%60;$('cvt').textContent=((h+11)%12+1)+':'+String(mi).padStart(2,'0')+(h<12?' AM':' PM');document.querySelectorAll('#cvq button').forEach(b=>{const on=+b.dataset.h*60===cv.min;b.className=on?'on':'';b.setAttribute('aria-pressed',on)})}
function cvApply(scroll){conv={ms:wall2ms(cv.y,cv.m,cv.d,Math.floor(cv.min/60),cv.min%60,cvz)};draw();if(scroll)$('list').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})}
function cvDay(n){const dt=new Date(Date.UTC(cv.y,cv.m-1,cv.d+n));cv.y=dt.getUTCFullYear();cv.m=dt.getUTCMonth()+1;cv.d=dt.getUTCDate()}
function cvStep(f){f();cvFmt();if(conv)cvApply(false)}
$('cvdm').onclick=()=>cvStep(()=>cvDay(-1));$('cvdp').onclick=()=>cvStep(()=>cvDay(1));
$('cvtm').onclick=()=>cvStep(()=>{cv.min-=30;if(cv.min<0){cv.min+=1440;cvDay(-1)}});
$('cvtp').onclick=()=>cvStep(()=>{cv.min+=30;if(cv.min>=1440){cv.min-=1440;cvDay(1)}});
document.querySelectorAll('#cvq button').forEach(b=>b.onclick=()=>cvStep(()=>{cv.min=+b.dataset.h*60}));
cvFmt();
$('cvgo').onclick=()=>cvApply(true);
$('cvx').onclick=()=>{conv=null;shift=0;draw()};
save();draw();if(H0==='#dst')requestAnimationFrame(()=>$('dst').scrollIntoView({block:'start'}));setInterval(()=>{if(shift===0&&!conv&&!editing)draw()},15000);

// Installable + offline: the shared /meet/ service worker also caches this page (passes everything through while online).
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>{navigator.serviceWorker.register('../sw.js').then(r=>{const w=r.active||navigator.serviceWorker.controller;if(w)w.postMessage('refresh')}).catch(()=>{})});

// N4 DST check (#dst): weekly meeting at the converter's city+time → dates in the next 12 months when any city's local time moves.
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];let dstW=null;
function dstDraw(){const box=$('dst');if(!box)return;const pin=cvz||zones[0];if(dstW===null)dstW=new Date(Date.UTC(cv.y,cv.m-1,cv.d)).getUTCDay();
  const w=$('dstw');w.replaceChildren(...WD.map((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.className=i===dstW?'on':'';b.setAttribute('aria-pressed',i===dstW);b.onclick=()=>{dstW=i;dstDraw()};return b}));
  const h=Math.floor(cv.min/60),mi=cv.min%60,tl=((h+11)%12+1)+':'+String(mi).padStart(2,'0')+(h<12?' AM':' PM'),pc=info(pin)[1];
  $('dsts').textContent='Every '+WD[dstW]+' at '+tl+' '+pc+' time';
  const t=parts(Date.now(),pin);let d0=Date.UTC(t.year,t.month-1,t.day);while(new Date(d0).getUTCDay()!==dstW)d0+=864e5;
  const others=zones.filter(z=>z!==pin),prev={},out=[];
  for(let k=0;k<=53;k++){const dt=new Date(d0+k*7*864e5),ms=wall2ms(dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate(),h,mi,pin),ch=[];
    others.forEach(z=>{const s=fmt(ms,z,{weekday:'short',hour:'numeric',minute:'2-digit'});if(prev[z]&&prev[z]!==s)ch.push(who(z)+': '+prev[z]+' → '+s);prev[z]=s});
    if(ch.length)out.push([dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}),ch])}
  const ol=$('dstl');
  if(!others.length){ol.replaceChildren(Object.assign(document.createElement('li'),{className:'ok',textContent:'Add a second city above to compare.'}));$('dsttip').textContent=''}
  else if(!out.length){ol.replaceChildren(Object.assign(document.createElement('li'),{className:'ok',textContent:'No one’s local time moves in the next 12 months.'}));$('dsttip').textContent=''}
  else{ol.replaceChildren(...out.map(([d,ch])=>{const li=document.createElement('li');li.append(Object.assign(document.createElement('b'),{textContent:'From '+d}),...ch.map(c=>Object.assign(document.createElement('span'),{textContent:c})));return li}));
    $('dsttip').textContent='A calendar invite keeps the time fixed in the zone it was created in (here '+pc+'), so the others move. To keep it steady for someone else, pick their city in the converter — or rotate who gets the odd hour.'}
  const q=new URLSearchParams();q.set('tz',pin);others.slice(0,8).forEach(z=>q.append('g',z));addK(q,[pin,...others.slice(0,8)]);$('dstpoll').href='../?ref=dst#/?'+q.toString()}
const _draw2=draw;draw=function(){_draw2();dstDraw()};
const _cvFmt=cvFmt;cvFmt=function(){_cvFmt();dstDraw()};
dstDraw();

// View beacon: ../../v.js (data-p="clock") — ?ref= whitelist, else referrer category (X1 12-15)
