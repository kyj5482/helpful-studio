# Helpful Studio — Organization (v2, 2026-12-06)

One company, department-style teams. Each team is a set of subagent roles the CEO run spawns when its work is due. Teams write to their own folder; the CEO run integrates and decides.

| Team | Mission | Cadence | Output folder |
|---|---|---|---|
| **Planning (기획팀)** | Choose what to build next: demand, competition, accuracy risk, seasonality. Maintains the ranked backlog and the 90-day roadmap. Runs kill/keep reviews. | Weekly review; research brief per candidate | hq/research/, hq/STRATEGY.md |
| **Research (조사팀)** | Primary-source fact finding (IRS, ED, USDA, CMS, state .gov). Produces "fact packs": each number with URL, quote, retrieval date. Flags conflicting sources. | On demand from Planning/Build | hq/research/facts/ |
| **Build (개발팀)** | Static client-side tools, GEO/SEO markup, deploy reliability. | Each run | sites + build scripts |
| **Accuracy/QA (검증팀)** | Reproduce every computed number from the official formula; block release on mismatch; re-verify when sources change. | Before each release; monthly re-check | hq/qa/ |
| **Marketing (마케팅팀)** | Blog, Shorts scripts, GEO. No paid ads, no automated posting. | Each run | hq/marketing/ |
| **Customer Care (고객케어팀)** | Voice of the user: feedback intake, FAQ, correction requests, accuracy reports, "what are people actually using" analysis from GoatCounter. Owns the corrections policy. | Each run | hq/care/ |
| **Trust & Compliance** | Charter veto: honesty, privacy, disclaimers, platform rules. | Each release | hq/CHARTER.md |

## Customer Care operating rules
- Intake channel: a public feedback page `/feedback/` (mailto link to a founder-approved address, or a GitHub Issues link on the public repo). No collection of personal data in forms.
- Every correction request gets a log entry in hq/care/CORRECTIONS.md with date, claim, verdict, fix and commit. Errors in tax numbers are fixed first, announced second (a "Corrections" section on the page).
- Monthly "what users do" review from GoatCounter: top pages, referrers, countries, search-intent hints → feeds Planning.

## Planning scoring (per candidate, 1–5)
Demand (search/seasonal) · Underserved (weak competitors) · Accuracy risk (inverse) · Build effort (inverse) · Synergy with live tools · Evergreen vs one-time.
Build only candidates scoring ≥ 3.5 average and ≥ 3 on accuracy.
