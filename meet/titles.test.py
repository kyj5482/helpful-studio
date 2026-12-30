#!/usr/bin/env python3
"""W77 12-25: result lists cut titles at roughly 60-65 characters. Checks every city-pair and hub page: title <= 65
characters and it starts with the city; the pair description is <= 200 characters, unique, and states the January and
July gap that zoneinfo gives (worked out here, not with the builder's functions). W80 12-25: guides + the
main pages: title <= 65, description 70-160 characters (longer ones are cut in result lists), all different.
Usage: python3 meet/titles.test.py [siteBase] (no arg = local built files). Exit = number of failures."""
import os, re, json, glob, sys, html, time, datetime as dt, urllib.request
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo
sys.path.insert(0, '.'); from build_meet_time import C, YEAR
base = sys.argv[1].rstrip('/') + '/' if len(sys.argv) > 1 else None
def get(p):
    if not base: return open(p + 'index.html', encoding='utf-8').read()
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(base + p, headers={'User-Agent': 'titles-test HSQA'}), timeout=20).read().decode()
        except Exception:
            if i == 2: raise
            time.sleep(2 * (i + 1))
paths = [p[:-10] for g in ('meet/time/*-and-*/', 'meet/time/city/*/', 'blog/*/', '', 'meet/', 'meet/clock/', 'meet/dst/', 'meet/korea-time/', 'host/', 'blog/', 'meet/time/') for p in sorted(glob.glob(g + 'index.html'))]
with ThreadPoolExecutor(6) as ex: pages = dict(zip(paths, ex.map(get, paths)))
bad = pairs = hubs = guides = 0; seen = {}
def fail(*a):
    global bad; bad += 1; print('FAIL', *a)
def gap(za, zb, m):
    u = dt.datetime(YEAR, m, 20, 12, tzinfo=dt.timezone.utc)
    return (u.astimezone(ZoneInfo(zb)).utcoffset() - u.astimezone(ZoneInfo(za)).utcoffset()).total_seconds() / 3600
def words(g): return f"{abs(g):g} hour" + ('' if abs(g) == 1 else 's')
for p, s in pages.items():
    if 'noindex' in s: continue
    t = html.unescape(re.search(r'<title>(.*?)</title>', s).group(1)); d = html.unescape(re.search(r'<meta name="description" content="(.*?)"', s).group(1))
    if p == '':  # W185: the home page's list of tools for search engines = the tools it links to (three were missing)
        ld = next(x for x in json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', s).group(1))['@graph'] if x['@type'] == 'ItemList')['itemListElement']
        said = {x['url'].split('/helpful-studio/')[1] for x in ld}; linked = set(re.findall(r'<h2><a href="([^"]+)"', s)) - {'blog/'}
        if said != linked or [x['position'] for x in ld] != list(range(1, len(ld) + 1)): fail('home', 'list of tools does not match the cards', said ^ linked)
        table = dict(re.findall(r"'([a-z-]+)':'([^']+)'", open('404.html', encoding='utf-8').read().split('C={')[1].split('}')[0]))
        if table != {k: f'{v[0]}|{v[1]}' for k, v in C.items()}: fail('404.html', 'city table differs from build_meet_time.py')
    if p in ('blog/', 'meet/time/'):  # W151: the two list pages declare exactly the pages they link to
        seg = 'blog/' if p == 'blog/' else 'meet/time/city/'; m = re.search(r'<script type="application/ld\+json">(.*?)</script>', s)
        it = json.loads(m.group(1))['mainEntity'] if m else {'itemListElement': [], 'numberOfItems': 0}
        said = [x['url'].split('/helpful-studio/')[1] for x in it['itemListElement']]
        body = s.split('<body>')[1]; linked = [p + x for x in re.findall(r'href="((?:city/)?[a-z0-9-]+/)"', body) if (p + x).startswith(seg)]
        if not said or said != linked or it['numberOfItems'] != len(said): fail(p, 'list data does not match the links on the page', len(said), len(linked))
        # W180: a visitor whose city is not among the 33 had no way on from the city list, although its description offers a poll
        if p == 'meet/time/' and not ('City not listed?' in body and 'class="cta" href="../?ref=pair"' in body and re.search(r'href="[^"]*/meet/clock/"', body)): fail(p, 'no way on for a city that is not listed')
        # W182: the guide list was one run of 23 guides: every guide stands under a heading, each jump link has its heading, the poll is one tap away, dark colours like the guides
        if p == 'blog/':
            jump = re.findall(r'<a href="#([a-z]+)"', body); heads = re.findall(r'<h2 id="([a-z]+)"', body)
            if len(heads) < 3 or jump != heads: fail(p, 'jump links and headings differ', jump, heads)
            if not heads or re.search(r'<li>', body.split('<h2 id=')[0]): fail(p, 'a guide stands outside the groups')
            if 'class="cta" href="../meet/?ref=guide"' not in body: fail(p, 'no poll button')
            if 'prefers-color-scheme:dark' not in s: fail(p, 'no dark colours')
        if t.split(' |')[0] in ('Guides', 'City pairs'): fail(p, 'title does not name the subject', t)
    if not p.startswith('meet/time/') or p == 'meet/time/':
        guides += 1
        if len(t) > 65: fail(p, 'title', len(t), t)
        if not 70 <= len(d) <= 160: fail(p, 'description', len(d), d)
        for x in (t, d):
            if x in seen: fail(p, 'same text as', seen[x], x)
            seen[x] = p
        continue
    if len(t) > 65: fail(p, 'title', len(t), t)
    slug = p.split('/')[-2]
    if '/city/' in p:
        hubs += 1
        # W181: site-crawl.py runs LIVE only, so a dead relative link ('../' from a hub = /meet/time/city/, 404) was found only after the deploy.
        dead = [h for h in re.findall(r'href="(\.\./[^"#?]*)', open(p + 'index.html').read()) if not os.path.isfile(os.path.normpath(p + h) + '/index.html')]
        if dead: fail(p, 'dead links', sorted(set(dead)))
        if not t.startswith(C[slug][0]): fail(p, 'title does not start with the city', t)
        continue
    pairs += 1; (na, za, _), (nb, zb, _) = (C[x] for x in slug.split('-and-'))
    if not t.startswith(f'{na} to {nb}: Time Difference'): fail(p, 'title', t)
    if len(d) > 200: fail(p, 'description', len(d), d)
    if d in seen: fail(p, 'same description as', seen[d])
    seen[d] = p
    j, y = gap(za, zb, 1), gap(za, zb, 7); way = lambda g: 'ahead' if g > 0 else 'behind'
    moves = len({(dt.datetime(YEAR, 1, 1, 12, tzinfo=dt.timezone.utc) + dt.timedelta(days=n)).astimezone(ZoneInfo(zb)).utcoffset() - (dt.datetime(YEAR, 1, 1, 12, tzinfo=dt.timezone.utc) + dt.timedelta(days=n)).astimezone(ZoneInfo(za)).utcoffset() for n in range(365)}) > 1
    want = f'{nb} has the same time as {na}' if j == 0 else f'{nb} is {words(j)} {way(j)}{" of" if j > 0 else ""} {na}'
    if j == y: want += ' most of the year.' if moves else ' all year.'  # New York-London is 5 hours, but 4 in the gap weeks
    elif j and y: want += f' in January, {words(y)} in July.'
    else: want += ' in January, ' + ('the same time' if y == 0 else f'{words(y)} {way(y)}') + ' in July.'
    if not d.startswith(want): fail(p, 'description says', d, '| tz data says', want)
    if j and y and (j > 0) != (y > 0): fail(p, 'the gap changes side in July: wording is wrong')
if pairs < 150 or hubs < 30 or guides < 15: fail('too few pages', pairs, hubs, guides)
print(f"{'PASS' if not bad else 'FAIL'} titles: {pairs} pairs, {hubs} hubs, {guides} guides and main pages, {bad} failures"); sys.exit(min(bad, 99))
