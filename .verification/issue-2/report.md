# Issue #2: 🏝️ Trip postcard: send greetings from your island hop

https://github.com/MCMXC-V/island-hopper/issues/2

Decisions confirmed by the user before any change: the emoji line is hidden from screen readers, and there is no close button.

## Acceptance criteria

Screenshots are in `screenshots/` (`-desktop` and `-small-screen`), videos in `video/`.

| Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- |
| 1. Button only with at least one stop | Met | test, runtime | `tests/component/postcard.test.tsx` "offers the postcard only when the trip has a stop"; `empty-trip-*.png` |
| 2. Exact example; one-stop sign-off | Met | test, runtime | `tests/unit/postcard.test.ts` "writes the example postcard line by line", "uses the singular sign-off for one stop"; the same names in `tests/component/postcard.test.tsx`; `example-postcard-*.png` |
| 3. Updates straight away; closes when empty | Met | test, runtime | `tests/component/postcard.test.tsx` "updates on add, remove and reorder", "closes when the last stop is removed", "closes when the trip is reset"; `updated-*.png` |
| 4. Copy, success and failure messages | Met | test, runtime | `tests/component/postcard.test.tsx` "copies the text and announces it", "says when copying fails", "announces again on a second press"; `tests/e2e/postcard.spec.ts` "can be opened and copied with the keyboard only, without network requests" (real Chromium clipboard); `copied-*.png`, `copy-failed-*.png` (failure forced in the page) |
| 5. Closed after reload, trip kept | Met | test, runtime | `tests/e2e/postcard.spec.ts` "is closed after a reload and the trip is still there"; `after-reload-*.png` |
| 6. Keyboard and 320 px; names and heading | Met | test, runtime | `tests/e2e/postcard.spec.ts` "can be opened and copied with the keyboard only, without network requests", "fits all six stops and can be copied"; `six-stops-small-screen.png` |
| 7. Existing and new tests, `verify` passes | Met | static, test | `verify.log`: `eslint . --max-warnings 0` and `tsc -b` without errors, `Tests  51 passed (51)`, `7 passed` (browser); no existing test file changed |

Non-functional: `package.json` and `package-lock.json` are unchanged (static); no network requests while writing and copying (asserted in the keyboard browser test).

## Files changed

- `src/lib/postcard.ts` (new)
- `src/components/Postcard.tsx` (new)
- `src/components/TripPanel.tsx`, `src/App.tsx`, `src/index.css`
- `tests/unit/postcard.test.ts`, `tests/component/postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new)
- `tests/evidence/issue-2.spec.ts` (new)

## Differences from `plan.md`

The approach is the same. Two browser test names are longer than planned, and a component test for the hidden emoji line was added. In `tasks.md`, the implementation and test tasks were ticked together rather than one by one.

## Commands run

- `npm run verify` before any change (passed)
- `npm run verify > .verification/issue-2/verify.log 2>&1` (passed, first attempt)
- `npm run evidence -- tests/evidence/issue-2.spec.ts` (2 passed)

## Token use during verification

The two model requests that ran `verify` and read its result, from the session transcript: 4 input, 8,781 cache write, 199,542 cache read and 1,626 output tokens (about 210,000 in total). The output includes writing the evidence walkthrough, which was in the same request. The baseline run and the evidence run are not counted.

## Not verified

- No real screen reader was used: the hidden emoji line and the repeated announcement are checked only through the page's markup.
- Only Chromium was tested.
- The videos were recorded but not watched.

## Observation

The copy message appears in the existing status area at the top of My Trip. With a long trip on a small screen, that can be out of view when **Copy postcard** is pressed.
