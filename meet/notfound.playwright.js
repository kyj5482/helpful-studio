// Regression: 404 page redirects reversed city-pair URLs and shows helpful links.
// Usage: node meet/notfound.playwright.js [base]   (default LIVE https://kyj5482.github.io/helpful-studio)
const {chromium}=require('playwright');
const base=(process.argv[2]||'https://kyj5482.github.io/helpful-studio').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});
let ok=true;const errs=[];p.on('pageerror',e=>errs.push(e.message));
try{await p.goto(base+'/meet/time/london-and-tokyo/');await p.waitForURL(/tokyo-and-london/,{timeout:20000});console.log('PASS reversed pair redirect');}catch(e){ok=false;console.log('FAIL reversed pair redirect',p.url());}
await p.goto(base+'/meet/time/atlantis-and-tokyo/');await p.waitForTimeout(1500);
const links=await p.locator('li a').count();const w=await p.evaluate(()=>document.documentElement.scrollWidth);
if(links<3||w>390){ok=false;console.log('FAIL unknown pair page',links,w);}else console.log('PASS unknown pair page');
if(errs.length){ok=false;console.log('FAIL errors',errs);}
await b.close();console.log(ok?'NOTFOUND PASS':'NOTFOUND FAIL');process.exit(ok?0:1)})();
