#!/usr/bin/env python3
"""Trust guard: every third-party <script src> host used by any page in the repo must be named on the privacy page.
Usage: python3 meet/thirdparty.test.py   (scans the local checkout; no network)"""
import re, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
OWN = {"kyj5482.github.io", "overlap-api.helpfulstudio.workers.dev"}
KNOWN = {"gc.zgo.at": "GoatCounter"}  # host -> name the privacy page must mention
priv = re.sub(r"<[^>]+>", " ", (R / "meet/privacy/index.html").read_text())
hosts = {}
for f in R.rglob("*.html"):
    if any(p in f.parts for p in (".git", "node_modules", "hq")): continue
    for h in re.findall(r'<script[^>]+src="https?://([^/"]+)', f.read_text(errors="ignore")):
        if h not in OWN: hosts.setdefault(h, []).append(str(f.relative_to(R)))
fails = 0
for h, pages in sorted(hosts.items()):
    name = KNOWN.get(h)
    if not name: print(f"FAIL unknown third-party script host {h} on {len(pages)} page(s) e.g. {pages[0]} (add to KNOWN + disclose on meet/privacy/)"); fails += 1
    elif name not in priv or h not in priv: print(f"FAIL {h} ({name}) loads on {len(pages)} page(s) but privacy page does not name it + host"); fails += 1
    else: print(f"PASS {h} ({name}) on {len(pages)} page(s) is disclosed")
for f in ("meet/index.html", "meet/clock/index.html", "meet/dst/index.html", "meet/korea-time/index.html", "host/index.html"):
    if "gc.zgo.at" in (R / f).read_text(): print(f"FAIL {f} loads GoatCounter but privacy page says the app/clock do not"); fails += 1
# Every column the server stores must be described on the privacy page (12-21: polls.tz shipped while the page still said the organizer's zone was never sent).
DISCLOSE = {"polls": {"title": "Poll title", "slots": "time options offered", "duration": "meeting length", "org_hash": "scrambled (hashed) copy of the organizer key", "final_slot": "final time", "created": "when the poll was created", "updated": "last updated", "ref": "how the organizer found Overlap", "tz": "organizer's time zone", "id": "poll ID"},
  "votes": {"name": "Guest names", "slots": "votes", "tz": "guest's time zone", "updated": "each answer were last updated", "poll_id": "poll ID"},
  "views": {"day": "date", "page": "page type", "ref": "one-word source", "n": "daily tally"},
  "crawls": {"day": "date", "bot": "crawler name", "page": "page type", "n": "daily tally"},
  "notes": {"id": "Anonymous notes", "day": "date", "page": "which page you came from", "text": "note text"}}
for t, body in re.findall(r"CREATE TABLE IF NOT EXISTS (\w+) \((.*?)\n\);", (R / "meet-api/schema.sql").read_text(), re.S):
    for c in re.findall(r"(?:^|,)\s*(\w+) (?:TEXT|INTEGER|REAL|BLOB)", body):
        want = DISCLOSE.get(t, {}).get(c)
        if not want or want not in priv: print(f"FAIL stored column {t}.{c} is not disclosed on meet/privacy/ (expected phrase: {want!r})"); fails += 1
if "not sent anywhere until you vote" in priv: print("FAIL privacy page says the zone is only sent when voting, but creating a poll sends it too"); fails += 1
for m in re.findall(r"[^.>\"]*\bstore only\b[^.<\"]*", (R / "meet/index.html").read_text()):
    if "time zone" not in m: print(f"FAIL /meet/ 'store only' claim omits time zones: {m.strip()[:90]}"); fails += 1
# Same claim repeated in guides and the founder's paste-ready kit must name the organizer's zone too (12-22: both still listed voters' zones only).
for f in ["hq/marketing/START-HERE.md", *[str(p.relative_to(R)) for p in sorted((R / "hq/marketing/blog").glob("*.md"))]]:
    for m in re.findall(r"(?:Overlap|It) stores (?!no )[^.]*\.", (R / f).read_text()):
        if "organizer" not in m: print(f"FAIL {f}: storage claim omits the organizer's time zone: {m[:90]}"); fails += 1
# W99 12-26: D1 Time Travel is always on (7 days on the free plan, 30 on paid: update both texts if the plan ever changes), so "erased immediately" was not true.
app = (R / "meet/app.js").read_text(); squash = " ".join(priv.split())
for where, text in (("privacy page", squash), ("delete panel in meet/app.js", next((l for l in app.splitlines() if "Removes the poll" in l), ""))):
    if not re.search(r"restore history.{0,160}7 days", text): print(f"FAIL {where} does not say that the host's restore history keeps deleted polls for up to 7 days"); fails += 1
    if re.search(r"(erased|removes?)[^.]{0,60}from our server (immediately|now)", text, re.I): print(f"FAIL {where} claims instant erasure from our server"); fails += 1
# W183 12-30: the API gives every guest's name, answer and zone to anyone with the poll link, so no page may say that only the organizer sees them; the privacy page opens with a short summary and its jump links work.
raw = (R / "meet/privacy/index.html").read_text(); foot = " ".join((R / "meet/index.html").read_text().split())
if "SELECT name,slots,tz FROM votes" in (R / "meet-api/worker.js").read_text():
    if not re.search(r"Everyone who has it, organizer or guest, can see [^.]*name, answer and time zone", squash): print("FAIL privacy page does not say that everyone with the link sees guests' names, answers and time zones"); fails += 1
    if "Anyone with the poll link can see the names, votes and time zones" not in foot: print("FAIL /meet/ footer does not say who can see names, votes and time zones"); fails += 1
for where, text in (("privacy page", squash), ("/meet/", foot)):
    if re.search(r"(only )?so the organizer sees times", text): print(f"FAIL {where} says a guest's zone is for the organizer only"); fails += 1
if not 0 < raw.find("<h2>In short</h2>") < raw.find('<h2 id="store">'): print("FAIL privacy page does not open with 'In short'"); fails += 1
jumps = re.findall(r'href="#([a-z]+)"', raw)
if len(jumps) < 7 or [j for j in jumps if f'<h2 id="{j}">' not in raw]: print("FAIL privacy page jump links", jumps); fails += 1
# W100 12-26: pages go live through auto-merge without a human review step, so no page or paste-ready text may claim one.
for f in [*R.rglob("*.html"), *R.glob("*.md"), *R.glob("*.txt"), R / "build.py", *(R / "hq/marketing").rglob("*.md")]:
    if any(p in f.parts for p in (".git", "node_modules", "_site")) or f.name == "DEPARTMENT.md": continue
    if re.search(r"(reviewed|checked|approved|verified) by (a |our )?(human|person|people)|human[- ]review", f.read_text(errors="ignore"), re.I): print(f"FAIL {f.relative_to(R)} claims a human review that does not exist"); fails += 1
# W207: the text the founder pastes to a friend must say that an answer needs a name and Save, and name buttons that exist.
kit, app = (R / "hq/marketing/START-HERE.md").read_text(), (R / "meet/app.js").read_text()
for start, words in (('- 한국어: "', ("이름", "Save", "영어")), ('- English: "', ("name", "Save"))):
    line = next((l for l in kit.splitlines() if l.startswith(start)), "")
    if [w for w in words if w not in line]: print(f"FAIL START-HERE item 0 text {start!r} lacks one of {words}"); fails += 1
for b in ("Best times so far", "Pick this time", "Copy times for chat", "Copy organizer link"):
    if b not in kit or b not in app: print(f"FAIL START-HERE item 0 names '{b}', not found in kit or app.js"); fails += 1
print(f"thirdparty: {len(hosts)} host(s), {fails} fail(s)"); sys.exit(1 if fails else 0)
