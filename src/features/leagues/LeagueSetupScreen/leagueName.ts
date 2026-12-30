import { slug } from '@/engine/identity';
import { isLeagueNameTaken, type DatabaseState } from '@/app/state/databaseStore';

export const LEAGUE_NAME_INVALID =
  'Enter a league name with at least one letter or number.';

/** Why a league name cannot be used, or `null` when it can. The name must
 * give a slug, because the export file names come from it (US-10.1), and
 * `slug()` throws for a blank or symbols-only name. */
export function leagueNameProblem(name: string): string | null {
  try {
    slug(name.trim());
  } catch {
    return LEAGUE_NAME_INVALID;
  }
  return null;
}

/** Why a new league cannot have this name, or `null` when it can: the name
 * gives no slug, or a league in the same container has it (US-16.1). The
 * step tabs can reach Review past a disabled Next, so the Details step and
 * "Create league" both need this check (Task 179). */
export function findNewLeagueNameProblem(
  state: Pick<DatabaseState, 'rows' | 'leagues' | 'seasons'>,
  name: string,
  seasonUuid?: string
): string | null {
  const problem = leagueNameProblem(name);
  if (problem !== null || !isLeagueNameTaken(state, name, seasonUuid)) return problem;
  return seasonUuid === undefined
    ? 'Another standalone league has this name.'
    : 'Another league of this Season has this name.';
}
