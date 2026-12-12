#!/usr/bin/env python3
"""KPI summary for distribution/PLANNER fires and the Monday weekly review.
Reads hq/dash/meet-kpis.csv, meet-refs.csv, meet-views.csv (written daily by kpi.yml).
Usage: python3 hq/dash/report.py [days=7]   -> prints markdown (paste into weekly.md / Slack).
DAU proxy = meet + poll page views per day (cookieless counter; one person can count >1)."""
import csv, os, sys, collections

D = os.path.dirname(os.path.abspath(__file__))
days = int(sys.argv[1]) if len(sys.argv) > 1 else 7


def rows(name):
    p = os.path.join(D, name)
    return list(csv.DictReader(open(p))) if os.path.exists(p) else []


out = [f"## KPI report (last {days} UTC days)"]

# polls/votes: last row per date (kpi.yml may append several rows per day)
k = {}
for r in rows('meet-kpis.csv'):
    k[r['date_utc']] = r
kd = sorted(k)[-days:]
if kd:
    last = k[kd[-1]]
    out.append(f"- Real polls 24h/7d: {last.get('real_polls_24h') or '?'} / {last.get('real_polls_7d') or '?'} · real votes 24h: {last.get('real_votes_24h') or '?'} (row {kd[-1]})")
    out.append("- Real polls 24h trend: " + ' '.join(f"{d[5:]}={k[d].get('real_polls_24h') or '-'}" for d in kd))
else:
    out.append('- meet-kpis.csv: no rows')

# channels: latest date only
refs = rows('meet-refs.csv')
if refs:
    ld = max(r['date_utc'] for r in refs)
    latest = {r['ref']: r['real_polls_7d'] for r in refs if r['date_utc'] == ld}  # several runs/day -> last row per ref wins
    out.append(f"- Real polls 7d by channel ({ld}): " + ', '.join(f"{ref} {n}" for ref, n in latest.items()))

# views
v = rows('meet-views.csv')
if not v:
    out.append('- Page views: no rows yet (first completed UTC day lands on the next kpi.yml run)')
else:
    vd = sorted({r['day_utc'] for r in v})[-days:]
    by_day = collections.defaultdict(lambda: collections.Counter())
    by_ref = collections.Counter()
    v = list({(r['day_utc'], r['page'], r['ref']): r for r in v}.values())  # defensive: last row per day+page+ref
    for r in v:
        if r['day_utc'] in vd:
            by_day[r['day_utc']][r['page']] += int(r['views'])
            by_ref[r['ref']] += int(r['views'])
    pages = sorted({p for c in by_day.values() for p in c})
    out.append('')
    out.append('| day | ' + ' | '.join(pages) + ' | DAU proxy (meet+poll) |')
    out.append('|---|' + '---|' * (len(pages) + 1))
    for d in vd:
        c = by_day[d]
        out.append(f"| {d} | " + ' | '.join(str(c[p]) for p in pages) + f" | {c['meet'] + c['poll']} |")
    tot = sum(by_ref.values())
    out.append('')
    out.append(f"- Views by ref ({tot} total): " + ', '.join(f"{r} {n}" for r, n in by_ref.most_common()))
    dau = by_day[vd[-1]]['meet'] + by_day[vd[-1]]['poll']
    out.append(f"- Latest DAU proxy {dau} → gap to 10,000 = {10000 - dau}")

print('\n'.join(out))
