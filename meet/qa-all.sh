#!/usr/bin/env bash
# Run the whole Overlap regression suite; prints one line per test and exits non-zero if any fail.
# Usage: bash meet/qa-all.sh [siteBase] [shotdir]   (default LIVE https://kyj5482.github.io/helpful-studio/)
# Local: python3 -m http.server 8765 & ; bash meet/qa-all.sh http://localhost:8765/   (notfound + site-crawl are LIVE-only, skipped locally)
B=${1:-https://kyj5482.github.io/helpful-studio/}; B=${B%/}/; M=${B}meet/; S=${2:-$(mktemp -d)}
cd "$(dirname "$0")/.." || exit 2
T=("node meet/tz.test.js" "node meet/holiday-dates.test.js" "python3 meet/thirdparty.test.py" "python3 meet/stale-dates.test.py" "python3 meet/oddgap.test.py $B" "python3 meet/hubdst.test.py $B" "node meet-api/worker.test.mjs" "node meet/two-minute.playwright.js $M" "node meet/quickvote.playwright.js $M $S"
   "node meet/duration.playwright.js $M $S" "node meet/ref.playwright.js $M" "node meet/fcta.playwright.js $M" "node meet/steps.playwright.js $M" "node meet/touch.playwright.js $M $S" "node meet/guests.playwright.js $M $S" "node meet/mypolls.playwright.js $M $S" "node meet/scrollcue.playwright.js $M $S" "node meet/kbd.playwright.js $M" "node meet/holiday.playwright.js $M $S" "node meet/pwa.playwright.js $M" "node meet/converter.playwright.js ${M}clock/ $S" "node meet/note.playwright.js $B $S" "node meet/dst.playwright.js $B $S" "node meet/names.playwright.js $B $S" "node meet/beacon.playwright.js $B"
   "node meet/csp.playwright.js $B" "node meet/a11y.playwright.js $B")
case $B in http://localhost:8765/) T+=("node meet/ux.playwright.js $S" "node meet/resize.playwright.js");; esac  # these two hard-code localhost:8765
case $B in https://kyj5482*) T+=("node meet/notfound.playwright.js $B" "python3 meet/site-crawl.py" "python3 meet/perf-budget.py $B");; esac
fails=0
# Orphan guard: every meet/*.playwright.js must be wired into this suite (or deleted) so stale scripts cannot rot unseen.
for f in meet/*.playwright.js; do grep -q "node $f" "$0" || { echo "FAIL  orphan test $f (add it to qa-all.sh or git rm it)"; fails=$((fails+1)); }; done
for t in "${T[@]}"; do
  out=$(timeout 300 $t 2>&1); rc=$?
  if [ $rc -eq 0 ] && ! grep -q '^FAIL' <<<"$out"; then echo "PASS  $t"; else echo "FAIL  $t (rc=$rc)"; { grep -E '^FAIL|Error' <<<"$out" || tail -n 4 <<<"$out"; } | head -5 | sed 's/^/      /'; fails=$((fails+1)); fi
done
echo "QA-ALL: $(( ${#T[@]} - fails ))/${#T[@]} passed"; exit $fails
