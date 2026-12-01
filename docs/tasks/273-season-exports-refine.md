# Task 273: refine and plan two Season exports

**Status:** Done

## Goal

The user adds two features to M5, both from the Season view. (1) One action that exports the slug lists of all the leagues of the Season at once. (2) One `.txt` file with the results of all the playoffs of the Season. This task refines them into stories in `docs/user-stories/mvp3/13-season.md`, puts them in the scope line, and adds their build tasks to M5.

## Acceptance criteria

- [x] The user answers the refinement questions. Claude asks, and does not propose (refinement rule).
- [x] Two new stories, US-13.12 and US-13.13, with the status Agreed.
- [x] The scope line of `PROGRESS.md` names the two stories, with a dated note.
- [x] The build tasks of the two stories are rows on the status board, in M5, with their dependencies. The Task 205 map names them.
- [x] A Decisions log entry.

## Notes

- **2026-12-01:** Task created by User. The user wants the two features in M5, after Task 270 (the `.txt` exports of a Season league). No story covers them, and the scope line does not name them. The user's request counts as the approval of the scope change. The scope line changes when the stories are agreed.
- **2026-12-01:** Claude sent the refinement questions.
- **2026-12-01:** Round 1 answers. (1) "All of its seasons" means all the leagues of the Season. (2) One file for each league. (3) The files go to a folder that the user picks, with the current names. (4) Every league. (5) An "Export" dropdown at the left side of "+ New league", as the League Detail one. (6) The name, the teams, the scores, AET, penalties, the winner, and the rules, with the match in the layout of a bracket tie of the `.txt` export. (7) A playoff with no result shows as a bracket tie with no result. (8) Creation order. (9) The Season name and year at the top. (10) No condition level. (11) The playoffs file is an item of the new dropdown. (12) Both work in a finished Season. Claude wrote US-13.12 and US-13.13 as Refined, and sent the round 2 questions.
- **2026-12-01:** Build note. The app has no folder pick today: `SaveFileDialog` has `pickSavePath` and `pickOpenPath` only. US-13.12 needs a folder pick in `persistence/types.ts` and `adapters/tauri-fs`.
- **2026-12-01:** Round 2 answers. (1) The playoffs file is `season-playoffs.txt`. (2) Two leagues with the same file name: a number in the name. (3) The user asked if the export can delete the old file to make room for the new one, or only overwrite it. (4) The user asked if the item can be disabled: yes, `DropdownMenu` has disabled items. A Season with no leagues or no playoffs has that item disabled. (5) The playoff name in upper case, as a bracket round heading, then the rules on the next line, in the case of the app labels. Claude added them to the stories, and sent round 3: the replace question and the place of the number.
- **2026-12-01:** Claude answered the user's questions. (3) A delete and a write, or an overwrite, give the same file: the app writes a temp file and renames it over the old one. The choice is a warning or none. (4) Yes.
- **2026-12-01:** Round 3 answers. (1) Ask before the app replaces a file in the folder. (2) The number goes after the league slug: `liga-2-ranking.txt`. (3) The number counts only the files of this export. Claude sent the stories and the build plan for review, with one last question: the form of the ask.
- **2026-12-01:** The user agreed the stories and the build plan, and asked for the commit. The form of the ask and the demo of Task 277 got no answer. Both are in the `PROGRESS.md` open questions, before Tasks 276 and 277 start.

## Report

- **What was built:** two Agreed stories in `docs/user-stories/mvp3/13-season.md`. US-13.12 exports the slug list of every Season league, one file for each, to a folder. US-13.13 exports one `season-playoffs.txt` with every playoff. The scope line names them. Tasks 274 to 277 are on the board and in the Task 205 map.
- **Test approach:** no code. The build tasks write their tests.
- **Decisions made:** the answers of three rounds, in the `PROGRESS.md` Decisions log.
- **What is left, what is next:** two open questions: the form of the ask before a replace, and a demo for Task 277. Tasks 274 and 275 have no dependency, and can start now.
- **Refactor:** no code, no refactor step.
