import { useState } from 'preact/hooks';
import { setStatusLine } from '@/app/state/statusLineActions';
import type { ConditionLevel } from '@/engine/tier-ovr';
import { CANCELLED_TEXT, formatLeagueNames } from './helpers';
import type TeamModalProps from './types';
import type { TeamModalState } from './types';

/** The draft level of the team modal (US-14.2). "Save" gives it to the
 * caller. A cancel drops it, and says so when the level changed. */
export function useTeamModal({
  condition,
  leagueNames,
  onClose,
}: Pick<TeamModalProps, 'condition' | 'leagueNames' | 'onClose'>): TeamModalState {
  const [draft, setDraft] = useState<ConditionLevel | undefined>(condition?.level);
  const isDirty = condition !== undefined && draft !== condition.level;
  return {
    isDirty,
    isLocked: condition?.lockReason !== undefined,
    leagueText: formatLeagueNames(leagueNames ?? []),
    handleLevelChange: setDraft,
    handleSave: (): void => {
      if (condition && draft !== undefined && isDirty) condition.onSave(draft);
    },
    handleCancel: (): void => {
      if (isDirty) setStatusLine({ tone: 'info', message: CANCELLED_TEXT });
      onClose();
    },
  };
}
