// /meet/korea-time/ (W163): Korean time difference calculator. All offsets come from the page (#kd, build_ko.py), never from the device's own zone rules.
(()=>{
const $=i=>document.getElementById(i),C=JSON.parse($('kd').textContent),K=540,DAY=1440,W='일월화수목금토';
const offAt=(c,u)=>{let o=C[c][2][0][1];for(const[n,v]of C[c][2])if(u>=n)o=v;return o};// u = UTC minutes
// wall time there → UTC minutes; a time the clocks jump over moves on by the jump, as calendars do
const toUtc=(c,w)=>{const os=[...new Set(C[c][2].map(x=>x[1]))].sort((a,b)=>b-a);for(const o of os)if(offAt(c,w-o)===o)return w-o;return w-offAt(c,w-Math.max(...os)-DAY)};
const nowU=()=>Math.floor(Date.now()/6e4),day=w=>Math.floor(w/DAY);
const dTxt=w=>{const d=new Date(w*6e4);return d.getUTCMonth()+1+'월 '+d.getUTCDate()+'일('+W[d.getUTCDay()]+')'};
const tTxt=w=>{const m=((w%DAY)+DAY)%DAY,h=Math.floor(m/60),i=m%60;return(h===0?'밤 ':h===12?'낮 ':h<12?'오전 ':'오후 ')+(h%12||12)+'시'+(i?' '+i+'분':'')};
const off=w=>{const d=W[new Date(w*6e4).getUTCDay()];return d==='토'||d==='일'?d:''};// W168: Monday 9 AM in Seoul is Sunday in the Americas; every city listed rests Sat + Sun
const hTxt=n=>{const a=Math.abs(n);return Math.floor(a/60)+'시간'+(a%60?' '+a%60+'분':'')};
// W166: the visitor's own zone (read here only, never sent): opens the page on their city; the poll starts from their clock
const OLD={'Asia/Calcutta':'Asia/Kolkata','Asia/Saigon':'Asia/Ho_Chi_Minh'},ME=(()=>{try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';return OLD[z]||z}catch{return''}})();
const at=z=>C.findIndex(x=>x[1]===z),away=/^(America|Europe|Asia|Africa|Australia|Pacific|Atlantic|Indian)\//.test(ME)&&ME!=='Asia/Seoul';
let c=0,way='k',more=false,picked=false,timed=false,wall,min,max;
const here=()=>nowU()+(way==='k'?K:offAt(c,nowU())),utc=()=>way==='k'?wall-K:toUtc(c,wall);
function limits(){min=day(here())*DAY;max=min+365*DAY-1}
// W218: a tab left open until the day shown is over. lift() = the same time today; roll() does it by itself, unless the visitor picked that day
const lift=()=>{limits();if(wall>=min)return false;wall=min+((wall%DAY)+DAY)%DAY;return true},roll=()=>{if(!picked&&lift())draw()};
function move(n){if(lift()&&n%DAY===0)n=0;wall=Math.min(max,Math.max(min,wall+n));draw()}
function chips(){$('zs').replaceChildren(...C.map((x,i)=>{if(!more&&i>7&&i!==c)return null;const b=document.createElement('button');b.type='button';b.textContent=x[0];b.setAttribute('aria-pressed',i===c);b.className=i===c?'on':'';
  b.onclick=()=>{const u=utc();c=i;if(way==='c')wall=u+offAt(c,u);chips();$('zs').querySelector('.on').focus();draw()};return b}).filter(Boolean));
  if(!more){const b=document.createElement('button');b.type='button';b.textContent='도시 더 보기';b.onclick=()=>{more=true;chips();$('zs').children[8].focus()};$('zs').append(b)}}
function draw(){limits();const u=utc(),k=u+K,o=offAt(c,u),l=u+o,n=C[c][0],diff=o-K,A=way==='k'?['한국',k,n,l]:[n,l,'한국',k];
  $('d').textContent=dTxt(wall);$('t').textContent=tTxt(wall);$('dm').disabled=day(wall)<=day(min);$('dp').disabled=day(wall)>=day(max);
  $('from').textContent=A[0]+' '+dTxt(A[1])+' '+tTxt(A[1])+(/시$/.test(tTxt(A[1]))?'는':'은');$('to').replaceChildren(...[A[2],' ',dTxt(A[3])+' '+tTxt(A[3])].map(x=>x===' '?x:Object.assign(document.createElement('span'),{textContent:x})));
  const h=((l%DAY)+DAY)%DAY/60;$('diff').textContent='이 날 '+n+' 시간은 '+(diff?'한국보다 '+hTxt(diff)+(diff<0?' 느려요.':' 빨라요.'):'한국과 같아요.')+(h>=9&&h<18?(off(l)?' 현지는 낮이지만 '+off(l)+'요일이에요.':' 현지는 낮 근무 시간대'+(off(k)?'지만 한국은 '+off(k)+'요일이에요.':'예요.')):h>=7&&h<22?' 현지는 근무 시간 밖이에요.':' 현지는 밤이나 이른 새벽이에요.');
  for(const b of $('way').children){const on=b.dataset.w===way;b.className=on?'on':'';b.setAttribute('aria-pressed',on)}
  for(const b of $('tq').children)if(b.dataset.m){const on=+b.dataset.m===((wall%DAY)+DAY)%DAY;b.className=on?'on':'';b.setAttribute('aria-pressed',on)}
  $('poll').href='../?ref=ko#/?tz='+(away&&ME!==C[c][1]?encodeURIComponent(ME)+'&g=Asia/Seoul':'Asia%2FSeoul')+'&g='+C[c][1]+(picked||timed?'&on='+u+(timed?picked?'&h=1':'&h=2':''):'')}// W167: a day chosen here is the day picked in the poll form
for(const b of $('way').children)b.onclick=()=>{const u=utc();way=b.dataset.w;wall=u+(way==='k'?K:offAt(c,u));draw()};
for(const b of $('tq').children)b.onclick=()=>{if(b.dataset.m){lift();wall=day(wall)*DAY+ +b.dataset.m;timed=true}else{wall=here();picked=timed=false}draw()};
$('dm').onclick=()=>{picked=true;move(-DAY)};$('dp').onclick=()=>{picked=true;move(DAY)};$('tm').onclick=()=>{timed=true;move(-30)};$('tp').onclick=()=>{timed=true;move(30)};
$('cp').onclick=async()=>{const u=utc(),k=u+K,l=u+offAt(c,u),s='한국: '+dTxt(k)+' '+tTxt(k)+'\n'+C[c][0]+': '+dTxt(l)+' '+tTxt(l);const r=await copyOr($('cp'),s)?'복사했어요 ✓':'아래에서 복사해 주세요';
  $('cp').textContent=r;setTimeout(()=>{$('cp').textContent='두 시간 복사'},2000)};
c=at(location.hash.slice(1));if(c<0)c=Math.max(0,at(ME));// W165: #Europe/London opens on that city (links on the Seoul pages); else the visitor's own city (W166), else LA
wall=day(here())*DAY+540;if(wall<here())wall+=DAY;chips();draw();$('tool').hidden=false;document.querySelector('.nostart').remove();
setInterval(roll,3e4);addEventListener('pageshow',roll);document.addEventListener('visibilitychange',()=>{if(!document.hidden)roll()});
})();
