# Task 278: the same width for each score column of a tie card

**Status:** Done

## Goal

Each score column of a bracket tie card has the same visible width. Today the last column is narrower than the columns before it.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [x] "L1", "L2", and "Rep" have the same visible width, in the header row and in the team rows.
- [x] A score with an AET mark, such as "10*", fits in its column.
- [ ] The user checks a two-legged tie and a replayed tie in the app.
- [x] Tests first where a test can see the change. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user sees "L2" a bit narrower than "L1".
- **2026-12-30:** Cause, from the CSS. `.row` in `TieCard.module.css` has `gap: var(--space-2)` between all its items. Each score cell is `--space-8` wide, with its border at the left. The gap after "L1" looks like a part of "L1", so it shows 2.5rem, and the last column shows 2rem.
- **2026-12-30:** Open choice for the user: every column is 2rem, with no gap between the score cells (Claude's first pick, more room for the names), or every column is 2.5rem.
- **2026-12-30:** The user agreed Claude's pick: each score column is 2rem, with no gap between the score cells.
- **2026-12-30:** Measured in a browser, with a temporary page, now removed. Before: "L1" 40 px, "L2" 40 px, "Rep" 32 px. After: 32 px for each column, in the header row and in the team rows. "10*" fits.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. The diff is one CSS rule and meets the checklist, with no change.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** one CSS rule in `TieCard.module.css`. A score cell that follows a score cell takes back the row gap. The gap between the name and the first score stays.
- **Test approach:** the browser measure in the notes. No automated test can see this change, because jsdom has no layout. The full suite passes.
- **Decisions made:** 2rem for each column, agreed on 2026-12-30.
- **What is left, what is next:** the check in the app. Task 279 changes the rows of the same card.
- **Refactor:** no change.
