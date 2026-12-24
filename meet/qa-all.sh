#!/usr/bin/env bash
# Run the whole Overlap regression suite; prints one line per test and exits non-zero if any fail.
# Usage: bash meet/qa-all.sh [siteBase] [shotdir]   (default LIVE https://kyj5482.github.io/helpful-studio/)
# Local: python3 -m http.server 8765 & ; bash meet/qa-all.sh http://localhost:8765/   (notfound + site-crawl are LIVE-only, skipped locally)
B=${1:-https://kyj5482.github.io/helpful-studio/}; B=${B%/}/; M=${B}meet/; S=${2:-$(mktemp -d)}
cd "$(dirname "$0")/.." || exit 2
# Longest tests first (a11y, ux): started last they ran alone at the end. a11y = one job per colour scheme (same checks).
T=("env A11Y_SCHEME=light node meet/a11y.playwright.js $B" "env A11Y_SCHEME=dark node meet/a11y.playwright.js $B" "node meet/tz.test.js" "python3 meet/cities.test.py" "node meet/holiday-dates.test.js" "python3 meet/thirdparty.test.py" "python3 meet/stale-dates.test.py" "python3 meet/oddgap.test.py $B" "python3 meet/hubdst.test.py $B" "python3 meet/bcrule.test.py $B" "node meet-api/worker.test.mjs" "node meet/two-minute.playwright.js $M" "node meet/quickvote.playwright.js $M $S"
   "node meet/duration.playwright.js $M $S" "node meet/ref.playwright.js $M" "node meet/share.playwright.js $M $S" "node meet/fcta.playwright.js $M" "node meet/past.playwright.js $M $S" "node meet/lost.playwright.js $M $S" "node meet/closes.playwright.js $M $S" "node meet/oldrules.playwright.js $M $S" "node meet/steps.playwright.js $M" "node meet/touch.playwright.js $M $S" "node meet/guests.playwright.js $M $S" "node meet/mypolls.playwright.js $M $S" "node meet/scrollcue.playwright.js $M $S" "node meet/kbd.playwright.js $M" "node meet/holiday.playwright.js $M $S" "node meet/pwa.playwright.js $M" "node meet/search.playwright.js $B $S" "node meet/converter.playwright.js ${M}clock/ $S" "node meet/note.playwright.js $B $S" "node meet/dst.playwright.js $B $S" "node meet/dstpage.playwright.js $B $S" "node meet/names.playwright.js $B $S" "node meet/clockpress.playwright.js $B $S" "node meet/beacon.playwright.js $B"
   "node meet/slowtap.playwright.js $M $S" "node meet/mapswipe.playwright.js $M $S" "node meet/guestzone.playwright.js $M $S" "node meet/zoneend.playwright.js $M $S" "node meet/manyguests.playwright.js $M $S" "node meet/landscape.playwright.js $M $S" "node meet/lateguest.playwright.js $M $S" "node meet/copy.playwright.js $M $S" "node meet/emptyday.playwright.js $M $S" "node meet/rename.playwright.js $M $S" "node meet/fits.playwright.js $M $S" "node meet/orgback.playwright.js $M $S" "node meet/samename.playwright.js $M $S" "node meet/orgkey.playwright.js $M $S" "node meet/gone.playwright.js $M $S" "node meet/zonekeep.playwright.js $M $S" "node meet/nonework.playwright.js $M $S" "node meet/again.playwright.js $M $S" "node meet/guestlist.playwright.js $M $S" "node meet/others.playwright.js $M $S" "node meet/retime.playwright.js $M $S" "node meet/keyboard.playwright.js $M $S" "node meet/halfhour.playwright.js $M $S" "node meet/keephours.playwright.js $M $S" "node meet/finalzones.playwright.js $M $S" "node meet/bigtext.playwright.js $M $S" "node meet/csp.playwright.js $B")
case $B in http://localhost:8765/) T=("node meet/ux.playwright.js $S" "${T[@]}" "node meet/resize.playwright.js");; esac  # these two hard-code localhost:8765
case $B in https://kyj5482*) T+=("node meet/notfound.playwright.js $B" "python3 meet/site-crawl.py" "python3 meet/perf-budget.py $B");; esac
# Longest first (12-22: holiday took 43 s and started last, so it ran on alone at the end). Order only; nothing is skipped.
L=(); R0=(); for t in "${T[@]}"; do if [[ $t =~ (a11y|holiday|ref|guests|converter|beacon|oddgap|scrollcue|share|quickvote|ux)\.(playwright|test) ]]; then L+=("$t"); else R0+=("$t"); fi; done; T=("${L[@]}" "${R0[@]}")
# SHARD=1/2 and SHARD=2/2 = the two halves of the suite, to run side by side with JOBS=4 each (same total load as one run with 8). Together they are every test.
if [ -n "$SHARD" ]; then K=${SHARD%/*}; N=${SHARD#*/}; P=(); for i in "${!T[@]}"; do [ $(( i % N + 1 )) -eq "$K" ] && P+=("${T[$i]}"); done; T=("${P[@]}"); fi
fails=0
# Orphan guard: every meet/*.playwright.js must be wired into this suite (or deleted) so stale scripts cannot rot unseen.
for f in meet/*.playwright.js; do grep -q "node $f" "$0" || { echo "FAIL  orphan test $f (add it to qa-all.sh or git rm it)"; fails=$((fails+1)); }; done
# Tests are independent (own browser context, mock or own [hs-test] poll) → JOBS at a time (default: two per core, max 8; 16 was tried 12-22: only 66 s → 58 s, load 20 on 4 cores). JOBS=1 = one by one.
J=${JOBS:-$(( $(nproc) * 2 ))}; [ "$J" -lt 1 ] && J=1; [ "$J" -gt 8 ] && J=8; R=$(mktemp -d)
one() { local out rc t0=$SECONDS; out=$(timeout 300 $1 2>&1); rc=$?
  if [ $rc -eq 0 ] && ! grep -q '^FAIL' <<<"$out"; then echo "PASS  $1 ($((SECONDS-t0))s)" > "$R/$2.out"; else touch "$R/$2.fail"; { echo "FAIL  $1 (rc=$rc)"; { grep -E '^FAIL|Error' <<<"$out" || tail -n 4 <<<"$out"; } | head -5 | sed 's/^/      /'; } > "$R/$2.out"; fi; cat "$R/$2.out"; }
n=0; for t in "${T[@]}"; do while [ "$(jobs -rp | wc -l)" -ge "$J" ]; do wait -n; done; one "$t" "$n" & n=$((n+1)); done; wait
[ "$(ls "$R"/*.out | wc -l)" -eq "${#T[@]}" ] || { echo "FAIL  some tests left no result"; fails=$((fails+1)); }
fails=$(( fails + $(ls "$R"/*.fail 2>/dev/null | wc -l) ))
echo "QA-ALL: $(( ${#T[@]} - fails ))/${#T[@]} passed"; exit $fails
