import { tauriDialog, tauriFileSystem, writeTextFileAtomic } from '@/adapters/tauri-fs';
import { uniqueSlug } from '@/engine/identity';
import { getSeasonLeagueView } from '@/app/state/databaseStore';
import type { SeasonWrapper } from '@/domain';
import type { FileSystem, FolderDialog } from '@/persistence/types';
import { getSlugListFileName, serializeLeagueSlugList } from './slugListTxt';

/** The slug list files of a Season, ready to write to the picked folder.
 * `existingNames` holds the names that the folder has already: a write
 * replaces those files, so the screen asks the user first (US-13.12). */
export interface SeasonSlugListPlan {
  folder: string;
  files: { name: string; contents: string }[];
  existingNames: string[];
}

const getPath = (folder: string, name: string): string => `${folder}/${name}`;

/**
 * Asks for a folder, and prepares one slug list file for each league of the
 * Season, in Season order (US-13.12). It writes nothing: the user can still
 * say no to a replace, and then the folder stays as it is. Two leagues with
 * the same slug get a number, as `liga-2-ranking.txt`. The number counts the
 * files of this export only.
 *
 * Returns `null` if the user cancels the dialog.
 */
export async function planSeasonSlugLists(
  season: SeasonWrapper,
  today: Date = new Date(),
  fs: FileSystem = tauriFileSystem,
  dialog: FolderDialog = tauriDialog
): Promise<SeasonSlugListPlan | null> {
  const taken: string[] = [];
  const files = season.content.leagues.map((league) => {
    const leagueSlug = uniqueSlug(league.name, taken);
    taken.push(leagueSlug);
    return {
      name: getSlugListFileName(leagueSlug),
      contents: serializeLeagueSlugList(getSeasonLeagueView(season, league), today),
    };
  });

  const folder = await dialog.pickFolderPath();
  if (folder === null) return null;

  const existingNames: string[] = [];
  for (const { name } of files) {
    if (await fs.exists(getPath(folder, name))) existingNames.push(name);
  }
  return { folder, files, existingNames };
}

/** Writes the files of the plan, and replaces the old ones. Each write is a
 * temp file and a rename, so a failed write keeps the old file. It stops at
 * the first failed write and rejects: the files before it stay written. */
export async function writeSeasonSlugLists(
  plan: SeasonSlugListPlan,
  fs: FileSystem = tauriFileSystem
): Promise<void> {
  for (const { name, contents } of plan.files) {
    await writeTextFileAtomic(fs, getPath(plan.folder, name), contents);
  }
}
