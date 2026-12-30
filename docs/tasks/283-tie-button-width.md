# Task 283: the "Scorinate" button of a tie card

**Status:** Done

## Goal

The "Scorinate" button of a bracket tie card lines up with the score column above it.

## Acceptance criteria

From the request of the user on 2026-12-30.

- [x] The button cell has the width of a score column, 2rem.
- [x] The button has a left border only. The card gives the other three borders.
- [x] The same on a bye card, and on a card with the button off.
- [ ] The user checks the card in the app.
- [x] Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User, in the review of Task 278.
- **2026-12-30:** Measured in a browser, with a temporary page, now removed. Before: the button was 28 px, and the score cell 32 px. After: both are 32 px, with the same left and right edge. The footer row is 32 px high now, as a team row, in place of 28 px.
- **2026-12-30:** The border is on the cell, not on the button, so it stays black when the button is off.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass: the component comment of `TieCard.tsx` had a line that was too long. The code did not change.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** a cell around the button in `TieCard.tsx`, and its CSS. The button uses the `fill` prop of `Button` (Task 169).
- **Test approach:** the browser measure and a picture. jsdom has no layout, so no automated test can see this change.
- **Decisions made:** the footer row has the height of a team row, agreed at the review.
- **What is left, what is next:** the check in the app.
- **Refactor:** the line breaks of one comment in `TieCard.tsx`.
