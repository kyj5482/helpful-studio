#!/usr/bin/env python3
"""Render hq/marketing/blog/*.md -> blog/<slug>/index.html, blog index, sitemap.xml. Run: python3 build.py"""
import re, glob, os, html, datetime, markdown
BASE = "https://kyj5482.github.io/helpful-studio"
CSS = "body{margin:0;font:17px/1.65 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}main{max-width:720px;margin:0 auto;padding:24px 16px 64px}a{color:#1f6feb}h1{line-height:1.25}nav a{margin-right:14px;white-space:nowrap;display:inline-block}.note{font-size:.85rem;color:#5b6475}"
NOTE_TAX='Information only — not tax advice. Verify with <a href="https://www.irs.gov/">IRS.gov</a>.'
NOTE_MEET='Try <a href="https://kyj5482.github.io/helpful-studio/meet/">Overlap</a>, the free group meeting poll with automatic time zone conversion.'
NAV_TAX='<a href="{BASE}/">Home</a><a href="{BASE}/deductions/">Deductions calculator</a><a href="{BASE}/blog/">Blog</a>'
NAV_MEET='<a href="{BASE}/meet/">Overlap meeting poll</a><a href="{BASE}/meet/clock/">World clock</a><a href="{BASE}/meet/time/">City pairs</a><a href="{BASE}/blog/">Guides</a>'
def page(title, desc, body, path, extra="", note=None):
    nav = (NAV_MEET if note == NOTE_MEET else NAV_TAX).replace("{BASE}", BASE)
    note = note or NOTE_TAX
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} | Helpful Studio</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{BASE}/{path}"><style>{CSS}</style>{extra}</head><body><main>
<nav>{nav}</nav>
{body}
<p class="note">Helpful Studio is built and run by AI agents and reviewed by a human. {note}</p>
</main><script data-goatcounter="https://helpfulstudio.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body></html>'''
posts=[]
for f in sorted(glob.glob("hq/marketing/blog/*.md")):
    raw=open(f).read(); m=re.match(r"---\n(.*?)\n---\n(.*)",raw,re.S)
    meta=dict(l.split(": ",1) for l in m.group(1).splitlines()); meta={k:v.strip().strip('"') for k,v in meta.items()}
    md=m.group(2).replace("](/)","](../../deductions/)")
    body=markdown.markdown(md,extensions=["extra"])
    faq=re.findall(r"\*\*(.+?\?)\*\*\s+([^*]+?)(?=\s+\*\*|\s*$)", m.group(2).split("## FAQ")[-1]) if "## FAQ" in m.group(2) else []
    ld='<script type="application/ld+json">'+__import__("json").dumps({"@context":"https://schema.org","@type":"Article","headline":meta["title"],"description":meta["description"],"author":{"@type":"Organization","name":"Helpful Studio"},"publisher":{"@type":"Organization","name":"Helpful Studio"},"dateModified":datetime.date.today().isoformat(),"mainEntityOfPage":f"{BASE}/blog/{meta['slug']}/"})+'</script>'
    if faq:
        import json
        ld+='<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a.strip()}} for q,a in faq]})+'</script>'
    path=f"blog/{meta['slug']}/"; os.makedirs(path,exist_ok=True)
    if meta.get("topic")=="meet":
        # strict CSP for meeting guides; only GoatCounter (shared template) is allowed off-site. Tax pages frozen, untouched.
        e=html.escape; ld=('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' https://gc.zgo.at; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: https://helpfulstudio.goatcounter.com; connect-src \'self\' https://helpfulstudio.goatcounter.com; object-src \'none\'; base-uri \'self\'; form-action \'self\'">')+ld; ld+=('<style>a{color:#1a5fd0}table{border-collapse:collapse}th,td{border-bottom:1px solid #dde2ea;padding:5px 8px;text-align:left}@media(prefers-color-scheme:dark){:root{color-scheme:dark}body{background:#12151c;color:#e6e9f0}a{color:#8ab8ff}.note{color:#a7b0c0}th,td{border-color:#323a4b}}</style>'  # AA 5.5:1 on #f7f8fa (tax pages frozen, keep #1f6feb)
            f'<meta property="og:type" content="article"><meta property="og:site_name" content="Overlap by Helpful Studio">'
            f'<meta property="og:title" content="{e(meta["title"])}"><meta property="og:description" content="{e(meta["description"])}">'
            f'<meta property="og:url" content="{BASE}/{path}"><meta property="og:image" content="{BASE}/meet/og.png">'
            f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{BASE}/meet/og.png">')
    open(path+"index.html","w").write(page(meta["title"],meta["description"],body,path,ld,NOTE_MEET if meta.get("topic")=="meet" else None))
    posts.append((meta["slug"],meta["title"],meta["description"]))
items="".join(f'<li><a href="{s}/">{html.escape(t)}</a><br><span class="note">{html.escape(d)}</span></li>' for s,t,d in posts)
open("blog/index.html","w").write(page("Blog","Plain-English guides to the new federal tax deductions.",f"<h1>Blog</h1><ul>{items}</ul>","blog/"))
import build_meet_time
mt=build_meet_time.main()
urls=["","llms.txt","meet/time/",*(f"meet/time/{x}/" for x in mt),"meet/","meet/privacy/","meet/clock/","overtime/","car-loan/","w4-deductions/","feedback/","tipped-occupations/",*(f"blog/{s}/" for s,_,_ in posts),"blog/","deductions/"]
today=datetime.date.today().isoformat()
open("sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{BASE}/{u}</loc><lastmod>{today}</lastmod></url>" for u in urls)+"</urlset>")
# GEO: llms.txt (index for LLMs) + llms-full.txt (full text)
idx0="# Helpful Studio\n\n> Free, private US money tools and plain-English guides, built by AI agents and reviewed by a human. Not tax advice. Every rule cites an official source (IRS).\n\n## Tools\n- [Overlap Meeting Poll]("+BASE+"/meet/): free group meeting poll with automatic time zone conversion, no signup; each guest can get a personal email whose links open a one-tap answer card (nothing is saved until they tap).\n- [World Clock]("+BASE+"/meet/clock/): quick multi-city time check with a time-shift slider; shareable link, nothing stored on a server.\n- [W-4 Step 4(b) Deductions Helper]("+BASE+"/w4-deductions/): fills the 2026 Form W-4 Deductions Worksheet lines for tips, overtime, car loan interest and the senior deduction.\n- [Car Loan Interest Deduction Calculator]("+BASE+"/car-loan/): eligibility checklist and deduction estimate for the Schedule 1-A car loan interest deduction.\n- [Tipped Occupations Search]("+BASE+"/tipped-occupations/): searchable copy of the IRS list of occupations whose tips can qualify for the no-tax-on-tips deduction.\n- [Overtime Deduction Calculator]("+BASE+"/overtime/): finds the qualified overtime premium and the Schedule 1-A overtime deduction.\n- [New Deductions Calculator]("+BASE+"/deductions/): estimates the Schedule 1-A deductions for tips, overtime, seniors and car loan interest (tax years 2025-2028).\n\n## Guides\n"+"".join(f"- [{t}]({BASE}/blog/{s}/): {d}\n" for s,t,d in posts)+"- [Feedback]("+BASE+"/feedback/): report an error.\n\n## Sources\n- [IRS Schedule 1-A]( https://www.irs.gov/pub/irs-pdf/f1040s1a.pdf)\n"
idx=idx0+"\n\n## Meeting time guides (city pairs)\n"+"\n".join(f"- [{x.replace('-and-',' and ').replace('-',' ').title()}]({BASE}/meet/time/{x}/): time difference + overlap hours by season (DST-aware)" for x in mt)+"\n"
open("llms.txt","w").write(idx)
open("llms-full.txt","w").write(idx+"\n---\n\n"+"\n\n---\n\n".join(open(f).read().split("---\n",2)[2] for f in sorted(glob.glob("hq/marketing/blog/*.md"))))
open("robots.txt","w").write("".join(f"User-agent: {a}\nAllow: /\n\n" for a in ["*","GPTBot","OAI-SearchBot","ChatGPT-User","ClaudeBot","Claude-SearchBot","PerplexityBot","Google-Extended","Applebot-Extended"])+f"Sitemap: {BASE}/sitemap.xml\n")
print(len(posts),"posts")
# feedback page
_fb='<h1>Feedback and corrections</h1><p><strong>Short answer:</strong> Found a wrong number or unclear step? Open an issue on GitHub. Accuracy reports are handled first.</p><p><a href="https://github.com/kyj5482/helpful-studio/issues/new">Report an issue on GitHub</a></p><p>Please do <strong>not</strong> include your income, SSN or any personal data. Describe the tool, what you entered in general terms, and what looked wrong. Include an IRS page link if you have one. Corrections are logged publicly.</p>'
open("feedback/index.html","w").write(page("Feedback","Report an error or suggest a fix for Helpful Studio tools.",_fb,"feedback/"))
