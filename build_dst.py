#!/usr/bin/env python3
"""Fill the parts of meet/dst/index.html that work without JavaScript: the example table (computed from tz data) and the FAQ JSON-LD
(taken from the visible FAQ, so the two cannot differ). build.py runs it on every deploy; the table rolls forward by itself."""
import datetime as dt, html, json, re
from zoneinfo import ZoneInfo
PAGE = 'meet/dst/index.html'
PIN = ('New York', 'America/New_York')
OTHERS = (('Los Angeles', 'America/Los_Angeles'), ('London', 'Europe/London'), ('Seoul', 'Asia/Seoul'))
WEEKDAY, HOUR = 2, 9  # Wednesday, 9 AM

def rows(today):
    """[(first meeting date with these times, [local time per city])], next 12 months; a new row only when a time changes."""
    d = today + dt.timedelta(days=(WEEKDAY - today.weekday()) % 7); out = []
    for k in range(53):
        t = dt.datetime.combine(d + dt.timedelta(weeks=k), dt.time(HOUR), ZoneInfo(PIN[1]))
        loc = [f"{x:%a} {x.hour % 12 or 12}:{x:%M} {x:%p}" for x in (t.astimezone(ZoneInfo(z)) for _, z in (PIN, *OTHERS))]
        if not out or loc != out[-1][1]: out.append((t.date(), loc))
    return out

def table(today):
    def cell(v, old): return f"<td>{'<b>' + v + '</b>' if old and v != old else v}</td>"
    r, body = rows(today), ''
    for i, (d, loc) in enumerate(r):
        prev = r[i - 1][1] if i else [None] * len(loc)
        body += f"<tr><th scope=\"row\">{'Now' if not i else f'From {d:%b} {d.day}, {d.year}'}</th>" + ''.join(map(cell, loc, prev)) + '</tr>'
    return '<div class="tw" tabindex="0" role="region" aria-label="Example table"><table><thead><tr><th scope="col">Date</th>' + ''.join(f'<th scope="col">{n}</th>' for n, _ in (PIN, *OTHERS)) + f'</tr></thead><tbody>{body}</tbody></table></div>'

def main(today):
    s = open(PAGE, encoding='utf-8').read()
    qa = re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', s)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': html.unescape(q), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(re.sub('<[^>]+>', '', a))}} for q, a in qa]}
    s = re.sub(r'<!--tbl-->.*?<!--/tbl-->', lambda _: '<!--tbl-->' + table(today) + '<!--/tbl-->', s, flags=re.S)
    s = re.sub(r'<!--ld-->.*?<!--/ld-->', lambda _: '<!--ld--><script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script><!--/ld-->', s, flags=re.S)
    open(PAGE, 'w', encoding='utf-8').write(s)

if __name__ == '__main__': main(dt.datetime.now(dt.timezone.utc).date())
