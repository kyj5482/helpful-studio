#!/usr/bin/env python3
"""QA 12-14: independently re-check the 'Exception … the gap is N hours instead (9:00 AM in A = … in B)'
short answers on /meet/time/<a>-and-<b>/ pages (added 12-14 23:25 by build_meet_time.odd_gap_txt).
Uses only zoneinfo at 12:00 UTC per day (not the builder's math): every day inside a span has |gap| = N,
the day before/after does not, and the 9 AM example holds mid-span. Usage: python3 meet/oddgap.test.py [siteBase]
(no arg = local built files). Exit = number of failures (also fails if < 20 pages carry the sentence)."""
import re, glob, sys, html, time, datetime as dt, urllib.request
from zoneinfo import ZoneInfo
sys.path.insert(0, '.'); from build_meet_time import C, YEAR
base = sys.argv[1].rstrip('/') + '/' if len(sys.argv) > 1 else None
slugs = sorted(p.split('/')[2] for p in glob.glob('meet/time/*-and-*/index.html'))
def get(slug):
    if not base: return open(f'meet/time/{slug}/index.html', encoding='utf-8').read()
    req = urllib.request.Request(f'{base}meet/time/{slug}/', headers={'User-Agent': 'oddgap-test HSQA'})
    for i in range(3):  # QA 12-19: one transient fetch error failed LIVE qa-all; retry before failing
        try: return urllib.request.urlopen(req, timeout=20).read().decode()
        except Exception:
            if i == 2: raise
            time.sleep(2 * (i + 1))
def gap(za, zb, d):
    u = dt.datetime(d.year, d.month, d.day, 12, tzinfo=dt.timezone.utc)
    return (u.astimezone(ZoneInfo(zb)).utcoffset() - u.astimezone(ZoneInfo(za)).utcoffset()).total_seconds() / 3600
bad = n = 0
def fail(*a):
    global bad; bad += 1; print('FAIL', *a)
for slug in slugs:
    a, b = slug.split('-and-'); za, zb = C[a][1], C[b][1]
    s = html.unescape(get(slug)).replace('\\u2013', '–')
    ms = {m.group(1) for m in re.finditer(r'Exception, because the two places change clocks on different dates: (.*?)\.(?:\s|<|")', s)}
    if not ms: continue
    n += 1  # every copy (visible lead, FAQ, JSON-LD) is checked
    for part in (p for m in ms for p in m.split('; ')):
        spans, rest = part.split(f', {YEAR}: the gap is ')
        g = float(rest.split(' ')[0])
        ex = re.search(r'= (\d+):(\d\d) (AM|PM) in .*?( the next day| the previous day)?\)', rest)
        if not ex: fail(slug, 'no 9 AM example'); continue
        for sp in spans.split(' and '):
            x, y = sp.split('–'); d0 = dt.datetime.strptime(f'{x} {YEAR}', '%B %d %Y').date()
            if ' ' not in y: y = d0.strftime('%B ') + y
            d1 = dt.datetime.strptime(f'{y} {YEAR}', '%B %d %Y').date()
            d = d0
            while d <= d1:
                if abs(gap(za, zb, d)) != g: fail(slug, d, 'gap', gap(za, zb, d), 'claimed', g)
                d += dt.timedelta(days=1)
            for e in (d0 - dt.timedelta(days=1), d1 + dt.timedelta(days=1)):
                if e.year == YEAR and abs(gap(za, zb, e)) == g: fail(slug, 'span edge too short at', e)
            dm = d0 + (d1 - d0) // 2
            t = dt.datetime(YEAR, dm.month, dm.day, 9, tzinfo=ZoneInfo(za)).astimezone(ZoneInfo(zb))
            h = int(ex.group(1)) % 12 + (12 if ex.group(3) == 'PM' else 0)
            dd = {None: 0, ' the next day': 1, ' the previous day': -1}[ex.group(4)]
            if (t.hour, t.minute) != (h, int(ex.group(2))) or (t.date() - dm).days != dd: fail(slug, 'example', t, ex.group(0))
if n < 20: fail(f'only {n} pages carry the odd-gap sentence (expected ≥20; regex or builder changed?)')
print(f'oddgap: {n} pages checked, {bad} failures'); sys.exit(min(bad, 125))
