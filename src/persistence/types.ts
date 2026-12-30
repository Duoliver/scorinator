import type { Tier } from '@/engine/tier-ovr';

/** What an adapter must implement to read and write plain text files. It
 * knows no league, team, or other record: it moves text only. Turning text
 * into a record is the job of a parser in `adapters/`. */
export interface FileSystem {
  readTextFile(path: string): Promise<string>;
  writeTextFile(path: string, contents: string): Promise<void>;
  /** For the database `.zip` (Task 146). */
  readBinaryFile(path: string): Promise<Uint8Array>;
  writeBinaryFile(path: string, contents: Uint8Array): Promise<void>;
  rename(from: string, to: string): Promise<void>;
  remove(path: string): Promise<void>;
  exists(path: string): Promise<boolean>;
}

/** One team in a team-list file, CSV or JSON. Each team-list parser returns
 * this shape, so the app reads both formats the same way. `slug` and `colour`
 * are `''` when the file leaves them blank: the app fills in the slug from
 * the name. */
export interface TeamListRecord {
  slug: string;
  name: string;
  colour: string;
  tier: Tier;
  /** No field when the file has no Location column (US-09.3, Task 117). */
  location?: string;
  /** No field when the file has no Trigrams column (US-09.6, Task 117). */
  trigrams?: string[];
}

/** A `FileSystem` that can also make a folder. The database folder needs it
 * at the first save (Task 107). `mkdir` makes the folder and its parents,
 * and does nothing when the folder exists. A separate contract, so the
 * MVP1 code and its test mocks keep the plain `FileSystem`. */
export interface FolderFileSystem extends FileSystem {
  mkdir(path: string): Promise<void>;
}

/** One entry in a native file dialog's type filter, e.g.
 * `{ name: 'Team CSV', extensions: ['csv'] }`. */
export interface FileFilter {
  name: string;
  extensions: string[];
}

/** What an adapter must implement to let the user pick a file path through
 * the OS's native dialog. Returns `null` when the user cancels. `filters`
 * restricts which files the dialog shows/allows; each adapter picks its own
 * default when the caller omits it. */
export interface SaveFileDialog {
  pickSavePath(
    defaultPath?: string,
    filters?: readonly FileFilter[]
  ): Promise<string | null>;
  pickOpenPath(filters?: readonly FileFilter[]): Promise<string | null>;
}

/** A `SaveFileDialog` that can also let the user pick a folder, for an
 * export of more than one file (US-13.12). Gives `null` when the user
 * cancels. A separate contract, as `FolderFileSystem`, so the code that
 * picks one file keeps the plain `SaveFileDialog`. */
export interface FolderDialog extends SaveFileDialog {
  pickFolderPath(): Promise<string | null>;
}

/** One wrapper file to save: the wrapper UUID, which names the file, and
 * its JSON text. */
export interface WrapperText {
  uuid: string;
  contents: string;
}

/**
 * What an adapter must implement to read and save the database folder
 * (Task 76, `PERSISTENCE.md` §2 and §3). Like `FileSystem`, it moves text
 * only. The JSON shapes of the manifest and the wrappers belong to
 * `adapters/json-io` (Task 106), and `app/data` maps them to the domain
 * types.
 *
 * - `readManifest` gives `null` when the folder has no manifest yet, before
 *   the first save.
 * - `readWrapper` rejects when the folder has no file for that UUID.
 * - `save` writes each wrapper text, then the manifest text: manifest last.
 *   Each file write is atomic, temp file then rename. A crash before the
 *   manifest write leaves an extra wrapper file at worst, never a manifest
 *   row with no file. A `null` manifest means that the manifest did not
 *   change, so `save` writes the wrappers only.
 * - `removed` names the wrappers that the user deleted (Task 210). `save`
 *   removes their files after the manifest write, so a crash leaves a file
 *   that no manifest row names at worst. A UUID with no file is skipped.
 */
export interface DatabaseFolder {
  readManifest(): Promise<string | null>;
  readWrapper(uuid: string): Promise<string>;
  save(
    wrappers: readonly WrapperText[],
    manifest: string | null,
    removed?: readonly string[]
  ): Promise<void>;
}
