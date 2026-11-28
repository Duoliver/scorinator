import type { LeagueWrapper, TeamInstance } from '@/domain';
import type { ConditionLevel } from '@/engine/tier-ovr';
import type { LeagueAccess } from '@/features/leagues/LeagueDetailScreen/types';

/** The "Teams" tab of League Detail (US-14.2, Task 231). */
export default interface LeagueTeamsTabProps {
  league: LeagueWrapper;
  access: LeagueAccess;
}

/** One row of the tab: the league team, the Location of its Blueprint, and
 * its level in this league. */
export interface LeagueTeamRow {
  team: TeamInstance;
  location: string;
  level: ConditionLevel;
}

/** What a row needs to act: set a level at once, or open the team modal. */
export interface LeagueTeamActions {
  isLocked: boolean;
  setLevel: (blueprintUuid: string, level: ConditionLevel) => void;
  openTeam: (blueprintUuid: string) => void;
}

/** What `useLeagueTeamsTab` gives `LeagueTeamsTab`. */
export interface LeagueTeamsTabState {
  rows: LeagueTeamRow[];
  actions: LeagueTeamActions;
  /** The notice of a complete league (Task 231 choice 2), or `undefined`. */
  notice: string | undefined;
  countText: string;
}
