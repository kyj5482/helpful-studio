# QA crawl of the LIVE site: sitemap URLs 200, JSON-LD parses, title/description/canonical/OG presence, internal links. Run: python3 meet/site-crawl.py
import re,json,urllib.request,urllib.parse,concurrent.futures as cf,ssl
B="https://kyj5482.github.io/helpful-studio/"
import os
ctx=ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE") or ("/root/.ccr/ca-bundle.crt" if os.path.exists("/root/.ccr/ca-bundle.crt") else None))
def get(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"hs-qa"}),context=ctx,timeout=30)
        return r.status,r.read().decode("utf-8","replace")
    except urllib.error.HTTPError as e: return e.code,""
    except Exception as e: return str(e),""
st,sm=get(B+"sitemap.xml"); urls=re.findall(r"<loc>(.*?)</loc>",sm)
print("sitemap",st,len(urls))
pages={}
with cf.ThreadPoolExecutor(16) as ex:
    for u,(s,b) in zip(urls,ex.map(get,urls)): pages[u]=(s,b)
bad=[u for u,(s,b) in pages.items() if s!=200]; print("non200",bad)
links=set(); ld=0; lderr=[]; notitle=[]; nodesc=[]; nocanon=[]; ogmiss=[]
for u,(s,b) in pages.items():
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>',b,re.S):
        ld+=1
        try: json.loads(blk)
        except Exception as e: lderr.append((u,str(e)[:60]))
    if not re.search(r"<title>[^<]{5,}</title>",b): notitle.append(u)
    if 'name="description"' not in b: nodesc.append(u)
    if 'rel="canonical"' not in b: nocanon.append(u)
    if 'og:title' not in b: ogmiss.append(u)
    for h in re.findall(r'href="([^"#]+)',b):
        if "'" in h or "+" in h: continue  # JS string concatenation, not a link
        a=urllib.parse.urljoin(u,h)
        if a.startswith(B) : links.add(a.split("?")[0])
print("jsonld",ld,"errors",lderr[:5]); print("notitle",notitle[:5]); print("nodesc",len(nodesc),nodesc[:5]); print("nocanon",len(nocanon),nocanon[:5]); print("noog",len(ogmiss)); [print(x) for x in ogmiss]
todo=[l for l in links if l not in pages]
with cf.ThreadPoolExecutor(16) as ex:
    res=list(ex.map(lambda l:(l,get(l)[0]),todo))
print("internal links",len(links),"extra checked",len(todo),"broken",[r for r in res if r[1]!=200])
notinsm=[l for l,s in res if s==200 and l.endswith("/") ]
print("200 but not in sitemap",len(notinsm),notinsm[:10])
