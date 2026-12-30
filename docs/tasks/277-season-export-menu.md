# Task 277: the "Export" dropdown of the Season view

**Status:** Done

## Goal

The user can export the slug lists of all the Season leagues, and the results of all the playoffs, from the Season view.

## Acceptance criteria

From US-13.12 and US-13.13. The user agreed the place, the question, and no demo on 2026-12-30.

- [x] The Season header has an "Export" dropdown with two items: "Export slug lists (.txt)" and "Export playoffs (.txt)". It shows with every tab.
- [x] A Season with no leagues has the first item disabled. A Season with no playoffs has the second item disabled.
- [x] One question lists all the files that the export replaces. "Cancel" writes no file at all.
- [x] With no file to replace, the export asks nothing.
- [x] The status line shows the result, the cancel, or the error.
- [x] Both items work in a finished Season.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.
- [ ] The user checks the two exports in the app, with the real system dialogs.

## Notes

- **2026-12-30:** Started. Claude made three choices for the review. (1) The dropdown is the last control of the header, as in League Detail. (2) The question is "Replace 4 files?", with a red "Replace" button, because it replaces data. (3) The status line says "Saved 4 files to <folder>".
- **2026-12-30:** A browser check at 800 px, with a temporary page and a simulated Tauri, now removed. The order was: the folder dialog, the check of the four files, the question, then the four writes. The app wrote no file before the answer.
- **2026-12-30:** The user agreed the review. The user did not say that they ran the check in the app, so its criterion stays open for the M5 smoke check (Task 248). Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. One gap, fixed: the three `catch` blocks of `exportActions.ts` repeated one line.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `useSeasonExport` gives the menu and the question. `exportActions.ts` has three new actions: `exportSeasonPlayoffs`, `planSeasonSlugListExport`, and `applySeasonSlugListExport`.
- **Test approach:** eight Testing Library tests through the Season view: the items, the disabled items, a finished Season, the question with both answers, the cancel of the folder dialog, and the errors. The tests simulate the data layer, which has its own tests (Tasks 275 and 276). The real folder dialog of Tauri has no test.
- **Decisions made:** the three choices in the notes, agreed at the review.
- **What is left, what is next:** the check in the app. Tasks 243, 244, and 245 can start now. Task 242 waits for M4 (Task 241), and Tasks 246 and 247 wait for Task 242.
- **Refactor:** `reportExportError` replaces three equal lines in `exportActions.ts`. No change to the behavior.
