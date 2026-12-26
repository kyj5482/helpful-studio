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
    say = lambda r: r if r == 'none' else f'{r} {na} time'
    check(slug + ' 9-to-5', f'January: {say(z[0])}. July: {say(z[1])}.', re.search(r'9-to-5 overlap\s*(.*)', txt)[1].strip())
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
if __name__ == '__main__':
    pairs = json.load(open('meet/time/pages.json')); hubs = sorted({x for p in pairs for x in p.split('-and-')})
    with ThreadPoolExecutor(12) as ex:
        P = list(ex.map(lambda s: get(f'meet/time/{s}/'), pairs)); H = list(ex.map(lambda c: get(f'meet/time/city/{c}/'), hubs))
    for s, t in zip(pairs, P): pair(s, t)
    for c, t in zip(hubs, H): hub(c, t)
    print(f"{'FAIL' if bad else 'PASS'}  windows: {len(pairs)} pairs + {len(hubs)} hubs, {n} checks, {bad} wrong"); sys.exit(bool(bad))
