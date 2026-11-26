import type { ConfirmDialogProps } from '@/design-system';
import type { LeagueWrapper } from '@/domain';
import type { LeagueRef } from '@/app/state/databaseStore';

export default interface SeedListProps {
  league: LeagueWrapper;
  /** The bracket phase, from 0. */
  phaseIndex: number;
  /** The address of the league for its actions: a Season league needs its
   * Season (Task 219 choice 3). The league UUID when not given. */
  leagueRef?: LeagueRef;
  /** Turns off every control that changes the league, as in a finished
   * Season (US-13.9). */
  readOnly?: boolean;
  /** Makes each team name a button that calls it with the Blueprint UUID,
   * as League Detail does to open the team modal (Task 230). */
  onTeamClick?: (blueprintUuid: string) => void;
}

/** One row of the Seed List (US-04.2, US-04.10). `tag` is "" for a
 * first-phase bracket. */
export interface SeedRow {
  key: string;
  seed: number;
  name: string;
  colour: string;
  tag: string;
  hasBye: boolean;
  starDisabled: boolean;
}

/** What `useSeedList` gives `SeedList`. */
export interface SeedListState {
  rows: SeedRow[];
  /** False for a first-phase bracket: no tag column (choice 3). */
  hasTags: boolean;
  text: string;
  /** "1 / 2 byes assigned", or `undefined` with no byes. */
  count?: string;
  toggleBye: (teamId: string) => void;
  /** The bye change confirm, while it is open (choice 5). */
  confirm: ConfirmDialogProps | null;
}
