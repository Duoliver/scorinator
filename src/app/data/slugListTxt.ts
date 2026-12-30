import {
  openTextFileWithDialog,
  saveTextFileWithDialog,
  tauriDialog,
  tauriFileSystem,
} from '@/adapters/tauri-fs';
import { parseSlugList, serializeSlugList, type SlugListFile } from '@/adapters/txt';
import { slug } from '@/engine/identity';
import { getTeamCondition } from '@/app/state/condition';
import { leagueFinalRanking } from '@/app/state/finalRanking';
import type { LeagueWrapper } from '@/domain';
import type { FileFilter, FileSystem, SaveFileDialog } from '@/persistence/types';
import { getLocalDate } from './localDate';
import { TXT_FILTERS } from './txtFilters';

/** The thin `app/` → `adapters/` data layer for "Import slug list"
 * (US-08.7), so `features/` never imports `adapters/` directly. */

export type { SlugListFile };

const SLUG_LIST_FILTERS: readonly FileFilter[] = [
  { name: 'Slug list', extensions: ['txt'] },
];

/** The slugs and the levels of a `.txt` file the user picks, with the
 * lines whose level is not valid, or `null` on Cancel (US-14.4). Rejects
 * with the line error of `parseSlugList` (Task 118). */
export async function importSlugListTxt(
  fs: FileSystem = tauriFileSystem,
  dialog: SaveFileDialog = tauriDialog
): Promise<SlugListFile | null> {
  const opened = await openTextFileWithDialog(fs, dialog, SLUG_LIST_FILTERS);
  if (opened === null) return null;
  return parseSlugList(opened.contents);
}

/** The file name of the slug list of a league (Task 148 choice 4). */
export const getSlugListFileName = (leagueSlug: string): string =>
  `${leagueSlug}-ranking.txt`;

/**
 * The slug list text of a league: the comment line, then the Instance slugs
 * in the final ranking (Task 147), each with its condition level in the
 * league (US-14.4). An Instance keeps its slug after its Blueprint is
 * deleted, so every team is in the file (US-09.4).
 */
export function serializeLeagueSlugList(wrapper: LeagueWrapper, today: Date): string {
  const slugOf = new Map(wrapper.teams.map((team) => [team.blueprintUuid, team.slug]));
  return serializeSlugList({
    leagueName: wrapper.content.name,
    date: getLocalDate(today),
    teams: leagueFinalRanking(wrapper).map((uuid) => ({
      slug: slugOf.get(uuid) ?? uuid,
      level: getTeamCondition(wrapper.content.conditions, uuid),
    })),
  });
}

/** "Export slug list (.txt)" (US-10.5): asks where to write the slug list of
 * one league, then writes it. Returns the path written, or `null` if the
 * user cancels the dialog. */
export async function exportSlugListTxt(
  wrapper: LeagueWrapper,
  today: Date = new Date(),
  fs: FileSystem = tauriFileSystem,
  dialog: SaveFileDialog = tauriDialog
): Promise<string | null> {
  return saveTextFileWithDialog(
    fs,
    dialog,
    serializeLeagueSlugList(wrapper, today),
    getSlugListFileName(slug(wrapper.content.name)),
    TXT_FILTERS
  );
}
