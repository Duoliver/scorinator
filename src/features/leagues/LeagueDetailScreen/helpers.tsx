import type { JSX } from 'preact';
import { BracketView, SeedList } from '@/features/bracket';
import { PositionChart } from '@/features/chart';
import { Button, Tabs, type DropdownMenuItem, type TabItem } from '@/design-system';
import { exportLeague, exportResults, exportSlugList } from '@/app/exportActions';
import type { LeagueWrapper } from '@/domain';
import { isLeagueComplete } from '@/app/state/summarizeLeague';
import { FINISHED_SEASON_NOTICE } from '@/features/components';
import { FixturesView } from '@/features/fixtures';
import { GroupCards } from '@/features/leagues/GroupCards';
import { formatAdvanceText, phaseShortName } from '@/features/components/leagueSummary';
import { StandingsView } from '@/features/standings';
import type { LeagueAccess } from './types';
import { LeagueTeamsTab } from './LeagueTeamsTab';
import styles from './LeagueDetailScreen.module.css';
import { PhaseFormat } from '@/engine/phases';

/** Keeps the visible matchday of each phase, from 0, across tab switches:
 * `Tabs` unmounts an inactive tab. */
export interface MatchdayMemory {
  matchdayOf: (phaseIndex: number) => number;
  setMatchday: (phaseIndex: number, matchday: number) => void;
}

/** The Start button of the next phase (US-07.3), for the tab of the
 * current phase. `hint` is the reason it is off, for a Bracket next phase
 * (Task 132 choice 4). */
export interface PhaseStart {
  label: string;
  onClick: () => void;
}

/** The draw of the current phase while it can change (Task 181): a later
 * Groups phase with no result. */
export interface GroupsDraw {
  groups: readonly (readonly string[])[];
  onMove: (blueprintUuid: string, groupIndex: number) => void;
  onSwap: (blueprintUuid: string, otherUuid: string) => void;
  onShuffle: () => void;
}

/** The export menu of one league (US-10.1): the live league, with its
 * unsaved changes. A Season league has the two `.txt` exports only: the
 * league file of a Season league is a later feature (US-13.11,
 * `scorinator-future-features.md` §29). */
export const getExportItems = (
  league: LeagueWrapper,
  inSeason: boolean
): DropdownMenuItem[] => [
  ...(inSeason
    ? []
    : [{ label: 'Export league (.json)', onSelect: () => exportLeague(league) }]),
  { label: 'Export results (.txt)', onSelect: () => exportResults(league) },
  { label: 'Export slug list (.txt)', onSelect: () => exportSlugList(league) },
];

/** The line under a draw that can change (Task 181 choice 4). */
export const DRAW_RULE_LINE =
  'You can change the groups until the first match has a result. A group needs at least 2 teams.';

const StartButton = ({ start }: { start: PhaseStart }): JSX.Element => (
  <Button variant="primary" size="sm" onClick={start.onClick}>
    {start.label}
  </Button>
);

/** "Edit zones" of one round-robin or Groups phase (US-12.5, Task 189). */
const EditZonesButton = ({ onClick }: { onClick: () => void }): JSX.Element => (
  <Button variant="secondary" size="sm" onClick={onClick}>
    Edit zones
  </Button>
);

/** "Edit zones" at the end of the top tab row of a one-phase league. */
export const renderEditZonesButton = (onClick: () => void): JSX.Element => (
  <EditZonesButton onClick={onClick} />
);

const ShuffleButton = ({ draw }: { draw: GroupsDraw }): JSX.Element => (
  <Button variant="secondary" size="sm" onClick={draw.onShuffle}>
    ⟲ Shuffle groups
  </Button>
);

/** The draw cards of Task 181 (choice 1): the wizard group cards, with the
 * moves only, and the rule line. */
const DrawEditor = ({
  league,
  draw,
  onTeamClick,
}: {
  league: LeagueWrapper;
  draw: GroupsDraw;
  onTeamClick?: (blueprintUuid: string) => void;
}): JSX.Element => (
  <div class={styles.draw}>
    <GroupCards
      groups={draw.groups}
      teams={league.teams}
      onMove={draw.onMove}
      onSwap={draw.onSwap}
      keepTwoPerGroup
      onTeamClick={onTeamClick}
    />
    <p class={styles.note}>{DRAW_RULE_LINE}</p>
  </div>
);

/** Standings, Fixtures, and Chart (Task 156) of one started phase, matching
 * the design reference: scorination is a button inside Fixtures, not its
 * own tab. Both
 * views read the same `league` wrapper, so a scorinate in Fixtures shows up
 * in Standings on the next tab switch. With a `draw`, the Standings tab
 * shows the draw cards in place of the tables (Task 181). A bracket phase
 * has the "Bracket" and "Seed List" tabs instead (Tasks 141, 142). */
export const getLeagueTabs = (
  league: LeagueWrapper,
  phaseIndex: number,
  memory: MatchdayMemory,
  draw?: GroupsDraw,
  access?: LeagueAccess
): TabItem[] =>
  league.content.phases[phaseIndex]?.format === PhaseFormat.BRACKET
    ? [
        {
          id: 'bracket',
          label: 'Bracket',
          content: <BracketView league={league} phaseIndex={phaseIndex} {...access} />,
        },
        {
          id: 'seed-list',
          label: 'Seed List',
          content: <SeedList league={league} phaseIndex={phaseIndex} {...access} />,
        },
      ]
    : getScheduledTabs(league, phaseIndex, memory, draw, access);

/** The first sub-tab of a started phase: "Bracket" for a bracket, and
 * "Standings" for the others (Task 141). */
export const firstLeagueTab = (league: LeagueWrapper, phaseIndex: number): string =>
  league.content.phases[phaseIndex]?.format === PhaseFormat.BRACKET
    ? 'bracket'
    : 'standings';

const getScheduledTabs = (
  league: LeagueWrapper,
  phaseIndex: number,
  memory: MatchdayMemory,
  draw?: GroupsDraw,
  access?: LeagueAccess
): TabItem[] => [
  {
    id: 'standings',
    label: 'Standings',
    content: draw ? (
      <DrawEditor league={league} draw={draw} onTeamClick={access?.onTeamClick} />
    ) : (
      <StandingsView
        league={league}
        phaseIndex={phaseIndex}
        advanceText={formatAdvanceText(league.content.plans, phaseIndex)}
        onTeamClick={access?.onTeamClick}
      />
    ),
  },
  {
    id: 'fixtures',
    label: 'Fixtures',
    content: (
      <FixturesView
        league={league}
        phaseIndex={phaseIndex}
        initialMatchday={memory.matchdayOf(phaseIndex)}
        onMatchdayChange={(matchday) => memory.setMatchday(phaseIndex, matchday)}
        {...access}
      />
    ),
  },
  {
    id: 'chart',
    label: 'Chart',
    content: (
      <PositionChart
        league={league}
        phaseIndex={phaseIndex}
        onTeamClick={access?.onTeamClick}
      />
    ),
  },
];

/** One tab for each planned phase (US-01.2): "1 · Group Stage". A started
 * phase holds its own Standings and Fixtures tabs, keyed by phase, so a
 * switch between phases mounts fresh views. The current phase has the
 * Start button of the next phase at the end of that row, when it can start
 * (Task 132 choice 2), or "⟲ Shuffle groups" while its draw can change
 * (Task 181 choice 2). A round-robin or Groups phase also has "Edit zones"
 * (Task 189 choice 6). A phase not started yet holds the US-07.3 line
 * (Task 132 choice 6), and its "Edit zones" under it. */
export const getPhaseTabs = (
  league: LeagueWrapper,
  memory: MatchdayMemory,
  start: PhaseStart | undefined,
  draw: GroupsDraw | undefined,
  onEditZones: ((phaseIndex: number) => void) | undefined,
  access?: LeagueAccess
): TabItem[] =>
  league.content.plans.map((plan, index) => {
    const number = index + 1;
    const started = index < league.content.phases.length;
    const isCurrent = index === league.content.phases.length - 1;
    const currentDraw = isCurrent ? draw : undefined;
    const editZones =
      plan.format === PhaseFormat.BRACKET || !onEditZones ? undefined : (
        <EditZonesButton onClick={() => onEditZones(index)} />
      );
    let actions: JSX.Element | undefined;
    if (isCurrent && start) actions = <StartButton start={start} />;
    else if (currentDraw) actions = <ShuffleButton draw={currentDraw} />;
    return {
      id: phaseTabId(index),
      label: `${number} · ${phaseShortName(plan)}`,
      content: started ? (
        <Tabs
          key={phaseTabId(index)}
          tabs={getLeagueTabs(league, index, memory, currentDraw, access)}
          defaultTab={firstLeagueTab(league, index)}
          actions={
            (editZones || actions) && (
              <div class={styles.tabActions}>
                {editZones}
                {actions}
              </div>
            )
          }
        />
      ) : (
        <div class={styles.notStarted}>
          <p class={styles.note}>
            This phase starts when phase {number - 1} is complete.
          </p>
          {editZones}
        </div>
      ),
    };
  });

/** The id of the tab of a phase, from 0. */
export const phaseTabId = (phaseIndex: number): string => `phase-${phaseIndex + 1}`;

/** The lock text of a complete league in the team modal (Task 223 demo). */
export const COMPLETE_LEAGUE_CONDITION =
  'This league is complete. The condition cannot change.';

/** The text of the team modal when the condition cannot change (US-14.2,
 * Task 223 point 8), or `undefined`. A finished Season says so first. */
export const findConditionLock = (
  league: LeagueWrapper,
  readOnly: boolean
): string | undefined => {
  if (readOnly) return FINISHED_SEASON_NOTICE;
  if (isLeagueComplete(league)) return COMPLETE_LEAGUE_CONDITION;
  return undefined;
};

/** The "Teams" tab (US-14.2): one top-level tab after the phase tabs, or
 * the last tab of a one-phase league. The condition is for the league,
 * not for a phase (Task 231 choice 1). */
export const getTeamsTab = (league: LeagueWrapper, access: LeagueAccess): TabItem => ({
  id: 'teams',
  label: 'Teams',
  content: <LeagueTeamsTab league={league} access={access} />,
});
