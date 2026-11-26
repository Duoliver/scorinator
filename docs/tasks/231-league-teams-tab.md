# Task 231: the League Detail "Teams" tab

**Status:** Done

## Goal

Give League Detail a "Teams" tab (US-14.2). It lists the teams of the league, with the base Tier and OVR and the condition control of each team. A level change applies at once, as an unsaved change of the database. The tab follows the agreed demo `docs/design-reference/MVP3/m3-league-detail.html` (Task 223, points 1 to 4, 8, and 10).

## Acceptance criteria

- [x] League Detail has a "Teams" tab, in a standalone league and in a Season league. It is one top-level tab after the phase tabs, or the last tab of a one-phase league.
- [x] One row for each team of the league: the colour, the name with the Location, the trigram, "Base" (`TierOvrBox`), and the `ConditionControl` at the end side. The head says "Team", "Trigram", "Base", and "Condition".
- [x] A click on a level sets it at once with `setTeamCondition`, with no "Save" button. The header shows the "Unsaved" badge.
- [x] A click on a team name opens the team modal of Task 230. A level saved in the modal shows in the row at once.
- [x] A line under the rows: "8 teams. A change applies at once." with the real count.
- [x] In a complete league, the control is disabled, and the tab shows "This league is complete. The condition of its teams cannot change." above the rows. In a finished Season, the control is disabled, and the Season notice shows, as today.
- [x] No screen shows the real OVR.
- [x] On a narrow screen, each team is one card, as the Teams list of Task 255: the colour, the name, the Tier and OVR, and the trigram, then the control on a line of its own.
- [x] Tests first: integration tests through `LeagueDetailScreen`. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-11-26:** Started. Inputs: US-14.2, the Task 223 demo and its points, `TeamModal` and `TierOvrBox` (Task 230), `ConditionControl` (Task 227), and `setTeamCondition` (Task 226). Claude sent two open points and three defaults to the user before the work.
- **2026-11-26:** The user agreed the criteria and five choices. (1) "Teams" is one top-level tab after the phase tabs. In a one-phase league, it is the last tab, after "Chart" or "Seed List". (2) The complete league notice shows in the "Teams" tab only, above the rows. (3) The rows keep the order of the league team list. (4) Each row has the `ConditionControl` with "Crisis" and "Peak". (5) The team name is a `TeamLabel` with `onClick`, as in the Season roster.

- **2026-11-26:** Built test first: 12 new tests, red, then the code. A first build remounted the control on each level change, which drops the keyboard focus. `ConditionControl` got a `level` prop instead: a layout effect moves the control with `setValue`, so the focus stays.
- **2026-11-26:** The user agreed the review, with the build choice. Commit 1, then the refactor pass.
- **2026-11-26:** The user agreed the refactor review: Done. The notice copies went to Task 269.

## Report

- **What was built:** `LeagueTeamsTab` in `LeagueDetailScreen/`, one top-level "Teams" tab of League Detail. Each row has the team, the trigram, `TierOvrBox`, and `ConditionControl`. A level change calls `setTeamCondition` at once. A name opens the team modal of Task 230. A complete league shows its notice in the tab and locks the control. A finished Season locks it too.
- **Test approach:** integration tests through `LeagueDetailScreen` (11): the tab order in a one-phase, a multi-phase, and a bracket league, the rows and the head, a level change, no real OVR, the count line, the modal save, a change from outside, the complete league, the Season league, and the finished Season. One component test for the `level` prop of `ConditionControl`. One existing tab-order test now expects "Teams". Not tested: the narrow card layout (CSS). The user checks it in the app.
- **Decisions made:** the five choices of the notes, in the `PROGRESS.md` Decisions log. One build choice for the review: the `level` prop of `ConditionControl`, so a row follows a level saved in the modal and keeps the focus.
- **What is left, what is next:** Task 232, the M3 smoke check.
- **Refactor:** no change. The diff meets the checklist: three layers, names, comments, CSS tokens, the end-side control cell, and `getErrorMessage`. One gap stays, for a later task if the user wants it: the notice style (yellow tint, inset stripe) now has three copies, in `LeagueDetailScreen`, `SeasonViewScreen`, and `LeagueTeamsTab`. A shared notice part would remove them. Lint, the format check, the type check, and the 2511 tests pass.
