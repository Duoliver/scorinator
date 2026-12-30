# Task 245: the Season file

**Status:** Done

## Goal

One `.zip` holds a whole Season and the Blueprints of its roster, so that Task 247 can export and import a Season on the File screen.

## Acceptance criteria

From US-13.11. The File screen, the conflict choices, and the "(2)" name are Task 247.

- [x] The zip holds the Season, its leagues, its roster, and its playoffs, in one file.
- [x] The zip holds the Blueprints in a separate file.
- [x] A read gives back the same Season and the same Blueprints.
- [x] A Season with no Blueprint to export still gives a zip that the app can read.
- [x] A file that is not a Season zip gives an error that says what is wrong.
- [x] The database zip works as before.
- [x] Tests first. Lint, the format check, the type check, and the full suite pass.

## Notes

- **2026-12-30:** Started, after the user agreed Task 244.
- **2026-12-30:** Claude made three choices for the review. (1) The files in the zip are `season.json` and `blueprints.json`. The first is the wrapper file of the database folder, and the second is a normal Blueprint export file, so "Import teams" can read it alone. (2) When the user deleted every Blueprint of the roster, the zip has no `blueprints.json`, because a Blueprint file needs one Blueprint. (3) A zip with an extra file gives an error, as the database zip does.
- **2026-12-30:** For Task 247: a database zip in the Season import gives "it has no season.json.", and a Season zip in the database import gives "it has no manifest.json.". The File screen can name the right import button, as it does for the JSON files.
- **2026-12-30:** The user agreed the review. Commit 1, then the refactor pass.
- **2026-12-30:** Refactor pass. The diff meets the checklist, with no change.
- **2026-12-30:** The user agreed the refactor review: Done.

## Report

- **What was built:** `seasonZip.ts` in `adapters/json-io`, with `serializeSeasonZip` and `parseSeasonZip`. It uses the writers and the parsers of the Season file and the Blueprint file. `zipFiles.ts` has the zip checks that the database zip and the Season zip share. `PERSISTENCE.md` has the format.
- **Test approach:** eight tests on real zip bytes: the round trip, the two files alone, no Blueprint, and five bad or unusual zips. All eight failed before the code. The tests of the database zip pass with no change.
- **Decisions made:** the three choices in the notes, agreed at the review.
- **What is left, what is next:** no screen uses the zip yet. Task 247 adds the export and the import, after the demo (Task 242).
- **Refactor:** no change.
