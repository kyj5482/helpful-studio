#!/usr/bin/env python3
"""W111 guard: hours and gaps written in guide SENTENCES (guidetables.test.py covers only tables) equal the real time zone rules.
Usage: python3 meet/guidetext.test.py   (reads the repo, no network)
Each claim quotes the guide. A quote that is no longer in the guide FAILS: update the claim together with the sentence.
A new sentence with converted hours needs a line here; this test cannot find sentences nobody listed."""
import sys, datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo
R = Path(__file__).resolve().parent.parent / 'hq/marketing/blog'
Z = {k: ZoneInfo(v) for k, v in dict(HNL='Pacific/Honolulu', LA='America/Los_Angeles', CHI='America/Chicago', NY='America/New_York', SP='America/Sao_Paulo', LON='Europe/London', BER='Europe/Berlin',
 CAI='Africa/Cairo', ACC='Africa/Accra', LOS='Africa/Lagos', JNB='Africa/Johannesburg', NBO='Africa/Nairobi', DXB='Asia/Dubai', RUH='Asia/Riyadh', BOM='Asia/Kolkata', SIN='Asia/Singapore', PER='Australia/Perth',
 SEL='Asia/Seoul', TYO='Asia/Tokyo', SYD='Australia/Sydney', AKL='Pacific/Auckland').items()}
W, S, G, G2, C = (2027, 1, 12), (2027, 7, 13), (2027, 3, 16), (2027, 11, 2), (2027, 4, 13)  # winter, summer, US-Europe gap weeks, Cairo's five weeks
# (guide number, quote, [(date, 'CITY hour CITY hour …')]) : 24-hour local times, +1 / -1 = next / previous day
T = [(24, 'they share one, 9 to 10 AM in Los Angeles', [(d, x) for d in (W, S) for x in ('LA 9 LON 17', 'LA 10 LON 18')]),
 (24, '9 to 10 AM in Los Angeles is 5 to 6 PM in London', [(d, x) for d in (W, S) for x in ('LA 9 LON 17', 'LA 10 LON 18')]),
 (24, 'when only one side has changed its clocks, there is one hour more', [(d, x) for d in (G, G2) for x in ('LA 9 LON 16', 'LA 11 LON 18')]),
 (25, 'share two hours (8 to 10 AM in Los Angeles)', [(d, x) for d in (W, S) for x in ('LA 8 LON 16', 'LA 10 LON 18')]),
 (25, 'one week 8:00 AM New York (10:00 PM in Tokyo in winter, 9:00 PM in summer)', [(W, 'NY 8 TYO 22'), (S, 'NY 8 TYO 21')]),
 (25, 'the next week 8:00 AM Tokyo (6:00 PM the day before in New York in winter, 7:00 PM in summer)', [(W, 'TYO 8 NY 18-1'), (S, 'TYO 8 NY 19-1')]),
 (26, '16:30 London, 8:30 AM San Francisco in winter), and in summer the same trick works at 16:30 London, 8:30 AM San Francisco', [(d, 'LON 16:30 LA 8:30') for d in (W, S)]),
 (26, 'from 4:00 PM to 5:00 PM in San Francisco, which is 9:00 AM to 10:00 AM the next day in Tokyo', [(W, 'LA 16 TYO 9+1'), (W, 'LA 17 TYO 10+1')]),
 (17, "with the 9 March offset, London's hour is wrong on 16 March and Seoul's is wrong on both later dates", [((2027, 3, 9), 'NY 8 LON 13 SEL 22'), ((2027, 3, 16), 'NY 8 LON 12 SEL 21'), ((2027, 3, 30), 'NY 8 LON 13 SEL 21')]),
 (22, 'A 9 AM Honolulu call is 11 AM in Los Angeles in winter but noon in summer', [(W, 'HNL 9 LA 11'), (S, 'HNL 9 LA 12')]),
 (16, '9 AM in Los Angeles is 12 PM in New York and 5 PM in London', [(d, 'LA 9 NY 12 LON 17') for d in (W, S)]),
 (27, 'A Tuesday 9:00 AM meeting in Tokyo is Monday 4:00 PM in Los Angeles (winter)', [(W, 'TYO 9 LA 16-1')]),
 (29, '9:00 AM in London is 2:30 PM in Mumbai in winter', [(W, 'LON 9 BOM 14:30')]),
 (30, '8-9 AM São Paulo is 8-9 PM Tokyo the same day, and 8-9 PM São Paulo is 8-9 AM Tokyo the next day', [(d, x) for d in (W, S) for x in ('SP 8 TYO 20', 'SP 20 TYO 8+1')]),
 (30, 'In winter a 6 PM New York slot is 8 AM in Tokyo, comfortable for both, while a 9 AM New York slot is 11 PM in Tokyo', [(W, 'NY 18 TYO 8+1'), (W, 'NY 9 TYO 23')]),
 (30, 'New York at 8 to 10:30 AM in winter is 6:30 to 9 PM in Mumbai, and 8 to 11:30 AM in summer is 5:30 to 9 PM', [(W, 'NY 8 BOM 18:30'), (W, 'NY 10:30 BOM 21'), (S, 'NY 8 BOM 17:30'), (S, 'NY 11:30 BOM 21')]),
 (32, 'In the gap weeks 9 to 10 AM in Los Angeles is 5 to 6 PM in Berlin', [(d, x) for d in (G, G2) for x in ('LA 9 BER 17', 'LA 10 BER 18')]),
 (32, 'Chicago joins at 10 AM Eastern', [(d, 'NY 10 CHI 9') for d in (W, S)]),
 (35, 'one at 10 AM in Tokyo moves from 11 AM to noon, into Sydney\'s lunch hour', [(S, 'TYO 10 SYD 11'), (W, 'TYO 10 SYD 12')]),
 (35, '9 to 10 AM Tokyo (10 to 11 AM in Sydney from April to September, 11 AM to noon from October to March)', [(S, 'TYO 9 SYD 10'), (S, 'TYO 10 SYD 11'), (W, 'TYO 9 SYD 11'), (W, 'TYO 10 SYD 12')]),
 (35, 'from 1 PM Tokyo (2 or 3 PM in Sydney)', [(S, 'TYO 13 SYD 14'), (W, 'TYO 13 SYD 15')]),
 (35, '4 PM in Los Angeles is 9 AM the next day in Tokyo and 11 AM in Sydney in January', [(W, 'LA 16 TYO 9+1 SYD 11+1')]),
 (35, '1 to 3 PM in Singapore, which is 3 to 5 PM in Sydney from April to September and 4 to 6 PM from October to March', [(S, 'SIN 13 SYD 15'), (S, 'SIN 15 SYD 17'), (W, 'SIN 13 SYD 16'), (W, 'SIN 15 SYD 18')]),
 (31, '9 AM London is 6 PM Tokyo in winter; 11 AM London is 8 PM', [(W, 'LON 9 TYO 18'), (W, 'LON 11 TYO 20')]),
 (31, 'a standing 9 AM London call is 5 PM in Tokyo in summer but 6 PM in winter', [(S, 'LON 9 TYO 17'), (W, 'LON 9 TYO 18')]),
 (32, '9 AM Berlin = 3 AM New York, midnight Los Angeles', [(d, 'BER 9 NY 3 LA 0') for d in (W, S)]),
 (32, 'A single 8 AM Los Angeles call (5 PM Berlin)', [(d, 'LA 8 BER 17') for d in (W, S)]),
 (32, '9 AM to 12 PM Chicago, which is 3 PM to 6 PM London', [(d, x) for d in (W, S) for x in ('CHI 9 LON 15', 'CHI 12 LON 18')]),
 (32, '3 PM in Berlin, Paris, Madrid, Rome and Amsterdam for most of the year, and 2 PM during the March and October gap weeks', [(W, 'NY 9 BER 15'), (S, 'NY 9 BER 15'), (G, 'NY 9 BER 14'), (G2, 'NY 9 BER 14')]),
 (33, '"Tue 2 PM Los Angeles / Wed 9 AM Sydney" in January', [(W, 'LA 14 SYD 9+1')]),
 (33, 'From Los Angeles, 2 PM to 6 PM matches 9 AM to 1 PM in Sydney from November to March', [(W, 'LA 14 SYD 9+1'), (W, 'LA 18 SYD 13+1')]),
 (33, 'therefore means 6 to 8 PM in New York, which is 8 to 10 AM in Sydney', [(S, 'NY 18 SYD 8+1'), (S, 'NY 20 SYD 10+1')]),
 (33, 'the nearest option is 6 PM New York, which is 8 AM in Sydney', [(S, 'NY 18 SYD 8+1')]),
 (33, 'from November to March (7 PM New York = 8 AM Perth)', [(W, 'NY 19 PER 8+1')]),
 (34, '7 PM in London is 8 AM the next morning in Auckland', [(W, 'LON 19 AKL 8+1')]),
 (34, '8 AM London = 7 PM Auckland, same day', [(S, 'LON 8 AKL 19')]),
 (34, 'London 9 to 11 AM is 4 to 6 PM in Perth', [(S, 'LON 9 PER 16'), (S, 'LON 11 PER 18')]),
 (35, '9 to 10:30 AM in Mumbai is 4:30 to 6 PM in Auckland; from April to September, 9 to 11:30 AM in Mumbai is 3:30 to 6 PM in Auckland', [(W, 'BOM 9 AKL 16:30'), (W, 'BOM 10:30 AKL 18'), (S, 'BOM 9 AKL 15:30'), (S, 'BOM 11:30 AKL 18')]),
 (35, 'Tokyo noon is 2 PM in Sydney from October to March and 1 PM from April to September', [(W, 'TYO 12 SYD 14'), (S, 'TYO 12 SYD 13')]),
 (36, 'call at 10 AM London is noon in Cairo most of the year but 11 AM in those five weeks', [(W, 'LON 10 CAI 12'), (S, 'LON 10 CAI 12'), (C, 'LON 10 CAI 11')]),
 (36, '9 to 10 AM in New York is 5 to 6 PM in Dubai', [(S, 'NY 9 DXB 17')]),
 (36, '3 PM in Riyadh is noon in London and 7 AM in New York, and 3 PM in Dubai is 11 AM in London and 6 AM in New York', [(d, x) for d in ((2027, 2, 8), (2027, 3, 9)) for x in ('RUH 15 LON 12 NY 7', 'DXB 15 LON 11 NY 6')]),
 (36, '(10 AM to noon London), which is between noon and 4 PM in the Gulf', [(S, 'LON 10 RUH 12'), (W, 'LON 12 DXB 16')]),
 (37, 'for those weeks the window grows to two hours: 9 to 11 AM in San Francisco, which is 4 to 6 PM in London', [(d, x) for d in (G, G2) for x in ('LA 9 LON 16', 'LA 11 LON 18')]),
 (37, 'alternate 6:30 AM New York / 7:30 PM Singapore with 8 AM New York / 9 PM Singapore (London is 11:30 AM or 1 PM', [(W, 'NY 6:30 LON 11:30 SIN 19:30'), (W, 'NY 8 LON 13 SIN 21')]),
 (37, '9 AM in San Francisco is 4 PM in London and 10 AM works too', [(d, x) for d in (G, G2) for x in ('LA 9 LON 16', 'LA 10 LON 17')]),
 (38, 'is 10 AM in Accra, noon in Johannesburg and 1 PM in Nairobi every week of the year', [(d, 'LOS 11 ACC 10 JNB 12 NBO 13') for d in (W, S)]),
 (38, '8 AM in Los Angeles is 4 PM in Lagos in summer and 5 PM in winter', [(S, 'LA 8 LOS 16'), (W, 'LA 8 LOS 17')]),
 (38, '9 AM still works for Accra all year (4 PM in summer, 5 PM in winter). In Johannesburg and Nairobi that is 6 PM or later', [(S, 'LA 9 ACC 16 JNB 18 NBO 19'), (W, 'LA 9 ACC 17 JNB 19 NBO 20')])]
# (guide, quote, [(date, city, city, hours the second is ahead)])
A = [(21, 'In 2027 Sydney is 19 hours ahead of Los Angeles (Jan 1 to Mar 13 and from Nov 7), 18 hours (Mar 14 to Apr 3 and Oct 3 to Nov 6) and 17 hours (Apr 4 to Oct 2)',
  [((2027, *d), 'LA', 'SYD', h) for h, l in ((19, [(1, 1), (3, 13), (11, 7), (12, 31)]), (18, [(3, 14), (4, 3), (10, 3), (11, 6)]), (17, [(4, 4), (10, 2)])) for d in l]),
 (21, '11 hours (Jan 1 to Mar 27 and from Oct 31), 10 hours (Mar 28 to Apr 3 and Oct 3 to Oct 30) and 9 hours (Apr 4 to Oct 2)',
  [((2027, *d), 'LON', 'SYD', h) for h, l in ((11, [(1, 1), (3, 27), (10, 31), (12, 31)]), (10, [(3, 28), (4, 3), (10, 3), (10, 30)]), (9, [(4, 4), (10, 2)])) for d in l]),
 (21, 'So New York is 4 hours from London from Mar 12 to Mar 25 and from Oct 29 to Nov 4, 2028', [((2028, *d), 'NY', 'LON', h) for d, h in (((3, 11), 5), ((3, 12), 4), ((3, 25), 4), ((3, 26), 5), ((10, 28), 5), ((10, 29), 4), ((11, 4), 4), ((11, 5), 5))]),
 (21, 'Seoul is 17 hours ahead in winter and 16 hours ahead in summer', [(W, 'LA', 'SEL', 17), (S, 'LA', 'SEL', 16)]),
 (29, 'India is ahead of the US mainland by 9.5-13.5 hours', [(S, 'NY', 'BOM', 9.5), (W, 'LA', 'BOM', 13.5)]),
 (22, '2 hours behind Los Angeles and 5 hours behind New York from November to mid-March, and 3 hours behind Los Angeles and 6 hours behind New York', [(W, 'HNL', 'LA', 2), (W, 'HNL', 'NY', 5), (S, 'HNL', 'LA', 3), (S, 'HNL', 'NY', 6)]),
 (37, '(9 hours ahead of London instead of 11, and 14 ahead of New York instead of 16)', [(S, 'LON', 'SYD', 9), (W, 'LON', 'SYD', 11), (S, 'NY', 'SYD', 14), (W, 'NY', 'SYD', 16)]),
 (37, 'New York and Singapore are 12 or 13', [(S, 'NY', 'SIN', 12), (W, 'NY', 'SIN', 13)]),
 (37, 'Los Angeles and Sydney (17 to 19 hours) share two to four', [(S, 'LA', 'SYD', 17), (W, 'LA', 'SYD', 19)])]
bad = n = 0
def ck(at, want, got):
    global bad, n; n += 1
    if want != got: bad += 1; print(f'FAIL  {at}: guide says {got}, real {want}')
def text(g): return next(R.glob(f'{g}-*.md')).read_text().replace('**', '')
for g, q, _ in T + A: ck(f'guide {g}: quote "{q[:60]}…" is in the guide', True, q in text(g))
for g, q, L in T:
    for d, s in L:
        p = s.split(); h = lambda v: [int(x) for x in (v.split(':') + ['0'])[:2]]
        t = dt.datetime(*d, *h(p[1]), tzinfo=Z[p[0]])
        for c, v in zip(p[2::2], p[3::2]):
            v, off = (v[:-2], int(v[-2:])) if len(v) > 2 and v[-2] in '+-' else (v, 0); x = t.astimezone(Z[c])
            ck(f'guide {g} "{q[:60]}…" {d} {c}', (x.hour, x.minute, (x.date() - t.date()).days), (*h(v), off))
off = lambda c, d: dt.datetime(*d, 12, tzinfo=dt.timezone.utc).astimezone(Z[c]).utcoffset().total_seconds() / 3600
for g, q, L in A:
    for d, a, b, v in L: ck(f'guide {g} "{q[:60]}…" {d} {a}→{b}', off(b, d) - off(a, d), v)
# W133: sentences without a converted hour (guides 28, 33, 34, 36, 38): shared hours, ranges of gaps, who changes clocks and when
Z.update({k: ZoneInfo(v) for k, v in dict(TLV='Asia/Jerusalem', ZRH='Europe/Zurich', OSL='Europe/Oslo', BEG='Europe/Belgrade', KYI='Europe/Kyiv', MOW='Europe/Moscow', MSQ='Europe/Minsk',
 IST='Europe/Istanbul', REK='Atlantic/Reykjavik', SCL='America/Santiago', ATH='Europe/Athens').items()})
YEAR = [(dt.date(2027, 1, 1) + dt.timedelta(i)).timetuple()[:3] for i in range(365)]
def sh(a, b, d, lo=9, hi=18):
    g = off(b, d) - off(a, d); return max(0, *(min(hi, hi - g + k) - max(lo, lo - g + k) for k in (-24, 0, 24)))
def quote(g, q): ck(f'guide {g}: quote "{q[:60]}…" is in the guide', True, q in text(g))
# (guide, quote, city, other cities, window, {shared hours that occur in 2027})
for g, q, a, bs, win, want in [
 (38, 'Accra shares two in summer and one in winter', 'LA', ['ACC'], (9, 18), {1, 2}), (38, 'Lagos one in summer', 'LA', ['LOS'], (9, 18), {0, 1}),
 (38, 'and only with West Africa', 'LA', ['JNB', 'NBO', 'CAI'], (9, 18), {0}), (38, 'New York gets 1 to 5 hours', 'NY', ['ACC', 'LOS', 'JNB', 'NBO'], (9, 18), {1, 2, 3, 4, 5}),
 (38, '6 to 9 shared office hours a day', 'LON', ['ACC', 'LOS', 'JNB', 'NBO'], (9, 18), {6, 7, 8, 9}), (36, 'Los Angeles gets none', 'LA', ['DXB', 'RUH', 'TLV', 'CAI', 'IST'], (9, 18), {0}),
 (33, 'New York ↔ Perth has a single stretched hour', 'NY', ['PER'], (8, 20), {0, 1}), (33, 'it shares 6 office hours with Sydney', 'HNL', ['SYD'], (9, 18), {5, 6}),
 (34, 'London and Sydney never share a single hour inside 9 AM to 6 PM', 'LON', ['SYD'], (9, 18), {0})]:
    quote(g, q); ck(f'guide {g} "{q}" shared hours', {sh(a, b, d, *win) for b in bs for d in YEAR}, want)
q = 'the Gulf is 2 to 4 hours ahead of London and 7 to 9 hours ahead of New York'; quote(36, q)
for c, want in (('LON', {2, 3, 4}), ('NY', {7, 8, 9})): ck(f'guide 36 Gulf, {c}', {off(b, d) - off(c, d) for b in ('DXB', 'RUH') for d in YEAR}, want)
q = 'from early October to early April and 5 hours the rest of the year'; quote(33, q)
ck('guide 33 Honolulu–Sydney 5-hour days', [(4, 4), (10, 2)], (lambda L: [L[0][1:], L[-1][1:]])([d for d in YEAR if sh('HNL', 'SYD', d) == 5]))
# W138: the same for guides 30, 31, 32, 35 (winter and summer; guide 30 counts 8 AM to 9 PM)
for g, q, aa, bs, win, want in [
 (30, 'New York and Tokyo have only two to three hours', ['NY'], ['TYO', 'SEL'], (8, 21), {2, 3}), (30, 'share a morning-evening window of 2.5 to 3.5 hours', ['NY'], ['BOM'], (8, 21), {2.5, 3.5}),
 (31, 'With Dubai and Mumbai that is easy (3.5 to 7 shared office hours)', ['LON', 'BER'], ['DXB', 'BOM'], (9, 18), {3.5, 4.5, 5, 5.5, 6, 7}),
 (31, 'which leaves six to seven shared office hours', ['BER'], ['DXB'], (9, 18), {6, 7}), (31, 'From London it is five to six', ['LON'], ['DXB'], (9, 18), {5, 6}),
 (31, 'four to nine shared office hours with East Asia', ['TYO', 'SEL', 'SIN'], ['SYD', 'AKL', 'PER'], (9, 18), {4, 5, 6, 7, 8, 9}),
 (32, 'the two hours New York shares with London, Berlin and Athens alike', ['NY'], ['ATH'], (9, 18), {2})]:
    quote(g, q); ck(f'guide {g} "{q}" shared hours', {sh(a, b, d, *win) for a in aa for b in bs for d in (W, S)}, want)
q = 'Stretching adds three hours to every pair'; quote(35, q)
ck(f'guide 35 "{q}"', {sh(a, b, d, 8, 20) - sh(a, b, d) for a in ('TYO', 'SIN', 'BOM') for b in ('SYD', 'AKL', 'PER') for d in (W, S)}, {3})
quote(32, 'three or four "gap weeks" a year'); quote(32, 'two or three weeks in March (two in 2027) and one week around the start of November')
def gapdays(y): # days on which New York–London is not 5 hours, before and after July
    L = [d for d in ((dt.date(y, 1, 1) + dt.timedelta(i)).timetuple()[:3] for i in range(365)) if off('LON', d) - off('NY', d) != 5]
    return sum(d[1] < 7 for d in L), sum(d[1] > 7 for d in L)
ck('guide 32 gap weeks 2027', gapdays(2027), (14, 7)); ck('guide 32 gap weeks 2026-2036', {gapdays(y) for y in range(2026, 2037)}, {(14, 7), (21, 7)})
def moves(c): return [d[1:] for p, d in zip(YEAR, YEAR[1:]) if off(c, p) != off(c, d)]
quote(28, 'The EU members, the UK, Switzerland, Norway, Serbia and Ukraine follow'); quote(28, 'Russia, Belarus, Turkey and Iceland do not change at all'); quote(28, 'such as Australia, New Zealand and Chile')
for c in 'LON BER ZRH OSL BEG KYI'.split(): ck(f'guide 28 {c} changes on the EU dates', moves(c), [(3, 28), (10, 31)])
for c in 'MOW MSQ IST REK'.split(): ck(f'guide 28 {c} never changes', moves(c), [])
for c in 'SYD AKL SCL'.split(): ck(f'guide 28 {c} changes in the opposite season', [m[0] in x for m, x in zip(moves(c), ((4,), (9, 10)))], [True, True])
# W170: guide 30 weekdays. Walk a real week in winter and summer over every shared 15 minutes (8 AM to 9 PM on both sides, Monday to Friday on both sides)
for q in ('from Monday to Thursday in the Americas, which is Tuesday to Friday in Asia: a Friday evening slot is already Saturday there', 'Sunday evening in the Americas is Monday morning in Asia',
          'Morning slots that fall on the same date on both sides, such as New York with Mumbai or São Paulo with Singapore, work from Monday to Friday'): quote(30, q)
ck('guide 30: Friday 6 PM New York is Saturday 8 AM Tokyo in winter', (5, 8), (lambda x: (x.weekday(), x.hour))(dt.datetime(2027, 1, 15, 18, tzinfo=Z['NY']).astimezone(Z['TYO'])))
for a in ('NY', 'LA', 'SP'):
    for b in ('TYO', 'SEL', 'SIN', 'BOM'):
        late, same = set(), set()
        for d in (W, S):
            for i in range(7 * 96):
                t = dt.datetime(*d, tzinfo=dt.timezone.utc) + dt.timedelta(minutes=15 * i); x, y = t.astimezone(Z[a]), t.astimezone(Z[b])
                if 8 <= x.hour < 21 and 8 <= y.hour < 21 and x.weekday() < 5 and y.weekday() < 5:
                    if x.date() == y.date(): same.add(x.weekday()); ck(f'guide 30 {a}-{b}: a same-date slot is a morning in the Americas', True, x.hour <= 12)
                    else: late.add((x.weekday(), y.weekday())); ck(f'guide 30 {a}-{b}: a two-date slot is an afternoon or evening', True, x.hour >= 15)
        ck(f'guide 30 {a}-{b}: slots on two dates', True, late in (set(), {(i, i + 1) for i in range(4)})); ck(f'guide 30 {a}-{b}: slots on the same date', True, same in (set(), {0, 1, 2, 3, 4}))
        if a + b in ('NYBOM', 'SPSIN'): ck(f'guide 30 {a}-{b}: same-date slots exist', 5, len(same))
        if b == 'TYO': ck(f'guide 30 {a}-{b}: evening slots exist', 4, len(late))
q = 'That evening works from Monday to Wednesday for Riyadh, because Thursday evening in Los Angeles is already Friday there, a weekend day; for Dubai it works from Monday to Thursday'; quote(36, q)
for c, last, rest in (('RUH', 2, (4, 5)), ('DXB', 3, (5, 6))):
    for d in (W, S): # Tuesday; 9 PM in Los Angeles, Monday to Friday of that week
        t = [dt.datetime(*d, 21, tzinfo=Z['LA']) + dt.timedelta(i) for i in range(-1, 4)]
        ck(f'guide 36 {c} {d}: evenings that work', list(range(last + 1)), [x.weekday() for x in t if x.astimezone(Z[c]).weekday() not in rest])
# W173: guides 23, 25, 26, 27: gap weeks and the weekdays that work, walked over a real week in winter and summer
quote(23, 'is 4 hours instead of the usual 5 for two or three weeks in March and one week around the start of November') # = gapdays() above
for g, q in ((25, 'around the changes in March, late October and early November'), (26, 'changes in March, late October and early November')): quote(g, q)
ck('guides 25 + 26: months in which the US or the UK changes clocks', {3, 10, 11}, {m[0] for c in ('LA', 'LON') for m in moves(c)})
def days(a, b, d, lo, hi): # weekdays in a on which both cities are inside lo to hi, Monday to Friday, at the same moment
    L = [dt.datetime(*d, tzinfo=dt.timezone.utc) + dt.timedelta(minutes=30 * i) for i in range(7 * 48)]
    return {(x.weekday(), y.weekday()) for x, y in ((t.astimezone(Z[a]), t.astimezone(Z[b])) for t in L) if lo <= x.hour < hi and lo <= y.hour < hi and x.weekday() < 5 and y.weekday() < 5}
NEXT = {(i, i + 1) for i in range(4)}
quote(26, 'with strict 9 to 5 days there is no shared hour for most of the year, and one hour in the weeks in March and around the start of November')
ck('guide 26 London to San Francisco, shared 9 to 5 hours', [0, 0, 1, 1], [sh('LON', 'LA', d, 9, 17) for d in (W, S, G, G2)])
quote(26, 'the San Francisco to Tokyo handoff works live from Monday to Thursday only'); quote(26, 'The winter hour works from Monday to Thursday in San Francisco'); quote(26, '(1 h, late afternoon in San Francisco)')
ck('guide 26 San Francisco to Tokyo weekdays', NEXT, days('LA', 'TYO', W, 9, 17))
quote(27, 'It works from Monday to Thursday in the Americas, which is Tuesday to Friday in Asia-Pacific')
for a in ('LA', 'NY'):
    for b in ('TYO', 'SYD', 'AKL'):
        for d in (W, S): ck(f'guide 27 {a}-{b} {d}: afternoon weekdays', NEXT, {x for x in days(a, b, d, 8, 21) if x[0] != x[1]})
q = 'Monday morning in Tokyo is still Sunday afternoon in Los Angeles, and Friday afternoon in Los Angeles is already Saturday morning in Tokyo'; quote(27, q)
at = lambda a, d, h, b: (lambda x: (x.weekday(), x.hour))(dt.datetime(*d, h, tzinfo=Z[a]).astimezone(Z[b]))
ck('guide 27 Monday 9 AM Tokyo', [(6, 16), (6, 17)], [at('TYO', d, 9, 'LA') for d in ((2027, 1, 11), (2027, 7, 12))]); ck('guide 27 Friday 4 PM Los Angeles', [(5, 9), (5, 8)], [at('LA', d, 16, 'TYO') for d in ((2027, 1, 15), (2027, 7, 16))])
quote(25, 'Do not put the Tokyo morning call on a Monday: it is still Sunday evening in New York'); ck('guide 25 Monday 8 AM Tokyo', [(6, 18), (6, 19)], [at('TYO', d, 8, 'NY') for d in ((2027, 1, 11), (2027, 7, 12))])
quote(25, 'Pick a Tuesday, Wednesday or Thursday (UTC date).'); quote(25, '00:00 UTC on a Monday is still Sunday afternoon in Los Angeles, and 16:00 UTC on a Friday is already Saturday in Tokyo')
ck('guide 25 UTC days on which all three slots are weekdays everywhere', [1, 2, 3], [k for k in range(7) if all((dt.datetime(2027, 1, 11 + k, h, tzinfo=dt.timezone.utc)).astimezone(Z[c]).weekday() < 5 for h in (0, 8, 16) for c in ('LA', 'LON', 'TYO'))])
# W174: guides 16, 19, 24
quote(16, 'the overlap of 9-to-6 days is one hour for most of the year'); quote(16, 'In the weeks when only the US or only the UK has changed its clocks, it is two hours')
ck('guide 16 Los Angeles, New York and London, shared 9 to 6 hours', [1, 1, 2, 2], [sh('LA', 'LON', d) for d in (W, S, G, G2)])
for d in (W, S, G, G2): # New York sits between the two: every hour LA and London share is an office hour there too
    ck(f'guide 16 {d}: New York is inside 9 to 6', True, all(9 <= dt.datetime(*d, h, tzinfo=Z['LA']).astimezone(Z['NY']).hour < 18 for h in ((9,) if d in (W, S) else (9, 10))))
quote(16, 'From 8 AM in California it is already the next day in Tokyo, so a Friday call in California is on a Saturday there')
ck('guide 16 Friday 8 AM and 11 PM in Los Angeles', {5}, {at('LA', d, h, 'TYO')[0] for d in ((2027, 1, 15), (2027, 7, 16)) for h in (8, 23)})
def gapsh(g, lo, hi): return sum(lo * 4 <= (q + round(g * 4)) % 96 < hi * 4 for q in range(lo * 4, hi * 4)) / 4 # shared hours of two cities g hours apart
quote(19, 'Any two cities have at least that much on the clock, but from 11 hours apart it is only about 2 hours, early for one side and late for the other')
ck('guide 19: fewest shared hours from 8 AM to 9 PM', 2, min(gapsh(q / 4, 8, 21) for q in range(96))); ck('guide 19: 11 to 13 hours apart', {2}, {gapsh(q / 4, 8, 21) for q in range(44, 53)})
quote(19, 'cities 8 hours apart share one hour and cities 9 to 15 hours apart share none'); ck('guide 19: 9 to 6, 8 h then 9 to 15 h apart', (1, {0}), (gapsh(8, 9, 18), {gapsh(q / 4, 9, 18) for q in range(36, 61)}))
quote(19, 'With three or more cities even the wider window can be empty')
ck('guide 19: Los Angeles, London and Tokyo from 8 AM to 9 PM', 0, sum(all(8 <= t.astimezone(Z[c]).hour < 21 for c in ('LA', 'LON', 'TYO')) for t in (dt.datetime(*W, h, tzinfo=dt.timezone.utc) for h in range(24))))
quote(19, 'Clock changes move the gap between New York and Tokyo twice a year, and the gap between New York and London four times')
for c, k in (('TYO', 2), ('LON', 4)): ck(f'guide 19: gap changes New York to {c}', k, sum((off('NY', p) - off(c, p)) != (off('NY', d) - off(c, d)) for p, d in zip(YEAR, YEAR[1:])))
quote(24, 'For a 25-minute call choose 30 minutes and end five minutes early'); ck('guide 24: the length stepper moves in 15 minutes', True, "mk('+', 15, 'Longer by 15 minutes')" in (R.parent.parent.parent / 'meet/app.js').read_text())
# W177: guides 21, 22, 29, 37
Z.update({k: ZoneInfo(v) for k, v in dict(HAL='America/Halifax', PHX='America/Phoenix', DEN='America/Denver', CMB='Asia/Colombo', MQS='Pacific/Marquesas', CORAL='America/Coral_Harbour', IQ='America/Iqaluit', RI='America/Rankin_Inlet', CB='America/Cambridge_Bay', KTM='Asia/Kathmandu', ADL='Australia/Adelaide', MEL='Australia/Melbourne', PEK='Asia/Shanghai', MEX='America/Mexico_City').items()})
quote(21, 'In the US and most of eastern Canada it starts Sunday Mar 14 and ends Sunday Nov 7, 2027. In the UK and EU it starts Sunday Mar 28 and ends Sunday Oct 31, 2027')
quote(21, 'In 2027 the US changes on March 14 and November 7, the UK and EU on March 28 and October 31'); quote(21, 'for two or three weeks in March and one week around the start of November the gap between New York and London')
for c, w in (('NY', [(3, 14), (11, 7)]), ('HAL', [(3, 14), (11, 7)]), ('LON', [(3, 28), (10, 31)]), ('BER', [(3, 28), (10, 31)])): ck(f'guide 21: 2027 changes in {c}', w, [tuple(m) for m in moves(c)])
quote(21, 'New York is therefore 4 hours from London from Mar 14 to Mar 27 and from Oct 31 to Nov 6, 2027, and 5 hours the rest of the year')
ck('guide 21: 2027 days with 4 hours', [(3, d) for d in range(14, 28)] + [(10, 31)] + [(11, d) for d in range(1, 7)], [d[1:] for d in YEAR if off('LON', d) - off('NY', d) != off('LON', W) - off('NY', W)])
quote(21, 'India, China, Japan and most of the rest of Asia, most of Africa and most of Mexico do not change at all'); ck('guide 21: no change', [], [m for c in ('BOM', 'PEK', 'TYO', 'MEX') for m in moves(c)])
quote(21, 'the first week of April (Sydney, New Zealand), the end of September (New Zealand), the first week of October (Sydney)')
ck('guide 21: Sydney and New Zealand', [[(4, 4), (10, 3)], [(4, 4), (9, 26)]], [[tuple(m) for m in moves(c)] for c in ('SYD', 'AKL')])
quote(22, 'most of Arizona does not follow MT in summer'); ck('guide 22: Phoenix and Denver, winter and summer', [True, False], [off('PHX', d) == off('DEN', d) for d in (W, S)])
quote(22, 'Almost all of Nunavut still switches (Coral Harbour stays on UTC−5 all year)'); ck('guide 22: changes in Nunavut', [0, 2, 2, 2], [len(moves(c)) for c in ('CORAL', 'IQ', 'RI', 'CB')])
ck('guide 22: Coral Harbour is UTC-5', off('NY', W), off('CORAL', W))
quote(29, 'South Australia UTC+9:30 (UTC+10:30 in its summer)'); ck('guide 29: "southern Australia" would include Melbourne', False, 'southern Australia' in text(29) or off('ADL', S) == off('MEL', S))
quote(29, 'Sri Lanka (UTC+5:30, the same as India)'); ck('guide 29: Sri Lanka', [off('BOM', d) for d in (W, S)], [off('CMB', d) for d in (W, S)])
hm = lambda a, d, h, m, b: (lambda x: (x.weekday(), x.hour, x.minute))(dt.datetime(*d, h, m, tzinfo=Z[a]).astimezone(Z[b]))
quote(29, 'the Marquesas Islands (UTC-9:30)'); ck('guide 29: Marquesas', [(1, 2, 30)] * 2, [(lambda x: (x.weekday(), x.hour, x.minute))(dt.datetime(*d, 12, tzinfo=dt.timezone.utc).astimezone(Z['MQS'])) for d in (W, S)])
quote(29, 'Nepal lands on :45 or :15'); ck('guide 29: Nepal minutes', {45, 15}, {hm('LON', W, 9, m, 'KTM')[2] for m in (0, 30)})
quote(29, '6:30 to 8:00 AM is 8:00 to 9:30 PM in Mumbai in winter and 7:00 to 8:30 PM in summer'); quote(29, '8:00 PM is 9:30 AM the next day in Mumbai in winter and 8:30 AM in summer, so it works from Monday to Thursday in California')
for d, w in ((W, [(1, 20, 0), (1, 21, 30), (2, 9, 30)]), (S, [(1, 19, 0), (1, 20, 30), (2, 8, 30)])): ck(f'guide 29 {d}: Los Angeles to Mumbai', w, [hm('LA', d, h, m, 'BOM') for h, m in ((6, 30), (8, 0), (20, 0))])
quote(29, 'from 1:30 PM in New York and 10:30 AM in Los Angeles in winter, one hour later in summer')
for a, h in (('NY', 13), ('LA', 10)):
    for d, k in ((W, 0), (S, 1)): ck(f'guide 29 {a} {d}: midnight in India', (2, 0, 0), hm(a, d, h + k, 30, 'BOM'))
quote(37, 'the best slot for San Francisco, Berlin and Sydney is 8 PM in Berlin in January and 5:30 AM in July'); ck('guide 37: Berlin', [(1, 20, 0), (2, 5, 30)], [hm('LA', W, 11, 0, 'BER'), hm('LA', S, 20, 30, 'BER')])
quote(37, 'keep a Sydney morning slot to Tuesday to Friday in Sydney: on Monday morning there it is still Sunday in New York, San Francisco and Europe')
ck('guide 37: Monday 6 and 6:30 AM in Sydney', {6}, {hm('SYD', (2027, 1, 11), 6, m, c)[0] for m in (0, 30) for c in ('NY', 'LA', 'LON', 'BER')})
quote(37, '(8:30 PM in San Francisco) works from Monday to Thursday in San Francisco'); ck('guide 37: July weekdays', [0, 1, 2, 3], [k for k in range(5) if all(hm('LA', (2027, 7, 12 + k), 20, 30, c)[0] < 5 for c in ('BER', 'SYD'))])
quote(37, 'In the two or three weeks in March and the week around the start of November when only one of the US and the UK has changed its clocks')
quote(37, 'In January you can alternate it with 8 AM New York / 9 PM Singapore')
# The rule of guide 37: whole-hour gaps of 9 to 15 share nothing inside 9 to 18, gaps up to 8 and above 15 share at least one hour
q = 'If any two cities are 9 to 15 hours apart, those two share none'; ck('guide 37 rule', True, q in text(37))
for k in range(24): ck(f'guide 37 rule, gap {k} h', max(0, 9 - k) + max(0, k - 15) == 0, 9 <= k <= 15)
# W179: guide 20 (etiquette)
Z['BNE'] = ZoneInfo('Australia/Brisbane'); GAP = [d for d in YEAR if off('LON', d) - off('NY', d) == 4]
quote(20, '5 hours most of the year but 4 hours for two or three weeks in March and one week around the start of November')
ck('guide 20: days with 4 hours in March, then autumn', [14, 7], [sum(d[1] == 3 for d in GAP), sum(d[1] > 3 for d in GAP)])
quote(20, 'India, China, Japan, Korea and most of the rest of Asia do not change at all'); ck('guide 20: no change', [], [m for c in ('BOM', 'PEK', 'TYO', 'SEL') for m in moves(c)])
quote(20, 'A 9 AM New York call stays at 6 AM in Los Angeles all year, but in Seoul it is 11 PM in winter and 10 PM in summer')
ck('guide 20: 9 AM New York in Los Angeles', {6}, {hm('NY', d, 9, 0, 'LA')[1] for d in YEAR}); ck('guide 20: 9 AM New York in Seoul', [23, 22], [hm('NY', d, 9, 0, 'SEL')[1] for d in (W, S)])
quote(20, 'Friday afternoon in the Americas is already Saturday in Tokyo, Seoul and Sydney, and Monday morning there is still Sunday in the Americas')
for d in (W, S, G, G2): # W, S, G, G2 are Tuesdays: Friday = +3, Monday = -1
    fri, mon = ((dt.date(*d) + dt.timedelta(i)).timetuple()[:3] for i in (3, -1))
    for a in ('LA', 'NY', 'MEX', 'SP'):
        for b in ('TYO', 'SEL', 'SYD'): ck(f'guide 20 {d} {a}/{b}: Friday 1 to 5 PM, Monday 9 to 11 AM', ({5}, {6}), ({hm(a, fri, h, 0, b)[0] for h in range(13, 18)}, {hm(b, mon, h, 0, a)[0] for h in range(9, 12)}))
quote(20, 'Sydney, Melbourne and New Zealand fall back on Sunday Apr 4, 2027, one week after Easter (Brisbane and Perth never change)')
ck('guide 20: 4 April', [True] * 3 + [False] * 2, [[4, 4] in [list(m) for m in moves(c)] for c in ('SYD', 'MEL', 'AKL', 'BNE', 'PER')]); ck('guide 20: Brisbane and Perth', [], moves('BNE') + moves('PER'))
quote(20, 'Monday to Thursday are workdays in all of these countries')
print(f"{'FAIL' if bad else 'PASS'}  guidetext: {n} checks, {bad} wrong"); sys.exit(bool(bad))
