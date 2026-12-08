# Ledger: issue #1

Timeline of what the agent did on 2026-12-08.

1. Read issue #1 with `gh issue view 1`. Found seven acceptance criteria and one **[NEEDS CLARIFICATION]** item.
2. Asked the user before changing anything. Answers: hide the emoji line from screen readers as decoration; skip `transcript.md` and the apm-marketplace Reflection issue (the user handles those).
3. Checked `git status` (clean) and the evidence adapter in `AGENTS.md`; `node_modules` was present, so `setup` was skipped.
4. Ran `npm run verify` on `main`: passed (`verify-baseline.log`).
5. Created branch `issue-1`.
6. Added `writePostcard` / `postcardText` (pure logic), the `Postcard` component, the **Write my postcard** button and open state in `TripPanel`, the copy handler in `App`, and styles.
7. Wrote unit and component tests. First run: 1 failure. The test for "pressing Copy twice announces again" showed the live region was never emptied between presses, because React batched the clear with the copy. Fixed by clearing with `flushSync`. Re-run: 54 passed.
8. Wrote browser tests. First run: 2 failures, because Chromium on Windows stores clipboard line breaks as `\r\n`. The app writes `\n` (proved by the component test), so the e2e helper normalises line endings. Re-run: 4 passed.
9. Python edits on Windows had written CRLF line endings into three source files; converted them back to LF to match `.gitattributes`.
10. Ran `npm run verify` into `verify.log`: exit 0 (lint, typecheck, 54 unit/component tests, build, 8 browser tests).
11. Ran `npm run evidence -- tests/evidence/issue-1.spec.ts`: 2 passed (desktop and 320 px); 12 screenshots and 2 videos saved. Viewed the desktop example screenshot and the 320 px four-stop screenshot to confirm the postcard and wrapping.
12. Wrote `plan.md`, `tasks.md`, this ledger and `report.md`; committed on `issue-1`. Nothing pushed.
