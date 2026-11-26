import type { TeamInstance } from '@/domain';
import type { TeamModalProps } from '@/features/components';

/** One row of the Season roster: the Season team, the Location of its
 * Blueprint, and the names of the leagues that it plays in. */
export interface RosterRow {
  team: TeamInstance;
  location: string;
  leagueNames: readonly string[];
}

/** The Teams tab of the Season view (US-13.4, Task 213). */
export default interface TeamsTabProps {
  rows: readonly RosterRow[];
  isFinished: boolean;
  onEdit: (blueprintUuid: string) => void;
}

/** What `useTeamsTab` gives `TeamsTab`. */
export interface TeamsTabState {
  /** Opens the team modal of a roster team (US-14.2, Task 230). */
  openTeamModal: (blueprintUuid: string) => void;
  /** The team modal while it is open, with no control, else `null`. */
  teamModal: TeamModalProps | null;
}
