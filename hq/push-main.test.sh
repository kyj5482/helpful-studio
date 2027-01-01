#!/bin/bash
# W217: hq/push-main.sh when another workflow pushed to main first. Local git only, nothing leaves the machine.
H=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T"; F=0; export PUSH_WAIT=0
export GIT_CONFIG_GLOBAL=$T/cfg; git config --file cfg user.name t; git config --file cfg user.email t@example.invalid; git config --file cfg init.defaultBranch main
ok() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; F=1; fi; }
commit() { (cd "$1" && echo "$3" > "$2" && git add -A && git commit -qm "$2"); }
git init -q --bare r.git; git clone -q "file://$T/r.git" a 2>/dev/null; commit a base 1; git -C a push -q origin main
for how in merge rebase; do
  git clone -q --depth 1 "file://$T/r.git" x-$how; git clone -q "file://$T/r.git" y-$how
  commit y-$how theirs-$how 1; git -C y-$how push -q origin main; commit x-$how ours-$how 1
  (cd x-$how && bash "$H/push-main.sh" $how) > log 2>&1; rc=$?
  ok "$how: the second writer gets through" "[ $rc = 0 ]"
  ok "$how: both changes are on main" "git -C r.git cat-file -e main:theirs-$how 2>/dev/null && git -C r.git cat-file -e main:ours-$how 2>/dev/null"
done
git clone -q "file://$T/r.git" p; git clone -q "file://$T/r.git" q; commit p base theirs; git -C p push -q origin main; commit q base ours
(cd q && bash "$H/push-main.sh" merge) > log 2>&1; rc=$?
ok 'a real conflict fails and leaves main alone' "[ $rc != 0 ] && [ \"\$(git -C r.git show main:base)\" = theirs ]"
exit $F
