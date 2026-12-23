#!/usr/bin/env python3
"""W31 (12-23): our texts state fixed offsets for western Canada, but the pair-page tables follow tz data.
FAILS when (1) installed tz data no longer gives those offsets, or (2) a place that states the BC rule lost the
dated 'taking another look' note. BC decided? Update every file in FILES (+ guides' FAQs), then this test.
Usage: python3 meet/bcrule.test.py [siteBase]   (no arg = sources only; with a base the served pages are read too)"""
import sys, time, html, datetime as dt, urllib.request
from zoneinfo import ZoneInfo
NOTE = "no reversal has been decided"
G = 'hq/marketing/blog/'
FILES = {'build.py': 1, 'build_meet_time.py': 1, 'meet/clock/index.html': 2, 'hq/marketing/START-HERE.md': 1,
         G + '21-daylight-saving-dates-2026-2027.md': 2, G + '22-est-edt-pst-pdt-explained.md': 2, G + '28-us-europe-dst-gap-weeks.md': 1}
PAGES = ['llms.txt', 'meet/clock/', 'meet/time/vancouver-and-los-angeles/', 'blog/daylight-saving-dates-2026-2027/',
         'blog/est-vs-edt-pst-vs-pdt/', 'blog/us-europe-daylight-saving-gap-weeks/']
RULE = {'America/Vancouver': -7, 'America/Edmonton': -6, 'America/Winnipeg': -5}
bad = 0
def fail(m):
    global bad; bad += 1; print('FAIL', m)
def off(zone, day): return dt.datetime(*day, 12, tzinfo=ZoneInfo(zone)).utcoffset().total_seconds() / 3600
for z, want in RULE.items():
    for day in ((2027, 1, 15), (2027, 7, 15), (2027, 12, 15)):
        got = off(z, day)
        if got != want: fail(f'{z} on {day} is UTC{got:+g} in tz data, our text says UTC{want:+d} all year → edit: ' + ', '.join(FILES))
for f, n in FILES.items():
    c = open(f, encoding='utf-8').read().count(NOTE)
    if c < n: fail(f'{f}: BC note found {c}x, expected {n}x')
if len(sys.argv) > 1:
    base = sys.argv[1].rstrip('/') + '/'
    for p in PAGES:
        for i in range(3):
            try:
                t = urllib.request.urlopen(urllib.request.Request(base + p, headers={'User-Agent': 'bcrule-test HSQA'}), timeout=20).read().decode(); break
            except Exception as e:
                t = ''; err = e; time.sleep(2 * (i + 1))
        if not t: fail(f'{p}: {err}')
        elif NOTE not in html.unescape(t): fail(f'{p}: served page has no BC note')
print('bcrule:', 'PASS' if not bad else f'{bad} failed'); sys.exit(bad)
