# Plan: issue #3, total travel time in My Trip

## Decisions

| Question | Answer | Who decided |
| --- | --- | --- |
| Should the total carry an "approx." label? | Yes: "Total travel time: approx. 1 h 50 min", on the page and in the live region. | @MCMXC-V, https://github.com/MCMXC-V/island-hopper/issues/3#issuecomment-7837667111 |
| Where in My Trip does the total appear? | Its own line directly under the "My Trip" heading and stop count, shown for an empty trip too. | @MCMXC-V, same comment |

Read from that answer by the pack (not asked separately): the label applies to every total, so a trip with fewer than two stops shows "approx. 0 min".

## Criteria

| Criterion | How it's met | Proof |
| --- | --- | --- |
| AC-1 empty trip is 0 min | `TripPanel.tsx` renders the total line for any trip; `lib/travel.ts` sums no legs | e2e `tests/e2e/travel-time.spec.ts` "shows 0 min for an empty trip and for one stop" (test); shot `ac1-empty-trip` (runtime) |
| AC-2 one stop is 0 min | same | same e2e test; shot `ac2-one-stop` |
| AC-3 Nicosia, Limassol is 1 h 0 min | travel table in `data/destinations.ts`, `formatDuration` | e2e "totals the route, and recalculates on move and remove"; shot `ac3-two-stops` |
| AC-4 Nicosia, Limassol, Paphos is 1 h 50 min | sum of legs in trip order | same e2e test; shot `ac4-three-stops` |
| AC-5 Paphos to the top gives 2 h 40 min | total derived from trip state on each render | same e2e test, total read from the page; shot `ac5-moved` |
| AC-6 removing Nicosia gives 50 min | same | same e2e test, total read from the page; shot `ac6-removed` |
| AC-7 total survives reload | total derived from the restored trip | e2e "shows the same total after a reload" with `page.reload()`; shot `ac7-reloaded` |
| AC-8 live region: new total after the message when changed, none when unchanged | `App.tsx` compares minutes before and after each action and appends to the message | e2e "announces a changed total and leaves an unchanged one out", exact `role="status"` text for add, move, remove, reset; shots `ac8-changed`, `ac8-unchanged` |
| FR-7 readable at 320 px | own line, wraps normally (`index.css`) | e2e "the total fits at 320 px"; small-screen shots |
| No new dependencies, no network requests | plain TypeScript and fixed data | static: `package.json` unchanged, lint and type-check in `verify.log`, diff has no fetch |

Also unit tests (`tests/unit/travel.test.ts`): every pair against the issue table (FR-1), format edges such as 60 min (FR-2), and component tests in `tests/component/App.test.tsx` for the status messages and a stored trip with unknown IDs.

## Not provable by tests

nothing (how readable it looks is also shown in the screenshots).

## Changes to the plan

- `tests/e2e/journey.spec.ts` (existing test): its exact status text after "Move Troodos up" now ends with "Total travel time: approx. 2 h 30 min.", because the move changes the total (FR-5). The assertion is still an exact match, so it is at least as strict.
