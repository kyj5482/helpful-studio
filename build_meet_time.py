"""Programmatic SEO pages: meet/time/<a>-and-<b>/index.html with DST-aware computed overlap tables.
Run: python3 build_meet_time.py  (also called from build.py). Uses Python zoneinfo (system tzdata)."""
import json, os, re, subprocess, datetime as dt
import build_ko
def gdate(*paths):
    """Last git commit date (YYYY-MM-DD) touching any of paths, so sitemap lastmod / dateModified change only when content does.
    A commit whose message contains [style-only] (CSS, no words changed) does not count: ~200 pages must not claim new content for a border (W91).
    Needs full history (pages.yml checks out with fetch-depth: 0); falls back to today outside git or for uncommitted files."""
    try:
        out=subprocess.run(["git","log","-1","--format=%cs","--fixed-strings","--grep=[style-only]","--invert-grep","--",*paths],capture_output=True,text=True,timeout=20).stdout.strip()
        if out: return out
    except Exception: pass
    return dt.date.today().isoformat()
PAIR_DATE=gdate("build_meet_time.py","build_meet_data.py")  # pair/hub content comes only from these generators
from zoneinfo import ZoneInfo
BASE = "https://kyj5482.github.io/helpful-studio"
# BEACON: 1x1 cookieless view counter (page enum only; worker stores day/page/count, never IP/UA/URL)
def BEACON(p, up): return (f'<script src="{up}v.js" data-p="{p}" defer></script>'  # X1 12-15: page kind + one-word source category (v.js)
    f'<noscript><img src="https://overlap-api.helpfulstudio.workers.dev/api/v?p={p}" alt="" width="1" height="1" style="position:absolute;left:-9px"></noscript>')
# Static pages run no JS (JSON-LD is data, not executed): strict meta CSP since GitHub Pages cannot send headers.
CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: https://overlap-api.helpfulstudio.workers.dev; object-src \'none\'; base-uri \'self\'; form-action \'self\'">'
C = {  # slug: (name, IANA zone, country/region phrase)
 "los-angeles": ("Los Angeles", "America/Los_Angeles", "US Pacific"),
 "new-york": ("New York", "America/New_York", "US Eastern"),
 "chicago": ("Chicago", "America/Chicago", "US Central"),
 "sao-paulo": ("São Paulo", "America/Sao_Paulo", "Brazil"),
 "london": ("London", "Europe/London", "UK"),
 "berlin": ("Berlin", "Europe/Berlin", "Central Europe"),
 "dubai": ("Dubai", "Asia/Dubai", "UAE"),
 "mumbai": ("Mumbai", "Asia/Kolkata", "India"),
 "singapore": ("Singapore", "Asia/Singapore", "Singapore"),
 "manila": ("Manila", "Asia/Manila", "Philippines"),
 "seoul": ("Seoul", "Asia/Seoul", "Korea"),
 "tokyo": ("Tokyo", "Asia/Tokyo", "Japan"),
 "sydney": ("Sydney", "Australia/Sydney", "Australia East"),
 "toronto": ("Toronto", "America/Toronto", "Canada Eastern"),
 "vancouver": ("Vancouver", "America/Vancouver", "Canada Pacific"),
 "mexico-city": ("Mexico City", "America/Mexico_City", "Mexico"),
 "paris": ("Paris", "Europe/Paris", "France"),
 "amsterdam": ("Amsterdam", "Europe/Amsterdam", "Netherlands"),
 "istanbul": ("Istanbul", "Europe/Istanbul", "Turkey"),
 "lagos": ("Lagos", "Africa/Lagos", "Nigeria"),
 "johannesburg": ("Johannesburg", "Africa/Johannesburg", "South Africa"),
 "hong-kong": ("Hong Kong", "Asia/Hong_Kong", "Hong Kong"),
 "bangkok": ("Bangkok", "Asia/Bangkok", "Thailand"),
 "auckland": ("Auckland", "Pacific/Auckland", "New Zealand"),
 "denver": ("Denver", "America/Denver", "US Mountain"),
 "madrid": ("Madrid", "Europe/Madrid", "Spain"),
 "warsaw": ("Warsaw", "Europe/Warsaw", "Poland"),
 "cairo": ("Cairo", "Africa/Cairo", "Egypt"),
 "nairobi": ("Nairobi", "Africa/Nairobi", "Kenya"),
 "jakarta": ("Jakarta", "Asia/Jakarta", "Indonesia"),
 "taipei": ("Taipei", "Asia/Taipei", "Taiwan"),
 "buenos-aires": ("Buenos Aires", "America/Argentina/Buenos_Aires", "Argentina"),
 "bogota": ("Bogotá", "America/Bogota", "Colombia"),
}
PAIRS = [("los-angeles","seoul"),("new-york","seoul"),("los-angeles","london"),("new-york","london"),("los-angeles","tokyo"),
 ("new-york","tokyo"),("los-angeles","mumbai"),("new-york","mumbai"),("los-angeles","berlin"),("new-york","berlin"),
 ("los-angeles","sydney"),("new-york","sydney"),("los-angeles","manila"),("new-york","manila"),("chicago","london"),
 ("chicago","mumbai"),("chicago","seoul"),("london","mumbai"),("london","sydney"),("london","singapore"),
 ("london","dubai"),("berlin","mumbai"),("berlin","tokyo"),("seoul","london"),("seoul","berlin"),
 ("seoul","sydney"),("tokyo","sydney"),("new-york","sao-paulo"),("london","new-york"),("new-york","dubai"),
 ("los-angeles","dubai"),("los-angeles","singapore"),("new-york","singapore"),("sao-paulo","london"),("manila","sydney")]

_X=[("toronto","london"),("toronto","mumbai"),("toronto","manila"),("vancouver","tokyo"),("vancouver","seoul"),("vancouver","london"),
 ("mexico-city","madrid") if False else ("mexico-city","london"),("mexico-city","berlin"),("denver","london"),("denver","berlin"),("denver","mumbai"),
 ("paris","new-york"),("paris","los-angeles"),("paris","tokyo"),("paris","dubai"),("amsterdam","new-york"),("amsterdam","singapore"),
 ("istanbul","new-york"),("istanbul","london"),("lagos","london"),("lagos","new-york"),("lagos","dubai"),
 ("johannesburg","london"),("johannesburg","new-york"),("johannesburg","mumbai"),("hong-kong","london"),("hong-kong","new-york"),
 ("hong-kong","los-angeles"),("hong-kong","sydney"),("bangkok","london"),("bangkok","new-york"),("bangkok","sydney"),
 ("auckland","los-angeles"),("auckland","london"),("auckland","new-york"),("auckland","singapore"),("singapore","tokyo"),
 ("singapore","sydney"),("singapore","berlin"),("tokyo","london"),("tokyo","dubai"),("mumbai","dubai"),("mumbai","singapore"),
 ("mumbai","sydney"),("mumbai","tokyo"),("manila","london"),("manila","los-angeles"),("manila","seoul"),("manila","dubai"),
 ("seoul","tokyo"),("seoul","singapore"),("seoul","dubai"),("seoul","mumbai"),("sao-paulo","los-angeles"),("sao-paulo","berlin"),
 ("sao-paulo","mumbai"),("sao-paulo","tokyo"),("chicago","berlin"),("chicago","tokyo"),("chicago","sydney"),("chicago","manila"),
 ("chicago","dubai"),("dubai","sydney"),("dubai","berlin"),("sydney","berlin"),("sydney","seoul")]
_Y=[("toronto","seoul"),("toronto","tokyo"),("toronto","sydney"),("vancouver","sydney"),("vancouver","mumbai"),("denver","tokyo"),("denver","seoul"),
 ("paris","mumbai"),("paris","singapore"),("paris","sydney"),("amsterdam","tokyo"),("amsterdam","mumbai"),("istanbul","mumbai"),("istanbul","seoul"),
 ("lagos","mumbai"),("lagos","singapore"),("johannesburg","sydney"),("johannesburg","dubai"),("bangkok","tokyo"),("bangkok","dubai"),
 ("mexico-city","tokyo"),("mexico-city","seoul"),("mexico-city","madrid") if False else ("mexico-city","sao-paulo"),("sao-paulo","sydney"),("sao-paulo","seoul"),
 ("auckland","tokyo"),("auckland","seoul"),("auckland","mumbai"),("hong-kong","berlin"),("hong-kong","dubai")]
PAIRS += _X + _Y
PAIRS += [("berlin","los-angeles"),("london","los-angeles"),
 ("london","toronto"),("london","vancouver"),("london","denver"),("london","chicago"),("london","hong-kong"),("london","tokyo"),("london","auckland"),
 ("berlin","singapore"),("berlin","sydney"),("berlin","dubai"),("tokyo","los-angeles"),("tokyo","new-york"),("sydney","los-angeles"),
 ("sydney","london"),("singapore","london"),("singapore","los-angeles"),("dubai","london"),("dubai","singapore"),("mumbai","london"),
 ("mumbai","new-york"),("mumbai","los-angeles")]
PAIRS += [("madrid","new-york"),("madrid","los-angeles"),("madrid","mexico-city"),("madrid","buenos-aires"),("madrid","tokyo"),("madrid","mumbai"),
 ("warsaw","new-york"),("warsaw","london"),("warsaw","mumbai"),("warsaw","los-angeles"),("cairo","london"),("cairo","new-york"),("cairo","dubai"),("cairo","mumbai"),
 ("nairobi","london"),("nairobi","new-york"),("nairobi","dubai"),("nairobi","mumbai"),("jakarta","london"),("jakarta","sydney"),("jakarta","singapore"),("jakarta","new-york"),
 ("taipei","los-angeles"),("taipei","new-york"),("taipei","tokyo"),("taipei","london"),("buenos-aires","new-york"),("buenos-aires","london"),("buenos-aires","los-angeles"),
 ("bogota","new-york"),("bogota","los-angeles"),("bogota","london"),("bogota","madrid"),("buenos-aires","sao-paulo"),
 ("vancouver","los-angeles")]  # 12-18 GROWTH exception (DECISIONS): SERP says "same time", tz 2026e says UTC-7 vs UTC-8
seen=set(); P=[]
for a,b in PAIRS:
    k=frozenset((a,b))
    if k in seen or a==b: continue
    seen.add(k); P.append((a,b))
YEAR = 2027
SEASONS = [("January", dt.date(YEAR,1,20)), ("July", dt.date(YEAR,7,20))]
US_Z={"America/New_York","America/Toronto","America/Chicago","America/Denver","America/Los_Angeles"}
EU_Z={"Europe/London","Europe/Berlin","Europe/Paris","Europe/Amsterdam","Europe/Madrid","Europe/Warsaw"}
# W16 (12-22): a page about Mumbai opens the poll with "Mumbai", not the zone name "Kolkata"; /meet/ accepts names listed in meet/cities.js only.
def kq(c): return "" if C[c][1].split("/")[-1].lower().replace("_","-")==c else "&k="+C[c][0].replace(" ","%20")
def guide_for(za,zb):
    """Regional guide (slug, label) for a zone pair, or None."""
    rg={za.split("/")[0],zb.split("/")[0]}
    if {za,zb} & {"Africa/Lagos","Africa/Johannesburg","Africa/Nairobi","Africa/Accra"}:
        return ("scheduling-meetings-with-africa","Scheduling meetings with Africa")
    if {za,zb} & {"Asia/Dubai","Africa/Cairo"} or ({za,zb} & {"Europe/Istanbul"} and not ({za,zb} & US_Z)):
        return ("scheduling-meetings-with-the-middle-east","Scheduling meetings with the Middle East")
    guide={frozenset({"America","Europe"}):("scheduling-between-the-us-and-europe","Scheduling between the US and Europe"),
           frozenset({"America","Asia"}):("scheduling-between-the-americas-and-asia","Scheduling between the Americas and Asia"),
           frozenset({"Europe","Asia"}):("scheduling-between-europe-and-asia","Scheduling between Europe and Asia")}
    if {za,zb} & US_Z:
        guide[frozenset({"America","Australia"})]=guide[frozenset({"America","Pacific"})]=("scheduling-between-the-us-and-australia-new-zealand","Scheduling between the US and Australia or New Zealand")
    if {za,zb} & EU_Z:
        guide[frozenset({"Europe","Australia"})]=guide[frozenset({"Europe","Pacific"})]=("scheduling-between-europe-and-australia-new-zealand","Scheduling between Europe and Australia or New Zealand")
    if not {za,zb} & {"Asia/Dubai"}:
        guide[frozenset({"Asia","Australia"})]=guide[frozenset({"Asia","Pacific"})]=("scheduling-between-asia-and-australia-new-zealand","Scheduling between Asia and Australia or New Zealand")
    return guide.get(frozenset(rg))
def off(z, d, h=12): return ZoneInfo(z).utcoffset(dt.datetime(d.year,d.month,d.day,h)) 
def fmt(h, m=0): return f"{(h%12) or 12}{':%02d'%m if m else ''} {'AM' if h%24<12 else 'PM'}"
def hr(tot):  # minutes -> label with day shift
    day = tot//1440; m = tot%1440
    s = fmt(m//60, m%60)
    return s, day
def dlabel(x): return {-1:" (previous day)",1:" (next day)"}.get(x,"")
def diff_h(za, zb, d): return (off(zb,d)-off(za,d)).total_seconds()/3600
def sg(x): return ('+' if x>0 else '−' if x<0 else '')+sgn(x)  # signed, for tables
def sgn(x):
    h=abs(x); t=f"{int(h)}" if h==int(h) else f"{int(h)}:{int(round((h-int(h))*60)):02d}"
    return t
def hrs(x): return f"{sgn(x)} hour{'' if abs(x)==1 else 's'}"  # 12-18: no more '1 hours'
def fit(m): return 2 if 480<=m<1260 else (1 if 420<=m<480 or 1260<=m<1350 else 0)
def comfy_window(za, zb, d):
    """Hours (A local, start of hour) where both are 8:00-21:00 (whole hour fits)."""
    dh = diff_h(za, zb, d); out=[]
    for h in range(24):
        a=h*60; b=a+int(dh*60)
        bm=b%1440
        if fit(a)==2 and fit(a+59)==2 and fit(bm)==2 and fit((bm+59)%1440)==2: out.append(h)
    return out
def window(za, zb, d, lo=480, hi=1260):
    """W106: when both clocks are within lo–hi, as [start,end] minutes of A's day, in 15-minute steps.
    Whole hours (comfy_window, still used by mcp.test.mjs) lose 30 minutes when the gap is a half hour (Mumbai). Guard: windows.test.py."""
    dh=int(round(diff_h(za, zb, d)*60)); r=[]
    for t in range(lo,hi,15):
        if lo<=(t+dh)%1440<hi:
            if r and r[-1][1]==t: r[-1][1]=t+15
            else: r.append([t,t+15])
    return r
def range_txt(r):
    return ", ".join(f"{fmt(a//60,a%60)}–{fmt(b//60,b%60)}" for a,b in r)
def mins(r): return sum(b-a for a,b in r)
def both_txt(r, na, nb, dh):
    """W160: the shared hours on BOTH clocks, with the day: '3 PM–9 PM Los Angeles time (8 AM–2 PM the next day in Seoul)'. Guard: windows.test.py."""
    t=f"{range_txt(r)} {na} time"; s=int(round(dh*60))
    if not s: return t
    day=[(a+s)//1440 for a,b in r]; name={-1:" the previous day",0:" the same day" if any(day) else "",1:" the next day"}
    return t+" ("+", ".join(range_txt([[(a+s)%1440,(a+s)%1440+b-a]])+name[k] for (a,b),k in zip(r,day))+f" in {nb})"
def days_txt(a, b):
    """W169: shared hours on two dates: which weekdays are a weekday in BOTH cities ('' when the dates agree in both seasons). Guard: windows.test.py."""
    na,za,_=C[a]; nb,zb,_=C[b]; k={(t+int(round(diff_h(za,zb,d)*60)))//1440 for _,d in SEASONS for x,y in window(za,zb,d) for t in range(x,y,15)}
    if k<={0}: return ""
    assert len(k-{0})==1 and "cairo" not in (a,b), f"{a}/{b}: days_txt knows one shift and Saturday-Sunday weekends only"
    nxt=1 in k; mt,tf="Monday to Thursday","Tuesday to Friday"; here,there=(mt,tf) if nxt else (tf,mt)
    lead=f"The shared hours marked “{'the next day' if nxt else 'the previous day'}” are" if 0 in k else "The shared hours are"
    return f"{lead} on a weekday in both cities from {here} in {na} ({there} in {nb}). At those hours, "+(f"Friday in {na} is already Saturday in {nb}." if nxt else f"Monday in {na} is still Sunday in {nb}.")
def transitions(za, zb):
    """Dates in YEAR where the A->B difference changes."""
    out=[]; prev=diff_h(za,zb,dt.date(YEAR,1,1)); d=dt.date(YEAR,1,2)
    while d.year==YEAR:
        cur=diff_h(za,zb,d)
        if cur!=prev: out.append((d,prev,cur)); prev=cur
        d+=dt.timedelta(days=1)
    return out
def odd_gap_txt(na,nb,za,zb,usual):
    tr=transitions(za,zb); spans={}
    for i,(d,p,c) in enumerate(tr):
        if c in usual: continue
        end=(tr[i+1][0] if i+1<len(tr) else dt.date(YEAR+1,1,1))-dt.timedelta(days=1)
        spans.setdefault(c,[]).append(f"{d.strftime('%B %-d')}–{end.strftime('%-d') if end.month==d.month else end.strftime('%B %-d')}")
    out=[]
    for c,sp in spans.items():
        m=9*60+int(round(c*60)); day=" the next day" if m>=1440 else (" the previous day" if m<0 else ""); m%=1440
        t=f"{(m//60)%12 or 12}:{m%60:02d} {'AM' if m<720 else 'PM'}"
        out.append(f"{' and '.join(sp)}, {YEAR}: the gap is {abs(c):g} hour{'' if abs(c)==1 else 's'} instead (9:00 AM in {na} = {t} in {nb}{day})")
    return (" Exception, because the two places change clocks on different dates: "+"; ".join(out)+".") if out else ""
def clock_change_txt(n,z):
    """The hub city's own clock changes in YEAR (zoneinfo), as one GEO-quotable sentence."""
    ch=[]; d=dt.date(YEAR,1,1); prev=off(z,d)
    while d.year==YEAR:
        d+=dt.timedelta(days=1)
        if d.year!=YEAR: break
        cur=off(z,d)
        if cur!=prev: ch.append((d,'forward' if cur>prev else 'back')); prev=cur
    if not ch: return f"{n} does not change its clocks in {YEAR}; its gap to cities that observe daylight saving moves by 1 hour on their change dates."
    return f"{n} changes its clocks in {YEAR} on "+" and ".join(f"{x.strftime('%B %-d')} ({w})" for x,w in ch)+"."
def dst_note(a,b):
    na,za,_=C[a]; nb,zb,_=C[b]
    tr=transitions(za,zb)
    if not tr: return f"The time difference between {na} and {nb} stays fixed all year ({hrs(diff_h(za,zb,dt.date(YEAR,1,20)))}): neither city's clock changes relative to the other, so the table below is valid in every month."
    parts=[f"on {d.strftime('%B %-d')} the gap changes from {sgn(p)} to {hrs(c)}" for d,p,c in tr]
    fixed=[n for n,z in ((na,za),(nb,zb)) if off(z,dt.date(YEAR,1,20))==off(z,dt.date(YEAR,7,20))]
    why=(f"These changes happen because {fixed[0]} keeps the same clock all year while {nb if fixed[0]==na else na} switches daylight saving time, so the gap is different for months at a time." if len(fixed)==1 else
         "These changes happen because the two places switch daylight saving time on different dates, so for a few weeks a year the usual overlap is off by an hour.")
    return f"The gap between {na} and {nb} is not constant. In {YEAR}, " + "; and ".join(parts) + ". " + why + " Always check the date you are scheduling, or let a poll show each time in every guest's own zone."
# W189 (12-30): the letters people write in an invite (PST, KST, GMT...). None = the zone has no letters we can use without a mix-up, so the page says '<City> time'.
# Vancouver: tz data calls the all-year UTC-7 'MST', people still write PST/PDT; Taipei: 'CST' reads as US Central. The rest have only a number in the tz data.
LETTERS={"America/Vancouver":None,"Asia/Taipei":None,"Asia/Manila":"PHT","America/Sao_Paulo":"BRT","America/Argentina/Buenos_Aires":"ART","America/Bogota":"COT","Asia/Dubai":"GST","Asia/Singapore":"SGT","Asia/Bangkok":"ICT","Europe/Istanbul":"TRT"}
MIXUP={"manila":"Manila time is also written PST (Philippine Standard Time), the same letters as US Pacific Standard Time.","taipei":"Taipei time is also written CST, the same letters as US Central Standard Time.",
 "mexico-city":"Mexico City stays on CST in summer too, when Chicago is on CDT."}
def letters(c, d):
    z=C[c][1]; t=LETTERS[z] if z in LETTERS else dt.datetime(d.year,d.month,d.day,12,tzinfo=ZoneInfo(z)).tzname()
    if t is None: return f"{C[c][0]} time"
    assert t.isalpha(), f"no letters for {z}: {t} (add it to LETTERS)"
    return t
def utc(z, d):
    x=off(z,d).total_seconds()/3600; return "UTC" + (sg(x) if x else "+0")
def letters_txt(c):
    n,z=C[c][0],C[c][1]; (_,j),(_,y)=SEASONS; a,b=letters(c,j),letters(c,y); L=lambda t,d: utc(z,d) if t.endswith(" time") else f"{t} ({utc(z,d)})"
    if off(z,j)==off(z,y) and a==b: return f"{n} is on {L(a,j)} all year."
    return f"{n} is on {L(a,j)} in January and {L(b,y)} in July."
def convert_faq(a,b):
    """Every pair of letters that really occurs in YEAR, with its own gap: EST-GMT 5, EDT-GMT 4 (gap weeks), EDT-BST 5."""
    seen={}
    for i in range(365):
        d=dt.date(YEAR,1,1)+dt.timedelta(i); seen.setdefault((letters(a,d),letters(b,d)),diff_h(C[a][1],C[b][1],d))
    if all(x==y for x,y in seen): return None  # Berlin-Paris: the same letters all year
    out=[]
    for (x,y),g in seen.items():
        if x==y: out.append(f"{x} is the same in both cities."); continue
        t,day=hr(900+int(g*60)); how="same time" if g==0 else f"{'add' if g>0 else 'subtract'} {hrs(g)}"
        out.append(f"{x} to {y}: {how} (3 PM {x} is {t} {y}{' the next day' if day>0 else ' the previous day' if day<0 else ''}).")
    (x,y)=next(iter(seen)); end=[]
    if x==y: x,y=next(k for k in seen if k[0]!=k[1])
    for c in (a,b):
        n,z=C[c][0],C[c][1]
        if z in US_Z and (tr:=transitions(z,"UTC")):
            j,s=letters(c,SEASONS[0][1]),letters(c,SEASONS[1][1])
            md=lambda q: f"{q:%B} {q.day}"
            end.append(f"In {YEAR}, {n} is on {s}, not {j}, from {md(tr[0][0])} to {md(tr[1][0]-dt.timedelta(1))}, so check an invite that says {j} for a date in between.")
        if c in MIXUP: end.append(MIXUP[c])
    if len(end)==2 and {C[a][1],C[b][1]}<=US_Z: end=end[:1]
    return (f"How do I convert {x} to {y}?"," ".join(out+end))
def page(a,b):
    na,za,ra=C[a]; nb,zb,rb=C[b]
    slug=f"{a}-and-{b}"; url=f"{BASE}/meet/time/{slug}/"
    # W77 12-25: city names + 'Time Difference' first and <=65 characters, no brand suffix: the old 86-95 character titles were cut off in result lists (guard: titles.test.py)
    title=f"{na} to {nb}: Time Difference & Best Time to Meet"
    seas=[]
    for sn,d in SEASONS:
        dh=diff_h(za,zb,d); cw=window(za,zb,d)
        seas.append((sn,d,dh,cw))
    s0,s1=seas
    def gap_txt(dh): 
        return f"{nb} is {hrs(dh)} {'ahead of' if dh>0 else 'behind'} {na}" if dh!=0 else f"{na} and {nb} share the same time"
    def cw_txt(s): 
        return both_txt(s[3],na,nb,s[2]) if s[3] else None
    if s0[3]: short=f"In {s0[0]} ({gap_txt(s0[2])}), the hours when both cities are within 8 AM–9 PM are {cw_txt(s0)}."
    else: short=f"In {s0[0]} ({gap_txt(s0[2])}) there is no hour when both cities are between 8 AM and 9 PM; someone has to take an early or late slot."
    if s1[3]: short+=f" In {s1[0]} ({gap_txt(s1[2])}) they are {cw_txt(s1)}."
    else: short+=f" In {s1[0]} ({gap_txt(s1[2])}) there is no hour when both are between 8 AM and 9 PM."
    # 12-14 23:25 growth (GEO): name the odd-gap weeks (gap ≠ Jan and ≠ Jul value), e.g. NY–London 4 h on Mar 14–27; AI summaries for '<a> <b> March' lead with exactly this
    short+=odd_gap_txt(na,nb,za,zb,{s0[2],s1[2]})
    def table(sn,d,dh):
        rows=[]
        for h in range(6,23):
            t=h*60; u=t+int(dh*60); ts,dd=hr(u); m=u%1440
            f_a=fit(t); f_b=fit(m)
            lab=["asleep / night","early or late","comfortable"]
            both = "✅ both comfortable" if f_a==2 and f_b==2 else ("⚠️ one early/late" if f_a+f_b==3 else "⚠️ both early/late" if f_a==f_b==1 else "❌ someone is asleep")
            rows.append(f"<tr><td>{fmt(h)}</td><td>{ts}{dlabel(dd)}</td><td>{both}</td></tr>")
        return f"<table><caption>{sn} {YEAR}: {na} → {nb}</caption><thead><tr><th>{na}</th><th>{nb}</th><th>Verdict</th></tr></thead><tbody>{''.join(rows)}</tbody></table>"
    # business hours overlap 9-17 both
    bz=[window(za,zb,s[1],540,1020) for s in seas]
    def bz_txt(r,sn): return (f"{sn}: {both_txt(r,na,nb,s0[2] if sn==s0[0] else s1[2])}" if r else f"{sn}: none")
    faq=[
     (f"What is the time difference between {na} and {nb}?", f"In {s0[0]} {YEAR}, {gap_txt(s0[2])}. In {s1[0]} {YEAR}, {gap_txt(s1[2])}."),
     (f"What is the best time for a meeting between {na} and {nb}?", short),
     (f"Do {na} and {nb} share 9-to-5 working hours?", "Overlap of 9 AM–5 PM in both places: " + "; ".join(bz_txt(r,s[0]) for r,s in zip(bz,seas)) + "."),
     (f"Does daylight saving time change the {na}–{nb} gap?", dst_note(a,b)),
    ]
    days=days_txt(a,b)
    if days: faq.insert(2,(f"Which days of the week work for a meeting between {na} and {nb}?", days))
    if (cv:=convert_faq(a,b)): faq.insert(1,cv)
    # E6 (12-14): British Columbia stays on daylight time year-round from Nov 2026 (IANA tz 2026e)
    if "vancouver" in (a,b): faq.append(("Does Vancouver still switch between PST and PDT?", "No. British Columbia moved forward on March 8, 2026 and did not move back on November 1, 2026: the IANA tz database (release 2026e) keeps Vancouver on UTC−7 all year, so in winter it is one hour ahead of Los Angeles. The times on this page use that rule. As of December 2026, BC's new government is taking another look at the end of clock changes; no reversal has been decided. If your phone or computer still shows Vancouver on PST, update its operating system."))
    rel=[x for x in P if (a in x or b in x) and x!=(a,b)][:6]
    relhtml=f'<li><a href="../city/{a}/">{na}: meeting times with every city</a></li><li><a href="../city/{b}/">{nb}: meeting times with every city</a></li>'
    relhtml+="".join(f'<li><a href="../{x}-and-{y}/">{C[x][0]} and {C[y][0]}</a></li>' for x,y in rel)
    link=f"../../?ref=pair#/?tz={za}&g={zb}"+kq(a)+kq(b)
    guide=guide_for(za,zb)
    relhtml+=f'<li><a href="{BASE}/blog/{guide[0]}/">{guide[1]}</a></li>' if guide else ""
    # 12-14 growth: contextual links for the 3 weakest-linked guides, only where the pair actually has that problem
    if "seoul" in (a,b) and (k:=ko_link(C[b if a=="seoul" else a][1])): relhtml+=f"<li>{k}</li>"
    if any(s[2]%1 for s in seas): relhtml+=f'<li><a href="{BASE}/blog/scheduling-with-half-hour-and-45-minute-time-zones/">Scheduling with half-hour and 45-minute time zones</a></li>'
    if max(abs(s[2]) for s in seas)>=7: relhtml+=f'<li><a href="{BASE}/blog/how-long-should-a-cross-time-zone-meeting-be/">How long should a cross-time-zone meeting be?</a></li>'
    if any(mins(s[3])<=180 for s in seas): relhtml+=f'<li><a href="{BASE}/blog/follow-the-sun-handoff-across-time-zones/">Little shared time? Follow-the-sun handoffs instead of meetings</a></li>'
    # 12-14 10:55 growth: async guide where some season has at most 1 comfortable shared hour; rotate guide where shared time is short (1-3 h), so one side keeps stretching
    if any(mins(s[3])<=60 for s in seas): relhtml+=f'<li><a href="{BASE}/blog/async-vs-live-meetings-across-time-zones/">One shared hour or less? When to go async instead of meeting live</a></li>'
    if any(0<mins(s[3])<=180 for s in seas): relhtml+=f'<li><a href="{BASE}/blog/rotate-meeting-times-fairly-across-time-zones/">Short overlap? Rotate the early/late slot fairly</a></li>'
    # 12-14 03:25 growth: date-line guide where the shared comfortable hours fall on a different calendar date
    if any(hr(m+int(s[2]*60))[1]!=0 for s in seas for x,y in s[3] for m in range(x,y,15)): relhtml+=f'<li><a href="{BASE}/blog/scheduling-across-the-international-date-line/">Different calendar dates at the shared hours: scheduling across the date line</a></li>'
    ld=[{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":t}} for q,t in faq]},
        {"@context":"https://schema.org","@type":"WebPage","name":title,"url":url,"dateModified":PAIR_DATE},
        {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":u} for i,(n,u) in enumerate([("City pairs",f"{BASE}/meet/time/"),(na,f"{BASE}/meet/time/city/{a}/"),(f"{na} and {nb}",url)])]}]
    esc=lambda s:s.replace("&","&amp;").replace("<","&lt;")
    # W77: the description states the answer (gap + shared 8 AM-9 PM hours per season), not a list of topics
    def dgap(dh): return "the same time as" if dh==0 else f"{abs(dh):g} hour{'' if abs(dh)==1 else 's'} {'ahead of' if dh>0 else 'behind'}"
    dwin=lambda s: range_txt(s[3]) if s[3] else "none"
    dw=dwin(s0) if s0[3]==s1[3] else f"{dwin(s0)} ({s0[0]}), {dwin(s1)} ({s1[0]})"
    j,y=s0[2],s1[2]; verb="has" if j==0 else "is"
    if j==y: when="most of the year" if transitions(za,zb) else "all year"  # e.g. New York-London: 5 hours, but 4 in the gap weeks
    elif j and y: when=f"in {s0[0]}, {dgap(y).rsplit(' ',1)[0] if y<0 else dgap(y)[:-9]} in {s1[0]}"
    else: when=f"in {s0[0]}, "+("the same time" if y==0 else dgap(y)[:-3] if y>0 else dgap(y))+f" in {s1[0]}"
    desc=f"{nb} {verb} {dgap(j)} {na} {when}. Shared 8 AM–9 PM hours, {na} time: {dw}."
    body=f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">{CSP}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="{url}"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="{BASE}/meet/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Overlap: find a meeting time across time zones"><meta property="og:site_name" content="Overlap by Helpful Studio"><meta name="twitter:image" content="{BASE}/meet/og.png">
<style>body{{margin:0;font:17px/1.65 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}}main{{max-width:720px;margin:0 auto;padding:24px 16px 64px}}a{{color:#1a5fd0}}h1{{line-height:1.25}}nav a{{margin-right:14px;white-space:nowrap;display:inline-block}}table{{border-collapse:collapse;width:100%;margin:12px 0 24px;font-size:.95rem;background:#fff}}caption{{text-align:left;font-weight:600;padding:6px 0}}th,td{{border:1px solid #dde1e8;padding:5px 9px;text-align:left}}.cta{{display:inline-block;background:#1f6feb;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600}}.note{{font-size:.85rem;color:#5b6475}}@media screen and (prefers-color-scheme:dark){{:root{{color-scheme:dark}}body{{background:#12151c;color:#e6e9f0}}a{{color:#8ab8ff}}table{{background:#1a1f2a}}th,td{{border-color:#323a4b}}.note,.muted{{color:#a7b0c0}}.cta{{background:#8ab8ff;color:#0b1220}}}}@media print{{.cta{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}table{{break-inside:avoid}}h2,h3{{break-after:avoid}}}}@media(forced-colors:active){{.cta{{border:1px solid ButtonBorder}}}}</style>
{''.join('<script type="application/ld+json">'+json.dumps(x)+'</script>' for x in ld)}</head><body><main>
<nav><a href="{BASE}/meet/">Overlap meeting poll</a><a href="{BASE}/meet/clock/">World clock</a><a href="{BASE}/meet/time/">City pairs</a><a href="{BASE}/blog/">Guides</a></nav>
<h1>Best Time to Meet: {na} and {nb}</h1>
<p><strong>Short answer:</strong> {esc(short)}</p>{f"""
<p><strong>Days:</strong> {esc(days)}</p>""" if days else ""}
<p><a class="cta" href="{link.replace("&","&amp;")}">Poll your {na} + {nb} group in 2 minutes →</a></p>
<p class="note">Free, no signup. Each guest sees every option in their own time zone.</p>
<h2>Time difference</h2>
<p>{esc(gap_txt(s0[2]))} in {s0[0]}; {esc(gap_txt(s1[2]))} in {s1[0]}. {esc(letters_txt(a))} {esc(letters_txt(b))}</p>
<h2>Overlap hours, season by season</h2>
<p>"Comfortable" means 8 AM–9 PM local time for that person. Early/late means 7–8 AM or 9–10:30 PM.</p>
{table(s0[0],s0[1],s0[2])}{table(s1[0],s1[1],s1[2])}
<h2>9-to-5 overlap</h2>
<p>{esc(bz_txt(bz[0],s0[0]))}. {esc(bz_txt(bz[1],s1[0]))}.</p>
<h2>Daylight saving time</h2>
<p>{esc(dst_note(a,b))}</p>
<h2>FAQ</h2>
{''.join(f'<h3>{esc(q)}</h3><p>{esc(t)}</p>' for q,t in faq)}
<h2>Related</h2><ul>{relhtml}<li><a href="{BASE}/blog/how-to-schedule-a-meeting-across-time-zones/">How to schedule a meeting across time zones</a></li><li><a href="{BASE}/blog/find-a-meeting-time-for-three-time-zones/">Finding a meeting time for 3+ time zones</a></li><li><a href="{BASE}/blog/us-europe-daylight-saving-gap-weeks/">US–Europe daylight saving gap weeks</a></li><li><a href="{BASE}/blog/daylight-saving-dates-2026-2027/">Daylight saving dates 2026–2027 and how the gaps shift</a></li><li><a href="{BASE}/blog/time-zone-meeting-etiquette/">Time zone meeting etiquette</a></li><li><a href="{BASE}/blog/est-vs-edt-pst-vs-pdt/">EST vs EDT, PST vs PDT explained</a></li><li><a href="{BASE}/blog/when2meet-doodle-alternatives/">When2meet and Doodle alternatives for different time zones</a></li></ul>
<p class="note">Computed from the IANA time zone database for {YEAR} (dates: {s0[1]}, {s1[1]}). Times are illustrative; always confirm for your exact date.</p>
</main>{BEACON("pair","../../../")}</body></html>"""
    os.makedirs(f"meet/time/{slug}",exist_ok=True)
    open(f"meet/time/{slug}/index.html","w").write(body)
    return slug,title,short
def index(items):
    hubli=" · ".join(f'<a href="city/{c}/">{C[c][0]}</a>' for c in C)
    li="".join(f'<li><a href="{s}/">{SHORT[s][0]}</a></li>' for s,t,_ in items)
    # W151 12-28: the city list declared to machines (hubs only: each hub lists its own pairs)
    ld=json.dumps({"@context":"https://schema.org","@type":"CollectionPage","name":"Best meeting times between cities","url":f"{BASE}/meet/time/","mainEntity":{"@type":"ItemList","numberOfItems":len(C),"itemListElement":[{"@type":"ListItem","position":i+1,"name":C[c][0],"url":f"{BASE}/meet/time/city/{c}/"} for i,c in enumerate(C)]}})
    open("meet/time/index.html","w").write(f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">{CSP}<meta name="viewport" content="width=device-width,initial-scale=1"><title>Best Meeting Times Between Cities | Helpful Studio</title><meta name="description" content="Time difference and overlap hours between major cities, computed with daylight saving rules. Pick a pair and poll your group free."><link rel="canonical" href="{BASE}/meet/time/"><meta property="og:type" content="website"><meta property="og:title" content="Best meeting times between cities"><meta property="og:description" content="Time difference and overlap hours between major cities, computed with daylight saving rules."><meta property="og:url" content="{BASE}/meet/time/"><meta property="og:image" content="{BASE}/meet/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Overlap: find a meeting time across time zones"><meta property="og:site_name" content="Overlap by Helpful Studio"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{BASE}/meet/og.png"><style>body{{margin:0;font:17px/1.65 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}}main{{max-width:720px;margin:0 auto;padding:24px 16px 64px}}a{{color:#1a5fd0}}nav a{{margin-right:14px;white-space:nowrap;display:inline-block}}.cta{{display:inline-block;background:#1f6feb;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600}}@media screen and (prefers-color-scheme:dark){{:root{{color-scheme:dark}}body{{background:#12151c;color:#e6e9f0}}a{{color:#8ab8ff}}table{{background:#1a1f2a}}th,td{{border-color:#323a4b}}.note,.muted{{color:#a7b0c0}}.cta{{background:#8ab8ff;color:#0b1220}}}}@media print{{.cta{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}table{{break-inside:avoid}}h2,h3{{break-after:avoid}}}}@media(forced-colors:active){{.cta{{border:1px solid ButtonBorder}}}}</style><script type="application/ld+json">{ld}</script></head><body><main><nav><a href="{BASE}/meet/">Overlap meeting poll</a><a href="{BASE}/meet/clock/">World clock</a><a href="{BASE}/blog/">Guides</a></nav><h1>Best meeting times between cities</h1><p><strong>By city:</strong> {hubli}</p><p>Each page lists the time difference, the hours that work for both sides in winter and summer, and how daylight saving changes the gap.</p><p><strong>City not listed?</strong> Search for it in the poll: it shades the hours that suit your guests, wherever they are. Only want to compare the time now? Add it to the <a href="{BASE}/meet/clock/">world clock</a>.</p><p><a class="cta" href="../?ref=pair">Make a free poll for any cities →</a></p><h2>Guides</h2><ul><li><a href="{BASE}/blog/how-to-schedule-a-meeting-across-time-zones/">How to schedule a meeting across time zones</a></li><li><a href="{BASE}/blog/find-a-meeting-time-for-three-time-zones/">Finding a meeting time for 3+ time zones</a></li><li><a href="{BASE}/blog/async-vs-live-meetings-across-time-zones/">Async vs live meetings across time zones</a></li><li><a href="{BASE}/blog/time-zone-meeting-etiquette/">Time zone meeting etiquette</a></li><li><a href="{BASE}/blog/est-vs-edt-pst-vs-pdt/">EST vs EDT, PST vs PDT explained</a></li><li><a href="{BASE}/blog/scheduling-clients-other-time-zones-freelancer/">Scheduling clients in other time zones</a></li><li><a href="{BASE}/blog/how-long-should-a-cross-time-zone-meeting-be/">How long should a cross-time-zone meeting be?</a></li><li><a href="{BASE}/blog/rotate-meeting-times-fairly-across-time-zones/">How to rotate meeting times fairly</a></li><li><a href="{BASE}/blog/scheduling-across-the-international-date-line/">Scheduling across the date line</a></li><li><a href="{BASE}/blog/scheduling-with-half-hour-and-45-minute-time-zones/">Scheduling with India, Nepal and half-hour time zones</a></li><li><a href="{BASE}/blog/scheduling-between-the-americas-and-asia/">Scheduling between the Americas and Asia</a></li><li><a href="{BASE}/blog/scheduling-between-the-us-and-europe/">Scheduling between the US and Europe</a></li><li><a href="{BASE}/blog/scheduling-between-the-us-and-australia-new-zealand/">Scheduling between the US and Australia or New Zealand</a></li><li><a href="{BASE}/blog/scheduling-between-europe-and-asia/">Scheduling between Europe and Asia</a></li><li><a href="{BASE}/blog/scheduling-between-europe-and-australia-new-zealand/">Scheduling between Europe and Australia or New Zealand</a></li><li><a href="{BASE}/blog/scheduling-between-asia-and-australia-new-zealand/">Scheduling between Asia and Australia or New Zealand</a></li><li><a href="{BASE}/blog/scheduling-meetings-with-the-middle-east/">Scheduling meetings with the Middle East</a></li><li><a href="{BASE}/blog/scheduling-meetings-with-africa/">Scheduling meetings with Africa</a></li><li><a href="{BASE}/blog/follow-the-sun-handoff-across-time-zones/">Follow-the-sun handoffs across four time zones</a></li><li><a href="{BASE}/blog/daylight-saving-dates-2026-2027/">Daylight saving dates 2026–2027</a></li><li><a href="{BASE}/blog/when2meet-doodle-alternatives/">When2meet and Doodle alternatives for different time zones</a></li></ul><h2>City pairs</h2><ul>{li}</ul></main>{BEACON("time","../../")}</body></html>""")
def hub_best(n,share,shift):
    """W181: the answer of a hub page names the cities (it only counted them), and says where the date differs. Guard: windows.test.py."""
    tot=lambda p:sum(share[p]); o=sorted(share,key=lambda p:(-tot(p),C[p][0])); nm=lambda l:[C[p][0] for p in l]
    top=[p for p in o if tot(p)>=tot(o[min(2,len(o)-1)])]
    if len(top)>5: top=[p for p in top if tot(p)>tot(top[-1])] or top
    low=[p for p in o if tot(p)==tot(o[-1]) and p not in top]
    num=lambda m:f"{m/60:g}"
    def say(l):
        out=[]
        for p in l:
            x,y=sorted(share[p]); k=num(x) if x==y else f"{num(x)}–{num(y)}"
            if out and out[-1][1]==k: out[-1][0].append(C[p][0])
            else: out.append([[C[p][0]],k])
        t=[f"{both(a)} ({k}{' each' if len(a)>1 else ''})" for a,k in out]
        return "; ".join(t) if any(len(a)>1 for a,_ in out) else both(t)
    short=f"Of the {len(o)} cities we compare, {n} shares the most hours with {say(top)}."
    if low: short+=f" The fewest: {say(low)}."
    short+=f" The numbers are hours a day when it is 8 AM–9 PM in both cities, in {SEASONS[0][0]} and {SEASONS[1][0]} {YEAR}."
    d=""
    for k,w in ((1,"already the next day"),(-1,"still the previous day")):
        full=[p for p in o if shift.get(p)=={k}]; part=[p for p in o if k in shift.get(p,()) and len(shift[p])>1]
        if full: d+=f" At the shared hours it is {w} in {both(nm(full))}."
        if part: d+=f" For part of the shared hours it is {w} in {both(nm(part))}."
    if d: d+=" Open the city to see which weekdays work."
    return short,d
def both(a): return a[0] if len(a)<2 else ", ".join(a[:-1])+" and "+a[-1]
def hub(c):
    n,z,r=C[c]; url=f"{BASE}/meet/time/city/{c}/"
    partners=[(y if x==c else x) for x,y in P if c in (x,y)]
    rows=[]; share={}; shift={}  # W181: minutes shared (January, July); which day it is there at those hours (-1, 0, 1)
    for p in partners:
        pn,pz,_=C[p]
        d0=diff_h(z,pz,SEASONS[0][1]); d1=diff_h(z,pz,SEASONS[1][1])
        cw=window(z,pz,SEASONS[0][1]); cw1=window(z,pz,SEASONS[1][1])
        slug=f"{c}-and-{p}" if (c,p) in P else f"{p}-and-{c}"
        t=lambda x:re.sub(r" (?=[AP]M)","\u00a0",range_txt(x)) if x else "none"  # W108: a time never splits; a line may break only after the dash or comma
        share[p]=(mins(cw),mins(cw1))
        for x,g in ((cw,d0),(cw1,d1)):
            for a,b in x: shift.setdefault(p,set()).update((m+int(round(g*60)))//1440 for m in range(a,b,15))
        rows.append((-sum(share[p]),abs(d0),f'<tr><td><a href="../../{slug}/">{pn}</a></td><td>{sg(d0)}\u00a0h</td><td>{sg(d1)}\u00a0h</td><td>{t(cw)}</td><td>{t(cw1)}</td></tr>'))
    rows.sort(key=lambda x:x[:2])
    gl=[]
    for p in partners:
        g=guide_for(z,C[p][1])
        if g and g not in gl: gl.append(g)
    guides_html=("<h2>Regional guides</h2><ul>"+"".join(f'<li><a href="{BASE}/blog/{g[0]}/">{g[1]}</a></li>' for g in gl)+"</ul>") if gl else ""
    none=[C[p][0] for p in partners if not window(z,C[p][1],SEASONS[0][1]) and not window(z,C[p][1],SEASONS[1][1])]
    short,dates=hub_best(n,share,shift)  # W181
    if none: short+=f" No shared comfortable hour in either season with: {', '.join(none)}."
    short+=" "+clock_change_txt(n,z)
    title=f"{n} Time Difference & Meeting Hours With {len(partners)} Cities"  # W77: see page()
    desc=f"Time difference and shared working hours between {n} and {len(partners)} other cities, in {SEASONS[0][0]} and {SEASONS[1][0]} {YEAR}, DST-aware."
    oj=off(z,SEASONS[0][1]).total_seconds()/3600; oy=off(z,SEASONS[1][1]).total_seconds()/3600
    esc=lambda s:s.replace("&","&amp;").replace("<","&lt;")
    ld={"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":f"Which cities share the most hours with {n}?","acceptedAnswer":{"@type":"Answer","text":short}}]}
    body=f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">{CSP}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:type" content="website"><meta property="og:image" content="{BASE}/meet/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Overlap: find a meeting time across time zones"><meta property="og:site_name" content="Overlap by Helpful Studio"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{BASE}/meet/og.png">
<style>body{{margin:0;font:17px/1.65 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}}main{{max-width:820px;margin:0 auto;padding:24px 16px 64px}}a{{color:#1a5fd0}}nav a{{margin-right:14px;white-space:nowrap;display:inline-block}}.w{{overflow-x:auto}}.muted{{color:#5b6577}}table{{border-collapse:collapse;width:100%;font-size:15px}}td,th{{border-bottom:1px solid #dde2ea;padding:6px 8px;text-align:left}}@media(max-width:480px){{.w{{margin:0 -10px}}table{{font-size:13px}}td,th{{padding:7px 2px}}}}.cta{{display:inline-block;background:#1f6feb;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none}}@media screen and (prefers-color-scheme:dark){{:root{{color-scheme:dark}}body{{background:#12151c;color:#e6e9f0}}a{{color:#8ab8ff}}table{{background:#1a1f2a}}th,td{{border-color:#323a4b}}.note,.muted{{color:#a7b0c0}}.cta{{background:#8ab8ff;color:#0b1220}}}}@media print{{.cta{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}table{{break-inside:avoid}}h2,h3{{break-after:avoid}}}}@media(forced-colors:active){{.cta{{border:1px solid ButtonBorder}}}}</style>
<script type="application/ld+json">{json.dumps(ld)}</script></head><body><main>
<nav><a href="{BASE}/meet/">Overlap meeting poll</a><a href="{BASE}/meet/clock/">World clock</a><a href="{BASE}/meet/time/">City pairs</a><a href="{BASE}/blog/">Guides</a></nav>
<h1>Best Time to Meet With {n}</h1>
<h2>Which cities share the most hours with {n}?</h2>
<p><strong>Short answer:</strong> {esc(short)}</p>
<p><a class="cta" href="../../../?ref=pair#/?g={z}{kq(c).replace("&","&amp;")}">Poll your {n} group in 2 minutes →</a></p>
<h2>Time now in {n}</h2>
<p>{letters_txt(c)[:-1]} {"(no daylight saving)" if oj==oy else "(daylight saving)"}. <a href="../../../clock/#add={z}">See the current time in {n} next to your own clock →</a> (free world clock, works offline, no sign-up)</p>
<h2>{n} vs {len(partners)} cities</h2>
<p>Gap = how far ahead (+) or behind (-) the other city is from {n}. Shared window = hours both people are within 8 AM-9 PM, shown in {n} time. Most shared hours first.{dates}</p>
<div class="w"><table><thead><tr><th>City</th><th>Gap {SEASONS[0][0]}</th><th>Gap {SEASONS[1][0]}</th><th>Shared {SEASONS[0][0]}</th><th>Shared {SEASONS[1][0]}</th></tr></thead><tbody>{"".join(x[2] for x in rows)}</tbody></table></div>
<p><strong>City not listed?</strong> <a href="../../../?ref=pair#/?g={z}{kq(c).replace("&","&amp;")}">Search for it in the poll</a>: it shades the hours that suit your guests, wherever they are. Or <a href="../../">pick another city pair</a>.</p>
<p class="muted" style="font-size:14px">Computed from the IANA time zone database for {YEAR}. Click a city for the hour-by-hour table, 9-to-5 overlap and FAQ.</p>
{"<p>"+ko_link()+"</p>" if c=="seoul" else ""}{guides_html}
</main>{BEACON("hub","../../../../")}</body></html>"""
    os.makedirs(f"meet/time/city/{c}",exist_ok=True)
    open(f"meet/time/city/{c}/index.html","w").write(body)
    SHORT[f"city/{c}"]=(f"{n} time zone hub",short)
    return f"city/{c}"
def ko_link(z=None):
    """W165: Seoul pages link to the Korean calculator, opened on the page's other city (#zone, read by meet/korea-time/app.js). '' for a city it does not have."""
    name=dict((q,n) for n,q in build_ko.CITIES).get(z) if z else ""
    if name is None: return ""
    return f'<a lang="ko" hreflang="ko" href="{BASE}/meet/korea-time/{"#"+z if z else ""}">한국 시차 계산기{": "+name if z else ""}</a> (time difference calculator in Korean)'
SHORT={}  # slug -> (llms label, short answer) for llms.txt (GEO: facts, not boilerplate)
def main():
    items=[page(a,b) for a,b in P]
    for (a,b),(sl,_,sh) in zip(P,items): SHORT[sl]=(f"{C[a][0]} and {C[b][0]}",sh)
    index(items)
    hubs=[hub(c) for c in C if any(c in p for p in P)]
    json.dump([s for s,_,_ in items],open("meet/time/pages.json","w"))
    return [s for s,_,_ in items]+hubs
if __name__=="__main__": print(len(main()),"pages")
