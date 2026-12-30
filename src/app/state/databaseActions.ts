import { uuidV4, type RandomBytes } from '@/engine/identity';
import type { LeagueWrapper, Manifest } from '@/domain';
import type { DatabaseFolder } from '@/persistence/types';
import {
  parseLeagueWrapper,
  parseManifestRecord,
  serializeLeagueWrapper,
  serializeManifestRecord,
  serializeSeasonWrapper,
} from '@/app/data/databaseFile';
import { getErrorMessage } from '@/app/getErrorMessage';
import { cryptoRandomBytes } from '@/app/random';
import {
  currentRows,
  currentSeasonRows,
  getDeletedWrapperUuids,
  isManifestUnsaved,
  keepCurrentRows,
  requireOpenDatabase,
  unsavedLeagues,
  unsavedSeasons,
  useDatabaseStore,
} from './databaseStore';

/**
 * Opens the database folder at start (Task 76 a). With no manifest yet, the
 * first start, it makes the installation UUID and an empty manifest, and
 * saves the manifest at once, so the UUID never changes (US-11.1). A folder
 * or manifest that cannot be read gives the `error` status with the message,
 * and loads nothing. It never throws.
 */
export async function openDatabase(
  folder: DatabaseFolder,
  randomBytes: RandomBytes = cryptoRandomBytes
): Promise<void> {
  try {
    const text = await folder.readManifest();
    let manifest: Manifest;
    if (text === null) {
      manifest = {
        installationUuid: uuidV4(randomBytes),
        blueprints: [],
        wrappers: [],
        seasons: [],
      };
      await folder.save([], serializeManifestRecord(manifest));
    } else {
      manifest = parseManifestRecord(text);
    }
    useDatabaseStore.setState({
      status: { kind: 'open' },
      folder,
      installationUuid: manifest.installationUuid,
      blueprints: manifest.blueprints,
      rows: manifest.wrappers,
      seasonRows: manifest.seasons,
      leagues: {},
      seasons: {},
      savedBlueprints: manifest.blueprints,
      savedRows: manifest.wrappers,
      savedSeasonRows: manifest.seasons,
      savedLeagues: {},
      savedSeasons: {},
    });
  } catch (error) {
    useDatabaseStore.setState({
      ...useDatabaseStore.getInitialState(),
      status: { kind: 'error', message: getErrorMessage(error) },
    });
  }
}

/**
 * Gives one league, read from its file the first time and from memory after
 * that, with its unsaved changes (`PERSISTENCE.md` §2b). Its row comes from
 * the league from now on, so a row that is one save behind makes the
 * manifest unsaved (Task 76 edge case). Rejects with the message for a
 * missing or bad file.
 */
export async function openLeague(uuid: string): Promise<LeagueWrapper> {
  const opened = useDatabaseStore.getState().leagues[uuid];
  if (opened) return opened;

  const { folder } = requireOpenDatabase(useDatabaseStore.getState());
  const wrapper = parseLeagueWrapper(await folder.readWrapper(uuid));

  // Another call can open the same league during the read: keep the first.
  const already = useDatabaseStore.getState().leagues[uuid];
  if (already) return already;
  useDatabaseStore.setState((state) => ({
    leagues: { ...state.leagues, [uuid]: wrapper },
    savedLeagues: { ...state.savedLeagues, [uuid]: wrapper },
  }));
  return wrapper;
}

/**
 * Save and Ctrl+S (Task 76 b): writes each unsaved league and Season, then
 * the manifest when it is unsaved, in one `folder.save` call, manifest
 * last. The same call removes the file of each deleted league and Season.
 * With nothing unsaved it writes nothing. After the write, the snapshots
 * point at the objects it wrote, so a change made during the write stays
 * unsaved, and a league or Season deleted during the write stays deleted. A
 * failed write rejects and changes no snapshot.
 */
export async function saveDatabase(): Promise<void> {
  const state = useDatabaseStore.getState();
  const { folder, installationUuid } = requireOpenDatabase(state);

  const leagues = unsavedLeagues(state);
  const seasons = unsavedSeasons(state);
  const manifestUnsaved = isManifestUnsaved(state);
  if (leagues.length === 0 && seasons.length === 0 && !manifestUnsaved) return;

  const rows = currentRows(state);
  const seasonRows = currentSeasonRows(state);
  const manifest = !manifestUnsaved
    ? null
    : serializeManifestRecord({
        installationUuid,
        blueprints: state.blueprints,
        wrappers: rows,
        seasons: seasonRows,
      });
  await folder.save(
    [
      ...leagues.map((wrapper) => ({
        uuid: wrapper.uuid,
        contents: serializeLeagueWrapper(wrapper),
      })),
      ...seasons.map((wrapper) => ({
        uuid: wrapper.uuid,
        contents: serializeSeasonWrapper(wrapper),
      })),
    ],
    manifest,
    manifest === null ? [] : getDeletedWrapperUuids(state)
  );

  useDatabaseStore.setState((now) => ({
    savedLeagues: {
      ...now.savedLeagues,
      ...Object.fromEntries(leagues.map((wrapper) => [wrapper.uuid, wrapper])),
    },
    savedSeasons: {
      ...now.savedSeasons,
      ...Object.fromEntries(seasons.map((wrapper) => [wrapper.uuid, wrapper])),
    },
    ...(manifest === null
      ? {}
      : {
          rows: keepCurrentRows(rows, currentRows(now)),
          savedRows: rows,
          savedBlueprints: state.blueprints,
          seasonRows: keepCurrentRows(seasonRows, currentSeasonRows(now)),
          savedSeasonRows: seasonRows,
        }),
  }));
}
