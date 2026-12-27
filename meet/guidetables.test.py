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
U = dt.timezone.utc; bad = 0; N = dict(window=0, nine=0, ahead=0, three=0, small=0, dates=0)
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
    else: small(f, hd, rows)
def small(f, hd, rows):
    """W125: the one-off tables of guides 17, 25, 26, 27, 28 and 32: each compares two clocks or two UTC work days."""
    G1, G2 = dt.date(2027, 3, 16), dt.date(2027, 11, 2)
    def at(d, t, a, b): x = dt.datetime.combine(d, dt.time(t // 60, t % 60), Z[a]).astimezone(Z[b]); return f'{x:%a}', x.hour*60 + x.minute
    def day(c, d, lo=9, hi=17):  # the work day of a city in UTC minutes counted from midnight UTC of d
        z = dt.datetime.combine(d, dt.time(0), U); return [int((dt.datetime.combine(d, dt.time(h), Z[c]).astimezone(U) - z).total_seconds() / 60) for h in (lo, hi)]
    hh = lambda m: f'{m // 60 % 24:02d}:{m % 60:02d}'; un = lambda c: mins(re.match(T, c.replace('*', ''))[0]); K = lambda k, r: f'{f}:{k} {r[0]}'
    if hd[0] == 'Date (2027)':
        for k, r in rows:
            m = r[0].split(); d = dt.date(2027, MON[m[2]], int(m[1])); ck('small', K(k, r), f'{d:%a}', m[0])
            for c, v in zip(hd[2:], r[2:]): v = v.replace('*', '').split(':'); ck('small', K(k, r) + ' ' + c, at(d, int(r[1].split(':')[0]) * 60, hd[1], c)[1], int(v[0]) * 60 + int(v[1]))
    elif hd[0] == 'Slot (UTC)':
        for k, r in rows:
            x = dt.datetime.combine(JAN, dt.time(int(r[0][:2])), U); night = []
            for c, v in zip(hd[1:4], r[1:4]): h = x.astimezone(Z[c]).hour; ck('small', K(k, r) + ' ' + c, h * 60, un(v)); night += [c] * (h < 7 or h > 21)
            ck('small', K(k, r) + ' night call', night, [r[4]])
    elif hd[0] == 'City' and '(UTC)' in hd[1]:
        for k, r in rows:
            for d, v in zip((JAN, JUL), r[1:]): ck('small', K(k, r), ' to '.join(map(hh, day(r[0], d))), v)
    elif hd[0] == 'Handoff':
        for k, r in rows:
            a, b = r[0].split(' to ')
            for d, v in zip((JAN, JUL), r[1:]):
                x, y = day(a, d), day(b, d)
                if y[1] <= x[0]: y = [m + 1440 for m in y]
                lo, hi = max(x[0], y[0]), min(x[1], y[1]); ck('small', K(k, r), f'{hh(lo)} to {hh(hi)} UTC ({(hi - lo) / 60:g} h' if hi > lo else 'none', re.match(r'none|[^)h]*h', v)[0])
                if t := re.search(r'touch at (\d\d:\d\d)', v): ck('small', K(k, r) + ' touch', (hh(hi), lo), (t[1], hi))
    elif m := re.match(r'Starts Tue 9:00 AM in|Tue in (.*)', hd[0]):
        for k, r in rows:
            for h, c in zip(hd[1:], r[1:]):
                d = JAN if 'Winter' in h + r[0] else JUL
                g = at(d, mins(r[0].split(' ', 1)[1]), m[1], h) if m[1] else at(d, 540, r[0], h.split(' in ')[1]); w = c.split(' ', 1); ck('small', K(k, r) + ' ' + h, g, (w[0], mins(w[1])))
    elif hd[0] == 'Change' and hd[1] == 'United States':
        for k, r in rows:
            for c, v in zip(('New York', 'London'), r[1:]):
                w = v.split(); d = dt.date(int(w[3]), MON[w[2][:3]], int(w[1])); o = lambda q: dt.datetime.combine(q, dt.time(12), Z[c]).utcoffset()
                ck('small', K(k, r) + ' ' + c, (True, f'{d:%A}', 'Spring' in r[0]), (o(d) != o(d - dt.timedelta(1)), w[0], o(d) > o(d - dt.timedelta(1))))
    elif hd[0] == 'Period':
        DAYS = {'Before': [(1, 5), (3, 13)], 'Most': [(1, 12), (7, 13)], '14–27': [(3, 14), (3, 27)], '28': [(3, 28), (10, 30)], '31': [(10, 31), (11, 6)], '7': [(11, 7), (12, 31)]}
        for k, r in rows:
            w = r[0].split()
            for d in (dt.date(2027, *q) for q in DAYS[w[1] if w[0] == 'From' else w[0]]):
                for h, v in zip(hd[1:], r[1:]):
                    if g := re.match(r'(.*)–(.*) gap', h): x = dt.datetime.combine(d, dt.time(12), U); ck('small', K(k, r) + ' ' + h, (x.astimezone(Z[g[2]]).utcoffset() - x.astimezone(Z[g[1]]).utcoffset()).total_seconds() / 3600, float(v.split()[0]))
                    else: g = re.match(rf'({T}) (.*?) (?:is )?in (.*)', h); ck('small', K(k, r) + ' ' + h, at(d, mins(g[1]), g[2], g[3])[1], un(v))
    elif hd[0] == '' and 'London' in hd:
        for k, r in rows:
            m = re.match(rf'({T}) (.*) is', r[0])
            for h, v in zip(hd[1:], r[1:]):
                for x in [] if v == '—' else v.split(', '):
                    n = re.match(rf'({T}) ?(.*)', x)
                    for d in (JAN, JUL): ck('small', K(k, r) + ' ' + h, at(d, mins(m[1]), m[2], n[2] or h)[1], mins(n[1]))
    elif hd[0] == 'Region' and hd[1] == '2026':  # W129: clock-change dates of guide 21
        for k, r in rows:
            zs = next((v for n, v in REG.items() if r[0].startswith(n)), None)
            if not zs: ck('dates', K(k, r), 'a region listed in REG', r[0]); continue
            for y, v in zip(hd[1:], r[1:]):
                got = [(a, dt.date(int(y), MON[b], int(c))) for a, b, c in re.findall(r'(forward|back) (\w{3}) (\d+)', v)]
                if not got and not v.startswith('no change'): ck('dates', K(k, r) + ' ' + y, 'readable dates', v)
                if 'then stay' in v: ck('dates', K(k, r) + ' ' + y + ' stays', 1, len(got))
                for z in zs: ck('dates', f'{K(k, r)} {y} {z}', moves(z, int(y)), got)
                if o := re.search(r'UTC(.*) all year', v): ck('dates', K(k, r) + ' ' + y + ' offsets', [offs(z, JAN) for z in zs], [o[1].split(' / ')[0]] + [x for x in o[1].split(' / ')[1:]])
    elif hd[0] == 'Year':
        for k, r in rows:
            ck('dates', K(k, r), moves('America/New_York', int(r[0])), [(a, dt.datetime.strptime(v + ' ' + r[0], '%A %B %d %Y').date()) for a, v in zip(('forward', 'back'), r[1:])])
            ck('dates', K(k, r) + ' weekday', ['Sunday'] * 2, [v.split()[0] for v in r[1:]])
    elif hd[:2] == ['Zone', 'Winter']:
        for k, r in rows:
            z = {'US Eastern': 'America/New_York', 'US Central': 'America/Chicago', 'US Mountain': 'America/Denver', 'US Pacific': 'America/Los_Angeles'}[r[0]]
            for d, n, o in ((JAN, r[1], r[2]), (JUL, r[3], r[4])): ck('dates', K(k, r) + f' {d}', (dt.datetime.combine(d, dt.time(12), ZoneInfo(z)).tzname(), 'UTC' + offs(z, d)), (n, o))
    elif hd[:2] == ['Zone', 'January UTC offset']:
        for k, r in rows:
            for d, v in zip((JAN, JUL), r[1:]): ck('dates', K(k, r) + f' {d}', 'UTC' + offs(Z[re.sub(r' \(.*', '', r[0])].key, d), v.replace('-', '−'))
    elif hd[0] == 'Group' and hd[1].startswith('Fits 9 to 6'):  # W129: guide 37, first table
        for k, r in rows:
            cs = r[0].split(' + '); real = []
            for d in (dt.date(2027, 1, 13), dt.date(2027, 7, 14)):
                t = dt.datetime.combine(d, dt.time(0), U); q = [t + dt.timedelta(minutes=15*i) for i in range(96)]
                real.append(sum(all(9 <= x.astimezone(Z[c]).hour < 18 for c in cs) for x in q) / 4)
            n = [float(x) for x in re.findall(r'([\d.]+) hour', r[1].replace('one', '1'))]
            got = [0, 0] if r[1] == 'No' else n * 2 if len(n) == 1 else n
            ck('dates', K(k, r) + ' hours shared in January, July', real, got)
            if r[1] != 'No':
                m = [re.match(rf'({T}) (.*?)(?: \(({T})\b.*|,.*)?$', x) for x in re.sub(r'\(12 PM / 4 PM in July\)', '', r[2]).split(' / ')]
                for c, x in zip(cs[1:], m[1:]): ck('dates', K(k, r) + ' best slot ' + c, at(dt.date(2027, 1, 13), mins(m[0][1]), cs[0], c)[1], mins(x[1].strip()))
    elif not hd[0].startswith('Tool'): SKIP.append((f, hd[:3]))
SKIP = []
REG = {'US, plus': ('America/New_York', 'America/Toronto', 'America/Montreal', 'America/Halifax'), 'British Columbia': ('America/Vancouver', 'America/Edmonton', 'America/Winnipeg'), 'Cuba': ('America/Havana',),
 'UK and EU': ('Europe/London', 'Europe/Berlin', 'Europe/Athens'), 'Sydney': ('Australia/Sydney', 'Australia/Melbourne'), 'New Zealand': ('Pacific/Auckland',), 'Chile': ('America/Santiago',),
 'Japan': ('Asia/Tokyo', 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Kolkata', 'Asia/Singapore')}
def offs(z, d): m = int(dt.datetime.combine(d, dt.time(12), ZoneInfo(z)).utcoffset().total_seconds() / 60); return f"{'−' if m < 0 else '+'}{abs(m) // 60}" + (f':{abs(m) % 60:02d}' if m % 60 else '')
def moves(z, y):
    """[(forward/back, local date)] of a zone in a year; the date is read on the clock as it was before the change (Chile: midnight = Sunday)."""
    t = dt.datetime(y, 1, 1, 12, tzinfo=U); q = t.astimezone(ZoneInfo(z)).utcoffset(); out = []
    while t.year == y:
        o = t.astimezone(ZoneInfo(z)).utcoffset()
        if o != q: out.append(('forward' if o > q else 'back', (t + q).date())); q = o
        t += dt.timedelta(minutes=30)
    return out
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
MIN = dict(window=300, nine=40, ahead=6000, three=30, small=100, dates=50)
for k, v in MIN.items():
    if N[k] < v: bad += 1; print(f'FAIL  only {N[k]} {k} checks (expected at least {v}): a table is no longer found')
if '-v' in sys.argv: print('not checked:', *SKIP, sep='\n  ')
print(f"{'FAIL' if bad else 'PASS'}  guidetables: {N}, {bad} wrong"); sys.exit(bool(bad))
