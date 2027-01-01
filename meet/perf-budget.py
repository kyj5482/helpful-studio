#!/usr/bin/env python3
"""Performance budget for key Overlap pages (LIVE by default). Exit code = number of failures.
For each page: HTML + every same-site script/stylesheet/manifest it references are fetched gzip'd;
total transfer must stay under the page budget, each response under 1.5 s, and no third-party
script except GoatCounter. Keeps 'no heavy libs' honest. Usage: python3 meet/perf-budget.py [siteBase]"""
import gzip, re, sys, time, urllib.request
from urllib.parse import urljoin, urlparse

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://kyj5482.github.io/helpful-studio/').rstrip('/') + '/'
# page -> gzip KB budget (HTML + local JS/CSS). 12-21: meet hit 60.1 → geo.js land path made relative (lossless, −8.2 KB gz) → ~52. Clock 12.3, pair 4.2, hub 3.6.
PAGES = {'': 15, 'meet/': 60, 'meet/clock/': 30, 'meet/dst/': 25, 'meet/korea-time/': 15, 'host/': 20, 'meet/time/': 15, 'meet/time/los-angeles-and-seoul/': 12,
         'meet/time/city/london/': 12, 'meet/privacy/': 12, 'blog/': 15,
         'blog/when2meet-doodle-alternatives/': 25}
ALLOWED_3P = {'gc.zgo.at'}
MAX_S = 1.5

def get(url):
    req = urllib.request.Request(url, headers={'Accept-Encoding': 'gzip', 'User-Agent': 'hs-perf-budget'})
    t = time.time()
    with urllib.request.urlopen(req, timeout=20) as r:
        raw = r.read()
        enc = r.headers.get('Content-Encoding', '')
    dt = time.time() - t
    body = gzip.decompress(raw) if enc == 'gzip' else raw
    return len(raw), dt, body.decode('utf-8', 'replace')

fails = 0
host = urlparse(BASE).netloc
for page, kb in PAGES.items():
    url = BASE + page
    try:
        size, dt, html = get(url)
    except Exception as e:
        print(f'FAIL {page or "/"}: fetch {e}'); fails += 1; continue
    total, slow, notes = size, [], []
    if dt > MAX_S: slow.append(f'html {dt:.2f}s')
    refs = re.findall(r'<script[^>]+src="([^"]+)"', html) + re.findall(r'<link[^>]+href="([^"]+\.(?:css|js|webmanifest))"', html)
    for ref in refs:
        u = urljoin(url, ref)
        h = urlparse(u).netloc
        if h != host:
            if h not in ALLOWED_3P: notes.append(f'third-party script {h}')
            continue
        try:
            s, d, _ = get(u)
            total += s
            if d > MAX_S: slow.append(f'{ref} {d:.2f}s')
        except Exception as e:
            notes.append(f'{ref} {e}')
    ok = total <= kb * 1024 and not slow and not notes
    fails += not ok
    print(f'{"PASS" if ok else "FAIL"} {page or "/"}: {total/1024:.1f}/{kb} KB gz, {len(refs)} assets' + (f' slow={slow}' if slow else '') + (f' {notes}' if notes else ''))
print(f'perf-budget: {len(PAGES) - fails}/{len(PAGES)} pages within budget')
sys.exit(fails)
