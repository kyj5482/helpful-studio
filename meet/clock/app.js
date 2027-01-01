const $=id=>document.getElementById(id);// cities, time helpers and the DST check itself: ../zones.js (shared with /meet/dst/)
const H0=location.hash;// links to clock/#dst (guides, llms, kit): save() rewrites the hash before the browser scrolls, so scroll ourselves
let zones=[],shift=0,conv=null,cvPick=false,cvTime=false,cvz=null,names={},editing=null;
// N6: optional person label per city ('Mina · Seoul'). Kept only in this browser and in the share link (#c=…&n=…); never sent to the server.
const clean=v=>String(v||'').replace(/[,<>\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,24);
try{const h=new URLSearchParams(location.hash.slice(1)).get('c');if(h){const raw=h.split(','),nn=(new URLSearchParams(location.hash.slice(1)).get('n')||'').split(','),kk=(new URLSearchParams(location.hash.slice(1)).get('k')||'').split(',');raw.forEach((z,i)=>{z=canon(z.replace(/[^\w+\/\s-].*$/,''));try{Intl.DateTimeFormat('en',{timeZone:z});if(zones.length<12&&!zones.includes(z)){zones.push(z);const v=clean(nn[i]);if(v)names[z]=v;const k=okNick(z,kk[i]);if(k)nick[z]=k}}catch{}})}}catch{}
// W87: opening someone's clock link must not replace the reader's own list. While `guest` is true nothing is saved (changes live in the address bar, so a reload
// keeps them); the #own card offers both ways out: back to my cities, or replace mine with these.
function mine(){const r={zones:[],names:{},nick:{}};try{r.zones=[...new Set(JSON.parse(localStorage.getItem('clockZones')||'[]').map(canon))];const o=JSON.parse(localStorage.getItem('clockNames')||'{}');for(const k in o){const v=clean(o[k]);if(v)r.names[canon(k)]=v}const c=JSON.parse(localStorage.getItem('clockCities')||'{}');for(const k in c){const v=okNick(k,c[k]);if(v)r.nick[k]=v}}catch{}return r}
function useMine(){const m=mine();if(!m.zones.length)return;zones=m.zones;names=m.names;for(const k in nick)delete nick[k];Object.assign(nick,m.nick)}
const sig=(zs,n,k)=>JSON.stringify(zs.map(z=>[z,n[z]||'',k[z]||'']));
// W132: our own address in a tab that was closed, dropped or restored (history.state 'own', set in toBar) is not somebody's link: show the list as it is saved now.
let guest=false;if(zones.length&&history.state==='own'&&mine().zones.length)useMine();else if(zones.length){const m=mine();guest=m.zones.length>0&&sig(m.zones,m.names,m.nick)!==sig(zones,names,nick)}else useMine();
// W161: these cities are only an example. 'Make a poll' must not turn them into guests (pollLink) until the visitor changes the list. A list from somebody's link is always carried.
const EX=[...new Set([MY,'Asia/Seoul','America/Los_Angeles','America/New_York','Europe/London'])],fromLink=guest||zones.length>0&&!mine().zones.length;
// W162: a city added on top of the example does not make the rest theirs: only cities they added or named go along. Taking one of the example cities out = the list is theirs, all of it.
const chosen=()=>fromLink||EX.some(z=>!zones.includes(z))?zones:zones.filter(z=>z===MY||names[z]||nick[z]||!EX.includes(z));
if(!zones.length)zones=[...EX];
// #add=<zone> (from city hub pages): add one city to the visitor's saved clock instead of replacing it: last, their own order stays (W88).
// Clock already full: nothing changes yet; `want` = the city that waits while the #full card asks which one to take out.
let added=null,want=null;try{const a=canon(new URLSearchParams(location.hash.slice(1)).get('add')||'');if(a){Intl.DateTimeFormat('en',{timeZone:a});if(zones.includes(a))added=a;else if(zones.length<12)zones.push(added=a);else want=a}}catch{}
const save=()=>{for(const k in names)if(!zones.includes(k))delete names[k];for(const k in nick)if(!zones.includes(k))delete nick[k];if(!guest)try{localStorage.setItem('clockCities',JSON.stringify(nick));localStorage.setItem('clockZones',JSON.stringify(zones));localStorage.setItem('clockNames',JSON.stringify(names))}catch{}toBar(!!conv)};
// W86: the link carries the time on screen as well (&at=2027-01-12T09:00,America/New_York; ',2' = the second one of a doubled hour). A converted time stays in the address bar,
// so a reload keeps it; a time shift goes in only when the link is copied (one replaceState per slider step would hit the browser's limit).
const p2=n=>String(n).padStart(2,'0');
function atPart(){let z,w,i;if(conv&&conv.z===cvz&&zones.includes(cvz)){z=cvz;w=[cv.y,cv.m,cv.d,cv.min];i=cvn2}
  else{const ms=seen,q=parts(ms,z=zones[0]);w=[q.year,q.month,q.day,(q.hour%24)*60+q.minute];i=wallAll(w[0],w[1],w[2],Math.floor(w[3]/60),w[3]%60,z).all.indexOf(ms)}
  return'&at='+w[0]+'-'+p2(w[1])+'-'+p2(w[2])+'T'+p2(Math.floor(w[3]/60))+':'+p2(w[3]%60)+','+z+(i===1?',2':'')}
let seen=0;// the moment the rows show (with a time shift they stand still while the minutes pass)
function toBar(withTime){const hn=zones.some(z=>names[z]);const h='#c='+zones.join(',')+(withTime?atPart():'')+(hn?'&n='+zones.map(z=>encodeURIComponent(names[z]||'')).join(','):'')+(zones.some(z=>nick[z])?'&k='+zones.map(z=>encodeURIComponent(nick[z]||'')).join(','):'');const s=guest?null:'own';try{if(h!==location.hash||history.state!==s)history.replaceState(s,'',h)}catch{}if(H0||hit)shareUrl()}
// W113: Safari's share menu sends rel=canonical, not the address, so the city list was lost. Only for a visitor who came with a list or touched the page: a search engine keeps the plain address.
let hit=false;function shareUrl(){const l=document.querySelector('[rel=canonical]');l.href=l.href.split('#')[0]+location.hash}
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{hit=true;shareUrl()},{once:true,capture:true});
// W83: a typed name is marked translate="no", so the browser's translate cannot turn 'Will' into an ordinary word. Returns nodes for append().
const who=(z,city=info(z)[1])=>names[z]?[Object.assign(document.createElement('bdi'),{translate:false,textContent:names[z]}),' · '+city]:[city];
// Deep link: 'Make a poll' opens /meet/ with these cities pre-filled (first = organizer zone, rest = guests).
function pollLink(){const a=$('mkpoll');if(!a||!zones.length)return;const t=$('mkpolltop');
  const go=chosen(),[me,gs]=pollSplit(go,go[0]),q=new URLSearchParams();let href='../?ref=clock',say='Make a free meeting poll';
  if(gs.length){q.set('tz',me);gs.forEach(z=>q.append('g',z));addK(q,[me,...gs]);href+='#/?'+q.toString();
    say='Make a free poll with '+(go.length<zones.length||gs.length<3&&!zones.includes(me)?(gs.length<3?gs.map(z=>info(z)[1]).join(' and '):'your '+gs.length+' cities'):(zones.length>9?'9 of your ':'these ')+zones.length+' cities')}
  // W167: a day picked in the converter (or sent in the link) goes along; the poll page turns the moment into the organizer's date. W198: h=2 = only a time was chosen
  if(conv&&(cvPick||cvTime))href+=(gs.length?'&':'#/?tz='+encodeURIComponent(MY)+'&')+'on='+conv.ms/6e4+(cvTime?cvPick?'&h=1':'&h=2':'');
  a.href=href;a.textContent=say+' →';if(t){t.setAttribute('href',href);t.querySelector('span').textContent=say}}
function draw(){pollLink();ownDraw();
  const ms=seen=conv?conv.ms:Math.floor(Date.now()/60000)*60000+shift*60000,base=off(ms,zones[0]),box=$('list');box.replaceChildren();
  zones.forEach((z,i)=>{const [,city,country]=info(z),p=parts(ms,z),o=off(ms,z),d=o-base,row=document.createElement('div');row.className='row'+(z===MY?' mine':'')+(i===0?' home':'');
    const dd=(()=>{const a=parts(ms,zones[0]);const x=Date.UTC(p.year,p.month-1,p.day)-Date.UTC(a.year,a.month-1,a.day);return Math.round(x/864e5)})();
    const rel=i===0?'':(d===0?'same time':(d>0?'+':'−')+Math.floor(Math.abs(d)/60)+(Math.abs(d)%60?':'+String(Math.abs(d)%60).padStart(2,'0'):'')+' h')+(dd?(dd>0?' · tomorrow':' · yesterday'):'');
    const sign=o<0?'−':'+',ao=Math.abs(o);
    row.innerHTML='<div class="city"></div><div class="time"></div><div class="bar"><i></i></div>';
    const ce=row.querySelector('.city');
    if(editing===z){const inp=Object.assign(document.createElement('input'),{type:'text',className:'nmi',value:names[z]||'',maxLength:24,dir:'auto',placeholder:'Name, e.g. Mina',autocomplete:'off'});inp.setAttribute('aria-label','Person in '+city+' (optional)');let done=false;const fin=ok=>{if(done)return;done=true;if(ok){const v=clean(inp.value);if(v)names[z]=v;else delete names[z]}editing=null;save();if(ok==='blur')later();else draw()};inp.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();fin(true)}else if(e.key==='Escape')fin(false)};inp.onblur=()=>fin('blur');ce.append(inp)}
    else ce.append(...who(z,city));
    // W89: each part ('Sat, Jan 9 ·', '−7 h') is its own unbreakable span; lines break only between parts.
    const sm=document.createElement('small');(fmt(ms,z,{weekday:'short',month:'short',day:'numeric'})+' · UTC'+sign+Math.floor(ao/60)+(ao%60?':'+String(ao%60).padStart(2,'0'):'')+(rel?' · '+rel:'')).split(' · ').forEach((s,k,l)=>{const e=document.createElement('span');e.textContent=s+(k<l.length-1?' ·':'');if(k)sm.append(' ');sm.append(e)});ce.append(sm);
    if(editing!==z){const nb=document.createElement('button');nb.type='button';nb.className='nm';nb.textContent=names[z]?'Edit name':'+ Name';nb.setAttribute('aria-label',(names[z]?'Edit the name for ':'Add a person’s name for ')+city);nb.onclick=()=>{editing=z;draw()};ce.append(nb)}
    const t=row.querySelector('.time');t.textContent=fmt(ms,z,{hour:'numeric',minute:'2-digit'}).replace(/\s?[AP]M/,'');t.append(Object.assign(document.createElement('small'),{textContent:fmt(ms,z,{hour:'numeric'}).match(/[AP]M/)?.[0]||''}));
    row.querySelector('i').style.left=((p.hour%24)*60+p.minute)/14.4+'%';
    if(zones.length>1){const b=document.createElement('button');b.className='rm';b.type='button';b.textContent='✕';b.title='Remove '+city;b.setAttribute('aria-label','Remove '+city);b.onclick=()=>{if(want)return swap(z);zones=zones.filter(x=>x!==z);save();draw()};row.querySelector('.city').after(b);b.style.gridColumn=2;b.style.gridRow=1;t.style.gridColumn=2;t.style.gridRow=2}
    row.dataset.z=z;box.append(row);if(editing===z)row.querySelector('.nmi').focus()});
  $('shl').textContent=conv?'Showing the converted time (move the slider to go back to now)':'Time shift: '+(shift===0?'now':(shift>0?'+':'−')+Math.floor(Math.abs(shift)/60)+' h'+(Math.abs(shift)%60?' '+Math.abs(shift)%60+' min':''));$('sh').value=shift}
const q=$('q'),res=$('res');let hl=0,list=[],many;
const typed=(c,s)=>cityHit(c[0],s,c[1]);// other city of this zone that was typed, or ''
const rows=()=>CITIES.map(c=>[c[0],c[1],c[2],'',Math.round(off(Date.now(),c[0]))]);
function find(s){return cityFind(rows(),s).map(x=>Object.assign([],CITIES.find(c=>c[0]===x[1]),{sc:x[0]}))}// ranking: ../cities.js
function search(){const s=q.value.trim(),all=find(s),top=all[0],full=zones.length>=12;had=top&&zones.includes(top[0]);list=full?[]:all.filter(c=>!zones.includes(c[0])&&!(had&&top.sc<3&&c.sc>2)).slice(0,8);
  // The best match is already on the clock: say so instead of showing nothing (or only weaker matches).
  many=s&&!top&&cityMany(rows(),s,zones,12-zones.length);// W206: several cities at once
  let msg='';if(many&&!full)msg=many[2];else if(s){if(!top&&!many)msg='No city found. Try a big nearby city or a zone like CET, IST';else if(full)msg='12 cities is the maximum. Remove one first';else if(had&&(!list.length||top.sc<3)){const n=typed(top,s)||top[1],l=info(top[0])[1];msg=n===l?l+' is already in your list':n+' has the same time as '+l+', already in your list'}}
  res.replaceChildren(...list.map((c,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.textContent=(typed(c,s)||c[1])+' · '+c[2]+' · '+fmt(Date.now(),c[0],{hour:'numeric',minute:'2-digit'});li.onclick=()=>add(c[0]);if(i===hl)li.className='hl';return li}));
  if(many&&many[1]){const li=document.createElement('li');li.setAttribute('role','option');li.textContent=many[1];li.className='hl';li.onclick=addMany;res.append(li)}
  if(msg){const li=document.createElement('li');li.className='nomatch';li.setAttribute('role','status');li.textContent=msg;res.prepend(li)}
  res.style.display=res.children.length?'block':'none';q.setAttribute('aria-expanded',!!(list.length||many&&many[1]))}
function addMany(){const m=many;m[0].forEach(([z,t])=>{q.value=t;add(z)});q.value=m[3];search()}
function add(z){if(zones.length>=12&&!zones.includes(z))return;const n=typed(CITIES.find(c=>c[0]===z)||['',''],q.value);if(n)nick[z]=n;else delete nick[z];if(!zones.includes(z))zones.push(z);q.value='';hl=0;search();save();draw()}
q.oninput=()=>{hl=0;search()};q.onkeydown=e=>{if(e.isComposing)return;if(e.key==='ArrowDown'){hl=Math.min(hl+1,list.length-1);search();e.preventDefault()}else if(e.key==='ArrowUp'){hl=Math.max(hl-1,0);search();e.preventDefault()}else if(e.key==='Enter'&&list[hl]){add(list[hl][0])}else if(e.key==='Enter'&&many&&many[1])addMany()};
$('sh').oninput=e=>{shift=+e.target.value;conv=null;draw()};$('now').onclick=()=>{shift=0;conv=null;draw()};document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(conv){shift=Math.round((conv.ms-Math.floor(Date.now()/60000)*60000)/60000);conv=null}shift=Math.max(-720,Math.min(1440,shift+ +b.dataset.d));draw()});
$('tom').onclick=()=>{shift=1440;conv=null;draw()};
let copied=0;const shLab=()=>{if(!copied)$('share').textContent=conv||shift?'Copy link to this time':'Copy link'};
$('share').onclick=async()=>{save();toBar(!!(conv||shift));clearTimeout(copied);copied=-1;$('share').textContent=await copyOr($('share'),location.href)?'Copied ✓':'Copy it below';clearTimeout(copied);copied=setTimeout(()=>{copied=0;shLab()},1800)};
function chipsDraw(){const w=$('cvz');w.replaceChildren();if(!zones.includes(cvz))cvz=zones[0];zones.forEach(z=>{const b=document.createElement('button');b.type='button';b.dataset.z=z;b.textContent=info(z)[1];b.className=z===cvz?'on':'';b.setAttribute('aria-pressed',z===cvz);b.onclick=()=>{cvz=z;if(conv)cvApply(false);else draw()};w.append(b)})}
// A redraw replaces every row. So: one that nobody pressed for waits until the press is over (else the click is lost), and the focused button is found again afterwards.
let held=false,due=false,drawn=0,rt=0;
const release=()=>{clearTimeout(rt);held=false;if(due)draw()},later=()=>{due=true;setTimeout(()=>{if(due&&!held)draw()},0)};
addEventListener('pointerdown',()=>{clearTimeout(rt);held=true},true);
addEventListener('click',()=>{if(held)release()});
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,()=>{clearTimeout(rt);rt=setTimeout(release,ev==='pointerup'?300:0)},true);// no click follows a drag or a scroll; after a touch the click comes a little later
const _draw=draw;draw=function(){
  const a=document.activeElement,h=a.closest('[data-z]'),box=h&&h.parentNode,i=h?[...box.children].indexOf(h):0,rm=a.className==='rm';
  due=false;drawn=Math.floor(Date.now()/60000);_draw();chipsDraw();cvNote();toBar(!!conv);shLab();shdDraw();fullDraw();
  if(!h||editing)return;
  const n=[...box.children].find(x=>x.dataset.z===h.dataset.z)||box.children[Math.min(i,box.children.length-1)];
  if(n)(n.matches('button')?n:rm&&n.querySelector('.rm')||n.querySelector('.nm')).focus({preventScroll:true})};
// Custom date/time steppers (no native date/time inputs): cv = wall-clock date + minutes in the chosen city.
// W219: round the moment, not the minutes: from 11:53 PM the nearest quarter hour is midnight of the NEXT day (it read '12:00 PM' of this one, and its link said T24:00).
const cvNow=()=>{const n=parts(Math.round(Date.now()/9e5)*9e5,zones[0]);return{y:n.year,m:n.month,d:n.day,min:(n.hour%24)*60+n.minute}},cv=cvNow();
function cvFmt(){const dt=new Date(Date.UTC(cv.y,cv.m-1,cv.d));$('cvd').textContent=dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});$('cvt').textContent=clockTxt(cv.min);document.querySelectorAll('#cvq button').forEach(b=>{const on=+b.dataset.h*60===cv.min;b.className=on?'on':'';b.setAttribute('aria-pressed',on)})}
// W85: on a clock-change night the chosen time may come twice (cvn2 = the second one is shown) or not at all: say so above the results.
let cvn2=0;
function cvApply(scroll,second){cvn2=second?1:0;const r=wallAll(cv.y,cv.m,cv.d,Math.floor(cv.min/60),cv.min%60,cvz);conv={ms:r.all.length?r.all[cvn2]||r.all[0]:r.skip,z:cvz,min:cv.min,r};draw();
  if(scroll)($('cvn').hidden?$('list'):$('cvn')).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})}
const utcTxt=o=>'UTC'+(o<0?'−':'+')+Math.floor(Math.abs(o)/60)+(o%60?':'+String(Math.abs(o)%60).padStart(2,'0'):'');
function cvNote(){const n=conv&&conv.z===cvz?conv.r.all.length:1,box=$('cvn');box.hidden=n===1;$('cvn2').hidden=n!==2;if(n===1){$('cvnt').textContent='';return}
  const c=info(conv.z)[1],t=clockTxt(conv.min),at=x=>fmt(x,conv.z,{hour:'numeric',minute:'2-digit'}).replace(/\s/,' ');
  const s=n?t+' happens twice in '+c+' that day, because the clocks go back. Which one do you mean?':t+' does not exist in '+c+' that day: the clocks jump ahead over it. Showing '+at(conv.ms)+' instead.';
  if($('cvnt').textContent!==s)$('cvnt').textContent=s;
  if(n)['cvn_a','cvn_b'].forEach((id,i)=>{const b=$(id);b.textContent=(i?'Second':'First')+' '+t+' ('+utcTxt(off(conv.r.all[i],conv.z))+')';b.className=i===cvn2?'on':'';b.setAttribute('aria-pressed',i===cvn2)})}
$('cvn_a').onclick=()=>cvApply(false);$('cvn_b').onclick=()=>cvApply(false,true);
function cvDay(n){const dt=new Date(Date.UTC(cv.y,cv.m-1,cv.d+n));cv.y=dt.getUTCFullYear();cv.m=dt.getUTCMonth()+1;cv.d=dt.getUTCDate()}
// W218: a tab left open until the next day: the converter's date moves on to today, unless the visitor picked a day or looks at a converted time
function cvRoll(){if(conv||cvPick)return;const n=parts(Date.now(),zones[0]);if(Date.UTC(cv.y,cv.m-1,cv.d)>=Date.UTC(n.year,n.month-1,n.day))return;
  Object.assign(cv,cvTime?{y:n.year,m:n.month,d:n.day}:cvNow());cvFmt()}
function cvStep(f){cvRoll();f();cvFmt();if(conv)cvApply(false)}
$('cvdm').onclick=()=>cvStep(()=>{cvPick=true;cvDay(-1)});$('cvdp').onclick=()=>cvStep(()=>{cvPick=true;cvDay(1)});
$('cvtm').onclick=()=>cvStep(()=>{cvTime=true;cv.min-=30;if(cv.min<0){cv.min+=1440;cvDay(-1)}});
$('cvtp').onclick=()=>cvStep(()=>{cvTime=true;cv.min+=30;if(cv.min>=1440){cv.min-=1440;cvDay(1)}});
document.querySelectorAll('#cvq button').forEach(b=>{b.textContent=t24(b.textContent)});document.querySelectorAll('#cvq button').forEach(b=>b.onclick=()=>cvStep(()=>{cvTime=true;cv.min=+b.dataset.h*60}));
// W86: a link that carries a time opens on that time, and says so on top: a clock that does not show the time now must not look as if it did.
let linked=null;
{const m=/^(20\d\d)-(\d\d)-(\d\d)T([01]\d|2[0-3]):([0-5]\d),([\w+\/-]+)(,2)?/.exec(new URLSearchParams(H0.slice(1)).get('at')||''),z=m&&canon(m[6]),dt=m&&new Date(Date.UTC(m[1],m[2]-1,m[3]));
  if(m&&zones.includes(z)&&dt.getUTCMonth()===m[2]-1&&dt.getUTCDate()===+m[3]){Object.assign(cv,{y:+m[1],m:+m[2],d:+m[3],min:m[4]*60+ +m[5]});cvz=z;cvPick=cvTime=true;
    const r=wallAll(cv.y,cv.m,cv.d,+m[4],+m[5],z);cvn2=m[7]&&r.all[1]?1:0;conv=linked={ms:r.all.length?r.all[cvn2]:r.skip,z,min:cv.min,r}}}
function shdDraw(){const b=$('shd');if(!b)return;b.hidden=!linked||conv!==linked;if(b.hidden)return;
  const at=z=>fmt(linked.ms,z,{weekday:'short',month:'short',day:'numeric',year:'numeric'})+', '+fmt(linked.ms,z,{hour:'numeric',minute:'2-digit'}).replace(/\s/,' '),z=linked.z;
  $('shdt').textContent=at(z)+' in '+info(z)[1];$('shdm').textContent=(z===MY?'':'For you: '+at(MY)+' ('+info(MY)[1]+' time). ')+(linked.ms<Date.now()?'This time has already passed. ':'')+'The clocks below show this time, not the time now.'}
if($('shdn'))$('shdn').onclick=()=>{$('cvx').click();$('list').scrollIntoView({block:'nearest'})};
function ownDraw(){const b=$('own');if(!b)return;b.hidden=!guest;if(b.hidden)return;const m=mine(),l=m.zones.map(z=>m.nick[z]||CITIES.find(c=>c[0]===z)?.[1]||z.split('/').pop().replace(/_/g,' '));
  $('ownm').textContent='The cities below came with the link you opened. Your own list ('+l.slice(0,3).join(', ')+(l.length>3?' + '+(l.length-3)+' more':'')+') has not changed.'}
if($('own')){$('ownb').onclick=()=>{guest=false;useMine();conv=null;shift=0;editing=null;save();draw();$('list').scrollIntoView({block:'nearest'})};
  $('ownk').onclick=()=>{guest=false;save();draw();$('list').scrollIntoView({block:'nearest'})}}
function showRow(z){[...$('list').children].find(r=>r.dataset.z===z)?.scrollIntoView({block:'nearest'})}
function swap(z){const a=want;want=null;zones=zones.filter(x=>x!==z).concat(a);save();draw();showRow(a)}
function fullDraw(){const b=$('full');if(!b)return;b.hidden=!want;if(b.hidden)return;const c=info(want)[1];
  $('fullt').textContent='Your clock is full ('+zones.length+' cities)';
  $('fullm').textContent=c+' is not on it yet. The time there: '+fmt(seen,want,{weekday:'short',hour:'numeric',minute:'2-digit'}).replace(/\u202f/g,' ')+'. To add '+c+', tap the city to take out.';
  $('fullz').replaceChildren(...zones.map(z=>{const e=document.createElement('button');e.type='button';e.dataset.z=z;e.append(...who(z));e.onclick=()=>swap(z);return e}));$('fullk').textContent='Keep my '+zones.length+' cities'}
if($('fullk'))$('fullk').onclick=()=>{want=null;draw()};
// W132: the clock open in two tabs. Each tab saves the whole list, so one with an old copy wiped out what the other had added. Now a change made elsewhere is taken over at once
// (storage event), or when the tab comes back (a sleeping tab hears no events). A name being typed is not disturbed: the redraw follows when it is done.
function sync(){if(guest)return ownDraw();const m=mine();if(!m.zones.length||sig(m.zones,m.names,m.nick)===sig(zones,names,nick))return;useMine();
  if(want&&(zones.includes(want)||zones.length<12)){if(!zones.includes(want))zones.push(want);want=null;save()}
  if(!editing)later()}
addEventListener('storage',e=>{if(!e.key||e.key.startsWith('clock'))sync()});addEventListener('pageshow',e=>{if(e.persisted)sync()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();cvRoll()}});
addEventListener('hashchange',()=>location.reload());// another clock link pasted into this tab (our own changes use replaceState, which does not fire this)
cvFmt();
$('cvgo').onclick=()=>{cvRoll();cvApply(true)};
$('cvx').onclick=()=>{conv=null;shift=0;draw()};
save();draw();if(added)requestAnimationFrame(()=>showRow(added));if(H0==='#dst')requestAnimationFrame(()=>$('dst').scrollIntoView({block:'start'}));setInterval(()=>{cvRoll();if(shift===0&&!conv&&!editing&&Math.floor(Date.now()/60000)!==drawn)later()},15000);

// Installable + offline: the shared /meet/ service worker also caches this page (passes everything through while online).
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>{navigator.serviceWorker.register('../sw.js').then(r=>{const w=r.active||navigator.serviceWorker.controller;if(w)w.postMessage('refresh')}).catch(()=>{})});

// N4 DST check (#dst): weekly meeting at the converter's city+time → dates in the next 12 months when any city's local time moves.
let dstW=null;
function dstDraw(){const box=$('dst');if(!box)return;const pin=cvz||zones[0];if(dstW===null)dstW=new Date(Date.UTC(cv.y,cv.m-1,cv.d)).getUTCDay();
  const w=$('dstw');w.replaceChildren(...WD.map((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.className=i===dstW?'on':'';b.setAttribute('aria-pressed',i===dstW);b.onclick=()=>{dstW=i;dstDraw()};return b}));
  const tl=clockTxt(cv.min),pc=info(pin)[1];
  $('dsts').textContent='Every '+WD[dstW]+' at '+tl+' '+pc+' time';
  const others=zones.filter(z=>z!==pin),out=dstMoves(pin,dstW,cv.min,others);
  const ol=$('dstl');
  if(!others.length){ol.replaceChildren(Object.assign(document.createElement('li'),{className:'ok',textContent:'Add a second city above to compare.'}));$('dsttip').textContent=''}
  else if(!out.length){ol.replaceChildren(Object.assign(document.createElement('li'),{className:'ok',textContent:'No one’s local time moves in the next 12 months.'}));$('dsttip').textContent=''}
  else{ol.replaceChildren(...out.map(({day,moves})=>{const li=document.createElement('li');li.append(Object.assign(document.createElement('b'),{textContent:'From '+day}),...moves.map(m=>{const s=document.createElement('span');s.append(...who(m.z),': '+m.was+' → '+m.now);return s}));return li}));
    $('dsttip').textContent='A calendar invite keeps the time fixed in the zone it was created in (here '+pc+'), so the others move. To keep it steady for someone else, pick their city in the converter — or rotate who gets the odd hour.'}
  const q=new URLSearchParams(),go=chosen(),[me,gs]=pollSplit([pin,...others.filter(z=>go.includes(z))],pin);q.set('tz',me);gs.forEach(z=>q.append('g',z));addK(q,[me,...gs]);const no=[pin,...others].filter(z=>!go.includes(z));$('dstmore').href='../dst/'+dstHash([pin,...others],dstW,cv.min)+(no.length?'&x='+no.join(','):'');$('dstpoll').href='../?ref=dst'+(gs.length?'#/?'+q.toString():'')}
const _draw2=draw;draw=function(){_draw2();dstDraw()};
const _cvFmt=cvFmt;cvFmt=function(){_cvFmt();dstDraw()};
dstDraw();
document.querySelector('.nostart')?.remove();

// View beacon: ../../v.js (data-p="clock") — ?ref= whitelist, else referrer category (X1 12-15)
