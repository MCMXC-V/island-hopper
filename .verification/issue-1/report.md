# Report: issue #1

**Issue:** [🏝️ Trip postcard: send greetings from your island hop](https://github.com/MCMXC-V/island-hopper/issues/1)
**Branch:** `issue-1` · **Date:** 2026-12-08 · **Agent:** Claude Code (Claude Sonnet 5.5), `/deliver-item 1`

## Clarification

The emoji line is hidden from screen readers as decoration (`aria-hidden="true"`), as the user chose when asked. Screen readers hear the heading, the route and the sign-off; the copied text still includes the emojis.

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** button for an empty trip; it appears in My Trip with at least one stop | Met | test, runtime | `tests/component/Postcard.test.tsx` › *offers Write my postcard only when the trip has stops*; `tests/e2e/postcard.spec.ts` › *write, update and copy a trip postcard*; `screenshots/01-empty-trip-no-button-*.png`, `02-button-appears-*.png` |
| 2 | Nicosia, Troodos, Paphos shows exactly the example, line by line; one stop signs off **1 stop, 0 regrets.** | Met | test, runtime | `tests/unit/postcard.test.ts` (all 4 tests); `Postcard.test.tsx` › *shows the example postcard line by line…*, *signs off with "1 stop" for a one-stop trip*; e2e › *write, update and copy…*; `screenshots/03-postcard-example-*.png` |
| 3 | An open postcard updates straight away on add, remove and reorder, and closes when the trip becomes empty | Met | test, runtime | `Postcard.test.tsx` › *updates straight away when stops are added, removed or reordered*, *closes when the last stop is removed, and stays closed…*, *closes when the trip is reset*; e2e › *write, update and copy…*; `screenshots/05-postcard-updates-*.png` |
| 4 | **Copy postcard** puts the text on the clipboard and says **Postcard copied.**; on failure says **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | `Postcard.test.tsx` › *copies the postcard text and announces it, again on a second press*, *tells the explorer to copy by hand when copying fails*; e2e reads the real Chromium clipboard in *write, update and copy…* and *…keyboard only*; `screenshots/04-postcard-copied-*.png` |
| 5 | After a reload the postcard is closed and the trip is still there | Met | test, runtime | e2e › *reloading closes the postcard and keeps the trip*; `Postcard.test.tsx` › *does not save the postcard between visits*; `screenshots/06-after-reload-*.png` |
| 6 | Keyboard only or 320 px wide: can open and copy; clear accessible button names; postcard has a heading | Met | test, runtime | `Postcard.test.tsx` › *can be opened and copied with the keyboard only*; e2e › *the postcard can be opened and copied with the keyboard only*, *at 320 CSS pixels wide › a six-stop postcard fits without horizontal scrolling and can be copied*; tests query by role and name (`Write my postcard`, `Copy postcard`, heading level 3 `Greetings from Cyprus!`); `screenshots/*-small-screen.png`, `video/*-small-screen.webm` |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes | Met | static, test | `verify.log` line 7 (eslint `--max-warnings 0`, no output), line 11 (`tsc -b`, no output), lines 21–22 (`Test Files 5 passed (5)`, `Tests 54 passed (54)`), line 56 (`8 passed`); verify exited 0. Existing `journey.spec.ts` and `App.test.tsx` unchanged and passing. |

Edge cases: six stops at 320 px have no horizontal scroll and the route wraps (e2e 320 px test; `screenshots/05-postcard-updates-small-screen.png`). Copying twice empties the live region before announcing again (component test above).

## Files changed

- `src/lib/postcard.ts` (new): postcard text derived from the stops
- `src/components/Postcard.tsx` (new): the postcard and its **Copy postcard** button
- `src/components/TripPanel.tsx`: **Write my postcard** button, open state, focus handling, closes when the trip empties
- `src/App.tsx`: clipboard copy and status messages
- `src/index.css`: postcard styles
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new)
- `tests/evidence/issue-1.spec.ts` (new): runtime walkthrough
- `.verification/issue-1/`: `plan.md`, `tasks.md`, `ledger.md`, `report.md`, `verify.log`, `verify-baseline.log`, `evidence.log`, `screenshots/`, `video/`

## Commands run

```text
gh issue view 1 --json number,title,body,url
git status
npm run verify > verify-baseline.log 2>&1          # on main, before changes: exit 0
git switch -c issue-1
npx vitest run                                     # iterating
npx playwright test tests/e2e/postcard.spec.ts     # iterating
npm run verify > .verification/issue-1/verify.log 2>&1                    # exit 0
npm run evidence -- tests/evidence/issue-1.spec.ts > .verification/issue-1/evidence.log 2>&1  # exit 0
```

## Not verified

- **Screen reader output** was not checked with a real screen reader. The emoji line's `aria-hidden` and the live-region messages are checked through the DOM in tests only.
- **Clipboard failure in a real browser** is tested only with a mocked rejection in jsdom; the browser tests grant clipboard permission.
- **Other browsers:** browser tests and evidence ran in Chromium only (the project's configuration).
- Not produced, by the user's choice: `transcript.md` and the apm-marketplace Reflection issue.
