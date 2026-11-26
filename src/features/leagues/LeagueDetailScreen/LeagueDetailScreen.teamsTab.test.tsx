import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import type { SeasonWrapper } from '@/domain';
import { serializeSeasonWrapper } from '@/app/data/databaseFile';
import { useDatabaseStore } from '@/app/state/databaseStore';
import { scorinateMatchday, setTeamCondition } from '@/app/state/leagueWrapperActions';
import { createSeasonLeague } from '@/app/state/seasonLeagueActions';
import { summarizeSeason } from '@/app/state/summarizeSeason';
import {
  groupsLeague,
  LEAGUE,
  openTestDatabase,
  openTestLeague,
  roundRobinLeague,
  SALT_MARSH,
  SEASON,
  seasonWrapper,
  testUuid,
} from '@/test/databaseRecords';
import { LeagueDetailScreen } from './LeagueDetailScreen';

const TEAMS = [
  { name: 'FC United', colour: '#E53935' },
  { name: 'FC Rivals', colour: '#1E88E5' },
];
const FOUR = [
  ...TEAMS,
  { name: 'FC Town', colour: '#2E7D32' },
  { name: 'FC Rangers', colour: '#6A1B9A' },
];
const COMPLETE_NOTICE =
  'This league is complete. The condition of its teams cannot change.';
const FINISHED_NOTICE =
  'This Season is finished. It is read only. Reopen it to change it.';

const teamsTable = (): HTMLElement =>
  screen.getByRole('table', { name: 'League teams' });
const teamRows = (): HTMLElement[] => within(teamsTable()).getAllByRole('row').slice(1);
const control = (team: string): HTMLElement =>
  screen.getByRole('radiogroup', { name: `Condition of ${team}` });
const level = (team: string, name: string): HTMLElement =>
  within(control(team)).getByRole('radio', { name });
const leagueConditions = (): Record<string, number> | undefined =>
  useDatabaseStore.getState().leagues[LEAGUE]?.content.conditions;

async function openTeamsTab(): Promise<void> {
  await userEvent.click(screen.getByRole('tab', { name: 'Teams' }));
}

beforeEach(() => {
  openTestDatabase();
});

describe('League Detail: the "Teams" tab (US-14.2, Task 231)', () => {
  describe('in a round-robin league', () => {
    beforeEach(() => {
      openTestLeague(roundRobinLeague(TEAMS));
    });

    it('lists each team in the team list order, with its trigram, base, and control', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await openTeamsTab();

      const headers = within(teamsTable()).getAllByRole('columnheader');
      expect(headers.map((header) => header.textContent)).toEqual([
        'Team',
        'Trigram',
        'Base',
        'Condition',
      ]);
      const [united, rivals] = teamRows();
      expect(united).toHaveTextContent('FC United');
      expect(rivals).toHaveTextContent('FC Rivals');
      expect(within(united).getByLabelText('Tier B, OVR 70')).toBeInTheDocument();
      expect(level('FC United', 'Level 0')).toHaveAttribute('aria-checked', 'true');
      expect(within(united).getByText('Crisis')).toBeInTheDocument();
      expect(within(united).getByText('Peak')).toBeInTheDocument();
    });

    it('sets a level at once, with no "Save", and shows the "Unsaved" badge', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await openTeamsTab();
      expect(screen.queryByText('Unsaved')).toBeNull();

      await userEvent.click(level('FC Rivals', 'Level -1'));

      expect(leagueConditions()).toEqual({ [testUuid(2)]: -1 });
      expect(screen.getByText('Unsaved')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    });

    it('shows no real OVR', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await openTeamsTab();
      await userEvent.click(level('FC United', 'Peak, level +2'));

      // 70 at +20% is 84 (US-14.1). No screen shows it (US-14.2).
      expect(teamRows()[0]).not.toHaveTextContent('84');
      expect(
        within(teamRows()[0]).getByLabelText('Tier B, OVR 70')
      ).toBeInTheDocument();
    });

    it('counts the teams under the rows', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await openTeamsTab();
      expect(
        screen.getByText('2 teams. A change applies at once.')
      ).toBeInTheDocument();
    });

    it('opens the team modal from a name, and shows a level saved there at once', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await openTeamsTab();
      await userEvent.click(
        within(teamRows()[0]).getByRole('button', { name: 'FC United' })
      );

      const dialog = screen.getByRole('dialog', { name: 'FC United' });
      await userEvent.click(within(dialog).getByRole('radio', { name: 'Level +1' }));
      await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

      expect(level('FC United', 'Level +1')).toHaveAttribute('aria-checked', 'true');
    });

    it('follows a level change from outside the tab', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await openTeamsTab();
      act(() => setTeamCondition(LEAGUE, testUuid(2), 2));
      expect(level('FC Rivals', 'Peak, level +2')).toHaveAttribute(
        'aria-checked',
        'true'
      );
    });

    it('disables the control of a complete league, and says so in the tab only', async () => {
      scorinateMatchday(LEAGUE, 1);
      scorinateMatchday(LEAGUE, 2);
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      expect(screen.queryByText(COMPLETE_NOTICE)).toBeNull();

      await openTeamsTab();

      expect(screen.getByText(COMPLETE_NOTICE)).toBeInTheDocument();
      for (const option of within(teamsTable()).getAllByRole('radio')) {
        expect(option).toBeDisabled();
      }
    });
  });

  it('is one top-level tab after the phase tabs of a league with phases', () => {
    openTestLeague(
      groupsLeague(FOUR, [
        [1, 2],
        [3, 4],
      ])
    );
    render(<LeagueDetailScreen uuid={LEAGUE} />);

    const [top] = screen.getAllByRole('tablist');
    expect(
      within(top)
        .getAllByRole('tab')
        .map((tab) => tab.textContent)
    ).toEqual(['1 · Group Stage', '2 · Bracket', 'Teams']);
    expect(screen.getAllByRole('tab', { name: 'Teams' })).toHaveLength(1);
  });
});

describe('League Detail in a Season: the "Teams" tab (US-14.2, Task 231)', () => {
  const season = (): SeasonWrapper => useDatabaseStore.getState().seasons[SEASON];

  function storeSeason(wrapper: SeasonWrapper): void {
    const row = summarizeSeason(wrapper);
    const memory = openTestDatabase([]);
    memory.files.wrappers[SEASON] = serializeSeasonWrapper(wrapper);
    useDatabaseStore.setState({
      seasonRows: [row],
      savedSeasonRows: [row],
      seasons: { [SEASON]: wrapper },
      savedSeasons: { [SEASON]: wrapper },
    });
  }

  it('sets the level of a team in that Season league', async () => {
    storeSeason(seasonWrapper());
    render(<LeagueDetailScreen seasonUuid={SEASON} uuid={LEAGUE} />);
    await openTeamsTab();

    await userEvent.click(level('Salt Marsh United', 'Level +1'));

    expect(season().content.leagues[0].conditions).toEqual({ [SALT_MARSH]: 1 });
    expect(screen.getByText('Unsaved')).toBeInTheDocument();
    expect(within(teamRows()[0]).getByText('SMU')).toBeInTheDocument();
  });

  it('is the last tab of a bracket league, after "Seed List"', () => {
    storeSeason(seasonWrapper());
    const view = createSeasonLeague(SEASON, {
      name: 'Taça Norte',
      homeAdvantage: false,
      points: { win: 3, draw: 1, loss: 0 },
      teams: season().teams,
      plans: [{ format: 'bracket' }],
    });
    render(<LeagueDetailScreen seasonUuid={SEASON} uuid={view.uuid} />);

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Bracket',
      'Seed List',
      'Teams',
    ]);
  });

  it('disables the control in a finished Season, with the Season notice only', async () => {
    const finished = seasonWrapper();
    finished.content.finished = true;
    storeSeason(finished);
    render(<LeagueDetailScreen seasonUuid={SEASON} uuid={LEAGUE} />);
    await openTeamsTab();

    expect(screen.getByText(FINISHED_NOTICE)).toBeInTheDocument();
    expect(screen.queryByText(COMPLETE_NOTICE)).toBeNull();
    for (const option of within(teamsTable()).getAllByRole('radio')) {
      expect(option).toBeDisabled();
    }
  });
});
