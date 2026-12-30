import { create } from 'zustand';
import { getNameKey } from '@/engine/identity';
import type {
  League,
  LeagueWrapper,
  SeasonLeague,
  SeasonSummary,
  SeasonWrapper,
  TeamBlueprint,
  WrapperSummary,
} from '@/domain';
import type { DatabaseFolder } from '@/persistence/types';
import { summarizeLeague } from './summarizeLeague';
import { summarizeSeason } from './summarizeSeason';

export type DatabaseStatus =
  { kind: 'closed' } | { kind: 'open' } | { kind: 'error'; message: string };

/**
 * The MVP2 database in memory (Task 108, Task 76). It holds the manifest
 * (installation UUID, Blueprints, one row for each league) and each league
 * the user opened, by UUID. An opened league stays here after the user
 * leaves its screen (`PERSISTENCE.md` §2b).
 *
 * The `saved*` fields are the snapshots of Task 76 c: the objects as they
 * were at the last open or save. An unsaved check compares by reference, as
 * MVP1 Task 26 does: the actions never change an object in place, so any
 * change builds a new object.
 *
 * `rows` are the rows as the manifest file holds them. The row of an opened
 * league comes from the league itself (`currentRows`). `seasonRows` and
 * `seasons` work the same way for the Seasons (`currentSeasonRows`, Task
 * 210). A row that `savedRows` or `savedSeasonRows` has, and the current rows
 * lack, is a deleted league or Season: the next save removes its file.
 *
 * State only. The actions that change it live in `databaseActions.ts`.
 */
export interface DatabaseState {
  status: DatabaseStatus;
  folder: DatabaseFolder | null;
  installationUuid: string | null;
  blueprints: TeamBlueprint[];
  rows: WrapperSummary[];
  seasonRows: SeasonSummary[];
  leagues: Record<string, LeagueWrapper>;
  seasons: Record<string, SeasonWrapper>;
  savedBlueprints: TeamBlueprint[];
  savedRows: WrapperSummary[];
  savedSeasonRows: SeasonSummary[];
  savedLeagues: Record<string, LeagueWrapper>;
  savedSeasons: Record<string, SeasonWrapper>;
}

const NO_BLUEPRINTS: TeamBlueprint[] = [];
const NO_ROWS: WrapperSummary[] = [];
const NO_SEASON_ROWS: SeasonSummary[] = [];

export const useDatabaseStore = create<DatabaseState>()(() => ({
  status: { kind: 'closed' },
  folder: null,
  installationUuid: null,
  blueprints: NO_BLUEPRINTS,
  rows: NO_ROWS,
  seasonRows: NO_SEASON_ROWS,
  leagues: {},
  seasons: {},
  savedBlueprints: NO_BLUEPRINTS,
  savedRows: NO_ROWS,
  savedSeasonRows: NO_SEASON_ROWS,
  savedLeagues: {},
  savedSeasons: {},
}));

/** The folder and the installation UUID of an open database. Each action
 * calls it first, so an action on a closed database throws. */
export function requireOpenDatabase(state: DatabaseState): {
  folder: DatabaseFolder;
  installationUuid: string;
} {
  if (
    state.status.kind !== 'open' ||
    state.folder === null ||
    state.installationUuid === null
  ) {
    throw new Error('The database is not open.');
  }
  return { folder: state.folder, installationUuid: state.installationUuid };
}

/** The manifest rows as they are now: the row of each opened league comes
 * from the league, and a new league adds its row at the end. */
export function currentRows(
  state: Pick<DatabaseState, 'rows' | 'leagues'>
): WrapperSummary[] {
  const known = new Set(state.rows.map((row) => row.uuid));
  const rows = state.rows.map((row) => {
    const opened = state.leagues[row.uuid];
    return opened ? summarizeLeague(opened) : row;
  });
  const added = Object.values(state.leagues)
    .filter((wrapper) => !known.has(wrapper.uuid))
    .map(summarizeLeague);
  return [...rows, ...added];
}

/** The Season rows as the next save writes them: each row from its open
 * Season, then the new Seasons, which have no row yet (Task 210). */
export function currentSeasonRows(
  state: Pick<DatabaseState, 'seasonRows' | 'seasons'>
): SeasonSummary[] {
  const known = new Set(state.seasonRows.map((row) => row.uuid));
  const rows = state.seasonRows.map((row) => {
    const opened = state.seasons[row.uuid];
    return opened ? summarizeSeason(opened) : row;
  });
  const added = Object.values(state.seasons)
    .filter((wrapper) => !known.has(wrapper.uuid))
    .map(summarizeSeason);
  return [...rows, ...added];
}

/** The rows of `rows` that `current` still has. */
export function keepCurrentRows<Row extends { uuid: string }>(
  rows: readonly Row[],
  current: readonly Row[]
): Row[] {
  const uuids = new Set(current.map((row) => row.uuid));
  return rows.filter((row) => uuids.has(row.uuid));
}

/** The standalone leagues and the Seasons of the last save that the user
 * deleted since: the next save removes their files (Task 210 choice 6,
 * US-16.3). */
export function getDeletedWrapperUuids(state: DatabaseState): string[] {
  const current = new Set(
    [...currentRows(state), ...currentSeasonRows(state)].map((row) => row.uuid)
  );
  return [...state.savedRows, ...state.savedSeasonRows]
    .map((row) => row.uuid)
    .filter((uuid) => !current.has(uuid));
}

/** Two row lists with the same values. A row is a few small fields, so a
 * JSON compare is enough. */
function sameRows<Row>(a: readonly Row[], b: readonly Row[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** One key for a name and a year, which no name can fake: a NUL never
 * appears in a typed name. */
function getSeasonKey(name: string, year: string): string {
  return `${getNameKey(name)}\u0000${getNameKey(year)}`;
}

/** True when another Season has this name and year, in any case and with
 * no spaces at the two ends (US-13.1). A rename passes its own UUID, so a
 * Season never clashes with itself. */
export function isSeasonNameTaken(
  state: Pick<DatabaseState, 'seasonRows' | 'seasons'>,
  name: string,
  year: string,
  exceptUuid?: string
): boolean {
  const key = getSeasonKey(name, year);
  return currentSeasonRows(state).some(
    (row) => row.uuid !== exceptUuid && getSeasonKey(row.name, row.year) === key
  );
}

/** The names of the leagues in one container: the standalone leagues, or
 * the leagues of one open Season (US-16.1). A standalone league that is not
 * open gives its name from its row. The league `exceptUuid` does not count. */
export function getLeagueNames(
  state: Pick<DatabaseState, 'rows' | 'leagues' | 'seasons'>,
  seasonUuid?: string,
  exceptUuid?: string
): string[] {
  const leagues: readonly { uuid: string; name: string }[] =
    seasonUuid === undefined
      ? currentRows(state)
      : (state.seasons[seasonUuid]?.content.leagues ?? []);
  return leagues
    .filter((league) => league.uuid !== exceptUuid)
    .map((league) => league.name);
}

/** True when a league in the same container has this name, in any case and
 * with no spaces at the two ends (US-16.1). A rename passes the UUID of its
 * league, so a league never clashes with itself. */
export function isLeagueNameTaken(
  state: Pick<DatabaseState, 'rows' | 'leagues' | 'seasons'>,
  name: string,
  seasonUuid?: string,
  exceptUuid?: string
): boolean {
  const key = getNameKey(name);
  return getLeagueNames(state, seasonUuid, exceptUuid).some(
    (other) => getNameKey(other) === key
  );
}

/** Throws for a name that `isLeagueNameTaken` finds. The screens show the
 * problem first, so this throw is a guard, not a message. */
export function requireFreeLeagueName(
  state: Pick<DatabaseState, 'rows' | 'leagues' | 'seasons'>,
  name: string,
  seasonUuid?: string,
  exceptUuid?: string
): void {
  if (!isLeagueNameTaken(state, name, seasonUuid, exceptUuid)) return;
  const other =
    seasonUuid === undefined
      ? 'Another standalone league'
      : 'Another league of this Season';
  throw new RangeError(`${other} has the name "${name}".`);
}

/** True when another playoff of the Season has this name, in any case and
 * with no spaces at the two ends (US-13.7). An edit can pass its own UUID,
 * so a playoff never clashes with itself. */
export function isPlayoffNameTaken(
  season: SeasonWrapper,
  name: string,
  exceptUuid?: string
): boolean {
  const key = getNameKey(name);
  return season.content.playoffs.some(
    (playoff) => playoff.uuid !== exceptUuid && getNameKey(playoff.name) === key
  );
}

/** Throws for a finished Season: it is read only, until the user reopens it
 * (US-13.9). The message names the Season, so an error shows which one. */
export function requireRunningSeason(wrapper: SeasonWrapper): void {
  if (wrapper.content.finished) {
    const { name, year } = wrapper.content;
    throw new RangeError(
      `The Season "${name}" (${year}) is finished. Reopen it to change it.`
    );
  }
}

/** The open Season, or a `RangeError`: a change needs the Season in memory
 * (Task 252). */
export function requireOpenSeason(
  state: Pick<DatabaseState, 'seasons'>,
  uuid: string
): SeasonWrapper {
  const season = state.seasons[uuid];
  if (!season) throw new RangeError(`No open Season has the UUID ${uuid}.`);
  return season;
}

/** The open Season while it runs. Throws as `requireOpenSeason` and
 * `requireRunningSeason` do (Task 252). */
export function requireRunningOpenSeason(
  state: Pick<DatabaseState, 'seasons'>,
  uuid: string
): SeasonWrapper {
  const season = requireOpenSeason(state, uuid);
  requireRunningSeason(season);
  return season;
}

/** The address of a league of a Season: a league UUID is unique only in
 * its container, so the Season UUID comes with it (Task 196, Task 216). */
export interface SeasonLeagueRef {
  seasonUuid: string;
  leagueUuid: string;
}

/** The address of a league: the UUID of a standalone league, as in MVP2,
 * or the address of a Season league (Task 216 choice 1). */
export type LeagueRef = string | SeasonLeagueRef;

/** The last view of each Season league, with the roster it was made from.
 * A league or a roster change makes a new object, so the cache never goes
 * stale, and a screen selector gets the same view until a change. */
const seasonLeagueViews = new WeakMap<
  SeasonLeague,
  { roster: SeasonWrapper['teams']; view: LeagueWrapper }
>();

/** A Season league as a league wrapper: the league, with the Season teams
 * of its `teamUuids`, in that order (Task 216 choice 3). The view never
 * holds `teamUuids`, so a league action cannot change the team list. */
export function getSeasonLeagueView(
  season: SeasonWrapper,
  league: SeasonLeague
): LeagueWrapper {
  const cached = seasonLeagueViews.get(league);
  if (cached?.roster === season.teams) return cached.view;
  const byUuid = new Map(season.teams.map((team) => [team.blueprintUuid, team]));
  const { teamUuids, ...content }: SeasonLeague = league;
  const view: LeagueWrapper = {
    uuid: league.uuid,
    teams: teamUuids.flatMap((uuid) => byUuid.get(uuid) ?? []),
    content: content satisfies League,
  };
  seasonLeagueViews.set(league, { roster: season.teams, view });
  return view;
}

/** The open league at this address: a standalone league, or a Season
 * league of an open Season as `getSeasonLeagueView` gives it. Undefined for
 * a league that is not open, or that the Season does not have. */
export function findLeagueWrapper(
  state: Pick<DatabaseState, 'leagues' | 'seasons'>,
  ref: LeagueRef
): LeagueWrapper | undefined {
  if (typeof ref === 'string') return state.leagues[ref];
  const season = state.seasons[ref.seasonUuid];
  const league = season?.content.leagues.find(
    (candidate) => candidate.uuid === ref.leagueUuid
  );
  return season && league ? getSeasonLeagueView(season, league) : undefined;
}

/** True when the opened league is not the object last opened or saved. A
 * new league with no snapshot is unsaved. A league that is not open is
 * not unsaved. */
export function isLeagueUnsaved(
  state: Pick<DatabaseState, 'leagues' | 'savedLeagues'>,
  uuid: string
): boolean {
  const league = state.leagues[uuid];
  return league !== undefined && state.savedLeagues[uuid] !== league;
}

/** True for a Blueprint change only, not for a row change, so the Teams
 * screen marker shows only Blueprint edits (Task 76 edge case). */
export function areBlueprintsUnsaved(state: DatabaseState): boolean {
  return state.blueprints !== state.savedBlueprints;
}

/** True when the opened Season is not the object last opened or saved, as
 * for a league. */
export function isSeasonUnsaved(
  state: Pick<DatabaseState, 'seasons' | 'savedSeasons'>,
  uuid: string
): boolean {
  const season = state.seasons[uuid];
  return season !== undefined && state.savedSeasons[uuid] !== season;
}

/** True for a Blueprint change, a new or deleted league or Season, or a
 * changed row. */
export function isManifestUnsaved(state: DatabaseState): boolean {
  return (
    areBlueprintsUnsaved(state) ||
    !sameRows(currentRows(state), state.savedRows) ||
    !sameRows(currentSeasonRows(state), state.savedSeasonRows)
  );
}

/** The opened leagues with unsaved changes, in the order they were opened. */
export function unsavedLeagues(state: DatabaseState): LeagueWrapper[] {
  return Object.values(state.leagues).filter((wrapper) =>
    isLeagueUnsaved(state, wrapper.uuid)
  );
}

/** The opened Seasons with unsaved changes, in the order they were opened. */
export function unsavedSeasons(state: DatabaseState): SeasonWrapper[] {
  return Object.values(state.seasons).filter((wrapper) =>
    isSeasonUnsaved(state, wrapper.uuid)
  );
}

/** True when a save has something to write: a league, a Season, or the
 * manifest. */
export function isDatabaseUnsaved(state: DatabaseState): boolean {
  return (
    isManifestUnsaved(state) ||
    unsavedLeagues(state).length > 0 ||
    unsavedSeasons(state).length > 0
  );
}
