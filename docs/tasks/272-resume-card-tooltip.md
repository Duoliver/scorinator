# Task 272: the team hint in a Resume card shows in the wrong place

**Status:** Not started

## Goal

The Location hint of a team name in a Season "Resume" card shows far to the right of and below the name. Fix the place of the hint, or show no hint in the Resume card. The card is one link, so the user can open the league from any point of it.

## Acceptance criteria

Agreed with the user on 2026-12-01, with option A.

- [ ] A team name in a Resume card shows no hint in the wrong place.
- [ ] The other places of `TeamName` keep their hint, with no change.
- [ ] Tests first. Lint, the format check, the type check, and the full suite pass.
- [ ] The user checks the Resume card in the app.

## Notes

- **2026-12-01:** Task created by User. Bug found in the app: the hint shows about a hundred pixels to the right and below the row. If a fix is hard, the Resume card can show no hint.
- **2026-12-01:** Probable cause, from the code. `Tooltip` (`design-system/components/Tooltip`) places its hint with `position: fixed` and the window coordinates of the trigger. The Resume card has `transform: translate(...)` on `:hover` (`ResumeTab.module.css`). A transform on an ancestor makes that ancestor the box of a fixed child, so the hint moves by the position of the card. The mouse is on the card when the hint opens, so the transform is always on. Confirm in the app before the fix.
- **2026-12-01:** A second problem in the same place: a cut name or a name with a Location becomes a Tab stop (Task 180). In a Resume card, that Tab stop sits inside a link.
- **2026-12-01:** Open choices for the user. (A) No hint in the Resume card: `TeamName` gets an option to show the name only. This also removes the Tab stop inside the link. About 30 minutes. Claude's first pick. (B) `Tooltip` puts its hint in a portal at the end of `<body>`, so no ancestor transform can move it. This fixes every later place too, but changes a `design-system/` primitive. About 1 to 2 hours. (C) The Resume card gets a hover look with no transform. This changes the agreed look of Task 215.
- **2026-12-01:** The user agreed the criteria and option A: no hint in the Resume card. The task confirms the cause in the app before the fix, and writes the result here.

## Report

Write this before the task goes to Review.
