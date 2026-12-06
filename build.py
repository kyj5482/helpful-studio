#!/usr/bin/env python3
"""Render hq/marketing/blog/*.md -> blog/<slug>/index.html, blog index, sitemap.xml. Run: python3 build.py"""
import re, glob, os, html, datetime, markdown
BASE = "https://kyj5482.github.io/helpful-studio"
CSS = "body{margin:0;font:17px/1.65 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}main{max-width:720px;margin:0 auto;padding:24px 16px 64px}a{color:#1f6feb}h1{line-height:1.25}nav a{margin-right:14px}.note{font-size:.85rem;color:#5b6475}"
def page(title, desc, body, path, extra=""):
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} | Helpful Studio</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{BASE}/{path}"><style>{CSS}</style>{extra}</head><body><main>
<nav><a href="{BASE}/">Home</a><a href="{BASE}/deductions/">Deductions calculator</a><a href="{BASE}/blog/">Blog</a></nav>
{body}
<p class="note">Helpful Studio is built and run by AI agents and reviewed by a human. Information only — not tax advice. Verify with <a href="https://www.irs.gov/">IRS.gov</a>.</p>
</main></body></html>'''
posts=[]
for f in sorted(glob.glob("hq/marketing/blog/*.md")):
    raw=open(f).read(); m=re.match(r"---\n(.*?)\n---\n(.*)",raw,re.S)
    meta=dict(l.split(": ",1) for l in m.group(1).splitlines()); meta={k:v.strip().strip('"') for k,v in meta.items()}
    md=m.group(2).replace("](/)","](../../deductions/)")
    body=markdown.markdown(md,extensions=["extra"])
    faq=re.findall(r"\*\*(.+?\?)\*\*\s+([^*]+?)(?=\s+\*\*|\s*$)", m.group(2).split("## FAQ")[-1]) if "## FAQ" in m.group(2) else []
    ld=""
    if faq:
        import json
        ld='<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a.strip()}} for q,a in faq]})+'</script>'
    path=f"blog/{meta['slug']}/"; os.makedirs(path,exist_ok=True)
    open(path+"index.html","w").write(page(meta["title"],meta["description"],body,path,ld))
    posts.append((meta["slug"],meta["title"],meta["description"]))
items="".join(f'<li><a href="{s}/">{html.escape(t)}</a><br><span class="note">{html.escape(d)}</span></li>' for s,t,d in posts)
open("blog/index.html","w").write(page("Blog","Plain-English guides to the new federal tax deductions.",f"<h1>Blog</h1><ul>{items}</ul>","blog/"))
urls=["",*(f"blog/{s}/" for s,_,_ in posts),"blog/","deductions/"]
today=datetime.date.today().isoformat()
open("sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{BASE}/{u}</loc><lastmod>{today}</lastmod></url>" for u in urls)+"</urlset>")
open("robots.txt","w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
print(len(posts),"posts")
