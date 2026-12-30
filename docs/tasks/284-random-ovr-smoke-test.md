# Task 284: a smoke test that fails by chance

**Status:** Refactor

## Goal

The condition level smoke test gives the same result in each run.

## Acceptance criteria

Proposed by Claude, and agreed with the user on 2026-12-30.

- [x] The test "sets levels in the wizard, the tab, and the modal, keeps them, and locks them" cannot fail because two teams have near OVRs.
- [x] The test still proves that no screen shows the real OVR (US-14.1).
- [x] Only the test changes.
- [x] Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Found by Claude in Task 280. The test failed in one full run, and then in 1 of 12 runs alone.
- **2026-12-30:** Cause: a new league draws a random OVR for each team. `expectNoRealOvr` in `src/app/smoke.test.tsx` looks for the real OVR of one team on the whole screen. The check fails when another team has that number as its base OVR. The app is correct.
- **2026-12-30:** Claude's first pick: set fixed OVRs for the three teams after the import, with no such pair.
- **2026-12-30:** The user agreed the criteria. A first fix set the OVRs of the Blueprints. It had no effect, because a league draws its own OVRs. The fix is on the league teams now.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.

## Report

- **What was built:** the test sets fixed OVRs on the three league teams, before the first save.
- **Test approach:** with a forced pair (84 and 76, where 76 at level +1 is 84), the test failed at the same check. With the fixed values, it passed 40 of 40 times.
- **Decisions made:** none.
- **What is left, what is next:** nothing for this task.
- **Refactor:** not started. It comes after the review.
