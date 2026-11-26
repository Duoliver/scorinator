import type { JSX } from 'preact';
import { Table } from '@/design-system';
import { getRowKey, getTeamColumns } from './helpers';
import type LeagueTeamsTabProps from './types';
import { useLeagueTeamsTab } from './useLeagueTeamsTab';
import styles from './LeagueTeamsTab.module.css';

export type { LeagueTeamsTabProps };

/** The "Teams" tab of League Detail (US-14.2): the condition of each team
 * in this league, from the Task 223 demo. */
export function LeagueTeamsTab(props: LeagueTeamsTabProps): JSX.Element {
  const { rows, actions, notice, countText } = useLeagueTeamsTab(props);
  return (
    <div class={styles.tab}>
      {notice && <p class={styles.notice}>{notice}</p>}
      <div class={styles.list}>
        <Table
          label="League teams"
          columns={getTeamColumns(actions)}
          rows={rows}
          rowKey={getRowKey}
        />
      </div>
      <span class={styles.muted}>{countText}</span>
    </div>
  );
}
LeagueTeamsTab.displayName = 'LeagueTeamsTab';
