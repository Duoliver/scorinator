import type { TieCardModel } from '@/features/bracket/BracketView/types';

export default interface TieCardProps {
  card: TieCardModel;
  /** Plays the tie, or opens the re-scorinate confirm (US-04.6). */
  onScorinate: (tieId: string) => void;
  /** Makes each team name a button that calls it with the Blueprint UUID
   * (Task 230). A TBD row has no team, so it stays plain text. */
  onTeamClick?: (blueprintUuid: string) => void;
}
