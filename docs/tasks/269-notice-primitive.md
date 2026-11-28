# Task 269: one shared notice for a lock

**Status:** Done

## Goal

Make one `Notice` part for the yellow notice of a lock: the tint, the inset stripe, the border, and the large text. Today the style has three copies: League Detail (a finished Season), the Season view (a finished Season), and the League Detail "Teams" tab (a complete league). One part keeps the three the same, and a fourth place uses it with no new copy. No change in the look.

## Acceptance criteria

- [x] A `Notice` primitive in `design-system/`, with its folder: the component, the CSS module, the test, `types.ts`, and `package.json`. It holds text only, with no domain knowledge.
- [x] League Detail, the Season view, and the League Detail "Teams" tab use `Notice`. Their three `.notice` CSS rules go.
- [x] The look stays the same in the three places.
- [x] A search for the old `.notice` rules finds nothing in `src/`.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-11-26:** Task created by User. From the Task 231 refactor pass: the notice style had three copies. Open point for the user: a `design-system/` primitive, or a component in `features/components/`.
- **2026-11-26:** Started. Claude sent the criteria and four choices to the user.
- **2026-11-26:** The user agreed the criteria and four choices. (1) A `Notice` primitive in `design-system/`. (2) `children` only, one look, no tone prop. (3) A `<p>` with no role, as today. (4) The wizard Teams step notice stays: a different look, with `role="alert"`.

- **2026-11-26:** Built test first: one component test, red, then the primitive. The three places use `Notice`, and their `.notice` rules are gone.
- **2026-11-26:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-11-26:** The user agreed the refactor review: Done.

## Report

- **What was built:** a `Notice` primitive in `design-system/`, a `<p>` with the yellow notice look. League Detail, the Season view, and the League Detail "Teams" tab use it. Three copies of the CSS rule are gone.
- **Test approach:** one component test: the text in a `<p>` with no role. The existing integration tests still find the finished Season notice and the complete league notice in their places. Not tested: the look (CSS). It is the same rule, moved.
- **Decisions made:** the four choices of the notes, in the `PROGRESS.md` Decisions log.
- **What is left, what is next:** the wizard Teams step notice keeps its own look (choice 4). Task 232, the M3 smoke check, is next.
- **Refactor:** no change. The diff meets the checklist: the primitive folder with its `package.json`, the barrel export, the tokens, and comments that give the reason. `DESIGN_SYSTEM.md` keeps no list of primitives, so it needs no edit. A search for the three old `.notice` rules finds none. Lint, the format check, the type check, and the 2512 tests pass.
