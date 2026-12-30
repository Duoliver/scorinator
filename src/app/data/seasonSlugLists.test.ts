import {
  access,
  mkdtemp,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SeasonWrapper } from '@/domain';
import type { FileSystem, FolderDialog } from '@/persistence/types';
import { SALT_MARSH, seasonWrapper, testUuid } from '@/test/databaseRecords';
import { planSeasonSlugLists, writeSeasonSlugLists } from './seasonSlugLists';

const TODAY = new Date(2026, 11, 30);

/** The real disk, so the replace and the failed write run on real files. */
const nodeFs: FileSystem = {
  readTextFile: (path) => readFile(path, 'utf-8'),
  writeTextFile: (path, contents) => writeFile(path, contents, 'utf-8'),
  readBinaryFile: async (path) => new Uint8Array(await readFile(path)),
  writeBinaryFile: (path, contents) => writeFile(path, contents),
  rename: (from, to) => rename(from, to),
  remove: (path) => rm(path),
  exists: async (path): Promise<boolean> => {
    try {
      await access(path);
      return true;
    } catch {
      return false;
    }
  },
};

const dialogTo = (folder: string | null): FolderDialog => ({
  pickSavePath: vi.fn(),
  pickOpenPath: vi.fn(),
  pickFolderPath: vi.fn().mockResolvedValue(folder),
});

/** A Season with one league, with no result, for each name. */
function seasonOf(...names: string[]): SeasonWrapper {
  const season = seasonWrapper();
  const [league] = season.content.leagues;
  return {
    ...season,
    content: {
      ...season.content,
      leagues: names.map((name, index) => ({
        ...league,
        uuid: testUuid(700 + index),
        name,
      })),
    },
  };
}

describe('the slug lists of a Season (US-13.12, Task 276)', () => {
  let folder: string;

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'scorinator-slug-lists-'));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  const plan = async (
    season: SeasonWrapper
  ): Promise<NonNullable<Awaited<ReturnType<typeof planSeasonSlugLists>>>> => {
    const planned = await planSeasonSlugLists(season, TODAY, nodeFs, dialogTo(folder));
    if (planned === null) throw new Error('expected a plan');
    return planned;
  };

  it('writes one file for each league, also with no result, in a finished Season', async () => {
    const season = seasonOf('Primera', 'Segunda');
    season.content.finished = true;
    season.content.leagues[1].conditions = { [SALT_MARSH]: 2 };

    await writeSeasonSlugLists(await plan(season), nodeFs);

    expect((await readdir(folder)).sort()).toEqual([
      'primera-ranking.txt',
      'segunda-ranking.txt',
    ]);
    const segunda = await readFile(join(folder, 'segunda-ranking.txt'), 'utf-8');
    const lines = segunda.trimEnd().split('\n');
    expect(lines[0]).toBe('# Segunda — final ranking, 2026-12-30');
    expect(lines.slice(1).sort()).toEqual(['harborview-sc 0', 'salt-marsh-united +2']);
  });

  it('puts a number after the league slug for a name clash in the export', async () => {
    const { files } = await plan(seasonOf('Liga', 'Líga', 'LIGA!'));
    expect(files.map((file) => file.name)).toEqual([
      'liga-ranking.txt',
      'liga-2-ranking.txt',
      'liga-3-ranking.txt',
    ]);
  });

  it('names the files that are in the folder already, and writes nothing yet', async () => {
    await writeFile(join(folder, 'liga-ranking.txt'), 'old');
    await writeFile(join(folder, 'notes.txt'), 'mine');

    const planned = await plan(seasonOf('Liga', 'Copa'));

    // The number counts the files of this export only, not the old file.
    expect(planned.files.map((file) => file.name)).toEqual([
      'liga-ranking.txt',
      'copa-ranking.txt',
    ]);
    expect(planned.existingNames).toEqual(['liga-ranking.txt']);
    expect((await readdir(folder)).sort()).toEqual(['liga-ranking.txt', 'notes.txt']);
    await expect(readFile(join(folder, 'liga-ranking.txt'), 'utf-8')).resolves.toBe(
      'old'
    );
  });

  it('replaces the old files at the write, and keeps the other files', async () => {
    await writeFile(join(folder, 'liga-ranking.txt'), 'old');
    await writeFile(join(folder, 'notes.txt'), 'mine');

    await writeSeasonSlugLists(await plan(seasonOf('Liga')), nodeFs);

    await expect(
      readFile(join(folder, 'liga-ranking.txt'), 'utf-8')
    ).resolves.toContain('# Liga — final ranking');
    await expect(readFile(join(folder, 'notes.txt'), 'utf-8')).resolves.toBe('mine');
  });

  it('keeps the old file when its write fails', async () => {
    await writeFile(join(folder, 'liga-ranking.txt'), 'old');
    const planned = await plan(seasonOf('Liga'));
    const failing: FileSystem = {
      ...nodeFs,
      rename: async () => {
        throw new Error('disk full');
      },
    };

    await expect(writeSeasonSlugLists(planned, failing)).rejects.toThrow('disk full');

    expect(await readdir(folder)).toEqual(['liga-ranking.txt']);
    await expect(readFile(join(folder, 'liga-ranking.txt'), 'utf-8')).resolves.toBe(
      'old'
    );
  });

  it('gives null when the user cancels the folder pick', async () => {
    await expect(
      planSeasonSlugLists(seasonOf('Liga'), TODAY, nodeFs, dialogTo(null))
    ).resolves.toBeNull();
  });
});
