# Plan: issue #2, Trip postcard

Decision from the user (resolves the issue's `[NEEDS CLARIFICATION]`): screen readers **skip** the emoji line (`aria-hidden="true"`). The emojis stay visible and are included in the copied text.

## Approach

- `src/lib/postcard.ts`: pure function that derives the four postcard lines from the trip.
- `src/components/Postcard.tsx`: the postcard (a section with a heading) and the **Copy postcard** button.
- `src/components/TripPanel.tsx`: **Write my postcard** button and the open/closed state (component state only, never stored). The state resets when the trip is empty.
- `src/App.tsx`: status messages carry a sequence number so that a repeated message replaces the DOM node in the live region.
- `src/index.css`: postcard styles with wrapping.
- No new dependencies, no network requests.

## Criteria

| Criterion | How it's met | Proof |
| --- | --- | --- |
| 1. Button only with at least one stop | `TripPanel.tsx` renders it when `trip.length > 0` | Test: `tests/component/postcard.test.tsx`, "offers the postcard only when the trip has a stop". Runtime: screenshots |
| 2. Exact example; singular sign-off | `lib/postcard.ts` builds the lines; `Postcard.tsx` renders one element per line | Test: `tests/unit/postcard.test.ts`; component "shows the example postcard", "uses the singular for one stop"; e2e "writes the example postcard line by line". Runtime: screenshots |
| 3. Live updates; closes when empty | Postcard is derived from the `trip` prop; open state reset when the trip is empty | Test: component "follows additions, removals and reordering", "closes when the trip becomes empty". Runtime: screenshots |
| 4. Copy and status messages | `navigator.clipboard.writeText` with `try`/`catch`; message sent to the `role="status"` region | Test: component "copies the postcard", "says so when copying fails", "announces the message again"; e2e "copies to the real clipboard", "reports a failed copy". Runtime: screenshots |
| 5. Closed after reload, trip kept | Open state is not stored | Test: e2e "is closed after a reload and the trip is still there". Runtime: screenshots |
| 6. Keyboard only and 320 px; names and heading | Native buttons, heading in the postcard, `overflow-wrap` | Test: e2e "opens and copies with the keyboard only", "fits six stops at 320 px". Runtime: small-screen screenshots |
| 7. Existing tests pass, new tests, `verify` passes | Existing tests untouched | Static and test: `verify.log` |

Not provable by an automated test: how a real screen reader announces the postcard and the repeated message. The tests check the DOM (`aria-hidden`, node replacement) only.
