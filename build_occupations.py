#!/usr/bin/env python3
"""Generate tipped-occupations/index.html from data/tipped_occupations.json (source: IRS TTOC list, reviewed 2026-06-28)."""
import json, html, os
BASE="https://kyj5482.github.io/helpful-studio"
rows=json.load(open("data/tipped_occupations.json"))
cats=[]
for r in rows:
    if r["cat"] not in cats: cats.append(r["cat"])
e=html.escape
ALIAS={"802":"uber lyft driver rideshare gig","804":"doordash uber eats instacart grubhub delivery gig","209":"youtuber youtube tiktok twitch streamer influencer creator","107":"starbucks coffee barista cashier","102":"waiter waitress server restaurant","603":"hair salon stylist","605":"nail salon","608":"gym personal trainer yoga","508":"nanny babysitter childcare","304":"hotel cleaner maid housekeeper","801":"valet parking"}
sections=""
for c in cats:
    items="".join(f'<li data-s="{e((r["title"]+" "+r["ex"]+" "+r["desc"]+" "+ALIAS.get(r["code"],"")).lower())}"><b>{e(r["title"])}</b> <span class="code">TTOC {e(r["code"])}</span><br><span class="ex">Examples: {e(r["ex"])}</span></li>' for r in rows if r["cat"]==c)
    sections+=f'<section class="cat"><h2>{e(c)}</h2><ul>{items}</ul></section>'
faq=[("Is my job on the IRS list of occupations that receive tips?","Check the list below. The IRS Treasury Tipped Occupation Codes (TTOC) cover 8 categories: beverage and food service, entertainment and events, hospitality and guest services, home services, personal services, personal appearance and wellness, recreation and instruction, and transportation and delivery. Being on the list is necessary but not sufficient: the tips must also be voluntary and properly reported."),
("Do rideshare drivers, delivery drivers, hairstylists and bartenders qualify?","Yes, those occupations appear on the IRS list: taxi and rideshare drivers and chauffeurs (TTOC 802), goods delivery people (804), barbers, hairdressers and cosmetologists (603), and bartenders (101)."),
("Are digital content creators on the list?","Yes. The IRS list includes digital content creators such as streamers, online video creators, social media influencers and podcasters (TTOC 209)."),
("Does being on the list guarantee the tips deduction?","No. You also need a valid SSN, a joint return if married, and income below the phase-out thresholds ($150,000, or $300,000 joint, where the $25,000 cap starts shrinking). Tips must be reported on your W-2 (box 12 code TP), Form 4137 or 1099 forms.")]
ld={"@context":"https://schema.org","@graph":[
 {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]},
 {"@type":"ItemList","name":"IRS occupations that customarily and regularly received tips","numberOfItems":len(rows),"itemListElement":[{"@type":"ListItem","position":i+1,"name":r["title"]} for i,r in enumerate(rows)]}]}
faqhtml="".join(f"<h3>{e(q)}</h3><p>{e(a)}</p>" for q,a in faq)
page=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{BASE}/tipped-occupations/">
<title>Is My Job on the IRS Tipped Occupations List? Search All {len(rows)} (No Tax on Tips)</title>
<meta name="description" content="Search the official IRS list of occupations that customarily receive tips (TTOC) for the no-tax-on-tips deduction: bartenders, servers, rideshare, hairstylists, creators and more.">
<script type="application/ld+json">{json.dumps(ld)}</script>
<style>body{{margin:0;font:17px/1.6 system-ui,sans-serif;color:#1d2433;background:#f7f8fa}}main{{max-width:760px;margin:0 auto;padding:24px 16px 64px}}a{{color:#1f6feb}}nav a{{margin-right:14px}}
input{{width:100%;padding:11px;border:1px solid #dfe3ea;border-radius:8px;font:inherit}}.box{{background:#fff;border:1px solid #dfe3ea;border-radius:10px;padding:14px;margin:14px 0}}
.cat h2{{font-size:1.1rem;margin:22px 0 6px}}ul{{padding-left:18px}}li{{margin:8px 0}}.code{{font-size:.8rem;color:#5b6475}}.ex{{font-size:.9rem;color:#5b6475}}.note{{font-size:.85rem;color:#5b6475}}</style></head><body><main>
<nav><a href="../">Home</a><a href="../deductions/">Deductions calculator</a><a href="../blog/">Blog</a></nav>
<h1>Is My Job on the IRS Tipped Occupations List?</h1>
<div class="box"><b>Short answer:</b> the IRS lists <b>{len(rows)} tipped occupations</b> in 8 categories (Treasury Tipped Occupation Codes, TTOC). Tips earned in a listed occupation can qualify for the <b>no tax on tips</b> deduction (up to $25,000, 2025–2028). Source: <a href="https://www.irs.gov/TippedOccupations">IRS list of occupations that received tips</a>, page last reviewed 2026-06-28; copied here 2026-12-06.</div>
<input id="q" type="search" placeholder="Type your job: bartender, uber, hair, DJ, nanny…" aria-label="Search occupations"><p class="note" id="c"></p>
{sections}
<h2>Common questions</h2>{faqhtml}
<p><a href="../deductions/">Estimate your deduction →</a></p>
<p class="note">Information only, not tax advice. The IRS list is authoritative; verify on IRS.gov. Helpful Studio is built by AI agents and reviewed by a human.</p>
</main>
<script>
const q=document.getElementById('q'),c=document.getElementById('c');
function f(){{const v=q.value.trim().toLowerCase();let n=0;document.querySelectorAll('li[data-s]').forEach(li=>{{const m=!v||li.dataset.s.includes(v);li.hidden=!m;if(m)n++}});document.querySelectorAll('.cat').forEach(s=>{{s.hidden=![...s.querySelectorAll('li')].some(li=>!li.hidden)}});c.textContent=v?n+' match(es)':''}}
q.addEventListener('input',f);
</script>
<script data-goatcounter="https://helpfulstudio.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body></html>'''
os.makedirs("tipped-occupations",exist_ok=True)
open("tipped-occupations/index.html","w").write(page)
print(len(rows),"occupations")
