import type { JSX } from 'preact';
import { Table } from '@/design-system';
import { TeamModal } from '@/features/components';
import { formatCount } from '@/features/seasons/seasonText';
import { getRosterColumns, getRowKey } from './helpers';
import type TeamsTabProps from './types';
import { useTeamsTab } from './useTeamsTab';
import styles from './TeamsTab.module.css';

export type { TeamsTabProps };
export type { RosterRow } from './types';

/** The Season roster, in join order (US-13.4). A team name opens the team
 * modal (US-14.2, Task 230). */
export function TeamsTab({ rows, isFinished, onEdit }: TeamsTabProps): JSX.Element {
  const { openTeamModal, teamModal } = useTeamsTab(rows);
  if (rows.length === 0) {
    return <p class={styles.muted}>No teams yet. Add teams from the Teams module.</p>;
  }
  return (
    <div class={styles.tab}>
      <div class={styles.list}>
        <Table
          label="Season roster"
          columns={getRosterColumns(isFinished, onEdit, openTeamModal)}
          rows={[...rows]}
          rowKey={getRowKey}
        />
      </div>
      <span class={styles.muted}>
        {formatCount(rows.length, 'team')} in the roster. A team cannot leave the
        Season.
      </span>
      {teamModal && <TeamModal {...teamModal} />}
    </div>
  );
}
TeamsTab.displayName = 'TeamsTab';
