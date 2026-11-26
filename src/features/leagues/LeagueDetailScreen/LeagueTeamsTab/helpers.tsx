import type { TableColumn } from '@/design-system';
import {
  ConditionControl,
  TeamLabel,
  TeamSwatch,
  TierOvrBox,
} from '@/features/components';
import type { LeagueTeamActions, LeagueTeamRow } from './types';
import styles from './LeagueTeamsTab.module.css';

/** The notice of a complete league in the tab (Task 223 point 8). It
 * shows in this tab only, so a complete league of MVP1 or MVP2 does not
 * show it on every tab (Task 231 choice 2). */
export const COMPLETE_LEAGUE_NOTICE =
  'This league is complete. The condition of its teams cannot change.';

export const getRowKey = (row: LeagueTeamRow): string => row.team.blueprintUuid;

/** The columns of the demo (Task 223 points 2 and 3): the team with its
 * Location, the trigram, "Base", and the control at the end side. */
export const getTeamColumns = (
  actions: LeagueTeamActions
): TableColumn<LeagueTeamRow>[] => [
  {
    key: 'team',
    header: 'Team',
    render: ({ team, location }) => (
      <div class={styles.teamCell}>
        <TeamSwatch colour={team.colour} />
        <TeamLabel
          name={team.name}
          location={location}
          inline
          onClick={() => actions.openTeam(team.blueprintUuid)}
        />
      </div>
    ),
  },
  {
    key: 'trigram',
    header: 'Trigram',
    width: '5rem',
    render: ({ team }) => <span class={styles.mono}>{team.trigram}</span>,
  },
  {
    key: 'base',
    header: 'Base',
    width: '6rem',
    render: ({ team }) => <TierOvrBox tier={team.tier} ovr={team.ovr} />,
  },
  {
    key: 'condition',
    header: 'Condition',
    width: '16rem',
    align: 'right',
    render: ({ team, level }) => (
      <ConditionControl
        label={`Condition of ${team.name}`}
        defaultLevel={level}
        level={level}
        disabled={actions.isLocked}
        onChange={(next) => actions.setLevel(team.blueprintUuid, next)}
      />
    ),
  },
];
