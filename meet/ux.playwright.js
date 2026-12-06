const { chromium } = require('playwright');
(async()=>{
 const b = await chromium.launch();
 const mk = async (tz, vw=1000)=>{ const c = await b.newContext({timezoneId:tz, viewport:{width:vw,height:900}}); const p = await c.newPage(); await p.route('**/config.js', r=>r.fulfill({body:"window.MEET_API='';",contentType:'text/javascript'})); p._errs=[]; p.on('pageerror',e=>p._errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')p._errs.push(m.text())}); return p; };
 const p = await mk('America/Los_Angeles', 390);
 await p.goto('http://localhost:8765/meet/index.html');
 console.log('detected:', (await p.textContent('.tzbtn')).slice(0,90));
 // validation feedback
 await p.click('text=Create poll →'); console.log('msg1:', await p.textContent('[role=alert]'));
 await p.fill('#title','Kickoff'); await p.click('text=Create poll →'); console.log('msg2:', await p.textContent('[role=alert]'));
 // search tz
 await p.click('.tzbtn');
 for (const q of ['seoul','KST','india','pacific']) { await p.fill('.tzpanel input',q); console.log(q,'->', await p.textContent('.results li >> nth=0')); }
 await p.fill('.tzpanel input','seoul'); await p.press('.tzpanel input','Enter'); console.log('picked:', (await p.textContent('.tzbtn')).slice(0,60));
 // map click: open, click near Sydney
 await p.click('.tzbtn'); const box = await p.locator('.map svg').boundingBox(); console.log('map box', Math.round(box.width), Math.round(box.height));
 await p.click('text=Use my device time zone');
 await p.click('text=Next 5 weekdays'); await p.click('text=Afternoon');
 console.log('summary:', await p.textContent('.card >> nth=3'));
 await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
 await p.click('text=Copy guest link'); 
 const n = await p.$$eval('.slot',e=>e.length); console.log('slots',n);
 // drag paint across 3 slots in first column
 const s = await p.$$('.slot'); const a = await s[0].boundingBox(), c = await s[2].boundingBox();
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2); await p.mouse.down(); await p.mouse.move(c.x+c.width/2,c.y+c.height/2,{steps:6}); await p.mouse.up();
 console.log('mine after drag', await p.$$eval('.slot.mine',e=>e.length), '| button:', await p.textContent('.bar .big'));
 await p.fill('.bar input','Ann'); p.once('dialog',d=>d.accept()); await p.click('.bar .big'); await p.waitForSelector('.toast.show'); console.log('toast:', await p.textContent('.toast'));
 // map zoom/click works
 await p.click('.card >> text=Change'); for(let i=0;i<4;i++) await p.click('.zoom button >> nth=1');
 const mb = await p.locator('.map svg').boundingBox(); await p.mouse.click(mb.x+(151.2+180)/360*mb.width, mb.y+(84+33.87)/142*mb.height); await p.waitForTimeout(200);
 console.log('after map click tz:', (await p.textContent('.tzbtn >> nth=0')).slice(0,50));
 // guest in Kolkata sees converted times
 console.log('errors', p._errs); await b.close();
})();
