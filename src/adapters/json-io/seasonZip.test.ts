import { describe, expect, it } from 'vitest';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import {
  DATABASE_FORMAT_VERSION,
  packDatabaseZip,
  parseBlueprintFile,
  parseSeasonFile,
  parseSeasonZip,
  serializeManifest,
  serializeSeasonFile,
  serializeSeasonZip,
  type SavedBlueprint,
  type SavedInstance,
  type SavedSeasonFile,
} from './index';

const INSTALLATION = '00000000-0000-4000-8000-000000000001';
const SALT_MARSH = '00000000-0000-4000-8000-0000000000a1';
const HARBORVIEW = '00000000-0000-4000-8000-0000000000a2';
const SEASON = '00000000-0000-4000-8000-0000000000c1';
const LEAGUE = '00000000-0000-4000-8000-0000000000b1';
const PLAYOFF = '00000000-0000-4000-8000-0000000000d1';
const PREFIX = 'This .zip file is not a Scorinator Season: ';

const provenance = {
  createdByInstallation: INSTALLATION,
  lastModifiedByInstallation: INSTALLATION,
};

const instance = (blueprintUuid: string, trigram: string): SavedInstance => ({
  blueprintUuid,
  slug: trigram.toLowerCase(),
  name: `Team ${trigram}`,
  colour: '#1565C0',
  tier: 'B',
  ovr: 74,
  trigram,
});

const blueprint = (uuid: string, slug: string): SavedBlueprint => ({
  uuid,
  slug,
  name: slug,
  colour: '#1565C0',
  tier: 'B',
  location: 'Ashfield',
  trigrams: ['SMU'],
  ...provenance,
});

const season: SavedSeasonFile = {
  kind: 'season',
  formatVersion: DATABASE_FORMAT_VERSION,
  uuid: SEASON,
  teams: [instance(SALT_MARSH, 'SMU'), instance(HARBORVIEW, 'HAR')],
  content: {
    uuid: SEASON,
    name: 'Liga São João',
    year: '2026-27',
    finished: true,
    ...provenance,
    leagues: [
      {
        uuid: LEAGUE,
        name: 'Primeira Divisão',
        homeAdvantage: true,
        points: { win: 3, draw: 1, loss: 0 },
        ...provenance,
        teamUuids: [SALT_MARSH, HARBORVIEW],
        plans: [{ format: 'round-robin', legs: 'single-duels' }],
        phases: [
          {
            format: 'round-robin',
            legs: 'single-duels',
            fixtures: [
              { id: 'p1.g1.md1.m1', matchday: 1, home: SALT_MARSH, away: HARBORVIEW },
            ],
            byes: [],
            results: [
              {
                fixtureId: 'p1.g1.md1.m1',
                home: SALT_MARSH,
                away: HARBORVIEW,
                homeGoals: 2,
                awayGoals: 1,
              },
            ],
          },
        ],
      },
    ],
    playoffs: [
      {
        uuid: PLAYOFF,
        name: 'Supertaça',
        team1Uuid: SALT_MARSH,
        team2Uuid: HARBORVIEW,
        rules: {
          format: 'single-match',
          awayGoals: false,
          playsAet: true,
          method: 'penalties',
          homeAdvantage: true,
        },
      },
    ],
  },
};
const blueprints = [
  blueprint(SALT_MARSH, 'salt-marsh-united'),
  blueprint(HARBORVIEW, 'harborview-sc'),
];

/** A zip with the given files, as another tool makes it. */
const zipOf = (files: Record<string, string>): Uint8Array =>
  zipSync(Object.fromEntries(Object.entries(files).map(([n, t]) => [n, strToU8(t)])));
const SEASON_TEXT = serializeSeasonFile(season);

describe('the Season .zip (US-13.11, Task 245)', () => {
  it('reads back the Season and the Blueprints that it writes', () => {
    const bytes = serializeSeasonZip({ season, blueprints });
    expect(parseSeasonZip(bytes)).toEqual({ season, blueprints });
  });

  it('holds two files, each one a file that the app can read alone', () => {
    const files = unzipSync(serializeSeasonZip({ season, blueprints }));
    expect(Object.keys(files)).toEqual(['season.json', 'blueprints.json']);
    expect(parseSeasonFile(strFromU8(files['season.json']))).toEqual(season);
    expect(parseBlueprintFile(strFromU8(files['blueprints.json'])).blueprints).toEqual(
      blueprints
    );
  });

  it('has no Blueprint file when there is no Blueprint, and reads that as none', () => {
    const bytes = serializeSeasonZip({ season, blueprints: [] });
    expect(Object.keys(unzipSync(bytes))).toEqual(['season.json']);
    expect(parseSeasonZip(bytes)).toEqual({ season, blueprints: [] });
  });

  it('skips a folder entry', () => {
    const bytes = zipSync({
      'season.json': strToU8(SEASON_TEXT),
      'notes/': new Uint8Array(0),
    });
    expect(parseSeasonZip(bytes).season).toEqual(season);
  });

  it('rejects a file that is not a zip', () => {
    expect(() => parseSeasonZip(strToU8('not a zip'))).toThrow(
      `${PREFIX}the file is not a zip file.`
    );
  });

  it('rejects a database zip, because it has no season.json', () => {
    const manifest = serializeManifest({
      kind: 'manifest',
      formatVersion: DATABASE_FORMAT_VERSION,
      installationUuid: INSTALLATION,
      blueprints: [],
      wrappers: [],
      seasons: [],
    });
    const bytes = packDatabaseZip({ manifest, wrappers: [], seasons: [] });
    expect(() => parseSeasonZip(bytes)).toThrow(`${PREFIX}it has no season.json.`);
  });

  it('rejects a file that a Season zip does not have', () => {
    const bytes = zipOf({ 'season.json': SEASON_TEXT, 'notes.txt': 'hello' });
    expect(() => parseSeasonZip(bytes)).toThrow(
      `${PREFIX}it has a file that a Season does not have: "notes.txt".`
    );
  });

  it('gives the reason of the parser for a bad Season or a bad Blueprint file', () => {
    expect(() => parseSeasonZip(zipOf({ 'season.json': '{' }))).toThrow(
      `${PREFIX}A Season file is not valid: the text is not JSON.`
    );
    expect(() =>
      parseSeasonZip(zipOf({ 'season.json': SEASON_TEXT, 'blueprints.json': '{' }))
    ).toThrow(`${PREFIX}A team blueprints file is not valid: the text is not JSON.`);
  });
});
