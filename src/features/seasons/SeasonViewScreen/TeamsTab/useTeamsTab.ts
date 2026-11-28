import { useState } from 'preact/hooks';
import type { RosterRow, TeamsTabState } from './types';

/** The team modal of the roster (US-14.2, Task 230): no control, since a
 * Season team can be in more than one league. It names the leagues. */
export function useTeamsTab(rows: readonly RosterRow[]): TeamsTabState {
  const [openUuid, setOpenUuid] = useState<string | null>(null);
  const row = rows.find((candidate) => candidate.team.blueprintUuid === openUuid);
  return {
    openTeamModal: setOpenUuid,
    teamModal: row
      ? {
          team: row.team,
          location: row.location,
          leagueNames: row.leagueNames,
          onClose: (): void => setOpenUuid(null),
        }
      : null,
  };
}
