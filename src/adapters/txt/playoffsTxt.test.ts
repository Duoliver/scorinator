import { describe, expect, it } from 'vitest';
import type { TieMatch, TieResult, TieRules } from '@/engine/tiebreak';
import { serializePlayoffsTxt, type PlayoffsTxtInput } from './playoffsTxt';

const TEAMS = [
  { id: 'ash', name: 'Ash Town' },
  { id: 'north', name: 'Northgate FC' },
];

const SINGLE: TieRules = {
  format: 'single-match',
  awayGoals: false,
  playsAet: true,
  method: 'penalties',
  homeAdvantage: false,
};
const TWO_LEGGED: TieRules = {
  format: 'two-legged',
  awayGoals: true,
  playsAet: false,
  method: 'replay-coin-toss',
  homeAdvantage: true,
};

const match = (
  part: TieMatch<string>['part'],
  homeId: string,
  awayId: string,
  homeGoals: number,
  awayGoals: number,
  aet?: { homeGoals: number; awayGoals: number }
): TieMatch<string> => ({
  part,
  homeId,
  awayId,
  score: { homeGoals, awayGoals },
  ...(aet && { aet }),
});

const ashWins = (
  matches: TieMatch<string>[],
  decidedBy: TieResult<string>['decidedBy'],
  penalties?: TieResult<string>['penalties']
): TieResult<string> => ({
  matches,
  winnerId: 'ash',
  loserId: 'north',
  decidedBy,
  ...(penalties && { penalties }),
});

function input(
  ...playoffs: Partial<PlayoffsTxtInput['playoffs'][number]>[]
): PlayoffsTxtInput {
  return {
    season: { name: 'Liga Norte', year: '2026-27' },
    teams: TEAMS,
    playoffs: playoffs.map((playoff) => ({
      name: 'Super Cup',
      team1Id: 'ash',
      team2Id: 'north',
      rules: SINGLE,
      ...playoff,
    })),
  };
}

describe('serializePlayoffsTxt (US-13.13, Task 275)', () => {
  it('writes the Season, then each playoff in the given order: name, rules, match, winner', () => {
    const text = serializePlayoffsTxt(
      input(
        { result: ashWins([match('leg1', 'ash', 'north', 2, 1)], 'regulation') },
        {
          name: 'Relegation tie',
          rules: TWO_LEGGED,
          result: ashWins(
            [match('leg1', 'ash', 'north', 1, 0), match('leg2', 'north', 'ash', 2, 1)],
            'away-goals'
          ),
        },
        { name: 'Last place' }
      )
    );
    expect(text).toBe(
      [
        'Liga Norte 2026-27',
        '',
        'SUPER CUP',
        'Single match · Plays AET · Penalties · Home adv. off',
        'Ash Town  2 - 1  Northgate FC',
        'Winner: Ash Town',
        '',
        'RELEGATION TIE',
        'Two-legged · Away goals rule · Replay → Coin toss · Home adv. on',
        'Ash Town  2 - 2  Northgate FC',
        '  1-0, 1-2 · Away goals',
        'Winner: Ash Town',
        '',
        'LAST PLACE',
        'Single match · Plays AET · Penalties · Home adv. off',
        'Ash Town   vs    Northgate FC',
        '',
      ].join('\n')
    );
  });

  it('marks AET with "*", and puts Team 1 first in the penalties', () => {
    const text = serializePlayoffsTxt(
      input({
        result: ashWins(
          [match('leg1', 'north', 'ash', 1, 1, { homeGoals: 1, awayGoals: 1 })],
          'penalties',
          { homeGoals: 3, awayGoals: 5 }
        ),
      })
    );
    expect(text).toContain('Ash Town  2 - 2  Northgate FC\n');
    expect(text).toContain('2-2* · Pens 5-3\n');
  });

  it('writes a replay and a coin toss. The total has no replay goals', () => {
    const text = serializePlayoffsTxt(
      input({
        result: ashWins(
          [match('leg1', 'ash', 'north', 0, 0), match('replay', 'ash', 'north', 1, 1)],
          'coin-toss'
        ),
      })
    );
    expect(text).toContain('Ash Town  0 - 0  Northgate FC\n');
    expect(text).toContain('0-0, 1-1 · Coin toss\n');
  });

  it('has no "Away goals rule" for a single match, as the screen', () => {
    const text = serializePlayoffsTxt(input({ rules: { ...SINGLE, awayGoals: true } }));
    expect(text).not.toContain('Away goals');
  });

  it('throws a RangeError for a team that is not in the Season', () => {
    expect(() => serializePlayoffsTxt(input({ team2Id: 'ghost' }))).toThrow(RangeError);
  });
});
