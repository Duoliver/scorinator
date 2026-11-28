# Task 270: the .txt exports of a Season league

**Status:** Done

## Goal

Give the League Detail of a Season league its Export menu, with the two `.txt` exports: the results (US-10.6) and the slug list (US-10.5). The user can then carry the final ranking of a Season league into a new league with "Import slug list". This is the export menu part of US-13.11, split off Task 247.

## Acceptance criteria

- [x] The League Detail of a Season league has the "Export" menu with two items: "Export results (.txt)" and "Export slug list (.txt)".
- [x] It has no "Export league (.json)" (US-13.11, `scorinator-future-features.md` §29).
- [x] The two exports write the Season league as League Detail shows it: the Season team names and slugs, the final ranking, and the condition levels of the league.
- [x] A finished Season keeps the menu. An export changes no data.
- [x] A standalone league keeps its three items, with no change.
- [x] The Task 247 row and the Task 205 map no longer name the export menu of a Season league.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-11-28:** Task created by User. From a question: why a Season league has no slug list export. Task 219 (choice 5) hid the whole menu until Task 247. The user wants this part now, as the first M5 task.
- **2026-11-28:** Started. The pre-session checks pass: 2514 tests, the type check, lint, and the format check. `exportResultsTxt` and `exportSlugListTxt` take a `LeagueWrapper`, and `findLeagueWrapper` gives a Season league as one. So the change is in `features/leagues/LeagueDetailScreen` only. Claude sent the criteria and four choices to the user.
- **2026-11-28:** The user agreed the criteria and four choices. (1) Two items in a Season league: "Export results (.txt)" and "Export slug list (.txt)", no "Export league (.json)". (2) A finished Season keeps the menu. (3) Task 247 and the Task 205 map lose the Season league menu. (4) Task 270 starts before M4 ends, with no demo.
- **2026-11-28:** Built test first: four screen tests, red, then the code. `getExportItems` takes `inSeason`. `exportItems` is always a list now, so the screen always shows the menu.
- **2026-11-28:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-11-28:** Refactor pass. A search for "Task 247" finds two lines in the Task 219 file about the Season league menu. They stay: they are the history of a Done task, and Task 270 changes its choice 5.
- **2026-11-28:** The user agreed the refactor review: Done.

## Report

- **What was built:** the League Detail of a Season league has the "Export" menu with the two `.txt` exports. A standalone league keeps its three items. A finished Season keeps the menu.
- **Test approach:** four integration tests in `LeagueDetailScreen.season.test.tsx`, with Testing Library: the two items, the results export, the slug list export, and the menu in a finished Season. The export tests check that the export gets the Season league view of `findLeagueWrapper`, with the Season team slugs. The old test "has no Export menu until Task 247" is gone. The standalone menu tests pass with no change. Not tested again: the file contents. `exportResultsTxt` and `exportSlugListTxt` have their own tests, and take any league wrapper. The full suite passes: 2517 tests. Lint, the format check, and the type check pass.
- **Decisions made:** the four choices of the notes, in the `PROGRESS.md` Decisions log.
- **What is left, what is next:** a live check in the app: open a Season league, export the slug list, and import it in a new league wizard. Task 247 keeps the Season file and "Export all leagues". The next M5 task waits on M4 (Task 241), or on a new choice of the user.
- **Refactor:** one comment. The `getExportItems` comment now gives the reason for no league file in a Season league: future features §29. The diff meets the rest of the checklist. Lint, the format check, the type check, and the 2517 tests pass.
