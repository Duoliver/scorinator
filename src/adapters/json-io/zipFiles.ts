import { unzipSync } from 'fflate';
import type { Fail } from './database';

/** The files of a zip, by name. A folder entry does not count. */
export type ZipFiles = ReadonlyMap<string, Uint8Array>;

export function readZipFiles(bytes: Uint8Array, fail: Fail): ZipFiles {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(bytes);
  } catch {
    return fail('the file is not a zip file.');
  }
  return new Map(Object.entries(entries).filter(([name]) => !name.endsWith('/')));
}

/** Fails for a file that is not in `known`: a zip with other files is not
 * one that the app made. `owner` is the noun of the error, "a database". */
export function checkKnownFiles(
  files: ZipFiles,
  known: ReadonlySet<string>,
  owner: string,
  fail: Fail
): void {
  const other = [...files.keys()].find((name) => !known.has(name));
  if (other !== undefined) {
    fail(`it has a file that ${owner} does not have: "${other}".`);
  }
}
