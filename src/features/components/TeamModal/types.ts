import type { TeamInstance } from '@/domain';
import type { ConditionLevel } from '@/engine/tier-ovr';

/** The condition of the team in one league: the control of the modal. */
export interface TeamModalCondition {
  /** The level of the team in the league now. */
  level: ConditionLevel;
  /** Why the level cannot change, as in a complete league, or
   * `undefined`. With a reason, the control is disabled. */
  lockReason?: string;
  /** Called on "Save" with the new level. The caller closes the modal. */
  onSave: (level: ConditionLevel) => void;
}

/** The team modal of US-14.2 (Task 230). With `condition`, it is the modal
 * of a league team, with "Cancel" and "Save". With no `condition`, it is
 * the modal of a Season team, with the leagues and "Close". */
export default interface TeamModalProps {
  team: TeamInstance;
  /** The Location of the Blueprint, or `''`. */
  location: string;
  condition?: TeamModalCondition;
  /** The leagues of a Season team, for the modal with no `condition`. */
  leagueNames?: readonly string[];
  /** Called on "Cancel", "Close", Escape, and a backdrop click. */
  onClose: () => void;
}

/** What `useTeamModal` gives `TeamModal`. */
export interface TeamModalState {
  isDirty: boolean;
  /** True when the condition cannot change: the control is disabled. */
  isLocked: boolean;
  /** The leagues line of a Season team. */
  leagueText: string;
  handleLevelChange: (level: ConditionLevel) => void;
  handleSave: () => void;
  handleCancel: () => void;
}
