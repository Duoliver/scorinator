import { describe, expect, it, vi } from 'vitest';
import type { SeasonWrapper } from '@/domain';
import type { FileSystem, SaveFileDialog } from '@/persistence/types';
import {
  HARBORVIEW,
  SALT_MARSH,
  seasonWrapper,
  testUuid,
} from '@/test/databaseRecords';
import { exportPlayoffsTxt } from './playoffsTxt';

function fakeFs(writeTextFile = vi.fn()): FileSystem {
  return {
    readTextFile: vi.fn(),
    writeTextFile,
    readBinaryFile: vi.fn(),
    writeBinaryFile: vi.fn(),
    rename: vi.fn(),
    remove: vi.fn(),
    exists: vi.fn().mockResolvedValue(false),
  };
}

const dialogTo = (path: string | null): SaveFileDialog => ({
  pickSavePath: vi.fn().mockResolvedValue(path),
  pickOpenPath: vi.fn(),
});

/** A finished Season with one played and one open playoff. */
function seasonWithPlayoffs(): SeasonWrapper {
  const season = seasonWrapper();
  const rules = {
    format: 'single-match',
    awayGoals: false,
    playsAet: true,
    method: 'penalties',
    homeAdvantage: false,
  } as const;
  return {
    ...season,
    content: {
      ...season.content,
      finished: true,
      playoffs: [
        {
          uuid: testUuid(901),
          name: 'Super Cup',
          team1Uuid: SALT_MARSH,
          team2Uuid: HARBORVIEW,
          rules,
          conditions: { [SALT_MARSH]: 2 },
          result: {
            matches: [
              {
                part: 'leg1',
                homeId: SALT_MARSH,
                awayId: HARBORVIEW,
                score: { homeGoals: 3, awayGoals: 1 },
              },
            ],
            winnerId: SALT_MARSH,
            loserId: HARBORVIEW,
            decidedBy: 'regulation',
          },
        },
        {
          uuid: testUuid(902),
          name: 'Return',
          team1Uuid: HARBORVIEW,
          team2Uuid: SALT_MARSH,
          rules,
        },
      ],
    },
  };
}

describe('exportPlayoffsTxt (US-13.13, Task 275)', () => {
  it('writes the playoffs of a finished Season, with the Season team names', async () => {
    const writeTextFile = vi.fn();
    const path = await exportPlayoffsTxt(
      seasonWithPlayoffs(),
      fakeFs(writeTextFile),
      dialogTo('/season-playoffs.txt')
    );
    expect(path).toBe('/season-playoffs.txt');
    const rules = 'Single match · Plays AET · Penalties · Home adv. off';
    expect(writeTextFile.mock.calls[0][1]).toBe(
      [
        'Liga Norte 2026-27',
        '',
        'SUPER CUP',
        rules,
        'Salt Marsh United  3 - 1  Harborview SC',
        'Winner: Salt Marsh United',
        '',
        'RETURN',
        rules,
        '    Harborview SC   vs    Salt Marsh United',
        '',
      ].join('\n')
    );
  });

  it('opens the save dialog with "season-playoffs.txt", for .txt files', async () => {
    const dialog = dialogTo(null);
    await exportPlayoffsTxt(seasonWithPlayoffs(), fakeFs(), dialog);
    expect(dialog.pickSavePath).toHaveBeenCalledWith('season-playoffs.txt', [
      { name: 'Text file', extensions: ['txt'] },
    ]);
  });

  it('gives null and writes nothing when the user cancels', async () => {
    const writeTextFile = vi.fn();
    await expect(
      exportPlayoffsTxt(seasonWithPlayoffs(), fakeFs(writeTextFile), dialogTo(null))
    ).resolves.toBeNull();
    expect(writeTextFile).not.toHaveBeenCalled();
  });
});
