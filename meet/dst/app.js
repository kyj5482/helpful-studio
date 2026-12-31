// /meet/dst/ (W46, 12-23): the recurring-meeting DST check on its own page. City list, time helpers and dstMoves(): ../zones.js.
// Nothing is saved: the choice lives in the address (#c=…&d=…&t=…), written only after the visitor changes something.
const $=id=>document.getElementById(id),MAX=9;// 9 = organizer + 8 guests, the most a poll link can carry
// ex (W194) = example cities the visitor never chose: shown and checked, but no guests in the poll link. Kept in history.state (survives a reload, not in a copied link).
let zs=[],pin='',day=3,min=540,ex=[];
function read(){const h=new URLSearchParams(location.hash.slice(1)),k=(h.get('k')||'').split(',');zs=[];for(const z in nick)delete nick[z];
  (h.get('c')||'').split(',').forEach((z,i)=>{z=canon(z);try{if(!z)return;Intl.DateTimeFormat('en',{timeZone:z});if(zs.length<MAX&&!zs.includes(z)){zs.push(z);const n=okNick(z,k[i]);if(n)nick[z]=n}}catch{}});
  const was=history.state&&history.state.ex,x=h.get('x');ex=zs.length?Array.isArray(was)?was:(x||'').split(',').map(canon):0;if(!zs.length)zs=[...new Set([MY,'America/New_York','Europe/London','Asia/Seoul'])];
  ex=zs.filter(z=>z!==MY&&(ex===0||ex.includes(z)));
  pin=zs[0];const d=h.get('d'),t=h.get('t');day=/^[0-6]$/.test(d)?+d:3;min=/^\d{1,4}$/.test(t)&&+t<1440?+t:540;if(x)save()}
const name=z=>info(z)[1],el=(t,p)=>Object.assign(document.createElement(t),p);
const link=()=>location.origin+location.pathname+dstHash([pin,...zs.filter(z=>z!==pin)],day,min);
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
let text='';
function save(){history.replaceState(ex.length?{ex}:null,'',link().slice(location.origin.length))}
function changed(){save();draw()}
$('days').append(...WD.map((n,i)=>el('button',{type:'button',textContent:n,onclick:()=>{day=i;changed()}})));
function draw(){const l=document.querySelector('[rel=canonical]');l.href=l.href.split('#')[0]+location.hash;// W113: Safari's share menu sends this, not the address
  [...$('days').children].forEach((b,i)=>{b.className=i===day?'on':'';b.setAttribute('aria-pressed',i===day)});$('t').textContent=clockTxt(min);
  $('tq').querySelectorAll('button').forEach(b=>{const on=+b.dataset.m===min;b.className=on?'on':'';b.setAttribute('aria-pressed',on)});
  $('zs').replaceChildren(...zs.map(z=>{const w=el('span',{className:'cz'}),b=el('button',{type:'button',textContent:name(z),className:z===pin?'on':'',onclick:()=>{pin=z;changed();$('zs').querySelector('.on').focus()}});b.setAttribute('aria-pressed',z===pin);w.append(b);
    if(zs.length>1){const x=el('button',{type:'button',className:'x',textContent:'✕',onclick:()=>{const i=zs.indexOf(z);zs.splice(i,1);ex=[];delete nick[z];if(pin===z)pin=zs[0];changed();$('zs').children[Math.min(i,zs.length-1)].firstChild.focus()}});x.setAttribute('aria-label','Remove '+name(z));w.append(x)}return w}));
  const others=zs.filter(z=>z!==pin),out=dstMoves(pin,day,min,others),sum='Every '+WD[day]+' at '+clockTxt(min)+' '+name(pin)+' time',who=[...new Set(out.flatMap(o=>o.moves.map(m=>m.z)))].map(name);
  $('sum').textContent=sum;
  $('verdict').textContent=!others.length?'Add a second city to compare.':!out.length?'No. Nobody’s local time moves in the next 12 months.':'Yes. It moves for '+and(who)+', first on '+out[0].day+'.';
  $('list').replaceChildren(...out.map(o=>{const li=el('li',{});li.append(el('b',{textContent:'From '+o.day}),...o.moves.map(m=>el('span',{textContent:name(m.z)+': '+m.was+' → '+m.now})));return li}));
  $('tip').textContent=out.length?'The invite stays at '+clockTxt(min)+' in '+name(pin)+', so the others move. Tap another city above to see what happens if the invite is set there.':'';
  $('cpd').hidden=!out.length;
  text=sum+'. Local times that change:\n'+out.map(o=>'From '+o.day+': '+o.moves.map(m=>name(m.z)+' '+m.was+' → '+m.now).join('; ')).join('\n');
  const q=new URLSearchParams(),[me,gs]=pollSplit([pin,...others.filter(z=>!ex.includes(z))],pin),w=[me,...gs].filter(z=>z!==MY).map(name);q.set('tz',me);gs.forEach(z=>q.append('g',z));addK(q,[me,...gs]);$('poll').href='../?ref=dst'+(w.length?'#/?'+q:'');
  $('poll').textContent='Find a better time'+(w.length?' with '+(w.length<3?and(w):'your '+w.length+' cities'):'')+': make a free poll →'}
$('tm').onclick=()=>{min=(min+1410)%1440;changed()};$('tp').onclick=()=>{min=(min+30)%1440;changed()};
// W97: 9 AM to 4 PM was 14 taps on +. Same quick times as the clock's converter. Removing a city must not focus #q: that opens a phone's keyboard over the answer.
document.querySelectorAll('#tq button,td,td b').forEach(b=>{if(!b.children.length)b.textContent=t24(b.textContent)});$('tq').onclick=e=>{const b=e.target.closest('button');if(b){min=+b.dataset.m;changed()}};
async function copy(b,t){const was=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=await copyOr(b,t)?'Copied ✓':'Copy it below';
  setTimeout(()=>b.textContent=was,1800)}
$('cpd').onclick=e=>copy(e.currentTarget,text+'\nCheck: '+link());$('cpl').onclick=e=>copy(e.currentTarget,link());
// City picker: same ranking as /meet/ and the clock (cityFind in ../cities.js).
const q=$('q'),res=$('res');let hits=[],hl=0,many;
function search(){const s=q.value.trim();let msg='';hits=[];many=null;
  if(s){const rows=CITIES.map(c=>[c[0],c[1],c[2],'',Math.round(off(Date.now(),c[0]))]),all=cityFind(rows,s).map(x=>[x[1],cityHit(x[1],s)||CITIES.find(c=>c[0]===x[1])[1],CITIES.find(c=>c[0]===x[1])[2]]);
    if(!all.length&&zs.length<MAX)many=cityMany(rows,s,zs,MAX-zs.length);// W206: several cities at once
    if(many)msg=many[2];else if(!all.length)msg='No city found. Try a big nearby city or a zone like CET, IST';else if(zs.length>=MAX)msg=MAX+' cities is the maximum. Remove one first';
    else{hits=all.filter(c=>!zs.includes(c[0])).slice(0,8);if(zs.includes(all[0][0]))msg=all[0][1]===name(all[0][0])?name(all[0][0])+' is already in your list':all[0][1]+' has the same time as '+name(all[0][0])+', already in your list'}}
  hl=Math.max(0,Math.min(hl,hits.length-1));
  res.replaceChildren(...hits.map(([z,n,c],i)=>{const li=el('li',{id:'o'+i,textContent:n+' · '+c,className:i===hl?'hl':'',onclick:()=>add(i)});li.setAttribute('role','option');li.setAttribute('aria-selected',i===hl);return li}));
  if(many&&many[1]){const li=el('li',{id:'o0',textContent:many[1],className:'hl',onclick:addMany});li.setAttribute('role','option');li.setAttribute('aria-selected',true);res.append(li)}
  if(msg){const li=el('li',{className:'nomatch',textContent:msg});li.setAttribute('role','status');res.prepend(li)}
  res.style.display=res.children.length?'block':'none';const any=hits.length||many&&many[1];q.setAttribute('aria-expanded',!!any);if(any)q.setAttribute('aria-activedescendant','o'+hl);else q.removeAttribute('aria-activedescendant')}
function addMany(){const m=many;m[0].forEach(([z,t])=>{zs.push(z);const k=okNick(z,t);if(k)nick[z]=k});q.value=m[3];hl=0;search();changed();q.focus()}
function add(i){const[z,n]=hits[i];zs.push(z);const k=okNick(z,n);if(k)nick[z]=k;q.value='';hl=0;search();changed();q.focus()}
q.oninput=()=>{hl=0;search()};
q.onkeydown=e=>{if(e.isComposing)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){hl+=e.key==='ArrowDown'?1:-1;search();e.preventDefault()}else if(e.key==='Enter'&&hits[hl]){e.preventDefault();add(hl)}else if(e.key==='Enter'&&many&&many[1]){e.preventDefault();addMany()}else if(e.key==='Escape'){q.value='';search()}};
// Ready-made examples in the FAQ: the link sets the choice (hashchange), this brings the checker back into view.
document.querySelectorAll('.try').forEach(a=>a.addEventListener('click',()=>{const t=$('tool');t.tabIndex=-1;t.style.outline='none';t.focus({preventScroll:true});t.scrollIntoView()}));
addEventListener('hashchange',()=>{read();draw()});
read();draw();$('tool').hidden=false;document.querySelector('.nostart')?.remove();
// W114: works offline like the clock: the shared /meet/ service worker keeps this page too, also for a visitor who only ever opens this one. Guard: pwa.playwright.js
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>{navigator.serviceWorker.register('../sw.js').then(r=>{const w=r.active||navigator.serviceWorker.controller;if(w)w.postMessage('refresh')}).catch(()=>{})});
