# Report: issue #1, Trip postcard

## Run details

- Date: 2026-12-09. Branch: `plain-prompt`, from `f0f9cfe`.
- Agent: Claude Code (Claude Sonnet 5.5), from a plain prompt ("Implement GitHub issue in this repository"), with no delivery pack.
- Node 26.13.1, npm 11.20.0, Windows 11.
- `npm run verify`: passed (50 unit and component tests, 9 browser tests). Full output in `verify.log`.
- Question asked before coding: should screen readers read the emoji line? Answer: no, it is decoration.

## Acceptance criteria

Tests: component = `tests/component/Postcard.test.tsx`, e2e = `tests/e2e/postcard.spec.ts`,
unit = `tests/unit/postcard.test.ts`. Screenshots exist as `-desktop` and `-small-screen`.

| AC | Result | Evidence |
| --- | --- | --- |
| 1. Button only with stops | Met | component "offers Write my postcard..."; screenshots `01-empty-trip`, `02-button` |
| 2. Exact lines; singular | Met | unit; component "shows the four lines..."; e2e "write and copy..."; `03-postcard`, `06-one-stop` |
| 3. Updates; closes when empty | Met | component "follows the trip...", both "closes when..." tests; `05-updated`, `08-closed-when-empty` |
| 4. Copy and both messages | Met | component "copies...", both failure tests; e2e reads the real clipboard; `04-copied`, `07-copy-failed` |
| 5. Closed after reload | Met | e2e "write and copy... a reload closes it"; `10-after-reload` |
| 6. Keyboard and 320 px | Met | e2e keyboard-only and 320 px tests; `09-six-stops-keyboard` |
| 7. Tests pass, new tests, verify | Met | `verify.log`; no existing test was changed |

## Edge cases and non-functional

- Six stops at 320 px wrap without horizontal scrolling (e2e, `09-six-stops-keyboard-small-screen`).
- A second **Copy postcard** press puts a new node in the live region (component test).
- No new dependencies or network requests; the only browser API added is the clipboard.

## Not verified

- No real screen reader was used, so the repeated announcement and the hidden emoji line are checked in the DOM only.
- Only Chromium was tested.
- The videos were recorded but not watched. Screenshots were spot-checked, not all 20.
- `transcript.md` is missing: the agent cannot run `/export`.

## Choices beyond the spec

- Opening the postcard moves focus to its heading.
- There is no close button; the postcard closes when the trip empties or the page reloads.
- Status messages are now re-announced even when the text repeats (this applies to all of them).
