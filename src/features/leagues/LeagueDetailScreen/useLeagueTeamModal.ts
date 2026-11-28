import { useState } from 'preact/hooks';
import { getErrorMessage } from '@/app/getErrorMessage';
import { getTeamCondition } from '@/app/state/condition';
import type { LeagueRef } from '@/app/state/databaseStore';
import { setTeamCondition } from '@/app/state/leagueWrapperActions';
import { setStatusLine } from '@/app/state/statusLineActions';
import type { LeagueWrapper } from '@/domain';
import { useBlueprintLocation, type TeamModalProps } from '@/features/components';
import { findConditionLock } from './helpers';

/** The team modal of League Detail (US-14.2, Task 230): a team name opens
 * it with the level of the team in this league. "Save" sets the level.
 * `openTeamModal` is a `useState` setter, so it keeps its identity, and a
 * view can list it in a memo. */
export function useLeagueTeamModal(
  ref: LeagueRef,
  league: LeagueWrapper | undefined,
  readOnly: boolean
): {
  openTeamModal: (blueprintUuid: string) => void;
  teamModal: TeamModalProps | null;
} {
  const [openUuid, setOpenUuid] = useState<string | null>(null);
  const locationOf = useBlueprintLocation();
  const team = league?.teams.find((candidate) => candidate.blueprintUuid === openUuid);
  if (!league || !team) return { openTeamModal: setOpenUuid, teamModal: null };

  const close = (): void => setOpenUuid(null);
  return {
    openTeamModal: setOpenUuid,
    teamModal: {
      team,
      location: locationOf(team.blueprintUuid),
      condition: {
        level: getTeamCondition(league.content.conditions, team.blueprintUuid),
        lockReason: findConditionLock(league, readOnly),
        onSave: (level): void => {
          close();
          try {
            setTeamCondition(ref, team.blueprintUuid, level);
          } catch (error) {
            setStatusLine({ tone: 'error', message: getErrorMessage(error) });
          }
        },
      },
      onClose: close,
    },
  };
}
