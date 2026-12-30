# Task 280: play the matchdays with the Enter key

**Status:** Not started

## Goal

After "Scorinate matchday", the focus goes to "Current matchday". After "Current matchday", the focus goes to "Scorinate matchday". The user can then play many matchdays with Enter only.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [ ] "Scorinate matchday" moves the focus to "Current matchday".
- [ ] "Current matchday" shows the current matchday and moves the focus to "Scorinate matchday".
- [ ] Enter, pressed again and again, plays each matchday until the phase is complete.
- [ ] It works in a round robin and in a Groups phase, in a standalone league and in a Season league.
- [ ] A held Enter key does one step only. Each step needs its own press.
- [ ] After the last matchday, the focus does not move to another button.
- [ ] The "Scorinate" button of one match does not move the focus.
- [ ] The Bracket view does not change.
- [ ] Tests first where a test can see the change. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user leaves the bracket out for now.
- **2026-12-30:** Place in the code: `FixturesView`, `useFixtures`, and `useMatchdayNav`. Today "Scorinate matchday" gets disabled after its click, so the focus is lost. `Button` in `design-system/` has no ref, so it needs a way to take the focus, as the `focus` of `FieldHandle`.
- **2026-12-30:** Open choices for the user. (1) After the last matchday, a badge replaces "Current matchday", so no button can take the focus. Claude's first pick: no focus move there. (2) A held Enter key repeats, so it can play the whole phase in a moment. Claude's first pick: ignore the repeats, one press for each step.
- **2026-12-30:** The user agreed Claude's picks: no focus move after the last matchday, and no repeat for a held Enter key.

## Report

Write this before the task goes to Review.
