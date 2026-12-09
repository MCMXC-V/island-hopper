# Plan: Trip postcard (issue #1)

## Decision

The spec's open question ("should screen readers read out the emoji line?") was put to the user before any
code was written. Answer: **skip it as decoration** (`aria-hidden`). It stays visible and is copied.

## How each requirement is met

| Requirement | Approach |
| --- | --- |
| FR-1 | `TripPanel` shows **Write my postcard** when the trip has a stop. |
| FR-2 | Pure `writePostcard(trip)` in `src/lib/postcard.ts`; `src/components/Postcard.tsx` renders it. |
| FR-3 | The postcard is derived from `trip` on every render. |
| FR-4 | **Copy postcard** calls `navigator.clipboard.writeText`; the result goes to the `role="status"` region. |
| FR-5 | "Open" is plain component state in `TripPanel`; nothing is stored. |

Details:

- Removing the last stop or resetting the trip closes the postcard, so a later add does not reopen it.
- Opening moves focus to the postcard heading, so keyboard and screen reader users land on it.
- A repeated status message must be announced again, so `App` re-mounts the message text on every update.
- The spec asks for no close control, so none is added.

## Files

`src/lib/postcard.ts` (new), `src/components/Postcard.tsx` (new), `src/components/TripPanel.tsx`,
`src/App.tsx`, `src/index.css`, `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`,
`tests/e2e/postcard.spec.ts`, `tests/evidence/issue-1.spec.ts`.

## Tests per criterion

| AC | Tests |
| --- | --- |
| 1 | component |
| 2 | unit, component, e2e |
| 3 | component |
| 4 | component (success, rejection, missing API, twice), e2e (real clipboard) |
| 5 | e2e |
| 6 | e2e (keyboard only; 320 px with all six stops) |
| 7 | `npm run verify` |
