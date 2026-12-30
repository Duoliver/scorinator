# Task 244: rename and delete a league in the store

**Status:** Done

## Goal

The store can rename and delete a standalone league and a Season league, so that Task 246 can put both actions on the league card and in League Detail.

## Acceptance criteria

From US-16.2 and US-16.3. The screens are Task 246.

- [x] A rename changes the name only. It keeps the league UUID and the results.
- [x] The new name follows US-16.1. The league does not clash with itself, so "liga" can become "Liga".
- [x] A rename also works for a league that is not open, and for a league of a finished Season.
- [x] The delete of a standalone league removes its row, and removes its file at the next save.
- [x] The delete of a Season league removes it from the Season. The Season teams and the playoffs stay.
- [x] The delete of a league keeps a league with the same UUID in another container, and keeps the Blueprints.
- [x] A league of a finished Season cannot be deleted.
- [x] A league that the user deletes during a save does not come back.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Started, after the user agreed Task 243.
- **2026-12-30:** Found: `saveDatabase` puts the captured rows back after the write. A Season that the user deletes during the write comes back. A league would do the same, so this task fixes both.
- **2026-12-30:** Claude made three choices for the review. (1) The same name again changes nothing, so the league stays saved. (2) An unknown league gives an error, for the rename and for the delete. (3) The rename opens the league file or the Season file first, as `renameSeason` does.
- **2026-12-30:** The file of a deleted league stays on the disk until the next save. A rename of that league could read the file and bring the league back. A test showed it, and the rename checks the row first now.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. One gap, fixed: `deleteLeague` repeated `storeChangedSeason`.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `leagueListActions.ts` has `renameLeague` and `deleteLeague`, for both containers. `requireFreeLeagueName` is the one name guard for the create and the rename. `getDeletedWrapperUuids` replaces `findDeletedSeasonUuids`: it gives the deleted leagues too, and the save removes their files. `keepCurrentRows` keeps a row out of the store when the user deletes its league or Season during a save.
- **Test approach:** 14 tests on an in-memory database folder. 12 of the first 13 failed before the code. The other one checks that the same name changes nothing, so it passed with an empty function. The real file removal has its adapter test (Task 210).
- **Decisions made:** the three choices in the notes, agreed at the review.
- **What is left, what is next:** no screen uses the two actions yet. Task 246 adds them, after the demo (Task 242).
- **Refactor:** the delete of a Season league uses `storeChangedSeason`, in place of its own copy of that code.
