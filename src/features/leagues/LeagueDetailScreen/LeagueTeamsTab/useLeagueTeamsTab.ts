import { getErrorMessage } from '@/app/getErrorMessage';
import { getTeamCondition } from '@/app/state/condition';
import { setTeamCondition } from '@/app/state/leagueWrapperActions';
import { setStatusLine } from '@/app/state/statusLineActions';
import { isLeagueComplete } from '@/app/state/summarizeLeague';
import { formatTeamCount, useBlueprintLocation } from '@/features/components';
import { COMPLETE_LEAGUE_NOTICE } from './helpers';
import type LeagueTeamsTabProps from './types';
import type { LeagueTeamsTabState } from './types';

/** The rows of the "Teams" tab, in the order of the league team list (Task
 * 231 choice 3). A level change applies at once, with no "Save": it is an
 * unsaved change of the database, as any other edit (US-14.2). A complete
 * league and a finished Season lock the levels. */
export function useLeagueTeamsTab({
  league,
  access,
}: LeagueTeamsTabProps): LeagueTeamsTabState {
  const locationOf = useBlueprintLocation();
  const isComplete = isLeagueComplete(league);
  return {
    rows: league.teams.map((team) => ({
      team,
      location: locationOf(team.blueprintUuid),
      level: getTeamCondition(league.content.conditions, team.blueprintUuid),
    })),
    actions: {
      isLocked: access.readOnly || isComplete,
      setLevel: (blueprintUuid, level): void => {
        try {
          setTeamCondition(access.leagueRef, blueprintUuid, level);
        } catch (error) {
          setStatusLine({ tone: 'error', message: getErrorMessage(error) });
        }
      },
      openTeam: access.onTeamClick,
    },
    // A finished Season shows its own notice above the tabs.
    notice: isComplete && !access.readOnly ? COMPLETE_LEAGUE_NOTICE : undefined,
    countText: `${formatTeamCount(league.teams.length)}. A change applies at once.`,
  };
}
