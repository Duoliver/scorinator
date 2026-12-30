# Task 274: the folder pick

**Status:** Done

## Goal

The app can ask the user for a folder. The slug list export of a whole Season (Task 276) needs it, because it writes one file for each league.

## Acceptance criteria

Draft from Claude, from US-13.12. The user agreed them at the review on 2026-12-30.

- [x] `persistence/types.ts` has a contract for a folder pick. It gives the path, or `null` on Cancel.
- [x] The Tauri adapter opens the system dialog for one folder.
- [x] The code that picks one file does not change.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Started. The user asked to continue with M5.
- **2026-12-30:** The board row says a new method of the dialog interface. Claude put it in a separate contract, `FolderDialog extends SaveFileDialog`, as `FolderFileSystem` extends `FileSystem`. The test mocks of the other exports then need no folder method.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. The diff meets the checklist.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `FolderDialog` with `pickFolderPath`, and its Tauri adapter in `tauriDialog`.
- **Test approach:** two unit tests of the adapter, with the Tauri plugin mocked: the options and Cancel. The real system dialog has no test and no check yet, because no screen calls it before Task 277.
- **Decisions made:** the separate contract, agreed at the review.
- **What is left, what is next:** Task 276 uses it. The user chose one question for all the files, and no file at all after a "no".
- **Refactor:** no change.
