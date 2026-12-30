import { slug } from '@/engine/identity';
import { openLeague } from './databaseActions';
import {
  currentRows,
  findLeagueWrapper,
  requireFreeLeagueName,
  requireOpenDatabase,
  requireRunningOpenSeason,
  useDatabaseStore,
  type LeagueRef,
  type SeasonLeagueRef,
} from './databaseStore';
import { storeLeague } from './leagueWrapperActions';
import { openSeason } from './seasonActions';

/** Throws for a standalone league with no row. The file of a deleted league
 * stays until the next save, so an open could bring the league back. */
function requireLeagueRow(uuid: string): void {
  const rows = currentRows(useDatabaseStore.getState());
  if (!rows.some((row) => row.uuid === uuid)) throw getUnknownLeagueError(uuid);
}

function getUnknownLeagueError(ref: LeagueRef): RangeError {
  return new RangeError(
    typeof ref === 'string'
      ? `The database has no league with the UUID ${ref}.`
      : `The Season ${ref.seasonUuid} has no league with the UUID ${ref.leagueUuid}.`
  );
}

/**
 * Changes the name of a league, and keeps its UUID and its results
 * (US-16.2). The name is in the file of the league or of its Season, so that
 * file opens first. A league of a finished Season takes a rename as well: a
 * name is not a result (US-13.9). The same name changes nothing.
 *
 * Rejects, and changes nothing, for a name that another league in the
 * container has (US-16.1), or one with no letter or number: the export file
 * names come from it (US-10.1).
 */
export async function renameLeague(ref: LeagueRef, newName: string): Promise<void> {
  const [seasonUuid, leagueUuid] =
    typeof ref === 'string' ? [undefined, ref] : [ref.seasonUuid, ref.leagueUuid];
  if (seasonUuid === undefined) {
    requireLeagueRow(leagueUuid);
    await openLeague(leagueUuid);
  } else {
    await openSeason(seasonUuid);
  }

  const state = useDatabaseStore.getState();
  const { installationUuid } = requireOpenDatabase(state);
  const wrapper = findLeagueWrapper(state, ref);
  if (!wrapper) throw getUnknownLeagueError(ref);

  const name = newName.trim();
  if (name === wrapper.content.name) return;
  slug(name);
  requireFreeLeagueName(state, name, seasonUuid, leagueUuid);
  storeLeague(
    ref,
    wrapper,
    { ...wrapper.content, name, lastModifiedByInstallation: installationUuid },
    installationUuid
  );
}

/**
 * Takes a league out of its container (US-16.3). A league with the same UUID
 * in another container stays, and so do the Blueprints. The next save
 * removes the file and the row of a standalone league. A Season keeps its
 * teams and its playoffs.
 *
 * Throws a `RangeError`, and changes nothing, for an unknown league, and for
 * a league of a finished Season: it is read only (US-13.9).
 */
export function deleteLeague(ref: LeagueRef): void {
  if (typeof ref === 'string') deleteStandaloneLeague(ref);
  else deleteSeasonLeague(ref);
}

function deleteStandaloneLeague(uuid: string): void {
  requireLeagueRow(uuid);
  useDatabaseStore.setState((now) => {
    const leagues = { ...now.leagues };
    delete leagues[uuid];
    return { leagues, rows: now.rows.filter((row) => row.uuid !== uuid) };
  });
}

function deleteSeasonLeague(ref: SeasonLeagueRef): void {
  const state = useDatabaseStore.getState();
  const { installationUuid } = requireOpenDatabase(state);
  const season = requireRunningOpenSeason(state, ref.seasonUuid);
  const leagues = season.content.leagues.filter(
    (league) => league.uuid !== ref.leagueUuid
  );
  if (leagues.length === season.content.leagues.length) {
    throw getUnknownLeagueError(ref);
  }
  useDatabaseStore.setState((now) => ({
    seasons: {
      ...now.seasons,
      [season.uuid]: {
        ...season,
        content: {
          ...season.content,
          lastModifiedByInstallation: installationUuid,
          leagues,
        },
      },
    },
  }));
}
