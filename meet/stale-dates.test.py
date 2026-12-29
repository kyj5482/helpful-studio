#!/usr/bin/env python3
"""QA 12-18: year-rollover guard for guide copy.
Every 'Weekday Mon D[, YYYY]' in built guides/llms must name the right weekday (with a year: exact check).
A year within 90 chars before counts as that date's year. Year-less examples ('Thursday Feb 11') resolve to the nearest year (this year-1 .. +3) whose weekday matches;
FAIL if that date is more than GRACE days in the past (stale example) or no year matches.
Usage: python3 meet/stale-dates.test.py   (local built files; exit = #fails)"""
import re, glob, datetime, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
GRACE = 14
# W159: the build joins dates with no-break spaces ('12\u00a0Jan 2027'); a plain ' ' in the patterns below skipped them all without a word.
read = lambda f: re.sub("[\u00a0\u202f\u2060]|&nbsp;|&#160;", lambda m: "" if m[0] == "\u2060" else " ", open(f, encoding="utf8").read())
M = {m: i + 1 for i, m in enumerate("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split())}
D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
pat = re.compile(r"\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:day|sday|nesday|rsday|urday)?\.?,? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})\b(?:,? (20\d\d))?")
today = datetime.date.fromisoformat(os.environ.get("HS_BUILD_DATE") or datetime.date.today().isoformat()); fails = 0; n = 0
files = glob.glob("blog/*/index.html") + ["llms.txt", "llms-full.txt", "index.html"]
for f in files:
    if not os.path.exists(f): continue
    txt = read(f)
    if 'noindex' in txt[:3000]: continue  # tax stubs
    t = re.sub(r"<[^>]+>", " ", txt)
    for x in pat.finditer(t):
        wd, mo, d, y = x.groups(); n += 1
        if not y:  # year stated just before ('2026 | Sunday March 8', 'end in 2026? … Sunday Oct 25') = dated fact, not an example
            ctx = re.findall(r"\b(20\d\d)\b", t[max(0, x.start() - 90):x.start()])
            if ctx: y = ctx[-1]
        def wday(yr):
            try: return D[datetime.date(yr, M[mo], int(d)).weekday()]
            except ValueError: return None
        if y:
            if wday(int(y)) != wd: fails += 1; print(f"FAIL {f}: '{wd} {mo} {d}' (year {y}) is a {wday(int(y))}")
            continue
        yrs = [yr for yr in range(today.year - 1, today.year + 4) if wday(yr) == wd]
        if not yrs: fails += 1; print(f"FAIL {f}: '{wd} {mo} {d}' matches no year {today.year-1}-{today.year+3}"); continue
        best = min(yrs, key=lambda yr: abs((datetime.date(yr, M[mo], int(d)) - today).days))
        dt = datetime.date(best, M[mo], int(d))
        if (today - dt).days > GRACE: fails += 1; print(f"FAIL {f}: example '{wd} {mo} {d}' = {dt}, {(today-dt).days} days past — roll it forward")
# QA 12-21: example-column headers with a full date ('Summer (14 Jul 2026)', 'July 4, 2026') must not be past (missed 12-21 in 3 guides)
MF = {m.lower(): i + 1 for i, m in enumerate("January February March April May June July August September October November December".split())}
hd = re.compile(r"\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (20\d\d)\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2}),? (20\d\d)\b")
nh = 0
for f in files:
    if not os.path.exists(f) or not f.endswith(".html"): continue
    txt = read(f)
    if 'noindex' in txt[:3000]: continue
    for th in re.findall(r"<th[^>]*>(.*?)</th>", txt, re.S):
        for x in hd.finditer(re.sub(r"<[^>]+>", " ", th)):
            g = x.groups(); nh += 1
            d, mo, y = (g[0], g[1], g[2]) if g[0] else (g[4], g[3], g[5])
            try: dt = datetime.date(int(y), M[mo], int(d))
            except ValueError: fails += 1; print(f"FAIL {f}: header date '{x.group(0)}' invalid"); continue
            if (today - dt).days > GRACE: fails += 1; print(f"FAIL {f}: table header date '{x.group(0)}' = {dt}, {(today-dt).days} days past — roll it forward")
if nh < 10 or n < 100: fails += 1; print(f"FAIL only {nh} header dates and {n} weekday dates found: the patterns no longer match the pages")
print(f"stale-dates: {nh} table-header dates checked")
print(f"stale-dates: {n} weekday dates checked, {fails} fail(s)")
raise SystemExit(fails)
