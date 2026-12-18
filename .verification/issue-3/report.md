# Report: issue #3

- Issue: Spec: Show total travel time of the route in My Trip, https://github.com/MCMXC-V/island-hopper/issues/3
- Pack: MCMXC-V-delivery-pack 0.2.16
- Date (UTC): 2026-12-18
- Repository and branch: MCMXC-V/island-hopper, `issue-3`
- Implementation commit: 5fec9d7
- Verify: `npm run verify`, passed, 67 unit and component tests (4 files), 9 browser tests (verify.log)
- Clarification: @MCMXC-V, https://github.com/MCMXC-V/island-hopper/issues/3#issuecomment-7837667111 ("approx." label; total on its own line under the heading and stop count, also for an empty trip)

The totals in the criteria carry "approx." as that answer says. Applying it to "0 min" too is the pack's reading of the answer.

| Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- |
| AC-1 | Met | test | tests/e2e/travel-time.spec.ts › "shows 0 min for an empty trip and for one stop" |
| AC-1 | Met | runtime | screenshots/ac1-empty-trip-desktop.png, screenshots/ac1-empty-trip-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-2 | Met | test | tests/e2e/travel-time.spec.ts › "shows 0 min for an empty trip and for one stop" |
| AC-2 | Met | runtime | screenshots/ac2-one-stop-desktop.png, screenshots/ac2-one-stop-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-3 | Met | test | tests/e2e/travel-time.spec.ts › "totals the route, and recalculates on move and remove" |
| AC-3 | Met | runtime | screenshots/ac3-two-stops-desktop.png, screenshots/ac3-two-stops-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-4 | Met | test | tests/e2e/travel-time.spec.ts › "totals the route, and recalculates on move and remove" |
| AC-4 | Met | runtime | screenshots/ac4-three-stops-desktop.png, screenshots/ac4-three-stops-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-5 | Met | test | tests/e2e/travel-time.spec.ts › "totals the route, and recalculates on move and remove" (total read from the page) |
| AC-5 | Met | runtime | screenshots/ac5-moved-desktop.png, screenshots/ac5-moved-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-6 | Met | test | tests/e2e/travel-time.spec.ts › "totals the route, and recalculates on move and remove" (total read from the page) |
| AC-6 | Met | runtime | screenshots/ac6-removed-desktop.png, screenshots/ac6-removed-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-7 | Met | test | tests/e2e/travel-time.spec.ts › "shows the same total after a reload" (real page.reload) |
| AC-7 | Met | runtime | screenshots/ac7-reloaded-desktop.png, screenshots/ac7-reloaded-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| AC-8 | Met | test | tests/e2e/travel-time.spec.ts › "announces a changed total and leaves an unchanged one out" (exact role=status text); tests/component/App.test.tsx › "appends a changed total to the message and leaves an unchanged one out", "has no total in the reset message when there was no travel" |
| AC-8 | Met | runtime | screenshots/ac8-changed-desktop.png, screenshots/ac8-changed-small-screen.png, screenshots/ac8-unchanged-desktop.png, screenshots/ac8-unchanged-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| FR-7 320 px | Met | test | tests/e2e/travel-time.spec.ts › "the total fits" |
| FR-7 320 px | Met | runtime | screenshots/ac4-three-stops-desktop.png, screenshots/ac4-three-stops-small-screen.png, video/total-travel-time-of-the-route-desktop.webm, video/total-travel-time-of-the-route-small-screen.webm |
| No new dependencies | Met | static | `package.json` and `package-lock.json` not in commit 5fec9d7 |
| No network requests | Met | static | the diff of 5fec9d7 adds only fixed data and pure functions, no request code; no test can prove the absence in the source |

## Files changed

- src/data/destinations.ts
- src/lib/travel.ts (new)
- src/App.tsx
- src/components/TripPanel.tsx
- src/index.css
- tests/unit/travel.test.ts (new)
- tests/component/App.test.tsx
- tests/e2e/travel-time.spec.ts (new)
- tests/e2e/journey.spec.ts
- tests/evidence/issue-3.spec.ts (new)

## Differences from plan.md

One existing exact status assertion in tests/e2e/journey.spec.ts now includes the new total (see plan.md, Changes to the plan).

## Commands run

- `npm run verify` before any change (passed: 39 unit and component tests, 4 browser tests)
- `npx vitest run`, `npx playwright test` before implementing (new tests failed as expected)
- `npx vitest run`, `npx playwright test` after implementing (67 and 9 passed)
- `npm run verify` at 5fec9d7 (passed)
- `npm run evidence -- tests/evidence/issue-3.spec.ts` (2 runs passed)

## Not verified

- The videos were recorded but not watched.
- Only ac1 (small screen), ac5 (desktop), ac8-changed (small screen) and ac8-unchanged (desktop) were opened and looked at; the other screenshots were not.
- How a real screen reader speaks the message was not checked; only the live region's text.
