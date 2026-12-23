#!/usr/bin/env bash
# Shorten local names and spacing in the PUBLISHED copy of our scripts (the repo stays readable). W48.
# Usage: bash hq/minify/run.sh <siteDir>   (pages.yml runs it on _site after slim_js.py; also for a local test copy)
# terser is pinned by hash in package-lock.json and installed without install scripts. Top-level names are kept:
# app.js, cities.js, zones.js … find each other through them. Any failure leaves that file as it was, so a deploy
# never depends on npm; perf-budget.py turns red if /meet/ outgrows its budget because of that.
set -u
root=$(cd "$1" && pwd) || exit 2
[ -e "$root/.git" ] && { echo 'refusing to rewrite the repo itself; pass the site copy'; exit 2; }
cd "$(dirname "$0")" || exit 2
npm ci --ignore-scripts --no-audit --no-fund --silent || { echo '::warning::terser not installed; scripts published unminified'; exit 0; }
tmp=$(mktemp)
find "$root" -name '*.js' | sort | while read -r f; do
  if ./node_modules/.bin/terser "$f" --compress --mangle -o "$tmp" && [ -s "$tmp" ] && node --check - < "$tmp"; then
    echo "minified ${f#"$root"/}: $(wc -c < "$f") -> $(wc -c < "$tmp") bytes"; cat "$tmp" > "$f"
  else echo "::warning::kept ${f#"$root"/} unminified"; fi
done
rm -f "$tmp"
