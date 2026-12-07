const { chromium } = require('playwright');
(async()=>{
 const b = await chromium.launch(); const c = await b.newContext({timezoneId:'America/Los_Angeles',viewport:{width:1000,height:1400}});
 const p = await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/config.js', r=>r.fulfill({body:"window.MEET_API='';",contentType:'text/javascript'}));
 await p.goto(process.env.URL||'http://localhost:8765/meet/index.html');
 await p.waitForSelector('.agrid .ac[data-k]'); await p.locator('button:has-text("Clear")').last().click();
 const first = await (await p.$$('.agrid .ac[data-k]'))[0].getAttribute('data-k'); const d0=first.split('|')[0];
 const sel = t=>`.ac[data-k="${d0}|${t}"]`;
 for (const t of [540,600]) await p.click(sel(t)); // 9-11
 const n = ()=>p.$$eval('.ac.on[data-k^="'+d0+'"]',x=>x.length);
 console.log('start', await n());
 const hb = await p.locator('.rh.bot').first().boundingBox(); const tg = await p.locator(sel(720)).boundingBox();
 await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2); await p.mouse.down(); await p.mouse.move(tg.x+tg.width/2,tg.y+tg.height/2,{steps:6}); await p.mouse.up();
 const ext = await n(); console.log('extended', ext);
 const ht = await p.locator('.rh.top').first().boundingBox(); const t2 = await p.locator(sel(600)).boundingBox();
 await p.mouse.move(ht.x+ht.width/2,ht.y+ht.height/2); await p.mouse.down(); await p.mouse.move(t2.x+t2.width/2,t2.y+t2.height/2,{steps:6}); await p.mouse.up();
 const shr = await n(); console.log('shrunk', shr, errs);
 await p.screenshot({path:(process.env.OUT||'/tmp/claude-0/shots')+'/resize.png'});
 await b.close(); if (ext!==4||shr!==3||errs.length) { console.log('FAIL'); process.exit(1);} console.log('PASS');
})();
