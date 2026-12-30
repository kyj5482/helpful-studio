#!/usr/bin/env python3
"""W106 guard: every shared window on the city-pair pages and hubs equals the real one, to the minute.
Usage: python3 meet/windows.test.py [siteBase]   (default LIVE)
Until 12-26 windows were counted in whole clock hours, so all half-hour pairs (Mumbai) lost 30 minutes and their own
tables contradicted them. This test does NOT reuse build_meet_time's window code: it walks real UTC minutes of the page's dates."""
import sys, re, html, json, datetime as dt, urllib.request
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo
sys.path.insert(0, '.'); from build_meet_time import C
B = (sys.argv[1] if len(sys.argv) > 1 else 'https://kyj5482.github.io/helpful-studio/').rstrip('/') + '/'
D = (dt.date(2027, 1, 20), dt.date(2027, 7, 20)); U = dt.timezone.utc; bad = 0; n = 0
def get(p):
    for k in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(B + p, headers={'User-Agent': 'python HSQA'}), timeout=20).read().decode().replace('\xa0', ' ')  # hub cells use no-break spaces (W108)
        except Exception as e: err = e
    raise err
def lab(m): return f"{(m//60)%12 or 12}{':%02d' % (m%60) if m%60 else ''} {'AM' if m < 720 else 'PM'}"
def window(za, zb, d, lo, hi):
    """Shared [lo,hi) in minutes of za's day d, found by stepping real UTC time in 5-minute steps."""
    A, Z = ZoneInfo(za), ZoneInfo(zb); t = dt.datetime(d.year, d.month, d.day, tzinfo=A).astimezone(U); out = []
    while True:
        a = t.astimezone(A)
        if a.date() > d: break
        b = t.astimezone(Z); m = a.hour*60 + a.minute
        if lo <= m < hi and lo <= b.hour*60 + b.minute < hi:
            if out and out[-1][1] == m: out[-1][1] = m + 5
            else: out.append([m, m + 5])
        t += dt.timedelta(minutes=5)
    return ', '.join(f'{lab(x)}–{lab(y)}' for x, y in out) or 'none'
def other(za, zb, d, lo, hi, nb):
    """W160: the same shared hours on zb's clock, day named, as ' (… in <city>)'; '' when the clocks agree. Real UTC steps again."""
    A, Z = ZoneInfo(za), ZoneInfo(zb); t = dt.datetime(d.year, d.month, d.day, tzinfo=A).astimezone(U); out = []; same = True; gone = True
    while t.astimezone(A).date() <= d:
        a, b = t.astimezone(A), t.astimezone(Z); m, k = a.hour*60 + a.minute, b.hour*60 + b.minute
        if lo <= m < hi and lo <= k < hi:
            same &= a.replace(tzinfo=None) == b.replace(tzinfo=None)
            if gone: out.append([k, k + 5, (b.date() - d).days])
            else: out[-1][1] = k + 5
            gone = False
        else: gone = True
        t += dt.timedelta(minutes=5)
    if same: return ''
    day = {-1: ' the previous day', 0: ' the same day' if any(o[2] for o in out) else '', 1: ' the next day'}
    return ' (' + ', '.join(f'{lab(x)}–{lab(y)}{day[k]}' for x, y, k in out) + f' in {nb})'
WD = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()
def days(za, zb, na, nb):
    """W169: shared 8 AM-9 PM hours on two dates: the weekdays that are Monday-Friday in both cities, found by walking a real week in each season. None = same date."""
    A, Z = ZoneInfo(za), ZoneInfo(zb); ok = set(); clash = set(); split = same = False
    for d in D:
        t = dt.datetime.combine(d - dt.timedelta(days=d.weekday()), dt.time(), A).astimezone(U); end = d + dt.timedelta(days=6 - d.weekday())
        while t.astimezone(A).date() <= end:
            a, b = t.astimezone(A), t.astimezone(Z); t += dt.timedelta(minutes=15)
            if not (480 <= a.hour*60 + a.minute < 1260 and 480 <= b.hour*60 + b.minute < 1260): continue
            if a.date() == b.date(): same = True; continue
            split = True; x, y = a.weekday(), b.weekday()
            if x < 5 and y < 5: ok.add((x, y))
            elif x < 5: clash.add((x, y))
    if not split: return None
    ok = sorted(ok); (x, y), = clash; span = lambda i: f'{WD[ok[0][i]]} to {WD[ok[-1][i]]}'
    assert len(ok) == 4
    return same, f'{span(0)} in {na} ({span(1)} in {nb})', f'{WD[x]} in {na} is {"already" if y == 5 else "still"} {WD[y]} in {nb}.', 'the next day' if y == 5 else 'the previous day'
def check(where, want, got):
    global bad, n; n += 1
    if want != got: bad += 1; print(f'FAIL  {where}: page says {got!r}, real {want!r}')
def kind(m): return 2 if 480 <= m < 1260 else 1 if 420 <= m < 480 or 1260 <= m < 1350 else 0
def pair(slug, t):
    a, b = slug.split('-and-'); na, nb = C[a][0], C[b][0]; za, zb = C[a][1], C[b][1]
    t = html.unescape(t); txt = re.sub(r'<[^>]+>', '', t)
    w = [window(za, zb, d, 480, 1260) for d in D]; z = [window(za, zb, d, 540, 1020) for d in D]
    m = re.search(r'name="description" content="[^"]*time: ([^"]*)\."', t)
    check(slug + ' description', w[0] if w[0] == w[1] else f'{w[0]} (January), {w[1]} (July)', m and m[1])
    s = re.search(r'Short answer:(.*)', txt)[1]; j, y = s.split(' In July ', 1)
    for sn, part, want in (('January', j, w[0]), ('July', y, w[1])):
        g = re.search(r'(?:9 PM|\)) (?:are|they are) (.*?) ' + re.escape(na) + ' time', part)
        check(f'{slug} short answer {sn}', want, g[1] if g else 'none' if 'there is no hour when both' in part else None)
        o = other(za, zb, D[sn == 'July'], 480, 1260, nb)
        check(f'{slug} short answer {sn}, {nb} clock', True, f'{want} {na} time{o}.' in part)
        q = html.unescape(re.search(r'best time for a meeting between.*?"text": "(.*?)"}', json.dumps(json.loads(re.search(r'<script type="application/ld\+json">(\{[^<]*?FAQPage.*?)</script>', t)[1]), ensure_ascii=False))[1])
        check(f'{slug} FAQ data {sn}, {nb} clock', True, f'{want} {na} time{o}.' in q)
    dd = days(za, zb, na, nb); g = re.findall(r'Days: (.*)', txt); q = re.findall(r'Which days of the week work.*?"text": "(.*?)"}', json.dumps(json.loads(re.search(r'<script type="application/ld\+json">(\{[^<]*?FAQPage.*?)</script>', t)[1]), ensure_ascii=False))
    if not dd: check(slug + ' days (one date)', ([], []), (g, q))
    else:
        lead = f'The shared hours marked “{dd[3]}” are' if dd[0] else 'The shared hours are'; x = f'{lead} on a weekday in both cities from {dd[1]}. At those hours, {dd[2]}'
        check(slug + ' days', ([x], [x]), (g, q))
    say = lambda i: 'none' if z[i] == 'none' else f'{z[i]} {na} time' + other(za, zb, D[i], 540, 1020, nb)
    check(slug + ' 9-to-5', f'January: {say(0)}. July: {say(1)}.', re.search(r'9-to-5 overlap\s*(.*)', txt)[1].strip())
    for d, tab in zip(D, re.findall(r'(?s)<table>.*?</table>', t)):
        for h, r in zip(range(6, 23), re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td><td>(.*?)</td></tr>', tab)):
            o = dt.datetime(d.year, d.month, d.day, h, tzinfo=ZoneInfo(za)).astimezone(ZoneInfo(zb)); k = kind(h*60), kind(o.hour*60 + o.minute)
            v = '❌ someone is asleep' if 0 in k else {4: '✅ both comfortable', 3: '⚠️ one early/late', 2: '⚠️ both early/late'}[sum(k)]
            day = {-1: ' (previous day)', 0: '', 1: ' (next day)'}[(o.date() - d).days]
            check(f'{slug} {d:%B} row {h}', (lab(h*60), lab(o.hour*60 + o.minute) + day, v), r)
def hub(c, t):
    rows = re.findall(r'<tr><td><a href="../../([a-z-]+)/">.*?</a></td><td>.*?</td><td>.*?</td><td>(.*?)</td><td>(.*?)</td></tr>', t)
    if not rows: check(c + ' hub rows', 'some', 'none')
    for s, j, y in rows:
        x = s.split('-and-'); p = x[1] if x[0] == c else x[0]
        check(f'hub {c} vs {p}', tuple(window(C[c][1], C[p][1], d, 480, 1260) for d in D), (j, y))
    # W181: the answer names the cities with the most and the fewest shared hours, the table runs in that order, and the page says where the date differs.
    mm = {}; dd = {}
    for s, _, _ in rows:
        x = s.split('-and-'); p = x[1] if x[0] == c else x[0]; mm[p] = 0; dd[p] = set()
        for d in D:
            for m in range(480, 1260, 15):
                o = dt.datetime(d.year, d.month, d.day, m//60, m%60, tzinfo=ZoneInfo(C[c][1])).astimezone(ZoneInfo(C[p][1]))
                if 480 <= o.hour*60 + o.minute < 1260: mm[p] += 15; dd[p].add((o.date() - d).days)
    if not mm: return
    v = list(mm.values()); check(c + ' hub order', sorted(v, reverse=True), v)
    a = re.search(r'shares the most hours with (.*?)\. (?:The fewest: (.*?)\. )?The numbers', t.split('<body>')[1]); check(c + ' hub answer', True, bool(a))
    if a:
        hi = [p for p in mm if mm[p] == max(v)]; lo = [p for p in mm if mm[p] == min(v)]
        check(c + ' hub best named', [], [p for p in hi if C[p][0] not in a[1]])
        check(c + ' hub fewest named', [], [p for p in lo if C[p][0] not in (a[2] or a[1])])
    note = re.search(r'Most shared hours first\.(.*?)</p>', t); note = note[1] if note else ''
    for k, w in ((1, 'already the next day in '), (-1, 'still the previous day in ')):
        said = ' '.join(re.findall(w + r'(.*?)\.', note)); check(f'{c} hub other date {k}', sorted(C[p][0] for p in mm if k in dd[p]), sorted(C[p][0] for p in mm if re.search(r'\b' + C[p][0] + r'(?!\w)', said)))
    check(c + ' hub way on for a city not listed', True, 'City not listed?' in t)
if __name__ == '__main__':
    pairs = json.load(open('meet/time/pages.json')); hubs = sorted({x for p in pairs for x in p.split('-and-')})
    with ThreadPoolExecutor(12) as ex:
        P = list(ex.map(lambda s: get(f'meet/time/{s}/'), pairs)); H = list(ex.map(lambda c: get(f'meet/time/city/{c}/'), hubs))
    for s, t in zip(pairs, P): pair(s, t)
    for c, t in zip(hubs, H): hub(c, t)
    print(f"{'FAIL' if bad else 'PASS'}  windows: {len(pairs)} pairs + {len(hubs)} hubs, {n} checks, {bad} wrong"); sys.exit(bool(bad))
