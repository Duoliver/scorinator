import { strFromU8, strToU8, zipSync, type Zippable } from 'fflate';
import type { Fail } from './database';
import { parseBlueprintFile, serializeBlueprintFile } from './exportFiles';
import { parseSeasonFile, serializeSeasonFile } from './season';
import {
  DATABASE_FORMAT_VERSION,
  SavedFileKind,
  type SavedBlueprint,
  type SavedSeasonFile,
} from './types';
import { checkKnownFiles, readZipFiles } from './zipFiles';

/**
 * The `.zip` of one exported Season (US-13.11, Task 245). `season.json` is
 * the wrapper file of the database folder: the Season with its leagues, its
 * roster, and its playoffs. `blueprints.json` is a Blueprint export file. It
 * is a copy for safety, because a Season does not need its Blueprints.
 */

export interface SeasonBundle {
  season: SavedSeasonFile;
  blueprints: SavedBlueprint[];
}

const SEASON = 'season.json';
const BLUEPRINTS = 'blueprints.json';

const fail: Fail = (message) => {
  throw new Error(`This .zip file is not a Scorinator Season: ${message}`);
};

/** A Season can have no Blueprint left, and a Blueprint file needs one. The
 * zip then has no Blueprint file. */
export function serializeSeasonZip({ season, blueprints }: SeasonBundle): Uint8Array {
  const files: Zippable = { [SEASON]: strToU8(serializeSeasonFile(season)) };
  if (blueprints.length > 0) {
    files[BLUEPRINTS] = strToU8(
      serializeBlueprintFile({
        kind: SavedFileKind.BLUEPRINTS,
        formatVersion: DATABASE_FORMAT_VERSION,
        blueprints,
      })
    );
  }
  return zipSync(files);
}

/** Parses and checks a Season zip. Throws an `Error` that starts with "This
 * .zip file is not a Scorinator Season:" and says what is wrong. */
export function parseSeasonZip(bytes: Uint8Array): SeasonBundle {
  const files = readZipFiles(bytes, fail);
  const seasonBytes = files.get(SEASON);
  if (seasonBytes === undefined) return fail(`it has no ${SEASON}.`);
  checkKnownFiles(files, new Set([SEASON, BLUEPRINTS]), 'a Season', fail);
  const blueprintBytes = files.get(BLUEPRINTS);
  try {
    return {
      season: parseSeasonFile(strFromU8(seasonBytes)),
      blueprints:
        blueprintBytes === undefined
          ? []
          : parseBlueprintFile(strFromU8(blueprintBytes)).blueprints,
    };
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
}
