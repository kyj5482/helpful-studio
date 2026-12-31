#!/usr/bin/env bash
# LIVE check of the write limit: 45 empty (rejected, never stored) writes over ONE connection -> about 30 x 400, then 429.
# One connection matters: this sandbox leaves from another IP on every new connection, so separate curls never reach the limit (12-13, 12-31).
# Run it AFTER qa-all, not beside it: the blocked IP may be shared with the tests for a minute.
A=${1:-https://overlap-api.helpfulstudio.workers.dev}; a=(); for i in $(seq 45); do a+=(-o /dev/null "$A/api/polls"); done
curl -s -m 60 -A 'Mozilla/5.0 HSQA' -XPOST -d '{}' -w '%{http_code} %{num_connects}\n' "${a[@]}" | awk '{c[$1]++; n+=$2} END{ok=(c[400]>=20 && c[429]>=5 && n==1); print (ok?"PASS":"FAIL") "  write limit: " c[400]+0 " x 400, " c[429]+0 " x 429, connections " n; exit !ok}'
