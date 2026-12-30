# QA crawl of the LIVE site: sitemap URLs 200, JSON-LD parses, per HTML page title/description/canonical/OG/og:image/viewport/lang/CSP meta, no noindex, unique titles,
# internal links, no orphan pages (hubs >=3 inbound), removed-tax stubs stay noindex, dev/test files 404, every meeting guide has a valid ?ref=guide CTA, llms.txt/llms-full URLs 200 + valid ref/g= zones, FAQPage Q+A text visible on page. Exit code = number of failed checks (qa-all PASS means 0). Run: python3 meet/site-crawl.py
import re,json,urllib.request,urllib.parse,concurrent.futures as cf,ssl
B="https://kyj5482.github.io/helpful-studio/"
import os, time
ctx=ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE") or ("/root/.ccr/ca-bundle.crt" if os.path.exists("/root/.ccr/ca-bundle.crt") else None))
def get(u,tries=4):
    # 12-15 QA: retries on network errors only (12-23: 4 tries of 8 s; a normal answer takes 0.3 s, a hung connection never answers) (proxy resets/timeouts made a LIVE run report 5 false failures);
    # real HTTP status codes (404/500) are never retried, so broken pages still fail.
    for i in range(tries):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"hs-qa"}),context=ctx,timeout=8)
            return r.status,r.read().decode("utf-8","replace")
        except urllib.error.HTTPError as e: return e.code,""
        except Exception as e:
            if i==tries-1: return str(e),""
            time.sleep(1)
st,sm=get(B+"sitemap.xml"); urls=re.findall(r"<loc>(.*?)</loc>",sm)
print("sitemap",st,len(urls))
pages={}
with cf.ThreadPoolExecutor(16) as ex:
    for u,(s,b) in zip(urls,ex.map(get,urls)): pages[u]=(s,b)
bad=[u for u,(s,b) in pages.items() if s!=200]; print("non200",bad)
# 12-13 21:30 incident: GitHub Pages served HTTP 200 with EMPTY bodies for 77/227 pages (artifact was intact) — name it explicitly
empty=[u for u,(s,b) in pages.items() if s==200 and not (b or "").strip()]; print("empty200",len(empty),empty[:5])
links=set(); inbound={}; ld=0; lderr=[]; notitle=[]; nodesc=[]; nocanon=[]; ogmiss=[]
def is_html(u): return not re.search(r'\.(txt|xml|json)$',u)
miss={k:[] for k in ("ogimage","viewport","lang","csp","noindex")}; titles={}
for u,(s,b) in pages.items():
    if s==200 and is_html(u):
        for k,pat in (("ogimage","og:image"),("viewport",'name="viewport"'),("lang","<html lang="),("csp",'http-equiv="Content-Security-Policy"')):
            if pat not in b: miss[k].append(u)
        if "noindex" in b: miss["noindex"].append(u)
        m=re.search(r"<title>([^<]*)</title>",b)
        if m: titles.setdefault(m.group(1).strip(),[]).append(u)
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>',b,re.S):
        ld+=1
        try: json.loads(blk)
        except Exception as e: lderr.append((u,str(e)[:60]))
    if not is_html(u): continue
    if not re.search(r"<title>[^<]{5,}</title>",b): notitle.append(u)
    if 'name="description"' not in b: nodesc.append(u)
    if 'rel="canonical"' not in b: nocanon.append(u)
    if 'og:title' not in b: ogmiss.append(u)
    for h in re.findall(r'href="([^"#]+)',b):
        if "'" in h or "+" in h: continue  # JS string concatenation, not a link
        a=urllib.parse.urljoin(u,h)
        if a.startswith(B) :
            a=a.split("?")[0]; links.add(a)
            if a!=u: inbound.setdefault(a,set()).add(u)
print("jsonld",ld,"errors",lderr[:5]); print("notitle",notitle[:5]); print("nodesc",len(nodesc),nodesc[:5]); print("nocanon",len(nocanon),nocanon[:5]); print("noog",len(ogmiss)); [print(x) for x in ogmiss]
todo=[l for l in links if l not in pages]
with cf.ThreadPoolExecutor(16) as ex:
    res=list(ex.map(lambda l:(l,get(l)[0]),todo))
print("internal links",len(links),"extra checked",len(todo),"broken",[r for r in res if r[1]!=200])
notinsm=[l for l,s in res if s==200 and l.endswith("/") ]
print("200 but not in sitemap",len(notinsm),notinsm[:10])
dups=[(t,v) for t,v in titles.items() if len(v)>1]
for k,v in miss.items(): print(k,len(v),v[:4])
print("duplicate titles",len(dups),dups[:3])
STUBS=["overtime/","deductions/","car-loan/","w4-deductions/","tipped-occupations/","blog/2026-tax-brackets-standard-deduction/"]
stubbad=[]
for p in STUBS:
    s_,b_=get(B+p)
    if s_!=200 or "noindex" not in b_: stubbad.append((p,s_))
print("tax stubs 200+noindex",len(STUBS)-len(stubbad),"/",len(STUBS),stubbad)
# dev-only files must NOT be published (pages.yml strips them since 12-12 20:55)
DEV=["meet/qa-all.sh","meet/two-minute.playwright.js","meet/tz.test.js","meet/site-crawl.py","meet/perf-budget.py"]
devpub=[d for d in DEV if get(B+d)[0]!=404]
print("dev files 404",len(DEV)-len(devpub),"/",len(DEV),devpub)
# 12-13 QA: guide->tool handoff (build.py GUIDE_POLL) — every meeting guide has a .gcta link to /meet/?ref=guide; prefilled g= zones must be valid IANA
from zoneinfo import ZoneInfo
gctabad=[]; gctan=0
for u,(s,b) in pages.items():
    if s!=200 or not re.match(re.escape(B)+r"blog/[^/]+/$",u) or "noindex" in b: continue
    gctan+=1; m=re.search(r'class="gcta"><a href="([^"]+)"',b)
    if not m or "meet/?ref=guide" not in m.group(1): gctabad.append(u); continue
    for z in re.findall(r"g=([A-Za-z_/+-]+)",m.group(1).replace("&amp;","&")):
        try: ZoneInfo(z)
        except Exception: gctabad.append((u,z))
print("guide CTA checked",gctan,"bad",len(gctabad),gctabad[:4])
# X1 12-15: every indexable page that the views table should measure carries the v.js beacon with the right page kind
beaconbad=[]
for u,(s_,b) in pages.items():
    if s_!=200 or "noindex" in b or not u.endswith("/"): continue
    k=("home" if u==B else "glist" if u==B+"blog/" else "guide" if re.match(re.escape(B)+r"blog/[^/]+/$",u) else "hub" if "/meet/time/city/" in u
       else "time" if u==B+"meet/time/" else "pair" if "/meet/time/" in u else "clock" if u==B+"meet/clock/" else "dst" if u==B+"meet/dst/" else "ko" if u==B+"meet/korea-time/" else "host" if u==B+"host/" else None)
    if k and not re.search(r'<script src="[./]*v\.js" data-p="'+k+'"',b): beaconbad.append((u,k))
print("beacon checked, bad",len(beaconbad),beaconbad[:4])
# 12-15 growth: markdown list without a blank line before it renders as raw "- " lines inside <p> (etiquette guide holiday list shipped that way)
rawmd=[]
for u,(s_,b) in pages.items():
    if s_!=200 or not u.endswith("/"): continue
    for p_ in re.findall(r"<p>(.*?)</p>",b,re.S):
        if re.search(r"\n(- |\* |\d+\. )\S",p_): rawmd.append((u,p_[:40])); break
print("raw markdown lists, bad",len(rawmd),rawmd[:4])
# 12-13 growth: pair + hub CTAs carry explicit ?ref=pair (referrer can be stripped) — same rule as guides
pctabad=[u for u,(s,b) in pages.items() if s==200 and re.match(re.escape(B)+r"meet/time/(city/)?[^/]+-?[^/]*/$",u) and 'class="cta"' in b and not re.search(r'class="cta" href="[^"]*\?ref=pair#/',b)]
print("pair/hub CTA without ref=pair",len(pctabad),pctabad[:4])
# 12-13 QA: llms.txt / llms-full.txt are what AI assistants read — every own-site URL must be 200, every /meet/?ref= link a whitelisted ref with valid IANA g= zones
REFW=set(re.search(r"REFS = new Set\(\[([^\]]+)\]",open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","meet-api","worker.js")).read()).group(1).replace("'","").split(","))
llmsbad=[]; llmsurls=set()
for f in ("llms.txt","llms-full.txt"):
    s_,t_=get(B+f)
    if s_!=200: llmsbad.append((f,s_)); continue
    for x in re.findall(r"https://kyj5482\.github\.io/helpful-studio/[^\s)\]>\"'<]*",t_):
        x=x.rstrip(".,;")
        llmsurls.add(x)
for x in sorted(llmsurls):
    if "/meet/?ref=" in x:
        r=re.search(r"\?ref=([a-z]+)",x).group(1)
        if r not in REFW: llmsbad.append((x,"ref "+r))
        for z in re.findall(r"[#&?]g=([A-Za-z_/+-]+)",x):
            try: ZoneInfo(z)
            except Exception: llmsbad.append((x,"zone "+z))
with cf.ThreadPoolExecutor(16) as ex:
    for x,(s_,_) in zip(sorted(llmsurls),ex.map(get,[u.split("#")[0] for u in sorted(llmsurls)])):
        if s_!=200: llmsbad.append((x,s_))
print("llms URLs checked",len(llmsurls),"bad",len(llmsbad),llmsbad[:4])
# orphans: every sitemap HTML page (except home) needs >=1 inbound internal link; city hubs >=3 (12-12 23:25 pair pages link both hubs)
orphans=[u for u,(s,b) in pages.items() if s==200 and is_html(u) and u!=B and not inbound.get(u)]
weakhubs=[(u,len(inbound.get(u,()))) for u in pages if "/meet/time/city/" in u and len(inbound.get(u,()))<3]
print("orphan pages",len(orphans),orphans[:5]); print("hubs <3 inbound",len(weakhubs),weakhubs[:5])
# 12-14 QA: Google FAQ rich-result rule — every FAQPage Question (and its answer text) must be visible on the page, not only in JSON-LD
import html as _h
def _norm(t): return re.sub(r" ([,.;:!?)])",r"\1",re.sub(r"\s+"," ",_h.unescape(re.sub(r"<[^>]+>"," ",t)))).strip().lower()
faqbad=[]; faqn=0
for u,(s,b) in pages.items():
    if s!=200 or not is_html(u): continue
    vis=_norm(re.sub(r"<script.*?</script>|<style.*?</style>","",b,flags=re.S))
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>',b,re.S):
        try: d=json.loads(blk)
        except Exception: continue
        for it in (d if isinstance(d,list) else [d]):
            if not isinstance(it,dict) or it.get("@type")!="FAQPage": continue
            for q in it.get("mainEntity",[]):
                faqn+=1; qn=_norm(q.get("name","")); an=_norm((q.get("acceptedAnswer") or {}).get("text",""))[:60]
                if qn not in vis: faqbad.append((u,"Q:"+qn[:50]))
                elif an and an not in vis: faqbad.append((u,"A:"+an[:50]))
print("FAQ questions checked",faqn,"not visible",len(faqbad),faqbad[:5])
if os.environ.get("FAQ_ALL"): [print(" ",x) for x in faqbad]
broken=[r for r in res if r[1]!=200]
checks={"sitemap":st!=200 or len(urls)<50,"non200":bad,"empty200":empty,"jsonld":lderr,"notitle":notitle,"nodesc":nodesc,"nocanon":nocanon,"noog":ogmiss,
 "broken":broken,"notinsm":notinsm,"dups":dups,"stubs":stubbad,"devpub":devpub,"gcta":gctabad,"pcta":pctabad,"orphans":orphans,"weakhubs":weakhubs,"llms":llmsbad,"faqvis":faqbad,"beacon":beaconbad,"rawmd":rawmd,**miss}
fails=[k for k,v in checks.items() if v]
print("CRAWL:", "PASS" if not fails else "FAIL "+",".join(fails))
raise SystemExit(len(fails))
