# Task 276: the slug lists of a Season

**Status:** Done

## Goal

One export writes the slug list of every league of a Season to a folder that the user picks, so that the user can carry every final ranking into new leagues.

## Acceptance criteria

From US-13.12. The user agreed the form of the question on 2026-12-30.

- [x] The export writes one file for each league, also for a league with no result.
- [x] Each file has the content and the name of "Export slug list (.txt)".
- [x] Two leagues with the same file name: the second file gets a number, `liga-2-ranking.txt`. The number counts only the files of this export.
- [x] The export knows which files are in the folder already, before it writes a file. Task 277 shows the question.
- [x] A "no" or a Cancel writes no file at all.
- [x] A failed write keeps the old file.
- [x] The export works in a finished Season.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Started, after the user agreed Tasks 274 and 275.
- **2026-12-30:** The export has two steps, as the file imports do (Task 149). `planSeasonSlugLists` asks for the folder and gives the files and the names that exist already. `writeSeasonSlugLists` writes them. The screen asks the question between the two steps.
- **2026-12-30:** The league order of the Season gives the numbers. With "Liga", "Liga", and "Liga 2", the third file is `liga-2-2-ranking.txt`, because `liga-2` belongs to the second league.
- **2026-12-30:** A league name with no letter `a` to `z` and no number gives no slug. `slug()` then throws, as in the export of one league today. In this export, one such league stops the whole export before the folder dialog opens. The error text names the league.
- **2026-12-30:** A failed write stops the export. The files before it stay written.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. The diff meets the checklist, with one test type made simpler.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `planSeasonSlugLists` and `writeSeasonSlugLists` in `app/data/seasonSlugLists.ts`. The text and the file name of one slug list moved to two functions in `slugListTxt.ts`, so the two exports share them.
- **Test approach:** six integration tests on a real temp folder: the content, the numbers, the files that exist already, the replace, a failed write, and Cancel. The old tests of the export of one league pass with no change.
- **Decisions made:** the two steps, and the limit of the league names. Agreed at the review.
- **What is left, what is next:** no screen calls the export yet. Task 281 moves the leagues to a tab, then Task 277 adds the "Export" dropdown and the question.
- **Refactor:** one type in the test file: `SeasonSlugListPlan` in place of a long derived type. No change to the app code.
