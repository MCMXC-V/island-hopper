# Plan: issue #2, Trip postcard

## Decisions on open points (confirmed by the user before any change)

- The emoji line is hidden from screen readers (`aria-hidden`). It stays visible and is part of the copied text.
- No close button. The postcard closes only when the trip becomes empty or the page reloads.

## Approach

- `src/lib/postcard.ts`: pure function that turns the trip's destinations into the four postcard lines.
- `src/components/Postcard.tsx`: shows the lines (heading, route, emojis, sign-off) and the **Copy postcard** button.
- `src/components/TripPanel.tsx`: **Write my postcard** button and the open/closed state, held in memory only.
- `src/App.tsx`: passes an announce callback so copy results go to the existing `role="status"` region.
- `src/index.css`: postcard styles, with wrapping for long routes.

## Criteria

| Criterion | How it's met | Proof |
| --- | --- | --- |
| 1. Button only with at least one stop | `TripPanel` renders it when `trip.length > 0` | `tests/component/postcard.test.tsx`, "offers the postcard only when the trip has a stop" (test) |
| 2. Exact text; one-stop sign-off | `buildPostcard` uses names, emojis and count in trip order | `tests/unit/postcard.test.ts` and `tests/component/postcard.test.tsx`, "writes the example postcard line by line", "uses the singular sign-off for one stop" (test) |
| 3. Live updates; closes when empty | Lines derived from `trip` on every render; open state reset when the trip is empty | `tests/component/postcard.test.tsx`, "updates on add, remove and reorder", "closes when the last stop is removed", "closes when the trip is reset" (test) |
| 4. Copy, success and failure messages | `navigator.clipboard.writeText`; status cleared first so a second press announces again | `tests/component/postcard.test.tsx`, "copies the text and announces it", "says when copying fails", "announces again on a second press"; `tests/e2e/postcard.spec.ts`, real clipboard (test) |
| 5. Closed after reload, trip kept | Open state is not stored | `tests/e2e/postcard.spec.ts`, "is closed after a reload and the trip is still there" (test) |
| 6. Keyboard and 320 px; names and heading | Native buttons, `h3` heading, `overflow-wrap` | `tests/e2e/postcard.spec.ts`, "can be opened and copied with the keyboard only", "fits all six stops at 320 px" (test); screenshots and video (runtime) |
| 7. Existing and new tests, `verify` passes | No existing test changed | `verify.log` (static and test) |

Non-functional: no new dependencies (`package.json` unchanged, static) and no network requests when writing or copying (asserted in `tests/e2e/postcard.spec.ts`).
