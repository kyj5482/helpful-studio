// X1 12-15: static-page view beacon (v.js). API mocked (nothing counted). For home, a guide, a pair, a hub, /meet/time/ and the clock:
// exactly one /api/v hit with the right p=, source = ?ref= whitelist, else referrer CATEGORY (google -> search, chatgpt -> ai),
// never a URL/host in the query, no CSP errors. node meet/beacon.playwright.js [siteBase]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/';
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const CASES = [['', 'home'], ['blog/time-zone-meeting-etiquette/', 'guide'], ['meet/time/new-york-and-london/', 'pair'], ['meet/time/city/london/', 'hub'], ['meet/time/', 'time'], ['meet/clock/', 'clock'], ['meet/dst/', 'dst'], ['blog/', 'glist']];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: (await (await b.newContext()).newPage().then(p => p.evaluate(() => navigator.userAgent))) + ' HSQA' });
  for (const [path, kind] of CASES) for (const [how, opts, want] of [['google referrer', { referer: 'https://www.google.com/' }, 'search'], ['chatgpt referrer', { referer: 'https://chatgpt.com/' }, 'ai'], ['?ref=reddit', null, 'reddit'], ['direct', {}, '']].concat(kind === 'home' ? [ // 12-15 QA: host suffixes must be anchored (dropbox.com is not x.com); webmail = email, not search
    ['dropbox referrer', { referer: 'https://www.dropbox.com/' }, 'web'], ['x.com referrer', { referer: 'https://x.com/' }, 'social'], ['t.co referrer', { referer: 'https://t.co/' }, 'social'],
    ['gmail referrer', { referer: 'https://mail.google.com/' }, 'email'], ['outlook referrer', { referer: 'https://outlook.live.com/' }, 'email'],
    // 12-15 06:25 QA: only real search hosts = 'search' (Google Calendar/Docs and Naver cafe/blog used to fake a first search visitor)
    ['gcal referrer', { referer: 'https://calendar.google.com/' }, 'email'], ['gdocs referrer', { referer: 'https://docs.google.com/' }, 'web'], ['naver cafe referrer', { referer: 'https://cafe.naver.com/' }, 'social'],
    ['naver search referrer', { referer: 'https://search.naver.com/' }, 'search'], ['google.co.kr referrer', { referer: 'https://www.google.co.kr/' }, 'search'], ['bing referrer', { referer: 'https://www.bing.com/' }, 'search']] : [])) {
    const p = await ctx.newPage(); const hits = [], bad = [];
    p.on('console', m => { if (/Content.Security.Policy|Refused/i.test(m.text())) bad.push(m.text().slice(0, 120)); }); p.on('pageerror', e => bad.push(e.message));
    await p.route('**/api/v?**', r => { hits.push(new URL(r.request().url()).search); r.fulfill({ status: 200, contentType: 'image/gif', body: '' }); });
    await p.route(/goatcounter|gc\.zgo\.at/, r => r.fulfill({ status: 204, body: '' }));
    await p.goto(BASE + path + (how === '?ref=reddit' ? '?ref=reddit' : ''), { waitUntil: 'load', ...(opts || {}) }); await p.waitForTimeout(400);
    const exp = '?p=' + kind + (want ? '&r=' + want : '');
    ok(hits.length === 1 && hits[0] === exp, `${kind} ${how}: ${JSON.stringify(hits)} want ${exp}`);
    ok(!hits.some(h => /http|google|chatgpt|%2F|\./.test(h)), `${kind} ${how}: no URL/host sent`);
    ok(!bad.length, `${kind} ${how}: no CSP/page errors ${bad.join(' | ')}`);
    await p.close();
  }
  await b.close(); console.log(fail ? 'BEACON FAIL ' + fail : 'BEACON PASS'); process.exit(fail ? 1 : 0);
})();
