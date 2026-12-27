# Read before the first git command
The checkout in a scheduled session can be many hours old, and `git log` does not show it.
1. Run this ALONE, first: `git fetch --deepen=400 origin main`. Do not name your session branch in the same fetch: it is not on the remote yet, git then aborts the whole fetch, and you silently keep an OLD main.
2. `git checkout -B <your claude/* branch> origin/main`
3. Compare the 'Updated' line of hq/BRIEF.md with the newest Slack fire message. If Slack is newer, fetch again; do not assume work was lost.
4. Only then read hq/RUNLOCK and hq/BRIEF.md (rules, tests, open items).
