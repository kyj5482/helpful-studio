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
// 12-18: one-country Jan–Feb days (published calendars: US OPM federal holidays, Japan Cabinet Office, AU/NZ Mondayised observances).
const NAT = { 2025: ['2025-01-13 jp', '2025-01-20 us', '2025-01-27 au', '2025-02-06 nz', '2025-02-17 us', '2025-02-17 ca'],
  2026: ['2026-01-12 jp', '2026-01-19 us', '2026-01-26 au', '2026-02-06 nz', '2026-02-16 us', '2026-02-16 ca'],
  2027: ['2027-01-11 jp', '2027-01-18 us', '2027-01-26 au', '2027-02-08 nz', '2027-02-15 us', '2027-02-15 ca'],
  2028: ['2028-01-10 jp', '2028-01-17 us', '2028-01-26 au', '2028-02-07 nz', '2028-02-21 us', '2028-02-21 ca'] };
for (const y of Object.keys(NAT)) { const got = natDays(+y).map(x => x.join(' ')).join(','), want = NAT[y].join(',');
  if (got !== want) { console.log(`FAIL natDays(${y}) = [${got}] want [${want}]`); fails++; } else console.log(`ok   natDays(${y})`); }
console.log(fails ? `HOLIDAY-DATES: ${fails} FAIL` : 'HOLIDAY-DATES: PASS'); process.exit(fails);
