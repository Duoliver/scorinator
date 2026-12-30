# Task 279: show the home team of each leg on a two-legged tie

**Status:** Done

## Goal

The user can see which team plays each leg at home, so that a result by the away goals rule is easy to check.

## Acceptance criteria

Agreed with the user on 2026-12-30.

- [x] In every two-legged tie with two known teams, the top row is the team that plays L1 at home.
- [x] First-phase bracket (random draw, or seeds by hand): the top team of the tree plays L1 at home, and the bottom team plays L2 at home. The seed has no effect on the host, and no row moves.
- [x] Bracket after another phase, round 1: the higher seed plays L2 at home, so it is the bottom row from the start.
- [x] Bracket after another phase, round 2 and later: the place in the tree decides, as in a first-phase bracket. The seed has no effect on the host.
- [x] No row moves when a team of a later round becomes known.
- [x] The header line of a two-legged bracket says who plays the second leg at home.
- [x] The scores, the aggregate, the penalties, and the bracket results `.txt` export follow the row order.
- [x] A saved result does not change. Its rows follow the L1 host of that result.
- [x] A single-match tie, a bye, and a tie with a TBD team keep the order of the tree.
- [x] The Season playoffs do not change: Team 1 is on top and plays L1 at home already.
- [x] US-04.1 and the MVP2 spec say the new host rule.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Task created by User. The user asked if the away goals rule is wrong, or if the lower team plays L1 at home.
- **2026-12-30:** Finding: the rule works. The lower seed plays L1 at home, and the higher seed plays L2 at home (Task 79). A temporary simulation played 50,000 two-legged ties of two equal teams with `playTie`. 9,090 were level on aggregate. 5,786 of them had different away goals, and every one went to the correct team.
- **2026-12-30:** Cause of the doubt: the card never names the host. The top row is the higher seed in round 1. In a later round the top row can be the lower seed, because the rows follow the tree. In a Season playoff, Team 1 is on top and plays L1 at home (Task 217). So the row gives no fixed rule for the host.
- **2026-12-30:** A second cause of doubt: a leg score with `*` includes the AET goals, and those goals never count as away goals (US-03.1).
- **2026-12-30:** Open question for the user: how the card shows the host. Options: (A) a mark at the score of the home team in each leg, (B) a hint on the "L1" and "L2" labels, (C) the host of L1 always in the top row, which changes the row order of the tree. The Playoffs tab can get the same mark, or stay as it is.
- **2026-12-30:** The user chose option C: L1 is at the home of the team on top. Claude reads it as a change of the row order only. The other reading is a change of the engine, so that the top team of the tree hosts L1. In round 1 the higher seed then loses the second leg at home, against Task 79.
- **2026-12-30:** The user asked what the seed means. In a first-phase bracket, the seed is a random draw, so it says nothing about strength. After another phase, the seed is the qualifier order. The Tier and the OVR never set a seed. The second leg at home gives the home boost in AET. Penalties have no home boost (Task 80).
- **2026-12-30:** For Tasks 262 and 266 (M6): the tree drag of US-17.2 must read the seed of a slot, not the row order of the card.
- **2026-12-30:** The user does not want a random seed to give L2 at home, or to swap rows. Claude's proposal: a first-phase bracket uses the place in the tree, as a Season playoff uses Team 1 and Team 2. This changes Task 79 for a first-phase bracket, so the engine changes too: `playBracketTie` sorts the two teams by seed today. One team must still host L2, so the draw decides it by place. This replaces the "row order only" reading above.
- **2026-12-30:** The user asked if the seed can affect round 1 only, so that no row moves. Yes: both teams of a round 1 tie are known when the bracket starts. Effect: from round 2, a better finish no longer gives L2 at home. Seed 1 is at the top place of the tree in each round, so from round 2 it always plays L1 at home. This changes Task 79 for each bracket.
- **2026-12-30:** The user agreed the rule and the criteria.
- **2026-12-30:** Started. The tree holds the rule: `giveHigherSeedsLeg2` puts the higher seed at the bottom in round 1 of a two-legged bracket after another phase. The play and the rows then read the tree order. The files need no new field.
- **2026-12-30:** Claude made two choices for the review. (1) The header line says "The bottom team plays L2 at home". (2) A re-scorinate of an old result uses the new rule, so the two rows of that one tie can change places.
- **2026-12-30:** Effect on a bracket that the user started before this task: the rows of an unplayed first-round tie change places when the bracket is two-legged and comes after another phase.
- **2026-12-30:** The user agreed the review and the two choices. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass: the line breaks of three comments in `engine/bracket/play.ts`, `engine/bracket/types.ts`, and `app/state/bracket.ts`. The code did not change.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `giveHigherSeedsLeg2` and `findTieRows` in `engine/bracket`. `playBracketTie` takes the hosts from the tree, not from the seeds. The Bracket view and the results `.txt` use `findTieRows`, which follows the L1 host of a saved result. `playTie` has the parameters `leg2Host` and `leg1Host`, in place of the seeds.
- **Test approach:** nine new tests: the host in round 1 and in later rounds, a first-phase bracket, a bracket after a round robin, single matches, byes, TBD ties, and an old saved result in the view order and in the `.txt` file. Four export tests held results of the old rule, so their matches changed and their texts stayed.
- **Decisions made:** the rule of 2026-12-30, and the two choices in the notes. US-04.1, the MVP2 spec, and `scorinator-future-features.md` §6 have the new rule.
- **What is left, what is next:** for M6, the tree drag (Tasks 262 and 266) must read the seed of a slot, not the row order.
- **Refactor:** the line breaks of three comments.
