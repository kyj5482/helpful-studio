#!/usr/bin/env python3
"""IndexNow: submit only URLs that are new or whose <lastmod> changed vs the previously live sitemap.
lastmod is date-granular (git date of the page's sources), so each URL is pinged at most once per day.
No previous sitemap (fetch failed) -> submit nothing (never bulk-resubmit all URLs).
Usage: python3 hq/indexnow_diff.py PREV_SITEMAP NEW_SITEMAP [--send]"""
import json, os, re, sys, urllib.request

def parse(path):
    try: x = open(path).read()
    except OSError: return None
    return dict(re.findall(r"<loc>(.*?)</loc>(?:<lastmod>(.*?)</lastmod>)?", x))

def changed(prev, new):
    if prev is None: return []
    return [u for u, lm in new.items() if prev.get(u) != lm]

if __name__ == "__main__":
    prev, new = parse(sys.argv[1]), parse(sys.argv[2]) or {}
    urls = changed(prev, new)
    print("previous sitemap:", "missing" if prev is None else f"{len(prev)} URLs", "| new:", len(new), "| changed/new:", len(urls))
    for u in urls[:50]: print("  ", u)
    if not urls: print("nothing to ping"); sys.exit(0)
    if "--send" in sys.argv:
        base = "https://kyj5482.github.io/helpful-studio/"; key = "86996c2b254ee11b1465930b7606db48"
        body = json.dumps({"host": "kyj5482.github.io", "key": key, "keyLocation": base + key + ".txt", "urlList": urls[:10000]}).encode()
        req = urllib.request.Request("https://api.indexnow.org/indexnow", body, {"Content-Type": "application/json"})
        print("IndexNow status", urllib.request.urlopen(req, timeout=30).status)
