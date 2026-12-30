import {
  saveTextFileWithDialog,
  tauriDialog,
  tauriFileSystem,
} from '@/adapters/tauri-fs';
import { serializePlayoffsTxt } from '@/adapters/txt';
import type { SeasonWrapper } from '@/domain';
import type { FileSystem, SaveFileDialog } from '@/persistence/types';
import { TXT_FILTERS } from './txtFilters';

/** Asks where to write the results of all the playoffs of one Season, then
 * writes them, with the Season team names (US-13.13). A condition level is
 * not in the file. Returns the path written, or `null` if the user cancels
 * the dialog. */
export function exportPlayoffsTxt(
  wrapper: SeasonWrapper,
  fs: FileSystem = tauriFileSystem,
  dialog: SaveFileDialog = tauriDialog
): Promise<string | null> {
  const { name, year, playoffs } = wrapper.content;
  const contents = serializePlayoffsTxt({
    season: { name, year },
    teams: wrapper.teams.map((team) => ({ id: team.blueprintUuid, name: team.name })),
    playoffs: playoffs.map((playoff) => ({
      name: playoff.name,
      team1Id: playoff.team1Uuid,
      team2Id: playoff.team2Uuid,
      rules: playoff.rules,
      result: playoff.result,
    })),
  });
  return saveTextFileWithDialog(
    fs,
    dialog,
    contents,
    'season-playoffs.txt',
    TXT_FILTERS
  );
}
