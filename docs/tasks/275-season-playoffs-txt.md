# Task 275: the playoffs results text

**Status:** Done

## Goal

One plain text file holds the results of all the playoffs of a Season, so that the user can read or share them outside the app.

## Acceptance criteria

Draft from Claude, from US-13.13. The user agreed them at the review on 2026-12-30.

- [x] The file has the content and the layout of US-13.13.
- [x] The default file name is `season-playoffs.txt`. Cancel writes nothing.
- [x] The bracket results export gives the same text as before.
- [x] The export works in a finished Season.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Started. The user asked to continue with M5.
- **2026-12-30:** Claude made four choices for the review. (1) The first line is the name and the year, `Liga Norte 2026-27`, as in the other Season texts of the app. (2) The rules line is the same as in the Playoffs tab, with "Home adv. on" or "Home adv. off". (3) The winner line is `Winner: <team>`, as at the end of a bracket. (4) All the playoffs share the column widths, as the rounds of a bracket do.
- **2026-12-30:** The tie layout moved from `resultsTxt.ts` to `tieLines.ts`, so the two files share it. The third user of the `.txt` dialog filter gave `app/data/txtFilters.ts`.
- **2026-12-30:** The rules labels are a copy of the screen labels, because an adapter cannot import a screen. The tests pin the texts.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. Two gaps, both fixed. Three new functions had no verb in the name. One comment in the Playoffs tab helpers named `resultsTxt.ts` for the layout rules, which are now in `tieLines.ts`.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `serializePlayoffsTxt` in `adapters/txt`, and `exportPlayoffsTxt` in `app/data`.
- **Test approach:** five unit tests of the text: the layout, AET, penalties, a replay with a coin toss, and an unknown team. Three tests of the export: the content, the file name, and Cancel. The old tests of the bracket export pass with no change.
- **Decisions made:** the four choices in the notes, agreed at the review.
- **What is left, what is next:** no screen calls the export yet. Task 277 adds the "Export" dropdown and disables the item with no playoffs.
- **Refactor:** three renames (`buildPlayedTieText`, `buildPlayoffText`, `formatRules`) and one comment. No change to markup or CSS. The functions that moved to `tieLines.ts` keep their names.
