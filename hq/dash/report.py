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
            if not r['page'].startswith('meet_s'):  # funnel step beacons are not page views
                by_ref[r['ref']] += int(r['views'])
    pages = sorted({p for c in by_day.values() for p in c if not p.startswith('meet_s')})
    out.append('')
    out.append('| day | ' + ' | '.join(pages) + ' | DAU proxy (meet+poll) |')
    out.append('|---|' + '---|' * (len(pages) + 1))
    for d in vd:
        c = by_day[d]
        out.append(f"| {d} | " + ' | '.join(str(c[p]) for p in pages) + f" | {c['meet'] + c['poll']} |")
    tot = sum(by_ref.values())
    out.append('')
    out.append(f"- Views by ref ({tot} total): " + ', '.join(f"{r} {n}" for r, n in by_ref.most_common()))
    # E4 organizer funnel (meet_s* beacons, live since 12-13): meet -> s2 (guests/name/length) -> s3 (days) -> s4 (hours) -> share
    steps = [('meet', '/meet/ view'), ('meet_s2', 's2 guests/name'), ('meet_s3', 's3 days'), ('meet_s4', 's4 hours'), ('meet_share', 'poll created')]
    sd = [d for d in vd if any(by_day[d][s] for s, _ in steps[1:])]
    out.append('')
    if not sd:
        out.append('- Funnel steps (E4): no meet_s* rows yet (beacons live 12-13; first row lands on the next kpi.yml run)')
    else:
        tot_s = collections.Counter()
        for d in sd:
            for s, _ in steps:
                tot_s[s] += by_day[d][s]
        out.append(f"| funnel step ({len(sd)} day(s) with step data) | count | % of /meet/ views | % of previous |")
        out.append('|---|---|---|---|')
        prev = None
        for s, label in steps:
            n = tot_s[s]
            pm = f"{100 * n / tot_s['meet']:.0f}%" if tot_s['meet'] else '-'
            pp = f"{100 * n / prev:.0f}%" if prev else '-'
            out.append(f"| {label} | {n} | {pm} | {pp} |")
            prev = n
        drops = [(tot_s[a] - tot_s[b], lb) for (a, _), (b, lb) in zip(steps, steps[1:])]
        worst = max(drops)
        if tot_s['meet'] >= 5 and worst[0] > 0:
            out.append(f"- Biggest drop: before '{worst[1]}' (−{worst[0]}) — E4 readout threshold (≥5 /meet/ views) met")
        else:
            out.append(f"- E4 readout needs ≥5 /meet/ views on step days (have {tot_s['meet']})")
    dau = by_day[vd[-1]]['meet'] + by_day[vd[-1]]['poll']
    out.append(f"- Latest DAU proxy {dau} → gap to 10,000 = {10000 - dau}")

print('\n'.join(out))
