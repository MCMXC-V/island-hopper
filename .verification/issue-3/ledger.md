# Ledger: issue #3

| Time (UTC) | Step | Action | Result |
| --- | --- | --- | --- |
| 10:25 | Read the issue | added after the branch was created: gh issue view 3 at 10:25 UTC; 8 criteria; comments after the grill-spec one do not settle the label question | 2 [NEEDS CLARIFICATION]: approx. label, placement of the total |
| 10:25 | Read the issue | waiting for an answer to: (1) should the total carry an 'approx.' label? (2) where in My Trip does the total appear? | Waiting |
| 10:28 | Resume | switched to issue-3, read the ledger (no plan.md or tasks.md yet), answer by @MCMXC-V at https://github.com/MCMXC-V/island-hopper/issues/3#issuecomment-7837667111 (label: yes, 'approx.' on page and live region; placement: own line under the My Trip heading and stop count, shown for an empty trip too) | Carrying on from Check the start |
| 10:28 | Check the start | tree clean; node_modules present so no setup; npm run verify on issue-3 (differs from main only by the ledger) | passed, 39 unit and component tests (3 files), 4 browser tests |
| 10:29 | Plan | wrote plan.md (decisions from the issue comment, proof per criterion) and tasks.md | done |
| 10:30 | Tests first | wrote travel.test.ts, 3 component tests, travel-time.spec.ts and the evidence walkthrough; ran vitest and playwright | failing as expected: unit file can't load (no lib/travel.ts), 2 of 3 new component tests fail (the third, no total without travel, already holds), 5 of 5 new browser tests fail |
| 10:30 | Implement | travel table, lib/travel.ts, total line in TripPanel, announcements in App, style; updated one exact status text in journey.spec.ts (see plan.md) | 67 unit and component tests and 9 browser tests pass |
| 10:30 | Commit | Deliver #3: Spec: Show total travel time of the route in My Trip | committing |
| 10:30 | Verify | npm run verify at 5fec9d7 | passed, 67 unit and component tests (4 files), 9 browser tests |
| 10:32 | Evidence | npm run evidence at 5fec9d7: 2 runs passed, 18 screenshots and 2 videos; opened ac5-moved and ac8-unchanged (desktop), ac1 and ac8-changed (small screen), which match their captions; videos not watched | captured |
| 10:32 | Report | wrote report.md | every row Met; videos not watched, noted under Not verified |
| 10:32 | Commit evidence | Evidence for #3 | committing |
| 10:32 | Check commit | git ls-tree and git show --stat HEAD on the evidence commit | report.md, ledger.md, verify.log, plan.md, tasks.md, screenshots/, video/ all committed; missing: none |
