# Task 281: the leagues of a Season in a tab

**Status:** Not started

## Goal

The leagues of a Season move from the top of the Season view to a "Leagues" tab, so that they do not push the other tabs down.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [ ] The Season view has the tabs "Leagues", "Teams", "Playoffs", and "Resume".
- [ ] "Leagues" is the first tab, and the view opens on it.
- [ ] The league cards and the text "No leagues yet." show in the "Leagues" tab only.
- [ ] "+ New league" is the tab row action of the "Leagues" tab, and is disabled in a finished Season.
- [ ] US-13.3 and US-13.12 say the new layout.
- [ ] Tests first where a test can see the change. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user wrote "the Seasons screen". The leagues are always on top in the view of one Season (`SeasonViewScreen`), so the task is for that screen.
- **2026-12-30:** The tab row already changes its action with the open tab (Task 220 choice 1). The view opens on "Teams" today.
- **2026-12-30:** Do this task before Task 277. US-13.12 puts the "Export" dropdown at the left side of "+ New league", and that button moves here.
- **2026-12-30:** Open choices for the user. (1) "Leagues" is the first tab, and the view opens on it (Claude's first pick). (2) The place of the later "Export" dropdown: the Season header, so it shows with every tab, because it exports the playoffs too (Claude's first pick), or the "Leagues" tab row only.
- **2026-12-30:** The user agreed Claude's picks: "Leagues" is the first tab and opens first. The "Export" dropdown of Task 277 goes in the Season header, so it shows with every tab.

## Report

Write this before the task goes to Review.
