# Task 230: the team modal

**Status:** Done

## Goal

Give League Detail a team modal (US-14.2). A click on a team name opens it. The modal shows the team and its base Tier and OVR, and sets the condition of the team in that league. The Season "Teams" tab opens the same modal with no control. The modal goes in `features/components/` (Task 205, Q3). The League Detail "Teams" tab is Task 231.

## Acceptance criteria

- [x] A `TeamModal` in `features/components/` follows the agreed demo `docs/design-reference/MVP3/m3-league-detail.html` (Task 223, points 6 to 9).
- [x] The modal has a box with the colour, the name, the Location, and the big trigram at the end side. It has no X.
- [x] Below the box: "Base", the Tier and OVR box (read only), and the `ConditionControl` with the current level of the team in the league. No real OVR shows.
- [x] "Save" stays disabled until the level changes. After a change, the footer says "There are unsaved changes".
- [x] "Save" calls `setTeamCondition`, closes the modal, and the header shows the "Unsaved" badge.
- [x] "Cancel" and Escape close the modal and drop the change. After a level change, the status line says "Operation cancelled". With no change, it says nothing.
- [x] In a complete league, or in a league of a finished Season, the control is disabled, and the modal says why.
- [x] A team name opens the modal from six places of League Detail: the standings, the group cards, the fixtures, the tie cards, the Seed List, and the Chart legend. A name is a button that underlines on hover (point 5). `TeamName` gets an optional `onClick` prop for it.
- [x] The Season "Teams" tab: a click on a team name opens the modal with no control. A "Leagues" line names the leagues of the team. One "Close" button.
- [x] The tooltips, the trigram in a narrow box, and the hover highlight of the Chart legend still work.
- [x] Tests first: component tests for the modal, and integration tests for each place that opens it. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-11-26:** Started. Inputs: US-14.2, the Task 223 demo and its 12 points, `ConditionControl` (Task 227), `setTeamCondition` (Task 226), the `Modal` primitive, and `statusLineStore`. Claude sent the choices of the build to the user before the work.
- **2026-11-26:** The user agreed the choices, with one change. (1) The `TeamName` prop is `onClick`, not `onOpen`: a generic name, because not every team name opens a modal. (2) A click on a Chart legend item opens the modal, and the hover highlight stays (agreed after an explanation). (3) The Seed List name becomes a button. (4) No modal from the Season "Resume" tab (the Could item). (5) No modal in the wizard steps and the Playoffs tab. (6) The complete league text of the demo, and the M2 notice for a finished Season. (7) One task for the modal and the seven places.

- **2026-11-26:** Built test first: 36 new tests, red, then the code. Claude made five build choices, listed in the report for the review.

- **2026-11-26:** Review, round 1. The user asked for `justify-content: space-between` on the row of "Base", the Tier and OVR box, and the control. Claude added it to `.line` in `TeamModal.module.css`. Then the user agreed one more change: "Base" and the box sit together in a `.base` group at the start, and the control goes to the end.
- **2026-11-26:** The user agreed the review, with the five build choices. Commit 1, then the refactor pass.
- **2026-11-26:** The user agreed the refactor review: Done.

## Report

- **What was built:** `TeamModal` and `TierOvrBox` in `features/components/`. A team name opens the modal from the six places of League Detail, in a standalone league and in a Season league. "Save" calls `setTeamCondition`. The Season "Teams" tab opens the modal with no control, the leagues, and "Close".
- **Test approach:** component tests for `TeamModal` (14), `TeamName` (5), `TeamLabel` (2), and `Modal` (1). Integration tests through `LeagueDetailScreen` (14): each of the six places, "Save", "Cancel", the complete league, the Season league, and the finished Season. One integration test through `SeasonViewScreen` for the roster. Not tested: the CSS look (underline on hover, the box sizes). The user checks it in the app.
- **Decisions made (build choices, for the review):**
  1. `Modal` gets `hideTitle`: no header, and the title names the dialog for a screen reader. The team box holds the big name, as the demo shows.
  2. `TeamLabel` gets the same `onClick` as `TeamName`. The Season roster, the draw cards, and the Seed List show names with `TeamLabel`.
  3. "The group cards" covers two places: the group tables of a Groups phase (the standings), and the draw cards of a later Groups phase before its first result.
  4. In a finished Season, the modal shows the Season notice. The demo showed no text in the modal for that case. Point 8 says the modal says why.
  5. The Tier and OVR box of the roster moved to a shared `TierOvrBox`, and "Rests: in no league" to `RESTING_TEXT`. The modal uses both, and Task 231 can use the box. The Chart legend cursor is now a pointer.
- **What is left, what is next:** Task 231, the League Detail "Teams" tab. A bye row in the fixtures stays plain text: it is not one of the six places.
- **Refactor:** two changes. (1) Nine new comments named their callers, such as "as League Detail does". They now say the reason: US-14.2, a team name opens the team modal. (2) `useTeamModal` now gives `isLocked` and `leagueText`, so the `TeamModal` markup holds no logic. A search for the moved roster classes (`styles.tierOvr`, `styles.tier`, `styles.ovr`) finds one match outside `TierOvrBox`: `styles.tier` in `ReviewStep.tsx`. It is the Tier text of the wizard Review list, with its own class, not the moved box, so it stays. Lint, the format check, the type check, and the 2499 tests pass.
