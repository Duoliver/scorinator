# Task 232: M3 smoke check

**Status:** Done

## Goal

The user tries the M3 team condition in the real app, before M4 starts (Task 205). An automated smoke test runs the same flow on an in-memory disk, as the M1 and M2 smoke checks did (Tasks 214 and 222).

## Acceptance criteria

- [x] `src/app/smoke.test.tsx` has an M3 case, "smoke: MVP3 M3 team condition (Task 232)". The case does these steps through the real `AppShell`:
  1. Import teams, and create a standalone league with the wizard. Set the condition of one team in the Teams step overlay (US-14.2, Task 229).
  2. Open League Detail. The "Teams" tab shows that level. Change the level of another team in the tab: the header shows "Unsaved" (Task 231).
  3. Open the team modal from a team name in the standings. "Save" a new level. Open it again, change the level, and "Cancel": the status line says "Operation cancelled" (Task 230).
  4. Scorinate a matchday. No screen shows a real OVR (US-14.1).
  5. Export the slug list: each line has the slug and the level, such as `team-1 +1` (US-14.4, Task 228).
  6. Save, and open the league again in a new session. The levels come back unchanged.
  7. Play the league to its end. The "Teams" tab shows the complete league notice, and the control is disabled.
  8. In a Season, create a playoff with a condition for each team (US-14.3). The Season "Teams" tab opens the team modal with no control.
- [x] The full suite, the type check, the lint, the format check, and the build pass.
- [x] The user runs the same flow in the real app with `npm run tauri:dev`, and reports what works.

## Notes

- **2026-11-26:** Task file written. Inputs: Tasks 224 to 231 and 269, and the M2 smoke case of Task 222. The criteria wait for the user.
- **2026-11-26:** The user agreed the criteria. Started on the smoke case.
- **2026-11-26:** Two cases, not one: the league flow (steps 1 to 7) and the Season flow (step 8). Each case reads as one flow, as the earlier cases of the file. The first run found one test mistake: the base OVR is on the league Instance, not on the Blueprint. After that fix, both cases passed. One wrong slug line (`harborview-sc +1`) made the case fail, so it reads the real file. A guard checks that the "Teams" tab shows the base OVR, so the "no real OVR" check is not empty.
- **2026-11-26:** The user agreed the review. The user did not report on the app run. Commit 1, then the refactor pass.
- **2026-11-26:** The refactor pass read the diff against the review checklist. Only the comments and the tests sections apply to a test-only diff. No change. The refactor review waits for the user.
- **2026-11-26:** The user ran the flow in the app: it works. The user agreed the refactor review. Done. M3 is complete.

## Report

- **What was built:** two smoke cases in `src/app/smoke.test.tsx`, under "smoke: MVP3 M3 team condition (Task 232)". The first case imports three teams, creates "Costa Cup" with a level from the wizard overlay, and changes levels in the "Teams" tab and in the team modal ("Save" and "Cancel"). It scorinates a matchday, checks that no screen shows a real OVR, exports the slug list, and opens the league in a new session. Then it plays the league to its end and checks the lock. The second case creates a Season playoff with a level for each team, and opens the roster modal with no control. The header comment of the file names the M3 cases.
- **Test approach:** the cases drive the real `AppShell` on the in-memory disk of the earlier smoke cases. The full suite passes: 2514 tests. The type check, the lint, the format check, and the build pass.
- **Decisions made:** two cases in place of one, so each flow starts from an empty database.
- **What is left:** nothing. The user ran the same flow in the real app, and it works. M3 is complete. M4 is next.
- **Refactor:** no change. The comments say why each step exists. The CSV import and the Season create steps repeat in each case, as in every smoke case of the file: each case reads as one flow. No bug found.
