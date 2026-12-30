// The 404 page: a wrong address leads on instead of ending. Reversed pairs, capitals and glued punctuation go to the page that exists;
// a pair or city without a page keeps its cities (W185). LIVE: the real server. Any other base: this folder's files, served at the LIVE address (404.html for a missing one).
// Usage: node meet/notfound.playwright.js [base] [shotdir]   (PAGE404=<file> = check another copy of the page, not LIVE)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const L='https://kyj5482.github.io/helpful-studio/',live=(process.argv[2]||L).startsWith(L.slice(0,-1)),S=process.argv[3];
const root=path.join(__dirname,'..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
let bad=0;const ok=(c,n,...x)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,...(c?[]:x))};
(async()=>{const b=await chromium.launch();
await Promise.all([390,1000].map(async w=>{
  const c=await b.newContext({viewport:{width:w,height:800},colorScheme:w===390?'light':'dark',timezoneId:'America/Denver',userAgent:'Mozilla/5.0 notfound HSQA'});c.setDefaultNavigationTimeout(30000);
  const seen=[];await c.route('**/api/**',r=>{const u=new URL(r.request().url());if(u.pathname==='/api/v')seen.push(u.search);r.abort()});
  if(!live)await c.route(L+'**',r=>{let f=path.join(root,decodeURIComponent(new URL(r.request().url()).pathname).replace('/helpful-studio/','/'));
    if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');const y=fs.existsSync(f);if(!y)f=process.env.PAGE404||path.join(root,'404.html');
    r.fulfill({status:y?200:404,contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)})});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  for(const [from,to] of [['meet/time/london-and-tokyo/','meet/time/tokyo-and-london/'],['meet/clock/).','meet/clock/'],['Meet/Clock/','meet/clock/'],['meet/time/London-and-Tokyo/','meet/time/tokyo-and-london/'],['meet/time/seoul/','meet/time/city/seoul/'],['meet/time/tokyo-and-london/,#x','meet/time/tokyo-and-london/#x']]){
    await p.goto(L+from);const hit=u=>(to.includes('#')?String(u):String(u).split('#')[0])===L+to;await p.waitForURL(hit,{timeout:live?10000:4000}).catch(()=>{});ok(hit(p.url()),`${w} ${from} → ${to}`,p.url());}
  const dead=async u=>{await p.goto(L+u);await p.waitForFunction(()=>!document.getElementById('go')||!document.getElementById('go').hidden,null,{timeout:live?10000:4000}).catch(()=>{});
    ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} ${u} fits`);if(S)await p.screenshot({path:`${S}/404-${u.replace(/\W+/g,'_')}${w}.png`});
    return p.evaluate(()=>({m:document.getElementById('msg').textContent,go:[...document.querySelectorAll('#go a')].map(a=>[a.firstChild.textContent,a.getAttribute('href')]),all:document.querySelectorAll('li a').length}))};
  let r=await dead('meet/time/bangkok-and-warsaw/');
  ok(/Bangkok and Warsaw/.test(r.m)&&r.go.length===3&&r.go[0][1].endsWith('#/?g=Asia/Bangkok&g=Europe/Warsaw'),w+' both cities are kept',JSON.stringify(r));
  if(r.go.length){await p.click('#go a');await p.waitForSelector('#app h2');const t=await p.evaluate(()=>document.body.innerText);ok(/Bangkok/.test(t)&&/Warsaw/.test(t),w+' the poll form has both guests',t.slice(0,300));}
  r=await dead('meet/time/zurich-and-mumbai/');ok(/Zurich and Mumbai/.test(r.m)&&r.go.length===2&&r.go[0][1].endsWith('#/?g=Asia/Kolkata&k=Mumbai'),w+' one known city',JSON.stringify(r));
  r=await dead('meet/time/city/zurich/');ok(/no page for Zurich/.test(r.m)&&r.go.length===1,w+' a city without a page',JSON.stringify(r));
  await p.goto(L+'nope/');await p.waitForTimeout(500);r=await p.evaluate(()=>[...document.querySelectorAll('li a')].map(a=>a.href));
  for(const u of ['','meet/','meet/time/','meet/clock/','meet/dst/','blog/'])ok(r.includes(L+u),`${w} links to /${u}`);
  await p.waitForTimeout(300);seen.length=0;await p.goto(L+'nope/?x=1',{referer:'https://www.google.com/'});await p.waitForTimeout(800);
  ok(seen.length===1&&seen[0]==='?p=lost&r=search',w+' a dead end is counted once, without its address (W186)',JSON.stringify(seen));
  ok(!(await p.$('#go li')),w+' no city box on another address');ok(!errs.length,w+' no script errors',errs);await c.close();
}));
await b.close();console.log(bad?'NOTFOUND FAIL':'NOTFOUND PASS');process.exit(bad?1:0)})();
