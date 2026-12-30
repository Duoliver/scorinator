import { describe, expect, it } from 'vitest';
import {
  leagueWrapper,
  OTHER_LEAGUE,
  SEASON,
  seasonWrapper,
  testUuid,
} from '@/test/databaseRecords';
import {
  isLeagueNameTaken,
  requireOpenSeason,
  requireRunningOpenSeason,
} from './databaseStore';
import { summarizeLeague } from './summarizeLeague';

const open = seasonWrapper();
const finished = { ...open, content: { ...open.content, finished: true } };

describe('requireOpenSeason (Task 252)', () => {
  it('gives the open Season', () => {
    expect(requireOpenSeason({ seasons: { [SEASON]: finished } }, SEASON)).toBe(
      finished
    );
  });

  it('throws a RangeError for a Season that is not open', () => {
    expect(() => requireOpenSeason({ seasons: {} }, testUuid(9))).toThrow(
      `No open Season has the UUID ${testUuid(9)}.`
    );
  });
});

describe('requireRunningOpenSeason (Task 252)', () => {
  it('gives the open Season while it runs', () => {
    expect(requireRunningOpenSeason({ seasons: { [SEASON]: open } }, SEASON)).toBe(
      open
    );
  });

  it('throws for a finished Season (US-13.9)', () => {
    expect(() =>
      requireRunningOpenSeason({ seasons: { [SEASON]: finished } }, SEASON)
    ).toThrow('The Season "Liga Norte" (2026-27) is finished. Reopen it to change it.');
  });

  it('throws a RangeError for a Season that is not open', () => {
    expect(() => requireRunningOpenSeason({ seasons: {} }, SEASON)).toThrow(RangeError);
  });
});

describe('isLeagueNameTaken (US-16.1, Task 243)', () => {
  const OTHER_SEASON = testUuid(8);
  const standalone = leagueWrapper([], OTHER_LEAGUE);
  standalone.content.name = 'Liga Sul';
  const none = { rows: [], leagues: {}, seasons: {} };

  it('finds an open league, in any case and with spaces at the two ends', () => {
    const state = { ...none, leagues: { [OTHER_LEAGUE]: standalone } };
    expect(isLeagueNameTaken(state, '  liga SUL ')).toBe(true);
    expect(isLeagueNameTaken(state, 'Liga')).toBe(false);
  });

  it('finds a league that is not open, by its row', () => {
    const state = { ...none, rows: [summarizeLeague(standalone)] };
    expect(isLeagueNameTaken(state, 'Liga Sul')).toBe(true);
  });

  it('keeps the standalone leagues and each Season apart', () => {
    const other = seasonWrapper(OTHER_SEASON);
    other.content.leagues = [];
    const state = {
      ...none,
      leagues: { [OTHER_LEAGUE]: standalone },
      seasons: { [SEASON]: seasonWrapper(), [OTHER_SEASON]: other },
    };
    expect(isLeagueNameTaken(state, 'coastal premier', SEASON)).toBe(true);
    expect(isLeagueNameTaken(state, 'Coastal Premier', OTHER_SEASON)).toBe(false);
    expect(isLeagueNameTaken(state, 'Coastal Premier')).toBe(false);
    expect(isLeagueNameTaken(state, 'Liga Sul', SEASON)).toBe(false);
  });
});
