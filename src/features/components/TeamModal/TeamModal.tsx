import type { JSX } from 'preact';
import { Button, Modal } from '@/design-system';
import { ConditionControl } from '@/features/components/ConditionControl';
import { TeamSwatch } from '@/features/components/TeamSwatch';
import { TierOvrBox } from '@/features/components/TierOvrBox';
import { formatLeagueNames } from './helpers';
import type TeamModalProps from './types';
import type { TeamModalCondition } from './types';
import { useTeamModal } from './useTeamModal';
import styles from './TeamModal.module.css';

export type { TeamModalProps, TeamModalCondition };

/**
 * The team modal of US-14.2, from the user's sketch (Task 223 points 6 to
 * 9): a box with the colour, the name, the Location, and the big trigram,
 * then the base Tier and OVR and the condition control. It has no X. With
 * no `condition`, it is the modal of a Season team: the leagues of the
 * team, and one "Close" button.
 */
export function TeamModal({
  team,
  location,
  condition,
  leagueNames,
  onClose,
}: TeamModalProps): JSX.Element {
  const modal = useTeamModal({ condition, onClose });
  return (
    <Modal title={team.name} size="md" hideTitle onClose={modal.handleCancel}>
      <div class={styles.body}>
        <div class={styles.teamBox}>
          <TeamSwatch colour={team.colour} size="lg" class={styles.swatch} />
          <div class={styles.identity}>
            <span class={styles.name}>{team.name}</span>
            {location && <span class={styles.location}>{location}</span>}
          </div>
          {team.trigram && <span class={styles.trigram}>{team.trigram}</span>}
        </div>
        <div class={styles.line}>
          <span class={styles.base}>
            <span class={styles.label}>Base</span>
            <TierOvrBox tier={team.tier} ovr={team.ovr} />
          </span>
          {condition && (
            <ConditionControl
              label={`Condition of ${team.name}`}
              defaultLevel={condition.level}
              onChange={modal.handleLevelChange}
              disabled={condition.lockReason !== undefined}
            />
          )}
        </div>
        {!condition && (
          <div class={styles.leagues}>
            <span class={styles.label}>Leagues</span>
            <p class={styles.leagueNames}>{formatLeagueNames(leagueNames ?? [])}</p>
          </div>
        )}
        {condition?.lockReason && <p class={styles.hint}>{condition.lockReason}</p>}
        <div class={styles.footer}>
          {modal.isDirty && <span class={styles.hint}>There are unsaved changes</span>}
          <div class={styles.actions}>
            {condition ? (
              <>
                <Button size="sm" variant="secondary" onClick={modal.handleCancel}>
                  Cancel
                </Button>
                <Button size="sm" disabled={!modal.isDirty} onClick={modal.handleSave}>
                  Save
                </Button>
              </>
            ) : (
              <Button size="sm" variant="secondary" onClick={onClose}>
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
TeamModal.displayName = 'TeamModal';
