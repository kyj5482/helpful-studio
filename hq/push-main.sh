#!/bin/bash
# W217 01-01: push main from a workflow. auto-merge.yml and kpi.yml both write main; when one pushed first, the other's push was refused and the run failed.
# Usage: bash hq/push-main.sh merge|rebase   (how to take in what came in between). Never forces; a real conflict still fails.
HOW=--no-rebase; [ "$1" = rebase ] && HOW=--rebase
for i in 1 2 3 4 5; do
  git push origin main && exit 0
  echo "push $i refused, taking in the newer main"; sleep "${PUSH_WAIT:-$((i * 2))}"
  git pull $HOW --no-edit -q origin main || { echo 'could not take in the newer main'; exit 1; }
done
exit 1
