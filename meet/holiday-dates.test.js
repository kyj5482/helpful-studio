// Holiday substitute-day check (QA 12-15): pulls subDays()/nzDays() straight out of meet/app.js and compares them
// with officially published dates (gov.uk bank holidays; NZ employment.govt.nz Mondayisation) for 2021–2028.
// Independent of the Playwright holiday test: catches a rule edit that breaks a year nobody clicks through.
// Usage: node meet/holiday-dates.test.js   (exit = #fails)
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const grab = name => { const i = src.indexOf('const ' + name + ' = y =>'); if (i < 0) throw new Error('FAIL cannot find ' + name + ' in app.js');
  let depth = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') depth++; else if (src[j] === '}' && --depth === 0) break; }
  return src.slice(i, src.indexOf(';', j) + 1); };
const { subDays, nzDays, natDays } = new Function(grab('subDays') + '\n' + grab('nzDays') + '\n' + grab('natDays') + '\nreturn { subDays, nzDays, natDays };')();
// UK/IE/AU-style weekend substitutes for Dec 25/26 + Jan 1 (gov.uk), and NZ Jan 2 (Day after New Year's) Mondayised.
const UK = { 2021: ['2021-12-27', '2021-12-28'], 2022: ['2022-01-03', '2022-12-27'], 2023: ['2023-01-02'], 2024: [], 2025: [],
  2026: ['2026-12-28'], 2027: ['2027-12-27', '2027-12-28'], 2028: ['2028-01-03'] };
const NZ2 = { 2021: '2021-01-04', 2022: '2022-01-04', 2023: '2023-01-03', 2024: '2024-01-02', 2025: '2025-01-02', 2026: '2026-01-02', 2027: '2027-01-04', 2028: '2028-01-04' };
let fails = 0;
for (const y of Object.keys(UK)) {
  const got = subDays(+y).slice().sort().join(','), want = UK[y].slice().sort().join(',');
  if (got !== want) { console.log(`FAIL subDays(${y}) = [${got}] want [${want}]`); fails++; } else console.log(`ok   subDays(${y}) [${got}]`);
  const nz = nzDays(+y); if (nz.length !== 1 || nz[0] !== NZ2[y]) { console.log(`FAIL nzDays(${y}) = [${nz}] want [${NZ2[y]}]`); fails++; } else console.log(`ok   nzDays(${y}) ${nz[0]}`);
}
// 12-18 / 12-22: one-country days. Jan–Feb by rule for any year; 2027 Mar–Dec from a table (published calendars: OPM, gov.uk, Japan Cabinet Office csv,
// nsw.gov.au, Korean 2027 almanac as reported in the press; NZ/CA/Easter from the python 'holidays' package). Written per country so a typo in app.js shows up.
const RULE = { 2025: 'jp 01-13 02-11 02-24|us 01-20 02-17|ca 02-17|au 01-27|nz 02-06', 2026: 'jp 01-12 02-11 02-23|us 01-19 02-16|ca 02-16|au 01-26|nz 02-06',
  2027: 'jp 01-11 02-11 02-23 03-22 04-29 05-03 05-04 05-05 07-19 08-11 09-20 09-23 10-11 11-03 11-23|us 01-18 02-15 05-31 06-18 07-05 09-06 11-25 11-26|ca 02-15 03-26 05-24 07-01 09-06 10-11'
    + '|uk 03-26 03-29 05-03 05-31 08-30|kr 02-08 02-09 03-01 05-03 05-05 05-13 07-19 08-16 09-14 09-15 09-16 10-04 10-11 12-27|au 01-26 03-26 03-29|syd 04-26 10-04|kb 06-14|nz 02-08 03-26 03-29 04-26 06-07 06-25 10-25|gf 03-26|em 03-29',
  2028: 'jp 01-10 02-11 02-23|us 01-17 02-21|ca 02-21|au 01-26|nz 02-07' };
for (const y of Object.keys(RULE)) { const got = natDays(+y).map(x => x.join(' ')).sort().join(','), want = RULE[y].split('|').flatMap(r => { const [c, ...ds] = r.split(' '); return ds.map(d => `${y}-${d} ${c}`); }).sort().join(',');
  if (got !== want) { console.log(`FAIL natDays(${y}) = [${got}] want [${want}]`); fails++; } else console.log(`ok   natDays(${y})`); }
const wk = natDays(2027).filter(x => [0, 6].includes(new Date(x[0] + 'T12:00:00Z').getUTCDay())); if (wk.length) { console.log('FAIL 2027 days on a weekend: ' + wk.join(' ')); fails++; }
// The table is per year: from Oct 2027 organizers pick 2028 dates, so 2028 must be filled in by then.
if (new Date().toISOString() >= '2027-10' && natDays(2028).length < 20) { console.log('FAIL add the 2028 one-country days to natDays() in app.js'); fails++; }
console.log(fails ? `HOLIDAY-DATES: ${fails} FAIL` : 'HOLIDAY-DATES: PASS'); process.exit(fails);
