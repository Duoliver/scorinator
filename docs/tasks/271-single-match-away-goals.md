# Task 271: no away goals rule in a single-match bracket

**Status:** Refactor

## Goal

A single-match bracket must never use the away goals rule. Today a hidden switch value can turn the rule on in a single-match league, and a draw then goes to the lower seed on away goals.

## Acceptance criteria

Agreed with the user on 2026-12-01.

- [x] A single-match bracket phase plays with the away goals rule off, also when the plan holds `awayGoals: true`. A draw with goals goes to AET, then to the tiebreak method.
- [x] The fix works for a new league and for a saved league that holds the bad rules.
- [x] The Season playoffs keep their current guard (Task 217), with no change.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-01:** Task created by User. Bug found in the app: in the wizard, set a bracket to "Two-legged", turn on "Away goals rule", then set "Single match" again. The league plays its single matches with the away goals rule on.
- **2026-12-01:** Cause, from the code. `BracketSettings` hides the away goals switch for a single match, but keeps its value on purpose (Task 140 choice 3, test "a switch to Single match keeps the hidden values"). `createLeague` stores the plan rules as they are. `bracketRulesOf` (`engine/phases/bracketRules.ts`) gives them to the bracket with no check. `playTie` (`engine/tiebreak/tie.ts`) then applies `pickRegularWinner` with the away goals rule to one match. In a single match the higher seed takes the home slot, so a 1-1 draw goes to the lower seed, decided by "Away goals". A 0-0 draw is not changed. The playoff dialog and `createPlayoff` turn the rule off for a single match, so the Season playoffs are safe.
- **2026-12-01:** Open choices for the user. (1) Where to fix: in `bracketRulesOf`, the one read point of the league rules, so a saved league is fixed too (Claude's first pick). Or in `playTie`, so no caller can apply the rule to one match. Or both. (2) The same read turns off "Single-match final" for a single-match plan. It has no effect today, but it is the same kind of hidden value. (3) Task 140 choice 3 stays: the wizard keeps the hidden values for a switch back to "Two-legged". (4) A result that a single match already gave on away goals stays as it is. A re-scorinate of the tie gives a correct result.
- **2026-12-01:** The user agreed the criteria and Claude's picks. (1) The fix goes in `bracketRulesOf`. (2) It turns off "Single-match final" for a single-match plan too. (3) Task 140 choice 3 stays. (4) Old results stay.
- **2026-12-30:** Started. Found: the wizard also read its values with `bracketRulesOf`. With the fix there only, a second change in the wizard drops the hidden values, against choice 3. So the wizard reads the stored values with a new function, `getStoredBracketRules`.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.

## Report

- **What was built:** `bracketRulesOf` turns off the away goals rule and the single-match final for a single-match plan. `getStoredBracketRules` gives the values as the plan holds them, for the wizard only.
- **Test approach:** five new tests: the two functions, a second change in the wizard, and 160 plays of single matches in a league that holds the bad rules.
- **Decisions made:** none new. The Season playoffs did not change.
- **What is left, what is next:** nothing for this task.
- **Refactor:** not started. It comes after the review.
