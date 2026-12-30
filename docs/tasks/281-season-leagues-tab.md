# Task 281: the leagues of a Season in a tab

**Status:** Done

## Goal

The leagues of a Season move from the top of the Season view to a "Leagues" tab, so that they do not push the other tabs down.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [x] The Season view has the tabs "Leagues", "Teams", "Playoffs", and "Resume".
- [x] "Leagues" is the first tab, and the view opens on it.
- [x] The league cards and the text "No leagues yet." show in the "Leagues" tab only.
- [x] "+ New league" is the tab row action of the "Leagues" tab, and is disabled in a finished Season.
- [x] US-13.3 and US-13.12 say the new layout.
- [x] Tests first where a test can see the change. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user wrote "the Seasons screen". The leagues are always on top in the view of one Season (`SeasonViewScreen`), so the task is for that screen.
- **2026-12-30:** The tab row already changes its action with the open tab (Task 220 choice 1). The view opens on "Teams" today.
- **2026-12-30:** Do this task before Task 277. US-13.12 puts the "Export" dropdown at the left side of "+ New league", and that button moves here.
- **2026-12-30:** Open choices for the user. (1) "Leagues" is the first tab, and the view opens on it (Claude's first pick). (2) The place of the later "Export" dropdown: the Season header, so it shows with every tab, because it exports the playoffs too (Claude's first pick), or the "Leagues" tab row only.
- **2026-12-30:** The user agreed Claude's picks: "Leagues" is the first tab and opens first. The "Export" dropdown of Task 277 goes in the Season header, so it shows with every tab.
- **2026-12-30:** Started. A browser check of the Season view at 1100 px and 390 px, with a temporary page, now removed. At 390 px the four tabs are wider than the window: the tab row needs about 494 px with the page padding. The three tabs before this task needed about 295 px of the 294 px at that width. `Tabs` never wraps, so a League Detail with many phases has the same limit. The app window opens at 800 px. Left for the user.
- **2026-12-30:** The user agreed the review, and asked for a separate task for the narrow tab rows: Task 282. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. One gap, fixed: the name of `getTabAction`.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** the leagues of a Season are in a "Leagues" tab, first in the row and open at the start. "+ New league" is its tab row action. The section above the tabs is gone.
- **Test approach:** Testing Library tests of the Season view: the four tabs, the open tab, and the cards and "+ New league" in the "Leagues" tab only. The other tests of the view open their tab first. The three Season smoke tests follow the new steps.
- **Decisions made:** none new. The user agreed the choices before the start.
- **What is left, what is next:** the tabs in a very narrow window (Task 282). Task 277 adds the "Export" dropdown to the Season header.
- **Refactor:** one rename: `findTabAction`, because it can give `undefined`. No change to markup or CSS.
