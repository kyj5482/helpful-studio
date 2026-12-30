// W190: draws the link preview pictures (1200×630) that are not the meeting poll's own meet/og.png.
// Usage: node hq/og/make.cjs   → writes meet/clock/og.png, meet/dst/og.png, meet/korea-time/og.png, host/og.png. LOOK at them before committing.
// Rules: no fact that gets old (months, not dated examples); every time shown is checked against tz data here, the script stops if one is wrong.
// Korean text needs a CJK font on the machine that draws (the PNG is committed; CI does not draw).
const { chromium } = require('playwright'), path = require('path'), root = path.join(__dirname, '../..');
// hour of day in zone z when it is hour h in zone from, on a date
const at = (from, h, z, date) => { for (let u = -14; u < 38; u++) { const d = new Date(Date.parse(date + 'T00:00Z') + u * 36e5);
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: from, dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' }).format(d);
  if (p === `${date}, ${String(h).padStart(2, '0')}:00`) return new Intl.DateTimeFormat('en-CA', { timeZone: z, dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' }).format(d); } throw Error('no such hour'); };
const need = (got, want) => { if (got !== want) throw Error(`the card says ${want}, tz data says ${got}`); };
const LA = 'America/Los_Angeles', NY = 'America/New_York', LON = 'Europe/London', SEL = 'Asia/Seoul';
need(at(LA, 8, NY, '2027-01-12'), '2027-01-12, 11:00'); need(at(LA, 8, LON, '2027-01-12'), '2027-01-12, 16:00'); need(at(LA, 8, SEL, '2027-01-12'), '2027-01-13, 01:00');
for (const [d, h] of [['2027-01-12', '14'], ['2027-03-17', '13'], ['2027-07-14', '14']]) need(at(NY, 9, LON, d), `${d}, ${h}:00`);
for (const [z, w, s] of [[LA, '2027-01-11, 16:00', '2027-07-13, 17:00'], [NY, '2027-01-11, 19:00', '2027-07-13, 20:00'], [LON, '2027-01-12, 00:00', '2027-07-14, 01:00']]) { need(at(SEL, 9, z, '2027-01-12'), w); need(at(SEL, 9, z, '2027-07-14'), s); }

const table = (cols, rows, w) => `<div class=t style="grid-template-columns:${w}">${cols.map(c => `<i>${c}</i>`).join('')}${rows.map(r => r.map((c, i) => i ? `<span class="${c[0] === '*' ? 'on' : ''}">${c.replace('*', '')}</span>` : `<b>${c}</b>`).join('')).join('')}</div>`;
const CARDS = {
  'meet/clock/og.png': ['Overlap', 'World clock and<br>time zone converter', table(['In January', 'Los Angeles', 'New York', 'London', 'Seoul'], [['Same<br>moment', '*8 AM', '11 AM', '4 PM', '1 AM<br><small>next day</small>']], '200px repeat(4,1fr)'), 'Free · No sign-up · Daylight saving included'],
  'meet/dst/og.png': ['Overlap', 'Will daylight saving move<br>your recurring meeting?', table(['', 'Winter', 'Late March', 'Summer'], [['New York', '9 AM', '9 AM', '9 AM'], ['London', '2 PM', '*1 PM', '2 PM']], '230px repeat(3,1fr)'), 'Free checker · See each date a local time changes'],
  'meet/korea-time/og.png': ['Overlap', '한국 시차 계산기', table(['한국 오전 9시', '로스앤젤레스', '뉴욕', '런던'], [['겨울', '전날 오후 4시', '전날 오후 7시', '밤 12시'], ['서머타임', '*전날 오후 5시', '*전날 오후 8시', '*오전 1시']], '240px repeat(3,1fr)'), '무료 · 가입 없음 · 서머타임 자동 반영', 'ko'],
  'host/og.png': ['Host Kit <em>Beta</em>', 'Several rentals?<br>Pick only the tools you need', `<div class=c>${['Turnover plan', 'Cleaning checklists', 'Laundry counts', 'Guest messages', 'Repair list'].map((x, i) => `<span class="${i < 2 ? 'on' : ''}">${i < 2 ? '✓ ' : ''}${x}</span>`).join('')}</div>`, 'Free · No account · What you enter stays in your browser'],
};
const css = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#0f172a;color:#fff;font-family:"Liberation Sans","Noto Sans CJK KR","Noto Sans KR","NanumGothic","WenQuanYi Zen Hei",sans-serif;padding:50px 64px 40px;display:flex;flex-direction:column;justify-content:space-between;word-break:keep-all}
.n{display:flex;align-items:center;gap:16px;font-size:40px;font-weight:700}.n:before{content:"";width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,#4f46e5,#06b6d4)}em{font-style:normal;font-size:24px;background:#26334d;border-radius:8px;padding:6px 14px}
h1{font-size:68px;line-height:1.1;letter-spacing:-1px}.t{display:grid;gap:10px;align-items:center;font-size:32px}.t i{font-style:normal;font-size:27px;color:#cbd5e1;text-align:center}.t i:first-child{text-align:left}.t b{font-size:33px}
span{background:#26334d;color:#e2e8f0;border-radius:12px;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-weight:700}span.on{background:#34d399;color:#052e1b}small{font-size:22px;font-weight:400}
.c{display:flex;flex-wrap:wrap;gap:14px}.c span{font-size:31px;padding:0 28px}p{font-size:31px;color:#cbd5e1}
:lang(ko) .t,:lang(ko) h1,:lang(ko) p{font-family:"Noto Sans CJK KR","Noto Sans KR","NanumGothic","WenQuanYi Zen Hei",sans-serif}:lang(ko) h1{-webkit-text-stroke:2.5px}:lang(ko) .t b,:lang(ko) span{font-weight:400;-webkit-text-stroke:.9px}`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [f, [name, h, mid, foot, lang]] of Object.entries(CARDS)) {
    await p.setContent(`<!DOCTYPE html><html lang="${lang || 'en'}"><style>${css}</style><body><div class=n><div>${name}</div></div><h1>${h}</h1>${mid}<p>${foot}</p>`);
    const over = await p.evaluate(() => document.documentElement.scrollHeight > 630 || [...document.querySelectorAll('span,h1,p,i,b')].some(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.getBoundingClientRect().right > 1137)); if (over) throw Error(f + ': text does not fit');
    await p.screenshot({ path: path.join(root, f) }); console.log(f); }
  await b.close(); })().catch(e => { console.error('FAIL ' + e.message); process.exit(1); });
