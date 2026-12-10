# Report: 🏝️ Trip postcard: send greetings from your island hop

Issue: https://github.com/MCMXC-V/island-hopper/issues/2

The issue's open question was decided by the user: screen readers skip the emoji line.

## Acceptance criteria

Screenshot names below are in `screenshots/`, each in a `-desktop` and a `-small-screen` version.

| Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- |
| 1. Button only with at least one stop | Met | test, runtime | `postcard.test.tsx`: "offers the postcard only when the trip has a stop"; `empty-trip`, `example-postcard` |
| 2. Exact example; **1 stop** singular | Met | test, runtime | `unit/postcard.test.ts` (both tests); `postcard.test.tsx`: "shows the example postcard", "uses the singular for one stop"; `verify.log`: "writes the example postcard line by line and copies it to the real clipboard"; `example-postcard` |
| 3. Updates on change; closes when empty | Met | test, runtime | `postcard.test.tsx`: "follows additions, removals and reordering", "closes when the trip becomes empty, by removal or reset"; `updated` |
| 4. Copy and both status messages | Met | test, runtime | `postcard.test.tsx`: "copies the postcard", "says so when copying fails"; `verify.log`: "reports a failed copy"; `copied`, `copy-failed` |
| 5. Closed after reload, trip kept | Met | test, runtime | `verify.log`: "is closed after a reload and the trip is still there"; `after-reload` |
| 6. Keyboard and 320 px; names and heading | Met | test, runtime | `verify.log`: "opens and copies with the keyboard only", "fits all six stops and can be copied"; `six-stops-small-screen.png` |
| 7. Existing tests pass, new tests, `verify` passes | Met | static, test | `verify.log`: lint and `tsc -b` with no errors, "Test Files 5 passed (5)", "Tests 49 passed (49)", "9 passed" |

Edge case "Copy postcard twice announces again": `postcard.test.tsx`, "announces the message again on a second copy" (checks that the node in the live region is replaced).

Videos of the walkthrough are in `video/`.

## Files changed

- `src/lib/postcard.ts` (new)
- `src/components/Postcard.tsx` (new)
- `src/components/TripPanel.tsx`
- `src/App.tsx`
- `src/index.css`
- `tests/unit/postcard.test.ts`, `tests/component/postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new)
- `tests/evidence/issue-2.spec.ts` (new)

## Difference from the plan

None in approach. One detail the plan didn't name: the `.trip__status` CSS selector changed, because the live region now always holds a `<span>`.

## Commands run

- `npm run verify` on `main` before any change: passed.
- `npm run verify > .verification/issue-2/verify.log 2>&1`: passed on the first attempt.
- `npm run evidence -- tests/evidence/issue-2.spec.ts`: 2 passed.
- `npx eslint tests/evidence/issue-2.spec.ts --max-warnings 0` and `npx tsc -b`: passed. The walkthrough was added after `verify.log` was written, so the log doesn't cover it.

## Tokens used by the verification step

Read from this session's transcript, for the `npm run verify` step only:

- Output to issue the command: 473 tokens.
- New input from its result: about 2,000 tokens (this also includes a small file-change notice).
- Existing conversation re-read from cache: about 102,000 tokens to issue the command and 109,000 to read the result.

## Not verified

- How a real screen reader announces the postcard and a repeated status message. Only the DOM was checked (`aria-hidden`, node replacement).
- Browsers other than Chromium.
- The My Trip panel is sticky on wide screens, and with the postcard open it can be taller than the window. This wasn't checked across window sizes, only at 1280×800.
