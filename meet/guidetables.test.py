#!/usr/bin/env python3
"""W107 guard: the hour tables written by hand in the guides (hq/marketing/blog/*.md) equal the real time zone rules.
Usage: python3 meet/guidetables.test.py   (reads the repo, no network)
Checks: 'City ↔ City' shared windows, '9 AM in X is ...' rows, 'hours ahead' tables day by day, three-city slots.
A guide row that cannot be read is a FAIL, never skipped; MIN below fails the test if a table stops being found."""
import re, sys, datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo
R = Path(__file__).resolve().parent.parent / 'hq/marketing/blog'
Z = {k: ZoneInfo(v) for k, v in {'New York': 'America/New_York', 'Los Angeles': 'America/Los_Angeles', 'San Francisco': 'America/Los_Angeles', 'Chicago': 'America/Chicago',
 'Denver': 'America/Denver', 'Toronto': 'America/Toronto', 'São Paulo': 'America/Sao_Paulo', 'London': 'Europe/London', 'Lisbon': 'Europe/Lisbon', 'Berlin': 'Europe/Berlin',
 'Athens': 'Europe/Athens', 'Dubai': 'Asia/Dubai', 'Riyadh': 'Asia/Riyadh', 'Tel Aviv': 'Asia/Jerusalem', 'Cairo': 'Africa/Cairo', 'Mumbai': 'Asia/Kolkata', 'Bangalore': 'Asia/Kolkata',
 'Kathmandu': 'Asia/Kathmandu', 'Tehran': 'Asia/Tehran', "St. John's": 'America/St_Johns', 'Adelaide': 'Australia/Adelaide', 'Singapore': 'Asia/Singapore', 'Shanghai': 'Asia/Shanghai',
 'Seoul': 'Asia/Seoul', 'Tokyo': 'Asia/Tokyo', 'Sydney': 'Australia/Sydney', 'Brisbane': 'Australia/Brisbane', 'Perth': 'Australia/Perth', 'Auckland': 'Pacific/Auckland',
 'Accra': 'Africa/Accra', 'Lagos': 'Africa/Lagos', 'Johannesburg': 'Africa/Johannesburg', 'Jo’burg': 'Africa/Johannesburg', 'Nairobi': 'Africa/Nairobi'}.items()}
U = dt.timezone.utc; bad = 0; N = dict(window=0, nine=0, ahead=0, three=0)
MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
JAN, JUL, SHO = dt.date(2027, 1, 12), dt.date(2027, 7, 13), dt.date(2027, 3, 30)
T = r'\d{1,2}(?::\d\d)?(?: [AP]M)?'
def ck(kind, where, want, got):
    global bad; N[kind] += 1
    if want != got: bad += 1; print(f'FAIL  {where}: guide says {got!r}, real {want!r}')
def mins(s, ap=None):
    m = re.fullmatch(r'(\d{1,2})(?::(\d\d))?(?: ([AP]M))?', s.strip()); return int(m[1]) % 12 * 60 + int(m[2] or 0) + 720 * ((m[3] or ap) == 'PM')
def rng(s):  # '9–10:30 AM' / '9 AM–1:30 PM' -> minutes; the end may be written 12 AM
    a, b = s.split('–'); ap = b.strip()[-2:]; return mins(a, ap), mins(b)
def windows(a, b, d, lo, hi):
    """[(a from, a to, b from, b to)] on a's day d, both inside [lo,hi): found by stepping real UTC time."""
    t = dt.datetime(d.year, d.month, d.day, tzinfo=Z[a]).astimezone(U); out = []; prev = False
    while (x := t.astimezone(Z[a])).date() <= d:
        y = t.astimezone(Z[b]); p, q = x.hour*60 + x.minute, y.hour*60 + y.minute; ok = lo <= p < hi and lo <= q < hi
        if ok: out[-1:] = [(out[-1][0], p + 15, out[-1][2], q + 15)] if prev else out[-1:] + [(p, p + 15, q, q + 15)]
        prev = ok; t += dt.timedelta(minutes=15)
    return out
def cell(c):  # every 'range = range' of a cell, and the hours in brackets
    h = re.search(r'\((\d+(?:\.\d)?) h\)', c); out = []
    for s in re.finditer(rf'({T}–{T})[^=–,(]*(?:= (same|{T}–{T}))?', c):
        r = rng(s[1]); o = r if s[2] == 'same' else rng(s[2]) if s[2] else None; out.append((r, o))
    return out, h and float(h[1])
def table(f, i, hd, rows, sec, before):
    year = lambda h: SHO if h.startswith('Shoulder') else JUL if re.match(r'(Summer|Apr|July)', h) else JAN
    w = re.search(r'\((\d+) AM to (\d+) PM for both\)', sec) or (0, 8, 9)  # guide 30 has no hours in its heading: 8 AM to 9 PM
    if hd[0] == 'Pair':
        lo, hi = int(w[1]) * 60, int(w[2]) * 60 + 720
        for k, r in rows:
            a, b = r[0].split(' ↔ ')
            for h, c in zip(hd[1:], r[1:]):
                if c.startswith('same'): c = r[1] if not (g := re.search(r'\([\d.]+ h\)', c)) or g[0] in r[1] else c
                for d in ([JAN, JUL] if 'winter and summer' in h else [year(h)]):
                    real = windows(a, b, d, lo, hi); got, hrs = cell(c); at = f'{f}:{k} {r[0]} {d}'
                    if c != 'none' and not got: ck('window', at, 'a readable window', c); continue
                    got.sort(key=lambda g: g[0])
                    ck('window', at, [x[:2] for x in real], [x[0] for x in got])
                    ck('window', at + ' other side', [x[2:] for x, g in zip(real, got) if g[1]], [g[1] for g in got if g[1]])
                    if hrs is not None: ck('window', at + ' hours', sum(x[1] - x[0] for x in real) / 60, hrs)
    elif m := re.match(r'(?:Tue )?(.*?) 9:00 AM →|Tue 9:00 AM in (.*?) →', hd[0]):
        a = m[2] or m[1]
        for k, r in rows:
            for h, c in zip(hd[1:], r[1:]): 
                x = dt.datetime.combine(year(h), dt.time(9), Z[a]).astimezone(Z[re.sub(r' \(.*', '', r[0])])
                g = c.split(' ', 1); ck('nine', f'{f}:{k} {a} 9 AM in {r[0]} {h[:6]}', (f'{x:%a}', x.hour*60 + x.minute), (g[0], mins(g[1])))
    elif hd[0].startswith('Period (2027)'):
        base = re.findall(r'Hours ahead of \**(\w[\w ]*?)\**(?: \(| and |:)', before)
        cols = [c.split(' → ') if ' → ' in c else (base[-1], c) for c in hd[1:]]; seen = set()
        for k, r in rows:
            m = re.match(r'(\d+) (\w+) – (\d+) (\w+)', r[0]); d, e = (dt.date(2027, MON[m[j + 1]], int(m[j])) for j in (1, 3))
            while d <= e:
                seen.add(d)
                for (a, b), c in zip(cols, r[1:]):
                    x = dt.datetime.combine(d, dt.time(12), U); g = (x.astimezone(Z[b]).utcoffset() - x.astimezone(Z[a]).utcoffset()).total_seconds() / 3600
                    v = 0.0 if c == 'same' else float(re.match(r'([+−]\d+) h', c)[1].replace('−', '-'))
                    if (n := re.search(r'\(\+(\d+) h from (\d+) (\w+)\)', c)) and d >= dt.date(2027, MON[n[3]], int(n[2])): v = float(n[1])
                    if '*' in c and d >= dt.date(2027, 10, 31): v -= 1  # guide 36 footnote: one hour less from 31 October
                    if g != v: ck('ahead', f'{f}:{k} {a} → {b} {d}', g, v)
                    else: N['ahead'] += 1
                d += dt.timedelta(1)
        if len(seen) != 365: ck('ahead', f'{f}:{i} days covered', 365, len(seen))
    elif hd[0] == 'Group' and 'January 2027' in hd:
        for k, r in rows:
            cs = r[0].split(' + ')
            for d, c, hrs in zip((dt.date(2027, 1, 13), dt.date(2027, 7, 14)), r[1:3], [float(x) for x in re.findall(r'([\d.]+) h', r[3])]):
                got = [mins(re.match(T, x.strip())[0]) for x in c.split(' / ')]; cost = {}
                t = dt.datetime(d.year, d.month, d.day, tzinfo=U)
                for s in range(48):
                    l = [(x := (t + dt.timedelta(minutes=30*s)).astimezone(Z[q])).hour*60 + x.minute for q in cs]
                    cost[tuple(l)] = max(540 - m if m < 540 else max(0, m + 60 - 1080) for m in l) / 60
                ck('three', f'{f}:{k} {r[0]} {d}: a real moment', True, tuple(got) in cost)
                ck('three', f'{f}:{k} {r[0]} {d}: hours outside 9 to 6 of that slot', cost.get(tuple(got)), hrs)
                ck('three', f'{f}:{k} {r[0]} {d}: the least bad', min(cost.values()), hrs)
for p in sorted(R.glob('*.md')):
    L = [re.sub(r'<!--.*?-->', '', re.sub(r'<!--from:[^>]*-->.*?<!--/from-->', '', l)) for l in p.read_text().split('\n')]; sec = ''; i = 0
    while i < len(L):
        if L[i].startswith('#'): sec = L[i]
        if L[i].startswith('|'):
            j = i
            while L[j].startswith('|'): j += 1
            sp = lambda l: [c.strip() for c in l.strip().strip('|').split('|')]
            table(p.name, i + 1, sp(L[i]), [(k + 1, sp(L[k])) for k in range(i + 2, j)], sec, '\n'.join(L[max(0, i - 4):i])); i = j
        i += 1
MIN = dict(window=300, nine=40, ahead=6000, three=30)
for k, v in MIN.items():
    if N[k] < v: bad += 1; print(f'FAIL  only {N[k]} {k} checks (expected at least {v}): a table is no longer found')
print(f"{'FAIL' if bad else 'PASS'}  guidetables: {N}, {bad} wrong"); sys.exit(bool(bad))
