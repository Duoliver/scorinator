# Task 280: play the matchdays with the Enter key

**Status:** Done

## Goal

After "Scorinate matchday", the focus goes to "Current matchday". After "Current matchday", the focus goes to "Scorinate matchday". The user can then play many matchdays with Enter only.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [x] "Scorinate matchday" moves the focus to "Current matchday".
- [x] "Current matchday" shows the current matchday and moves the focus to "Scorinate matchday".
- [x] Enter, pressed again and again, plays each matchday until the phase is complete.
- [x] It works in a round robin and in a Groups phase, in a standalone league and in a Season league.
- [x] A held Enter key does one step only. Each step needs its own press.
- [x] After the last matchday, the focus does not move to another button.
- [x] The "Scorinate" button of one match does not move the focus.
- [x] The Bracket view does not change.
- [x] Tests first where a test can see the change. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user leaves the bracket out for now.
- **2026-12-30:** Place in the code: `FixturesView`, `useFixtures`, and `useMatchdayNav`. Today "Scorinate matchday" gets disabled after its click, so the focus is lost. `Button` in `design-system/` has no ref, so it needs a way to take the focus, as the `focus` of `FieldHandle`.
- **2026-12-30:** Open choices for the user. (1) After the last matchday, a badge replaces "Current matchday", so no button can take the focus. Claude's first pick: no focus move there. (2) A held Enter key repeats, so it can play the whole phase in a moment. Claude's first pick: ignore the repeats, one press for each step.
- **2026-12-30:** The user agreed Claude's picks: no focus move after the last matchday, and no repeat for a held Enter key.
- **2026-12-30:** Started. "Current matchday" is off during the click on "Scorinate matchday", so the focus moves after the next render.
- **2026-12-30:** Checked in a browser, with a temporary page, now removed: a league of 4 teams with 6 matchdays. Eleven presses of Enter played it. A held key gave one step. After the last matchday, one more press did nothing.
- **2026-12-30:** One full run had one failure, in a smoke test of Task 232 that fails by chance. This task did not cause it: see [Task 284](/docs/tasks/284-random-ovr-smoke-test.md).
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass: `useFixtures` gave two `goToCurrent` handlers, and only one moved the focus. Now `nav.goToCurrent` is the only one.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** the hook `useMatchdayFocus` in `features/fixtures`. It moves the focus, and it drops the repeats of a held Enter key. `Button` has a ref now, `ButtonHandle`, with one call: `focus`.
- **Test approach:** eight new tests: the focus in both directions, a whole round robin, a whole Groups phase, a Season league, the held key, the "Scorinate" button of one match, and the ref of `Button`.
- **Decisions made:** a mouse click moves the focus too, as the criteria say.
- **What is left, what is next:** nothing for this task.
- **Refactor:** one `goToCurrent` handler in place of two.
