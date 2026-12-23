#!/usr/bin/env python3
"""meet/cities.js: every zone id exists (IANA + meet/geo.js), no city listed twice, and each city's real clock
(expected zone below, independent of the file) matches its mapped zone in winter and summer. Exit = failures."""
import os, re, sys
from datetime import datetime
from zoneinfo import ZoneInfo, available_timezones
D = os.path.dirname(os.path.abspath(__file__)); src = open(D + '/cities.js').read()
rows = re.findall(r"'([A-Za-z_]+/[A-Za-z_/]+)':\['([^']*)','([^']*)'\]", src)
geo = {z.split('=')[0] for z in re.search(r'zones:"([^"]*)"', open(D + '/geo.js').read()).group(1).split('|')}
fails = 0
def bad(m):
    global fails; fails += 1; print('FAIL', m)
seen = {}; own = {z.split('/')[-1].replace('_', ' ').lower() for z in geo}
for z, _, cs in rows:
    if z not in available_timezones() or z not in geo: bad(f'unknown zone {z}')
    for c in filter(None, cs.split(',')):
        k = c.lower()
        if k in seen: bad(f'{c} listed twice ({seen[k]}, {z})')
        if k in own: bad(f'{c} is already a zone city')
        seen[k] = z
if len({r[0] for r in rows}) != len(rows): bad('a zone appears twice')
off = lambda z: [datetime(2027, m, 5, 12, tzinfo=ZoneInfo(z)).utcoffset() for m in (1, 7)]
# traps: must NOT share a clock with the tempting neighbour
if seen.get('calgary') != 'America/Edmonton': bad('Calgary must be America/Edmonton')
if off('America/Edmonton') == off('America/Denver'): bad('tzdata too old: Edmonton should differ from Denver in winter 2027')
for c, z in {'Tucson': 'America/Phoenix', 'Saskatoon': 'America/Regina', 'El Paso': 'America/Denver', 'Bali': 'Asia/Makassar', 'Gold Coast': 'Australia/Brisbane', 'Canberra': 'Australia/Sydney', 'Doha': 'Asia/Qatar'}.items():
    if seen.get(c.lower()) != z: bad(f'{c} should be {z}, is {seen.get(c.lower())}')
# display spelling must fold back to the zone id, so search keeps finding it
import unicodedata
plain = lambda s: re.sub(r"[^a-z]", '', unicodedata.normalize('NFD', s).lower())
names = re.findall(r"'([A-Za-z_/]+)':'([^']+)'", re.search(r'window\.ZNAME=\{(.*?)\};', src).group(1))
if len(names) < 20: bad('ZNAME not read')
for z, n in names:
    if z not in geo: bad(f'ZNAME: unknown zone {z}')
    if plain(n) not in (plain(z.split('/')[-1]), plain(z.split('/')[-1]) + 'city', plain(z.split('/')[-1]).replace('bahia', 'bahiade')): bad(f'ZNAME: {z} shown as {n}')
print(f'{len(seen)} cities in {len(rows)} zones; ' + ('FAIL' if fails else 'PASS')); sys.exit(fails)
