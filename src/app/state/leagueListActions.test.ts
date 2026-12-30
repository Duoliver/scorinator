import { beforeEach, describe, expect, it } from 'vitest';
import type { LeagueWrapper, SeasonWrapper } from '@/domain';
import {
  blueprint,
  INSTALLATION,
  LEAGUE,
  leagueWrapper,
  memoryFolder,
  OTHER_LEAGUE,
  SALT_MARSH,
  SEASON,
  seasonRow,
  seasonWrapper,
} from '@/test/databaseRecords';
import {
  parseManifestRecord,
  serializeLeagueWrapper,
  serializeManifestRecord,
  serializeSeasonWrapper,
} from '@/app/data/databaseFile';
import { openDatabase, openLeague, saveDatabase } from './databaseActions';
import {
  currentRows,
  currentSeasonRows,
  isDatabaseUnsaved,
  isLeagueUnsaved,
  isSeasonUnsaved,
  useDatabaseStore,
  type DatabaseState,
} from './databaseStore';
import { deleteLeague, renameLeague } from './leagueListActions';
import { createPlayoff } from './seasonPlayoffActions';
import { deleteSeason, finishSeason, openSeason } from './seasonActions';
import { summarizeLeague } from './summarizeLeague';

const OTHER_INSTALLATION = '00000000-0000-4000-8000-0000000000ff';
const state = (): DatabaseState => useDatabaseStore.getState();
const season = (): SeasonWrapper => state().seasons[SEASON];
/** The Season league has the UUID of the standalone LEAGUE, as an import
 * can make it (Task 196). */
const SEASON_REF = { seasonUuid: SEASON, leagueUuid: LEAGUE };

function named(uuid: string, name: string): LeagueWrapper {
  const wrapper = leagueWrapper([], uuid);
  return {
    ...wrapper,
    content: {
      ...wrapper.content,
      name,
      createdByInstallation: OTHER_INSTALLATION,
      lastModifiedByInstallation: OTHER_INSTALLATION,
    },
  };
}

/** A saved database: the standalone leagues "Liga Sul" and "Copa", and a
 * Season with the leagues "Coastal Premier" and "Segunda". None is open. */
async function open(): Promise<ReturnType<typeof memoryFolder>> {
  const leagues = [named(LEAGUE, 'Liga Sul'), named(OTHER_LEAGUE, 'Copa')];
  const saved = seasonWrapper();
  const [first] = saved.content.leagues;
  saved.content.leagues.push({ ...first, uuid: OTHER_LEAGUE, name: 'Segunda' });
  const memory = memoryFolder({
    manifest: serializeManifestRecord({
      installationUuid: INSTALLATION,
      blueprints: [blueprint()],
      wrappers: leagues.map(summarizeLeague),
      seasons: [{ ...seasonRow(), leagueCount: 2 }],
    }),
    wrappers: {
      [LEAGUE]: serializeLeagueWrapper(leagues[0]),
      [OTHER_LEAGUE]: serializeLeagueWrapper(leagues[1]),
      [SEASON]: serializeSeasonWrapper(saved),
    },
  });
  await openDatabase(memory.folder);
  return memory;
}

const rowNames = (): string[] => currentRows(state()).map((row) => row.name);
const seasonLeagueNames = (): string[] =>
  season().content.leagues.map((league) => league.name);

beforeEach(() => {
  useDatabaseStore.setState(useDatabaseStore.getInitialState(), true);
});

describe('renameLeague (US-16.2, Task 244)', () => {
  it('renames a league that is not open, trims the name, and stamps the league', async () => {
    await open();
    await renameLeague(LEAGUE, '  Liga do Sul ');

    const before = named(LEAGUE, 'Liga do Sul');
    expect(state().leagues[LEAGUE]).toEqual({
      ...before,
      content: { ...before.content, lastModifiedByInstallation: INSTALLATION },
    });
    expect(rowNames()).toEqual(['Liga do Sul', 'Copa']);
    expect(isLeagueUnsaved(state(), LEAGUE)).toBe(true);
  });

  it('takes a change of case of its own name', async () => {
    await open();
    await renameLeague(LEAGUE, 'LIGA SUL');
    expect(rowNames()[0]).toBe('LIGA SUL');
  });

  it('changes nothing for the same name', async () => {
    await open();
    await renameLeague(LEAGUE, 'Liga Sul ');
    expect(isDatabaseUnsaved(state())).toBe(false);
  });

  it('refuses the name of another standalone league, and a name with no letter or number', async () => {
    await open();
    await expect(renameLeague(LEAGUE, ' copa')).rejects.toThrow(
      'Another standalone league has the name "copa".'
    );
    await expect(renameLeague(LEAGUE, '!!!')).rejects.toThrow();
    expect(isDatabaseUnsaved(state())).toBe(false);
  });

  it('renames a Season league, with the names of that Season only', async () => {
    await open();
    await renameLeague(SEASON_REF, 'Liga Sul');
    expect(seasonLeagueNames()).toEqual(['Liga Sul', 'Segunda']);
    expect(season().content.leagues[0].uuid).toBe(LEAGUE);
    expect(season().content.leagues[0].teamUuids).toHaveLength(2);
    expect(season().content.lastModifiedByInstallation).toBe(INSTALLATION);
    expect(isSeasonUnsaved(state(), SEASON)).toBe(true);
    expect(rowNames()).toEqual(['Liga Sul', 'Copa']);

    await expect(renameLeague(SEASON_REF, 'SEGUNDA')).rejects.toThrow(
      'Another league of this Season has the name "SEGUNDA".'
    );
  });

  it('renames a league of a finished Season (Task 210, the user)', async () => {
    await open();
    await openSeason(SEASON);
    finishSeason(SEASON);
    await renameLeague(SEASON_REF, 'Primeira');
    expect(seasonLeagueNames()[0]).toBe('Primeira');
    expect(season().content.finished).toBe(true);
  });

  it('rejects for a deleted league, and does not read its file again', async () => {
    await open();
    deleteLeague(LEAGUE);
    await expect(renameLeague(LEAGUE, 'Nova')).rejects.toThrow(RangeError);
    expect(rowNames()).toEqual(['Copa']);
  });

  it('rejects for a league that the Season does not have', async () => {
    await open();
    await expect(
      renameLeague({ seasonUuid: SEASON, leagueUuid: SALT_MARSH }, 'Nova')
    ).rejects.toThrow(RangeError);
  });
});

describe('deleteLeague (US-16.3, Task 244)', () => {
  it('deletes an open or a closed standalone league, and its file at the next save', async () => {
    const memory = await open();
    await openLeague(LEAGUE);
    deleteLeague(LEAGUE);
    deleteLeague(OTHER_LEAGUE);

    expect(state().leagues).toEqual({});
    expect(rowNames()).toEqual([]);
    expect(isDatabaseUnsaved(state())).toBe(true);
    expect(memory.files.wrappers[LEAGUE]).toBeDefined();

    await saveDatabase();
    expect(memory.saves[0].removed).toEqual([LEAGUE, OTHER_LEAGUE]);
    expect(Object.keys(memory.files.wrappers)).toEqual([SEASON]);
    expect(parseManifestRecord(memory.files.manifest ?? '').wrappers).toEqual([]);
    expect(isDatabaseUnsaved(state())).toBe(false);
    expect(state().blueprints).toEqual([blueprint()]);
  });

  it('keeps a Season league with the same UUID, and the reverse', async () => {
    await open();
    await openSeason(SEASON);
    deleteLeague(LEAGUE);
    expect(seasonLeagueNames()).toEqual(['Coastal Premier', 'Segunda']);

    deleteLeague({ seasonUuid: SEASON, leagueUuid: OTHER_LEAGUE });
    expect(seasonLeagueNames()).toEqual(['Coastal Premier']);
    expect(rowNames()).toEqual(['Copa']);
  });

  it('keeps the teams and the playoffs of the Season, and removes no file', async () => {
    const memory = await open();
    await openSeason(SEASON);
    const [team1, team2] = season().teams;
    createPlayoff(SEASON, {
      name: 'Super Cup',
      team1Uuid: team1.blueprintUuid,
      team2Uuid: team2.blueprintUuid,
      rules: {
        format: 'single-match',
        awayGoals: false,
        playsAet: true,
        method: 'penalties',
        homeAdvantage: false,
      },
    });
    const { teams } = season();

    deleteLeague(SEASON_REF);
    expect(season().teams).toBe(teams);
    expect(season().content.playoffs).toHaveLength(1);
    expect(season().content.lastModifiedByInstallation).toBe(INSTALLATION);
    expect(currentSeasonRows(state())[0].leagueCount).toBe(1);

    await saveDatabase();
    expect(memory.saves[0].removed).toEqual([]);
  });

  it('refuses a league of a finished Season (US-13.9)', async () => {
    await open();
    await openSeason(SEASON);
    finishSeason(SEASON);
    expect(() => deleteLeague(SEASON_REF)).toThrow('is finished');
    expect(season().content.leagues).toHaveLength(2);
  });

  it('throws for an unknown league, and changes nothing', async () => {
    await open();
    await openSeason(SEASON);
    expect(() => deleteLeague(SALT_MARSH)).toThrow(RangeError);
    expect(() => deleteLeague({ seasonUuid: SEASON, leagueUuid: SALT_MARSH })).toThrow(
      RangeError
    );
    expect(isDatabaseUnsaved(state())).toBe(false);
  });
});

describe('a delete during a save (Task 244)', () => {
  it('does not bring the league or the Season back, and the next save removes the files', async () => {
    const memory = await open();
    await renameLeague(LEAGUE, 'Nova');
    const saving = saveDatabase();
    deleteLeague(LEAGUE);
    deleteSeason(SEASON);
    await saving;

    expect(rowNames()).toEqual(['Copa']);
    expect(currentSeasonRows(state())).toEqual([]);
    expect(isDatabaseUnsaved(state())).toBe(true);

    await saveDatabase();
    expect(memory.saves[1].removed).toEqual([LEAGUE, SEASON]);
    expect(isDatabaseUnsaved(state())).toBe(false);
  });
});
