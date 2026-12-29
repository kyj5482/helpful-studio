#!/usr/bin/env python3
"""W163 /meet/korea-time/: Korean time difference calculator (founder message 12-28 PT: widen the topics, check search).
Every offset comes from Python's tz data at build time and travels in the page (#kd), so an old phone shows the right time too.
Fills the table, the city data and the FAQ JSON-LD (from the visible FAQ). build.py runs it on every deploy."""
import datetime as dt, html, json, re
from zoneinfo import ZoneInfo
PAGE = 'meet/korea-time/index.html'
KST = ZoneInfo('Asia/Seoul')
CITIES = (('로스앤젤레스 (LA)', 'America/Los_Angeles'), ('뉴욕', 'America/New_York'), ('시카고', 'America/Chicago'), ('런던', 'Europe/London'),
  ('파리', 'Europe/Paris'), ('시드니', 'Australia/Sydney'), ('하노이·호찌민', 'Asia/Ho_Chi_Minh'), ('싱가포르', 'Asia/Singapore'),
  ('밴쿠버', 'America/Vancouver'), ('토론토', 'America/Toronto'), ('덴버', 'America/Denver'), ('하와이 (호놀룰루)', 'Pacific/Honolulu'),
  ('베를린', 'Europe/Berlin'), ('두바이', 'Asia/Dubai'), ('인도 (뭄바이·델리)', 'Asia/Kolkata'), ('방콕', 'Asia/Bangkok'),
  ('마닐라', 'Asia/Manila'), ('자카르타', 'Asia/Jakarta'), ('베이징·상하이', 'Asia/Shanghai'), ('도쿄', 'Asia/Tokyo'),
  ('오클랜드', 'Pacific/Auckland'), ('상파울루', 'America/Sao_Paulo'))

def offset(ms_min, z):
    return int(dt.datetime.fromtimestamp(ms_min * 60, ZoneInfo(z)).utcoffset().total_seconds() // 60)

def steps(today, z, days=400):
    """[[UTC minute from which it holds, offset in minutes]], from two days ago on."""
    m = int(dt.datetime.combine(today, dt.time(), dt.timezone.utc).timestamp() // 60) - 2880
    out = [[m, offset(m, z)]]
    for h in range(days * 24):
        n = m + h * 60
        if (o := offset(n, z)) != out[-1][1]: out.append([n, o])
    return out

def hours(diff):
    a = abs(diff); return f'{a // 60}시간' + (f' {a % 60}분' if a % 60 else '')
def words(diff): return '같음' if not diff else hours(diff) + (' 느림' if diff < 0 else ' 빠름')
def clock(m):
    h, mi = divmod(m % 1440, 60); return f"{'밤' if h == 0 else '낮' if h == 12 else '오전' if h < 12 else '오후'} {h % 12 or 12}시" + (f' {mi}분' if mi else '')
def day(m): return '전날 ' if m < 0 else '다음 날 ' if m >= 1440 else ''

def overlap(diff):
    """Korean clock times when it is 9-18 in Seoul and 9-18 there."""
    got = [m for m in range(540, 1080, 15) if 540 <= (m + diff) % 1440 < 1080]
    if not got: return '없음'
    if got[-1] - got[0] != (len(got) - 1) * 15: raise SystemExit(f'overlap in two parts: {diff}')
    end = got[-1] + 15
    return f'{clock(got[0])}~{clock(end)}'

def table(today):
    body = ''
    for name, z in CITIES:
        st = steps(today, z, 366); now = st[0][1]
        for n, o in st:
            if n * 60 <= dt.datetime.combine(today, dt.time(12), dt.timezone.utc).timestamp(): now = o
        other = next((o for _, o in st if o != now), None)
        nxt = next((n for n, o in st if o != now and n * 60 > dt.datetime.combine(today, dt.time(12), dt.timezone.utc).timestamp()), None)
        def cell(o):
            d = o - 540; m = 540 + d
            return words(d), day(m) + clock(m), overlap(d)
        a = cell(now)
        body += f'<tr><th scope="row">{name}</th><td>{a[0]}</td><td>{a[1]}</td><td>{a[2]}</td>'
        if other is None: body += '<td>1년 내내 같아요</td></tr>'
        else:
            when = dt.datetime.fromtimestamp(nxt * 60, KST); b = cell(other)
            body += f'<td><b>{b[0]}</b> ({when.year}년 {when.month}월 {when.day}일부터)<br>겹치는 시간: {b[2]}</td></tr>'
    return ('<div class="tw" tabindex="0" role="region" aria-label="도시별 시차 표"><table><thead><tr><th scope="col">도시</th><th scope="col">한국보다</th>'
      '<th scope="col">한국이 오전 9시일 때</th><th scope="col">겹치는 근무 시간<br>(한국 시간)</th><th scope="col">다음에 바뀌면</th></tr></thead><tbody>' + body + '</tbody></table></div>')

def main(today):
    s = open(PAGE, encoding='utf-8').read()
    put = lambda tag, new: re.sub(rf'<!--{tag}-->.*?<!--/{tag}-->', lambda _: f'<!--{tag}-->{new}<!--/{tag}-->', s, flags=re.S)
    s = put('tbl', table(today))
    s = put('asof', f'{today.year}년 {today.month}월 {today.day}일 기준')
    s = put('kd', '<script type="application/json" id="kd">' + json.dumps([[n, z, steps(today, z)] for n, z in CITIES], ensure_ascii=False, separators=(',', ':')) + '</script>')
    qa = re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', s)
    s = put('ld', '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': 'ko', 'mainEntity': [
      {'@type': 'Question', 'name': html.unescape(q), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(re.sub('<[^>]+>', '', a))}} for q, a in qa]}, ensure_ascii=False) + '</script>')
    open(PAGE, 'w', encoding='utf-8').write(s)

if __name__ == '__main__': main(dt.datetime.now(dt.timezone.utc).date())
