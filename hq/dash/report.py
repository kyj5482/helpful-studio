#!/usr/bin/env python3
"""KPI summary for distribution/PLANNER fires and the Monday weekly review.
Reads hq/dash/meet-kpis.csv, meet-refs.csv, meet-views.csv (written daily by kpi.yml).
Usage: python3 hq/dash/report.py [days=7]   -> prints markdown (paste into weekly.md / Slack).
DAU proxy = meet + poll page views per day (cookieless counter; one person can count >1).
Known agent views that predate the HSQA UA filter are subtracted via hq/dash/agent-views.csv."""
import csv, os, sys, collections, datetime

D = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
WEEKLY = '--weekly' in sys.argv  # also print Korean lines for weekly.md '지표' blanks
days = int(args[0]) if args else 7



def reached_steps(days, by_day, steps):
    """Funnel counts as 'reached at least this step', per day: a session that fired s3 passed s2 even when
    a clock/pair deep link prefilled cards 1-2 and no s2 beacon fired (12-19 human session: s2 0, s3 1).
    Returns (reached, raw) Counters."""
    reached, raw = collections.Counter(), collections.Counter()
    for d in days:
        run = 0
        for st, _ in reversed(steps):
            raw[st] += by_day[d][st]
            run = max(run, by_day[d][st])
            reached[st] += run
    return reached, raw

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
    # kpi.yml: real_polls_7d excludes only a few old test titles, but the channel query counts polls created
    # from 2026-12-11 01:00 UTC only (ref tracking start) -> a gap = polls from before tracking (likely untagged tests).
    if kd:
        try:
            gap = int(last.get('real_polls_7d') or 0) - sum(int(n or 0) for n in latest.values())
        except ValueError:
            gap = 0
        if gap > 0:
            out.append(f"- Note: {gap} of the 7d real poll(s) predate channel tracking (created before 2026-12-11 01:00 UTC, likely untagged tests) → not new users; they leave the 7d window by 2026-12-18")

# views
E4_LIVE = '2026-12-13'
DISCOVERY = ('search', 'ai')
ALLP = ['meet', 'poll', 'clock', 'dst', 'ko', 'host', 'pair', 'hub', 'time', 'home', 'guide', 'glist', 'lost']  # glist = guide list, lost = 404 page (both since 12-30, W186); every counted page kind (home/guide via v.js since 12-15)  # meet_s* step beacons live from this UTC day
v = rows('meet-views.csv')
if not v:
    out.append('- Page views: no rows yet (first completed UTC day lands on the next kpi.yml run)')
else:
    # zero-fill: a UTC day with NO human views writes NO rows, so it must still appear as 0 (E3 '3 days of 0' rule).
    # Completed days run from the first view day up to (latest kpi.yml run date - 1).
    seen = {r['day_utc'] for r in v}
    last_done = max(seen)
    if k:
        last_done = max(last_done, (datetime.date.fromisoformat(max(k)) - datetime.timedelta(days=1)).isoformat())
    d0 = datetime.date.fromisoformat(min(seen))
    vd = [(d0 + datetime.timedelta(days=i)).isoformat() for i in range((datetime.date.fromisoformat(last_done) - d0).days + 1)][-days:]
    by_day = collections.defaultdict(lambda: collections.Counter())
    by_ref = collections.Counter()
    v = list({(r['day_utc'], r['page'], r['ref']): r for r in v}.values())  # defensive: last row per day+page+ref
    # known agent views that reached D1 before the 12-15 ' HSQA' UA rule: subtract (hq/dash/agent-views.csv)
    agent = collections.Counter()
    for a in rows('agent-views.csv'):
        agent[(a['day_utc'], a['page'], a['ref'])] += int(a['views'])
    excl = 0
    for r in v:
        key = (r['day_utc'], r['page'], r['ref'] or '(none)')
        cut = min(agent[key], int(r['views']))
        if cut:
            r['views'] = str(int(r['views']) - cut)
            excl += cut
    v = [r for r in v if int(r['views']) > 0]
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
    # X1 12-15: page x source (home/guide/pair/hub/time/clock beacons carry a source category since 12-15)
    pr = collections.Counter((r['page'], r['ref'] or '(none)') for r in v if not r['page'].startswith('meet_s') for _ in range(int(r['views'])))
    if pr: out.append("- Views by page x ref: " + ', '.join(f"{p}/{r} {n}" for (p, r), n in pr.most_common(12)))
    # PLAN 12-21 target: first organic discovery = a view whose source is search or ai (X1 categories, any page kind)
    disc = sorted((r['day_utc'], r['page'], r['ref'], int(r['views'])) for r in v if r['ref'] in DISCOVERY and not r['page'].startswith('meet_s'))
    out.append("- Discovery (ref=search/ai): " + ('; '.join(f"{d} {p}/{r} {n}" for d, p, r, n in disc[-8:]) + f" (first {disc[0][0]})" if disc else 'none yet'))
    # E4 organizer funnel (meet_s* beacons, live since 12-13): meet -> s2 (guests/name/length) -> s3 (days) -> s4 (hours) -> share
    steps = [('meet', '/meet/ view'), ('meet_s2', 's2 guests/name'), ('meet_s3', 's3 days'), ('meet_s4', 's4 hours'), ('meet_share', 'poll created')]
    # beacons went live 12-13: every completed day from then on is a step day, even with 0 step rows
    # (a day with /meet/ views but no meet_s* rows = everyone left before touching card 1, a real 0 — not missing data)
    sd = [d for d in vd if d >= E4_LIVE]
    out.append('')
    if not sd:
        out.append('- Funnel steps (E4): no completed day since beacons went live (12-13) yet')
    else:
        tot_s, raw_s = reached_steps(sd, by_day, steps)
        out.append(f"| funnel step ({len(sd)} day(s) with step data) | count | % of /meet/ views | % of previous |")
        out.append('|---|---|---|---|')
        prev = None
        for s, label in steps:
            n = tot_s[s]
            pm = f"{100 * n / tot_s['meet']:.0f}%" if tot_s['meet'] else '-'
            pp = f"{100 * n / prev:.0f}%" if prev else '-'
            out.append(f"| {label} | {n} | {pm} | {pp} |")
            prev = n
        if raw_s != tot_s:
            out.append("- Counts = sessions that reached AT LEAST this step (a deep link prefills cards 1-2, so s2 can be skipped). Raw beacons: " + ', '.join(f"{s} {raw_s[s]}" for s, _ in steps))
        drops = [(tot_s[a] - tot_s[b], lb) for (a, _), (b, lb) in zip(steps, steps[1:])]
        worst = max(drops)
        if tot_s['meet'] >= 5 and worst[0] > 0:
            out.append(f"- Biggest drop: before '{worst[1]}' (−{worst[0]}) — E4 readout threshold (≥5 /meet/ views) met")
        else:
            out.append(f"- E4 readout needs ≥5 /meet/ views on step days (have {tot_s['meet']})")
    if excl:
        out.append(f"- Excluded {excl} known agent view(s) listed in hq/dash/agent-views.csv")
    # PLAN §34 cadence decision: trailing run of completed days with 0 human views on ANY page kind (+ last human day, all history)
    human = lambda d: any(by_day[d][pg] for pg in ALLP)
    streak = 0
    for d in reversed(vd):
        if human(d): break
        streak += 1
    hdays = sorted({r['day_utc'] for r in v if not r['page'].startswith('meet_s')})
    out.append(f"- Zero-human streak: {'≥' if streak == len(vd) else ''}{streak} day(s) up to {vd[-1]} · last human view day: {hdays[-1] if hdays else 'none'}")
    dau = by_day[vd[-1]]['meet'] + by_day[vd[-1]]['poll']
    out.append(f"- Latest DAU proxy {dau} ({vd[-1]}) → gap to 10,000 = {10000 - dau}")
    if WEEKLY:  # paste-ready Korean lines for hq/dash/weekly.md
        allp = ALLP
        tp = collections.Counter()
        for d in vd:
            for pg in allp:
                tp[pg] += by_day[d][pg]
        out += ['', '### weekly.md 붙여넣기용', f"- 사람 방문 합계({vd[0][5:]}~{vd[-1][5:]}): {sum(tp.values())}회 · 일별 /meet/+poll: " + ' · '.join(f"{d[5:]} {by_day[d]['meet'] + by_day[d]['poll']}" for d in vd),
                '- 페이지별 방문: ' + ' · '.join(f"{pg} {tp[pg]}" for pg in allp),
                '- 유입 경로: ' + (', '.join(f"{r} {n}" for r, n in by_ref.most_common()) or '없음')]
        if kd:
            out.append(f"- 실제 폴 24h/7일: {last.get('real_polls_24h') or '?'} / {last.get('real_polls_7d') or '?'} · 실제 투표 24h: {last.get('real_votes_24h') or '?'} ({kd[-1]} 행)")
        zero = [d for d in vd if not any(by_day[d][pg] for pg in allp)]
        out.append(f"- 방문 0인 날: {', '.join(d[5:] for d in zero) or '없음'} (E3: 연속 3일 0이면 페이지 작업 중단)")
        if sd:
            fs, _ = reached_steps(sd, by_day, steps)
            out.append(f"- 폴 생성 단계(E4, {sd[0][5:]}~{sd[-1][5:]}): 방문 {fs['meet']} → 게스트·이름 {fs['meet_s2']} → 날짜 {fs['meet_s3']} → 내 시간 {fs['meet_s4']} → 생성 {fs['meet_share']}" + ('' if fs['meet'] >= 5 else ' (표본 부족: /meet/ 방문 5회 미만)'))

# W11 12-22: search-engine renders seen by our own beacon (Search Console-free signal; absence is not proof)
if not os.path.exists(os.path.join(D, 'crawls.csv')):
    out.append('- Crawlers (W11): no export yet')
else:
    cr = rows('crawls.csv'); bots = {}
    for r in cr: bots.setdefault(r['bot'], []).append(r)
    out.append('- Crawlers seen rendering our pages (since 12-22): ' + ('; '.join(f"{b} {sum(int(r['hits']) for r in x)} hit(s), pages {'/'.join(sorted({r['page'] for r in x}))}, last {max(r['day_utc'] for r in x)}" for b, x in sorted(bots.items())) or 'none (not proof that none crawled)'))

print('\n'.join(out))
