# Task 278: the same width for each score column of a tie card

**Status:** Not started

## Goal

Each score column of a bracket tie card has the same visible width. Today the last column is narrower than the columns before it.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [ ] "L1", "L2", and "Rep" have the same visible width, in the header row and in the team rows.
- [ ] A score with an AET mark, such as "10*", fits in its column.
- [ ] The user checks a two-legged tie and a replayed tie in the app.
- [ ] Tests first where a test can see the change. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user sees "L2" a bit narrower than "L1".
- **2026-12-30:** Cause, from the CSS. `.row` in `TieCard.module.css` has `gap: var(--space-2)` between all its items. Each score cell is `--space-8` wide, with its border at the left. The gap after "L1" looks like a part of "L1", so it shows 2.5rem, and the last column shows 2rem.
- **2026-12-30:** Open choice for the user: every column is 2rem, with no gap between the score cells (Claude's first pick, more room for the names), or every column is 2.5rem.
- **2026-12-30:** The user agreed Claude's pick: each score column is 2rem, with no gap between the score cells.

## Report

Write this before the task goes to Review.
