# Plan: issue #1, Trip postcard

## Decision on the open question

The issue asks whether screen readers should read the emoji line. The user chose **hide it as decoration**: the emoji line has `aria-hidden="true"`, because the route line above already names every stop. The copied text still includes the emojis.

## Approach

| Requirement | How |
| --- | --- |
| FR-1 | `TripPanel` shows a **Write my postcard** button whenever `trip.length > 0`. |
| FR-2 | Pure `writePostcard(stops)` in `src/lib/postcard.ts` builds the heading, ` → ` route, emoji line and sign-off (reusing `formatStopCount` for 1 stop / N stops). |
| FR-3 | The postcard is derived from `trip` on every render; only an `open` flag is state. Removing the last stop or resetting closes it. |
| FR-4 | `App` writes `postcardText()` with `navigator.clipboard.writeText` and puts the result in the existing `role="status"` live region. The region is emptied first (`flushSync`) so a second press announces again. |
| FR-5 | The open flag is plain component state, never written to `localStorage`. |
| Accessibility | Postcard is a `section` labelled by its `h3` heading; opening it moves focus to that heading, and **Copy postcard** is the next tab stop. Route and emoji lines wrap (`overflow-wrap: anywhere`). |

## Files

- `src/lib/postcard.ts` (new), `src/components/Postcard.tsx` (new)
- `src/components/TripPanel.tsx`, `src/App.tsx`, `src/index.css`

## Tests per criterion

| AC | Tests |
| --- | --- |
| 1 | component: *offers Write my postcard only when the trip has stops*; e2e: *write, update and copy a trip postcard* |
| 2 | unit: `writePostcard`, `postcardText`; component: *shows the example postcard line by line…*, *signs off with "1 stop"…* |
| 3 | component: *updates straight away…*, *closes when the last stop is removed…*, *closes when the trip is reset*; e2e: *write, update and copy…* |
| 4 | component: *copies the postcard text and announces it, again on a second press*, *tells the explorer to copy by hand when copying fails*; e2e copy tests |
| 5 | component: *does not save the postcard between visits*; e2e: *reloading closes the postcard and keeps the trip* |
| 6 | component + e2e keyboard-only tests; e2e 320 px six-stop test; runtime screenshots |
| 7 | `npm run verify` → `verify.log` |
