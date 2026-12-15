#!/usr/bin/env python3
"""Trust guard: every third-party <script src> host used by any page in the repo must be named on the privacy page.
Usage: python3 meet/thirdparty.test.py   (scans the local checkout; no network)"""
import re, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
OWN = {"kyj5482.github.io", "overlap-api.helpfulstudio.workers.dev"}
KNOWN = {"gc.zgo.at": "GoatCounter"}  # host -> name the privacy page must mention
priv = re.sub(r"<[^>]+>", " ", (R / "meet/privacy/index.html").read_text())
hosts = {}
for f in R.rglob("*.html"):
    if any(p in f.parts for p in (".git", "node_modules", "hq")): continue
    for h in re.findall(r'<script[^>]+src="https?://([^/"]+)', f.read_text(errors="ignore")):
        if h not in OWN: hosts.setdefault(h, []).append(str(f.relative_to(R)))
fails = 0
for h, pages in sorted(hosts.items()):
    name = KNOWN.get(h)
    if not name: print(f"FAIL unknown third-party script host {h} on {len(pages)} page(s) e.g. {pages[0]} (add to KNOWN + disclose on meet/privacy/)"); fails += 1
    elif name not in priv or h not in priv: print(f"FAIL {h} ({name}) loads on {len(pages)} page(s) but privacy page does not name it + host"); fails += 1
    else: print(f"PASS {h} ({name}) on {len(pages)} page(s) is disclosed")
for f in ("meet/index.html", "meet/clock/index.html"):
    if "gc.zgo.at" in (R / f).read_text(): print(f"FAIL {f} loads GoatCounter but privacy page says the app/clock do not"); fails += 1
print(f"thirdparty: {len(hosts)} host(s), {fails} fail(s)"); sys.exit(1 if fails else 0)
