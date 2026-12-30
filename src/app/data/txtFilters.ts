import type { FileFilter } from '@/persistence/types';

/** Restricts the save dialog of an export to `.txt` files. Without it, the
 * dialog falls back to its default `.json` filter. */
export const TXT_FILTERS: readonly FileFilter[] = [
  { name: 'Text file', extensions: ['txt'] },
];
