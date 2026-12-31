#!/usr/bin/env bash
# W176: runs every browser test that has no clock of its own as if it were another moment (LOCAL site only, simulated API).
# Usage: bash hq/shift-run.sh 2027-01-01T00:20:00Z [more moments]     ONLY='dst|touch' = these tests only (all: ~2.5 min per moment).  Needs: python3 -m http.server 8765 in the repo folder.
# From a clock-change date on, dstpage needs a site BUILT for that day (HS_BUILD_DATE=... python3 build.py in a copy): its example table is static.
# guestzone FAILS in the one hour a year when Denver has changed its clock and Los Angeles has not (14 March 2027, 09:00-10:00 UTC): the app is right.
# notfound is LIVE-only and left out. The server clock cannot be moved, so never point this at LIVE.
cd "$(dirname "$0")/.." || exit 2; B=http://localhost:8765/; O=$(mktemp -d); n=0
curl -sf -o /dev/null "$B"meet/ || { echo "FAIL  no server on 8765"; exit 1; }
for f in meet/*.playwright.js; do t=$(basename "$f" .playwright.js); [[ $t =~ ^notfound$ ]] && continue; [[ -n $ONLY && ! $t =~ ^($ONLY)$ ]] && continue
  grep -qE 'clock\.(setFixedTime|install|setSystemTime|pauseAt)' "$f" && continue
  # The same first argument as in qa-all.sh ($B = site, $M = /meet/, none for the tests that hard-code the address)
  a=$(grep -oE "node $f [^\"]*" meet/qa-all.sh | head -1 | cut -d' ' -f3-); a=${a//\$\{M\}/${B}meet/}; a=${a//\$\{B\}/$B}; a=${a//\$B/$B}; a=${a//\$M/${B}meet/}; a=${a//\$S/$O}; for at in "$@"; do echo "$at $f${a:+ $a}"; done; done > "$O/jobs"
one() { at=$1 f=$2; shift 2; s=$SECONDS; out=$(HS_NOW=$at timeout 300 node -r ./hq/shift-time.cjs "$f" "$@" 2>&1); rc=$?
  if [ $rc -eq 0 ] && ! grep -q '^FAIL' <<<"$out"; then echo "PASS  $at $f ($((SECONDS-s))s)"; else echo "FAIL  $at $f (rc=$rc)"; { grep -E '^FAIL|Error' <<<"$out" || tail -n 4 <<<"$out"; } | head -6 | cut -c1-400 | sed 's/^/      /'; fi; }
export -f one; xargs -P "${JOBS:-8}" -L1 bash -c 'one "$@"' _ < "$O/jobs" | tee "$O/log"
f=$(grep -c '^FAIL' "$O/log")
# Every job must leave a result: a blank at the end of a job line made xargs join the next test to it, so 'share' never ran after 'resize' (12-31).
m=$(( $(wc -l < "$O/jobs") - $(grep -cE '^(PASS|FAIL)' "$O/log") )); [ "$m" -eq 0 ] || { echo "FAIL  $m test(s) left no result"; f=$((f+m)); }
echo "SHIFT: $(grep -c '^PASS' "$O/log") of $(wc -l < "$O/jobs") passed"; exit "$f"
