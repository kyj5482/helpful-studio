# State — updated 2026-12-06 (Day 1, evening)
- Phase: QA done for Tool #1, awaiting deploy target
- Tool #1 (New Deductions Calculator): rules verified line-by-line against IRS 2026 Schedule 1-A form (https://www.irs.gov/pub/irs-pdf/f1040s1a.pdf). Fixed 3 bugs found in QA:
  1) tips/overtime phase-out rounds DOWN (whole $1,000s); car loan rounds UP ($200 per $1,000 or part) — draft had ceil for all.
  2) senior deduction computed per eligible person from line 41; born-before date is Jan 2, 1962 for 2026 returns.
  3) MFS: car-loan deduction still allowed; tips/overtime/senior need joint return + SSN.
- Not yet verified: Instructions text (i1040s1a page 404 as HTML; try again via irs.gov/instructions/i1040s1a later) — occupation list, overtime "qualified" definition, VIN/assembly rules are paraphrased from IRS newsroom pages.
- Blocked: no deploy target. Repo kyj5482/helpful-studio does not exist/accessible; kyj5482.github.io is the founder's personal brand site (not touched).
- Network: www.irs.gov allowed in environment "Github".
