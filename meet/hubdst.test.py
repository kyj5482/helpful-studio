#!/usr/bin/env python3
"""QA 12-15: independently re-check the '<City> changes its clocks in YEAR on <date> (forward) and <date> (back).' /
'<City> does not change its clocks in YEAR' sentences on /meet/time/city/<c>/ hubs (added 12-15 01:05 by
build_meet_time.clock_change_txt, which samples local noon per day). This test does NOT reuse that method:
it scans every UTC hour of YEAR with zoneinfo, finds each real offset change, and accepts the claimed date if it
equals the local date of the change instant (either side of the jump, e.g. Cairo's 'midnight' fall-back).
Every copy (visible lead, FAQ, JSON-LD) must agree. Usage: python3 meet/hubdst.test.py [siteBase] (no arg = local files).
Exit = number of failures (also fails if fewer than 30 hubs carry a sentence)."""
import re, glob, sys, html, datetime as dt, urllib.request
from zoneinfo import ZoneInfo
sys.path.insert(0, '.'); from build_meet_time import C, YEAR
base = sys.argv[1].rstrip('/') + '/' if len(sys.argv) > 1 else None
hubs = sorted(p.split('/')[3] for p in glob.glob('meet/time/city/*/index.html'))
UTC = dt.timezone.utc
def get(c):
    if not base: return open(f'meet/time/city/{c}/index.html', encoding='utf-8').read()
    return urllib.request.urlopen(f'{base}meet/time/city/{c}/', timeout=20).read().decode()
def changes(z):
    zi, out = ZoneInfo(z), []
    t = dt.datetime(YEAR, 1, 1, tzinfo=UTC) - dt.timedelta(hours=14)
    end = dt.datetime(YEAR + 1, 1, 1, tzinfo=UTC) + dt.timedelta(hours=14)
    prev = t.astimezone(zi).utcoffset()
    while t < end:
        t += dt.timedelta(hours=1)
        cur = t.astimezone(zi).utcoffset()
        if cur != prev:
            dates = {(t + prev).date(), (t + cur).date(), (t - dt.timedelta(minutes=1) + prev).date()}
            if any(d.year == YEAR for d in dates): out.append((dates, 'forward' if cur > prev else 'back'))
            prev = cur
    return out
bad = n = 0
def fail(*a):
    global bad; bad += 1; print('FAIL', *a)
for c in hubs:
    if c not in C: fail(c, 'hub not in build_meet_time.C'); continue
    name, z = C[c][0], C[c][1]
    s = html.unescape(get(c))
    yes = set(re.findall(rf'{re.escape(name)} changes its clocks in {YEAR} on (.*?)\.(?:\s|<|")', s))
    no = re.search(rf'{re.escape(name)} does not change its clocks in {YEAR}', s)
    real = changes(z)
    if not yes and not no: continue
    n += 1
    if len(yes) > 1: fail(c, 'copies disagree', yes)
    if no and yes: fail(c, 'says both "changes" and "does not change"')
    if no and real: fail(c, 'claims no change but zoneinfo has', real)
    for m in yes:
        claims = re.findall(r'(\w+ \d+) \((forward|back)\)', m)
        if len(claims) != len(real): fail(c, 'claimed', claims, 'zoneinfo', real); continue
        for (ds, w), (dates, rw) in zip(claims, real):
            d = dt.datetime.strptime(f'{ds} {YEAR}', '%B %d %Y').date()
            if w != rw or d not in dates: fail(c, f'claimed {ds} ({w}), zoneinfo {sorted(dates)} ({rw})')
if n < 30: fail(f'only {n} hubs carry the clock-change sentence (expected ≥30; regex or builder changed?)')
print(f'hubdst: {n} hubs checked, {bad} failures'); sys.exit(min(bad, 125))
