const { chromium } = require('playwright');
(async()=>{
 const b = await chromium.launch();
 const mk = async (tz, vw, vh)=>{ const c = await b.newContext({timezoneId:tz, viewport:{width:vw,height:vh}, deviceScaleFactor:2}); const p = await c.newPage(); await p.route('**/config.js', r=>r.fulfill({body:"window.MEET_API='';",contentType:'text/javascript'})); p._errs=[]; p.on('pageerror',e=>p._errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')p._errs.push(m.text())}); return p; };
 // argv[2] = screenshot DIR (not a URL: a URL here once created a tracked 'http:/localhost…' folder)
 const out = (a=>a&&!/^[a-z]+:\/\//i.test(a)?a:require('fs').mkdtempSync(require('os').tmpdir()+'/ux-'))(process.argv[2]);
 const p = await mk('America/Los_Angeles', 1000, 1400);
 await p.goto('http://localhost:8765/meet/index.html');
 await p.screenshot({path:out+'/home-desktop.png', fullPage:true});
 await p.fill('#title','Kickoff'); await p.click('text=Next 5 weekdays');
 await p.click('.tzbtn'); await p.waitForSelector('.band');
 await p.screenshot({path:out+'/tz-open.png', fullPage:true});
 // band click: tokyo band (+9)
 const bands = await p.$$('.band'); await bands[9+12].click(); await p.waitForTimeout(700);
 console.log('after band +9:', (await p.textContent('.tzbtn')).slice(0,60));
 // drag scrub from +9 to -5
 const bb = await p.locator('.bands').boundingBox();
 await p.mouse.move(bb.x+bb.width*(21.5/27), bb.y+bb.height/2); await p.mouse.down(); await p.mouse.move(bb.x+bb.width*(7.5/27), bb.y+bb.height/2,{steps:10}); await p.mouse.up(); await p.waitForTimeout(700);
 console.log('after drag:', (await p.textContent('.tzbtn')).slice(0,60));
 await p.click('.chipb >> text=Chicago').catch(()=>{}); console.log('chip:', (await p.textContent('.tzbtn')).slice(0,40));
 await p.click('text=Use my device time zone');
 await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
 await p.screenshot({path:out+'/poll-desktop.png', fullPage:true});
 const m = await mk('Asia/Kolkata', 390, 844); await m.goto(p.url().replace('localhost:8765','localhost:8765')); 
 const db = await p.evaluate(()=>localStorage.meetMock); await m.evaluate(d=>localStorage.setItem('meetMock',d),db); await m.goto(p.url().split('?')[0]); await m.reload(); await m.waitForSelector('.slot');
 await m.screenshot({path:out+'/guest-mobile.png', fullPage:false});
 const h = await mk('Europe/London', 390, 844); await h.goto('http://localhost:8765/meet/index.html'); await h.click('.tzbtn'); await h.screenshot({path:out+'/tz-mobile.png', fullPage:true});
 console.log('errors', p._errs, m._errs, h._errs); await b.close();
})();
