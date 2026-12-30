# Task 243: the unique league name

**Status:** Done

## Goal

Two leagues in one container cannot have the same name, so that the user can tell the leagues apart. A container is the standalone leagues, or one Season.

## Acceptance criteria

From US-16.1. US-13.10 (a standalone league into a Season) is a Should item, so its "(2)" rule is not in this task.

- [x] The wizard Details step shows the reason, and blocks "Next", for a name that a league in the same container has. The Review step blocks "Create league" for the same reason.
- [x] A standalone league and a Season league can have the same name. Two leagues in two Seasons can have the same name.
- [x] The check ignores case and the spaces at the two ends. It also finds a league that is not open.
- [x] `createLeague` and `createSeasonLeague` refuse a taken name, and change nothing.
- [x] An imported league with a taken name gets "Liga (2)". This applies to a league file and to a database import.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Started. This ends the rule of Task 160 (two leagues can share a name).
- **2026-12-30:** Claude made two choices for the review. (1) The texts are "Another standalone league has this name." and "Another league of this Season has this name.", as the playoff and team texts are. (2) A league that gets "(2)" at an import keeps the provenance of the file, as a Blueprint with a new slug does (Task 144).
- **2026-12-30:** One effect to know: a league that got "(2)" is not equal to its file. A second import of the same file then shows it as a conflict, where Skip is the start value.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. The diff meets the checklist, with no change.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `getLeagueNames` and `isLeagueNameTaken` in `databaseStore.ts` read the names of one container. A league that is not open gives its name from its manifest row. `findNewLeagueNameProblem` gives the reason to the Details and Review steps. The two create actions refuse a taken name. `importLeagues` numbers a taken name with `getNumberedName` (Task 208).
- **Test approach:** nine tests are new or have the new rule: the store check, the two create actions, the import, and the wizard in both containers. With the rule turned off, all nine failed. Three tests of the Task 160 rule changed. Six tests made two leagues with one name in their setup, so their setup has a second name now.
- **Decisions made:** the two choices in the notes, agreed at the review.
- **What is left, what is next:** Task 244 (rename and delete) needs the check with an exception for the league itself. US-13.10 can use `getNumberedName` when it is approved.
- **Refactor:** no change. `createLeague` and `createSeasonLeague` repeat one name guard. Task 244 needs that guard with an exception, so Task 244 makes the shared `requireFreeLeagueName`.
