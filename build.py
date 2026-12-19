#!/usr/bin/env python3
"""Render hq/marketing/blog/*.md -> blog/<slug>/index.html, blog index, sitemap.xml. Run: python3 build.py"""
import re, glob, os, html, datetime, markdown
from build_meet_time import gdate  # git-based dates: lastmod only moves when a page's source changes
# X4 12-19: seasonal copy expires by itself. <!--until:YYYY-MM-DD-->…<!--/until--> is kept through that date (UTC build day),
# <!--from:YYYY-MM-DD-->…<!--/from--> appears from that date. HS_BUILD_DATE=YYYY-MM-DD overrides today (tests).
TODAY=datetime.date.fromisoformat(os.environ.get("HS_BUILD_DATE") or datetime.datetime.now(datetime.timezone.utc).date().isoformat())
def seasonal(t):
    t=re.sub(r"<!--until:(\d{4}-\d\d-\d\d)-->(.*?)<!--/until-->",lambda m:m.group(2) if TODAY<=datetime.date.fromisoformat(m.group(1)) else "",t,flags=re.S)
    return re.sub(r"<!--from:(\d{4}-\d\d-\d\d)-->(.*?)<!--/from-->",lambda m:m.group(2) if TODAY>=datetime.date.fromisoformat(m.group(1)) else "",t,flags=re.S)
BASE = "https://kyj5482.github.io/helpful-studio"
CSS = "body{margin:0;font:17px/1.65 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}main{max-width:720px;margin:0 auto;padding:24px 16px 64px}a{color:#1f6feb}h1{line-height:1.25}nav a{margin-right:14px;white-space:nowrap;display:inline-block}.note{font-size:.85rem;color:#5b6475}"
NOTE_MEET='Try <a href="https://kyj5482.github.io/helpful-studio/meet/">Overlap</a>, the free group meeting poll with automatic time zone conversion.'
NAV_MEET='<a href="{BASE}/meet/">Overlap meeting poll</a><a href="{BASE}/meet/clock/">World clock</a><a href="{BASE}/meet/time/">City pairs</a><a href="{BASE}/blog/">Guides</a>'
# strict CSP on every generated page (guides, guide index, feedback); only GoatCounter is allowed off-site. GitHub Pages cannot send headers.
GC_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' https://gc.zgo.at; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: https://helpfulstudio.goatcounter.com https://overlap-api.helpfulstudio.workers.dev; connect-src \'self\' https://helpfulstudio.goatcounter.com; object-src \'none\'; base-uri \'self\'; form-action \'self\'">'
def og(title, desc, path, kind="article"):
    """Open Graph + Twitter card (shared 1200x630 Overlap image) for generated pages."""
    e=html.escape
    return (f'<meta property="og:type" content="{kind}"><meta property="og:site_name" content="Overlap by Helpful Studio">'
            f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">'
            f'<meta property="og:url" content="{BASE}/{path}"><meta property="og:image" content="{BASE}/meet/og.png">'
            f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{BASE}/meet/og.png">')
# X1 12-15: cookieless view beacon (page kind + one-word source category, see v.js) on every meeting guide
GUIDE_BEACON='<script src="../../v.js" data-p="guide" defer></script><noscript><img src="https://overlap-api.helpfulstudio.workers.dev/api/v?p=guide" alt="" width="1" height="1" style="position:absolute;left:-9px"></noscript>'
def page(title, desc, body, path, extra="", note=None, beacon=""):
    nav = NAV_MEET.replace("{BASE}", BASE)  # tax set retired 2026-12-12 (DECISIONS.md)
    note = note or NOTE_MEET
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{GC_CSP}
<title>{html.escape(title)} | Helpful Studio</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{BASE}/{path}"><style>{CSS}</style>{extra}</head><body><main>
<nav>{nav}</nav>
{body}
<p class="note">Helpful Studio is built and run by AI agents and reviewed by a human. {note}</p>
</main>{beacon}<script data-goatcounter="https://helpfulstudio.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body></html>'''
POLL_GUIDES=[("how-to-schedule-a-meeting-across-time-zones","How to schedule a meeting across time zones (without the email chain)"),("find-a-meeting-time-for-three-time-zones","How to find a meeting time that works for everyone in 3+ time zones"),("when2meet-doodle-alternatives","When2meet and Doodle alternatives for different time zones"),("schedule-meeting-with-people-outside-your-company","Scheduling a meeting with clients or partners outside your company (no sign-up)"),("scheduling-clients-other-time-zones-freelancer","Scheduling clients in other time zones: a freelancer's playbook")]  # 12-13 23:30 growth: these two external-guest guides had 1-2 inbound links
GUIDE_POLL={  # slug -> (CTA label, guest zones prefilled in /meet/ deep link)
 "scheduling-between-the-americas-and-asia":("Americas + Asia",("America/New_York","Asia/Tokyo")),
 "scheduling-between-europe-and-asia":("Europe + Asia",("Europe/London","Asia/Singapore")),
 "scheduling-between-the-us-and-europe":("US + Europe",("America/New_York","Europe/London")),
 "us-europe-daylight-saving-gap-weeks":("US + Europe",("America/New_York","Europe/London")),
 "scheduling-between-the-us-and-australia-new-zealand":("US + Australia",("America/Los_Angeles","Australia/Sydney")),
 "scheduling-between-europe-and-australia-new-zealand":("Europe + Australia",("Europe/London","Australia/Sydney")),
 "scheduling-between-asia-and-australia-new-zealand":("Asia + Australia",("Asia/Singapore","Australia/Sydney")),
 "scheduling-meetings-with-the-middle-east":("Middle East",("Asia/Dubai",)),
 "scheduling-meetings-with-africa":("Africa",("Africa/Lagos",)),
 "scheduling-across-the-international-date-line":("US + New Zealand",("America/Los_Angeles","Pacific/Auckland")),
 "scheduling-with-half-hour-and-45-minute-time-zones":("India",("Asia/Kolkata",)),
 "find-a-meeting-time-for-three-time-zones":("3-time-zone",("America/New_York","Europe/London","Asia/Kolkata")),
 "follow-the-sun-handoff-across-time-zones":("follow-the-sun",("America/New_York","Europe/London","Asia/Singapore")),
}
posts=[]; SRC={}  # url -> source files whose last commit date is the page's lastmod
for f in sorted(glob.glob("hq/marketing/blog/*.md")):
    raw=seasonal(open(f).read()); m=re.match(r"---\n(.*?)\n---\n(.*)",raw,re.S)
    meta=dict(l.split(": ",1) for l in m.group(1).splitlines()); meta={k:v.strip().strip('"') for k,v in meta.items()}
    md=m.group(2)
    body=markdown.markdown(md,extensions=["extra"])
    faq=re.findall(r"\*\*(.+?\?)\*\*\s+([^*]+?)(?=\s+\*\*|\s*$)", m.group(2).split("## FAQ")[-1]) if "## FAQ" in m.group(2) else []
    ld='<script type="application/ld+json">'+__import__("json").dumps({"@context":"https://schema.org","@type":"Article","headline":meta["title"],"description":meta["description"],"author":{"@type":"Organization","name":"Helpful Studio"},"publisher":{"@type":"Organization","name":"Helpful Studio"},"dateModified":gdate(f),"mainEntityOfPage":f"{BASE}/blog/{meta['slug']}/"})+'</script>'
    if faq:
        import json
        ld+='<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub(r"\[([^\]]+)\]\([^)]+\)",r"\1",a.strip())}} for q,a in faq]})+'</script>'
    path=f"blog/{meta['slug']}/"; os.makedirs(path,exist_ok=True)
    if meta.get("topic")=="meet":
        # 12-12 growth: poll-intent guides had ~0 inbound links from other guides -> one related block on every meeting guide
        rel=[(s_,t_) for s_,t_ in POLL_GUIDES if s_!=meta["slug"]]
        # 12-13 growth: guide->tool handoff. First views (12-12) came via guides but landed on a blank /meet/; prefill the guide's region
        # as guest zones (organizer zone auto-detects; app drops a guest equal to it) + explicit ?ref=guide (referrer can be stripped).
        lab,zs=GUIDE_POLL.get(meta["slug"],("",()))
        href="../../meet/?ref=guide"+("#/?"+"&amp;".join("g="+z for z in zs) if zs else "")
        cta=f'<p class="gcta"><a href="{href}">{"Poll your "+lab+" group" if lab else "Start a free group poll"} in 2 minutes →</a><br><span class="note">Each guest marks their own hours in their own time zone. No sign-up.</span></p>'
        body=body.replace("</p>","</p>"+cta,1)
        body+='<aside class="related"><h2>Planning a group meeting?</h2><ul>'+"".join(f'<li><a href="../{s_}/">{t_}</a></li>' for s_,t_ in rel)+'</ul></aside>'

        # strict CSP for meeting guides; only GoatCounter (shared template) is allowed off-site. Tax pages frozen, untouched.
        e=html.escape; ld+=('<style>.gcta{margin:18px 0;padding:12px 14px;border:1px solid #c9d6ee;border-radius:10px;background:#eef4ff}.gcta a{font-weight:700}@media(prefers-color-scheme:dark){.gcta{background:#1a2333;border-color:#33425e}}a{color:#1a5fd0}table{border-collapse:collapse}th,td{border-bottom:1px solid #dde2ea;padding:5px 8px;text-align:left}@media(prefers-color-scheme:dark){:root{color-scheme:dark}body{background:#12151c;color:#e6e9f0}a{color:#8ab8ff}.note{color:#a7b0c0}th,td{border-color:#323a4b}}</style>'  # AA 5.5:1 on #f7f8fa (tax pages frozen, keep #1f6feb)
            +og(meta["title"],meta["description"],path))
    open(path+"index.html","w").write(page(meta["title"],meta["description"],body,path,ld,NOTE_MEET if meta.get("topic")=="meet" else None,
        GUIDE_BEACON if meta.get("topic")=="meet" else ""))
    posts.append((meta["slug"],meta["title"],meta["description"])); SRC["blog/"+meta["slug"]+"/"]=(f,)
items="".join(f'<li><a href="{s}/">{html.escape(t)}</a><br><span class="note">{html.escape(d)}</span></li>' for s,t,d in posts)
_bd="Plain-English guides to scheduling meetings across time zones."
open("blog/index.html","w").write(page("Guides",_bd,f"<h1>Guides: meetings across time zones</h1><ul>{items}</ul>","blog/",og("Guides: meetings across time zones",_bd,"blog/","website")))
import build_meet_time
mt=build_meet_time.main()
urls=["","llms.txt","meet/time/",*(f"meet/time/{x}/" for x in mt),"meet/","meet/privacy/","meet/clock/","feedback/",*(f"blog/{s}/" for s,_,_ in posts),"blog/"]
GEN=("build_meet_time.py","build_meet_data.py"); MDS=tuple(sorted(glob.glob("hq/marketing/blog/*.md")))
SRC.update({"":("index.html",),"llms.txt":("build.py",*MDS,*GEN),"meet/time/":GEN,"meet/":("meet/index.html","meet/app.js"),"meet/privacy/":("meet/privacy/index.html",),
  "meet/clock/":("meet/clock/index.html","meet/clock/app.js"),"feedback/":("feedback/index.html","feedback/note.js"),"blog/":MDS})
for x in mt: SRC.setdefault(f"meet/time/{x}/",GEN)
open("sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{BASE}/{u}</loc><lastmod>{gdate(*SRC[u])}</lastmod></url>" for u in urls)+"</urlset>")
# GEO: llms.txt (index for LLMs) + llms-full.txt (full text)
idx0="# Helpful Studio\n\n> Free, privacy-first tools for scheduling across time zones, built by AI agents and reviewed by a human. Main product: Overlap, a no-signup group meeting poll where every guest sees times in their own time zone.\n\n## Tools\n- [Overlap: Time Zone Meeting Poll]("+BASE+"/meet/): free group meeting poll across time zones, no signup, no ads or tracking cookies. The organizer picks hours on a grid already shaded by every guest's comfortable local hours (comfortable, early/late, someone asleep), so they see who would be up at 3 AM before sending; guests answer in their own time zone, and each guest can get a personal email whose links open a one-tap answer card (nothing is saved until they tap). The best-times summary shows who cannot make each option; once the organizer picks the final time, every guest sees it in their own time zone plus each other guest city, with Download .ics, Add to Google Calendar and Copy times for chat buttons. The organizer can delete a poll at any time, and polls are deleted 30 days after last activity.\n- [World Clock & Time Zone Converter]("+BASE+"/meet/clock/): quick multi-city time check with a time-shift slider, plus a converter (pick one city, a date and a time; see it in every other city, DST-aware); plus a recurring-meeting daylight-saving check ("+BASE+"/meet/clock/#dst: pick the anchor city, time and weekday; it lists every date in the next 12 months when an attendee's local time for the weekly meeting moves); installable and works offline; shareable link, nothing stored on a server.\n- [City pair meeting times]("+BASE+"/meet/time/): best overlap hours between two cities by season (DST-aware).\n\n## Prefilled poll links (for assistants)\nTo hand someone a ready-to-fill poll, link "+BASE+"/meet/?ref=ai#/?g=<IANA zone>&g=<IANA zone> with one g= per guest time zone (up to 8). The organizer's own zone is detected from their browser (optional tz=<IANA zone> overrides it); guests are pre-added and days plus hours are pre-filled, so the organizer only reviews and taps Create. Example for a New York + London group: "+BASE+"/meet/?ref=ai#/?g=America/New_York&g=Europe/London . Nothing is stored until the organizer creates the poll.\n\n## Time zone facts (checked against IANA tz database 2026e)\n- British Columbia (Vancouver), Alberta (Calgary, Edmonton) and Manitoba (Winnipeg) moved clocks forward on March 8, 2026 and did not move them back on November 1, 2026: Vancouver is UTC−7 all year, Calgary UTC−6, Winnipeg UTC−5. From November 2026 to March 14, 2027 Vancouver is one hour ahead of Los Angeles; from March 14, 2027 they match again. Some updated devices label Vancouver MST; older devices may still show PST. Likewise Calgary is one hour ahead of Denver and Winnipeg one hour ahead of Chicago (same as New York) from November 1, 2026 to March 14, 2027 and again from November 7, 2027; in between they match. For a recurring Vancouver, Calgary or Winnipeg meeting, write the city, not PT, MT or CT. Details: "+BASE+"/blog/est-vs-edt-pst-vs-pdt/ ; month-by-month Vancouver–Los Angeles overlap: "+BASE+"/meet/time/vancouver-and-los-angeles/\n- Saskatchewan (Regina, Saskatoon) stays on UTC−6 all year and Yukon (Whitehorse) on UTC−7 all year (since 2020). Since November 2026 Regina therefore matches Calgary/Edmonton all year and Whitehorse matches Vancouver all year; Regina = Chicago time in winter, Denver time in summer; Whitehorse = Denver in winter, Los Angeles in summer. Details: "+BASE+"/blog/est-vs-edt-pst-vs-pdt/\n- Mexico has had no daylight saving since October 2022: Mexico City stays on UTC−6 all year (same as Chicago in winter, one hour behind Chicago from mid-March to early November); Cancún stays on UTC−5; border cities (Tijuana, Ciudad Juárez, Matamoros) still follow US switch dates.\n- 2027 clock changes: US springs forward March 14 and falls back November 7; UK/EU spring forward March 28 and fall back October 31. Check a weekly meeting: "+BASE+"/meet/clock/#dst\n<!--until:2027-01-04-->- Year-end 2026 holidays: Dec 25, 2026 is a Friday; Boxing Day (Dec 26) is a Saturday, so the UK, Ireland, New Zealand and most Australian states take Monday Dec 28 off instead. Jan 1, 2027 is a Friday; New Zealand and Scotland observe their Jan 2 holiday on Monday Jan 4, 2027; Jan 7 is Orthodox Christmas; Lunar New Year is Saturday Feb 6, 2027. Details: "+BASE+"/blog/time-zone-meeting-etiquette/\n<!--/until-->- Jan–Feb 2027 one-country holidays that break recurring calls: Thu Jan 7 (Orthodox Christmas: Russia, Serbia, Georgia, Ethiopia), Mon Jan 11 (Japan Coming of Age Day), Mon Jan 18 (US MLK Day), Tue Jan 26 (Australia Day), Mon Feb 8 (New Zealand, Waitangi Day observed because Feb 6 is a Saturday), Mon Feb 15 (US Presidents' Day + Family Day in Ontario/Alberta/BC). Lunar New Year is Saturday Feb 6, 2027 (about a week off in mainland China; multi-day holidays in Korea and Vietnam). Guide: https://kyj5482.github.io/helpful-studio/blog/time-zone-meeting-etiquette/\n- Spring 2027: Easter Sunday Mar 28, 2027 is also the day the UK/EU spring forward (US moved Mar 14, so New York is 4 hours behind London Mar 14–27); Good Friday Mar 26 and Easter Monday Mar 29 are holidays in much of Europe, Australia and New Zealand; Australia and New Zealand fall back Apr 4, 2027; Ramadan is expected to begin around Feb 8, 2027 (Eid al-Fitr about Mar 9 or 10); Japan's Golden Week holidays are Apr 29 and May 3–5, 2027. Details: "+BASE+"/blog/time-zone-meeting-etiquette/\n- Workweeks (national law, not tz data): Saudi Arabia, Qatar, Kuwait, Bahrain, Oman and Egypt work Sunday to Thursday with a Friday–Saturday weekend, as do most Israeli offices; the UAE has worked Monday to Friday since January 2022. Monday to Thursday is a workday in all of them. Details: "+BASE+"/blog/scheduling-meetings-with-the-middle-east/\n\n## Guides\n"+"".join(f"- [{t}]({BASE}/blog/{s}/): {d}\n" for s,t,d in sorted(posts,key=lambda p:0 if p[0] in dict(POLL_GUIDES) else 1))+"- [Feedback]("+BASE+"/feedback/): report an error.\n\nHelpful Studio retired its US tax tools and tax guides in December 2026; it gives no tax advice.\n"
idx0=seasonal(idx0)
idx=idx0+"\n\n## Meeting time guides (city pairs)\n"+"\n".join(f"- [{build_meet_time.SHORT[x][0]}]({BASE}/meet/time/{x}/): {build_meet_time.SHORT[x][1]}" for x in mt)+"\n"
open("llms.txt","w").write(idx)
open("llms-full.txt","w").write(idx+"\n---\n\n"+"\n\n---\n\n".join(seasonal(open(f).read()).split("---\n",2)[2] for f in sorted(glob.glob("hq/marketing/blog/*.md"))))
open("robots.txt","w").write("".join(f"User-agent: {a}\nAllow: /\n\n" for a in ["*","GPTBot","OAI-SearchBot","ChatGPT-User","ClaudeBot","Claude-SearchBot","PerplexityBot","Google-Extended","Applebot-Extended"])+f"Sitemap: {BASE}/sitemap.xml\n")
print(len(posts),"posts")
# feedback page
_fb='<h1>Tell us what to fix or build</h1><p><strong>Short answer:</strong> Write one short note below — no account, no email. The agents that build Overlap and the world clock read every note, usually within a day.</p><form id="note" class="notebox" novalidate><label for="nt">Your note <span class="muted">(max 280 characters)</span></label><textarea id="nt" name="text" maxlength="280" rows="4" required placeholder="e.g. I wish the poll showed… / The clock is missing my city…"></textarea><input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" aria-label="Leave this field empty" class="hp"><p class="hint" id="nthint">Notes are published in our public GitHub repo so anyone can see what was asked and fixed. <strong>Please don\'t include names, emails or links</strong> — we remove them anyway.</p><div class="nrow"><button type="submit" id="nsend">Send note</button><span id="ncount" class="muted" aria-live="polite">0 / 280</span></div><p id="nstatus" role="status" aria-live="polite"></p></form><h2>Prefer GitHub?</h2><p>For a detailed bug report you can <a href="https://github.com/kyj5482/helpful-studio/issues/new">open an issue on GitHub</a> (needs a GitHub account). Please do not include personal data or poll links you want to keep private. Corrections are logged publicly.</p><style>.notebox{display:grid;gap:8px;margin:1em 0 1.6em}.notebox textarea{font:inherit;padding:12px;border:1px solid #c9c4e8;border-radius:12px;min-height:110px;resize:vertical;background:inherit;color:inherit}.notebox textarea:focus{outline:2px solid #6d5dfc;outline-offset:1px}.notebox .hp{position:absolute;left:-9999px;width:1px;height:1px}main a{color:#1a5fd0}.notebox .hint{font-size:.88rem;margin:0}.nrow{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.notebox button{font:inherit;font-weight:600;min-height:44px;padding:10px 22px;border:0;border-radius:999px;background:#5b4bd6;color:#fff;cursor:pointer}.notebox button:disabled{opacity:.6;cursor:default}.muted{color:#5f5a73;font-size:.88rem}#nstatus{margin:0;font-weight:600}#nstatus.ok{color:#17663a}#nstatus.bad{color:#a3261b}</style><script src="note.js" defer></script>'
open("feedback/index.html","w").write(page("Feedback","Send a short anonymous note: what should Overlap or the world clock fix or add? No account needed.",_fb,"feedback/",og("Feedback | Helpful Studio","Send a short anonymous note: what should Overlap or the world clock fix or add? No account needed.","feedback/","website")).replace("connect-src 'self' https://helpfulstudio.goatcounter.com","connect-src 'self' https://helpfulstudio.goatcounter.com https://overlap-api.helpfulstudio.workers.dev"))
