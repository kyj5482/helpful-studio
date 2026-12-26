// Channel attribution: the create-poll request carries only a coarse ref word (explicit ?ref= > referrer category), never a URL.
// Mocks the API (creates nothing). usage: node meet/ref.playwright.js [baseUrl]   e.g. https://kyj5482.github.io/helpful-studio/meet/
const { chromium } = require('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/meet/').replace(/index\.html$/, '');
const ORIGIN = new URL(BASE).origin, PATH = new URL(BASE).pathname.replace(/meet\/$/, '');
const cases = [
  ['?ref=reddit', null, 'reddit'],
  ['?ref=REDDIT', null, 'reddit'],
  ['?ref=evil@x.com', null, undefined],
  ['', null, undefined],
  ['', 'https://www.google.com/', 'search'],
  ['', 'https://news.hada.io/topic?id=1', 'gn'],
  ['', ORIGIN + PATH + 'meet/time/los-angeles-and-seoul/', 'pair'],
  ['', ORIGIN + PATH + 'blog/scheduling-between-the-us-and-europe/', 'guide'],
  ['?ref=shorts', 'https://www.google.com/', 'shorts'],
  ['', 'https://example.org/some/page?x=1', 'web'],
  ['', 'https://www.dropbox.com/', 'web'],          // 12-15 QA: unanchored /x\.com$/ used to call dropbox/netflix 'social'
  ['', 'https://mail.google.com/', 'email'],        // webmail = email (personal invite links), not search
  ['', 'https://x.com/', 'social'],
  ['', 'https://calendar.google.com/', 'email'],   // 12-15 06:25 QA: calendar invite click, not a search visitor
  ['', 'https://docs.google.com/', 'web'],
  ['', 'https://cafe.naver.com/', 'social'],
  ['', 'https://www.google.co.kr/', 'search'],
  ['', 'https://search.naver.com/', 'search'],
];
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const [qs, referer, want] of cases) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); let body = null;
    await p.route('**/api/polls**', r => { const q = r.request();
      if (q.method() === 'POST') { body = JSON.parse(q.postData() || '{}'); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"abcdefghjkmn","orgToken":"x"}' }); }
      return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"mock"}' }); });
    await p.goto(BASE + qs, referer ? { referer } : {});
    await p.click('text=+ Seoul'); await p.click('text=Create poll →'); await p.waitForTimeout(400);
    const got = body && body.ref; const leak = body && JSON.stringify(body).match(/https?:|@|google|example/);
    const ok = body && got === want && !leak; if (!ok) fail++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${qs || '(no ref)'} referer=${referer || '-'} -> ${got} (want ${want})${leak ? ' LEAK ' + leak[0] : ''}`);
    await ctx.close();
  }
  { // W96: the link an AI assistant hands out (meet-api/mcp.js) opens with the cities, their typed names and the length filled in, counts as 'mcp', and creates only on the press
    const { pollLink } = await import('../meet-api/mcp.js'), url = pollLink({ cities: ['Barcelona', 'Seoul', 'San Francisco'], duration_minutes: 45 }).split('\n')[0];
    for (const width of [390, 1000]) {
      const ctx = await b.newContext({ viewport: { width, height: 844 }, timezoneId: 'Asia/Seoul' }); const p = await ctx.newPage(); let body = null;
      await p.route('**/api/polls**', r => { if (r.request().method() === 'POST') { body = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"abcdefghjkmn","orgToken":"x"}' }); } return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"mock"}' }); });
      await p.goto(BASE + url.slice(url.indexOf('?'))); await p.waitForSelector('.linkcue'); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/mcp-${width}.png`, fullPage: true });
      const cue = await p.locator('.linkcue').innerText(), early = body; await p.click('text=Create poll →'); await p.waitForFunction(() => location.hash.startsWith('#/p/'));
      const okM = url.startsWith('https://kyj5482.github.io/helpful-studio/meet/?ref=mcp#/?') && /Seoul \+ San Francisco added/.test(cue) && !early && body && body.ref === 'mcp' && body.tz === 'Europe/Madrid' && body.duration === 45 && body.slots.length > 0; if (!okM) fail++;
      console.log(`${okM ? 'PASS' : 'FAIL'} assistant link at ${width}: "${cue.split('\n')[0]}" -> ${body && [body.ref, body.tz, body.duration, body.slots.length].join(' ')}`); await ctx.close(); }
  }
  { // guide / city-pair deep link: guests prefilled → 'pre-filled' cue in card 1, jump lands on the hours grid, Create works without touching anything else
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); let body = null;
    await p.route('**/api/polls**', r => { if (r.request().method() === 'POST') { body = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"abcdefghjkmn","orgToken":"x"}' }); } return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"mock"}' }); });
    await p.goto(BASE + '?ref=guide#/?g=America/New_York&g=Europe/London'); await p.waitForTimeout(300);
    const cue = await p.locator('.linkcue').innerText().catch(() => '');
    await p.click('.linkcue button'); await p.waitForTimeout(900);
    const top = await p.evaluate(() => document.getElementById('hours').getBoundingClientRect().top);
    await p.click('text=Create poll →'); await p.waitForTimeout(400);
    const ok1 = /New York \+ London added/.test(cue) && Math.abs(top) < 120 && body && body.ref === 'guide' && body.slots && body.slots.length > 0; if (!ok1) fail++;
    console.log(`${ok1 ? 'PASS' : 'FAIL'} deep-link cue: "${cue.split('\n')[0]}" jump top=${Math.round(top)} create=${body ? body.slots.length + ' slots' : 'none'}`);
    await p.goto(BASE); await p.waitForTimeout(300); const none = await p.locator('.linkcue').count(); if (none) fail++;
    console.log(`${none ? 'FAIL' : 'PASS'} no cue without deep-linked guests`);
    await ctx.close();
  }
  await b.close(); console.log(fail ? `REF TEST FAIL (${fail})` : 'REF TEST PASS'); process.exit(fail ? 1 : 0);
})();
