import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import type { SeasonWrapper } from '@/domain';
import { serializeSeasonWrapper } from '@/app/data/databaseFile';
import { useDatabaseStore } from '@/app/state/databaseStore';
import { scorinateMatchday, startNextPhase } from '@/app/state/leagueWrapperActions';
import { useStatusLineStore } from '@/app/state/statusLineStore';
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
const COMPLETE_TEXT = 'This league is complete. The condition cannot change.';
const FINISHED_NOTICE =
  'This Season is finished. It is read only. Reopen it to change it.';

const modal = (name: string): HTMLElement => screen.getByRole('dialog', { name });
const radio = (dialog: HTMLElement, name: string): HTMLElement =>
  within(dialog).getByRole('radio', { name });
const status = (): string | undefined => useStatusLineStore.getState().status?.message;
const leagueConditions = (): Record<string, number> | undefined =>
  useDatabaseStore.getState().leagues[LEAGUE]?.content.conditions;

beforeEach(() => {
  openTestDatabase();
  useStatusLineStore.setState({ status: null });
});

describe('League Detail: the team modal (US-14.2, Task 230)', () => {
  describe('in a round-robin league', () => {
    beforeEach(() => {
      openTestLeague(roundRobinLeague(TEAMS));
    });

    it('opens from a team name in the standings', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('button', { name: 'FC United' }));

      const dialog = modal('FC United');
      expect(within(dialog).getByLabelText('Tier B, OVR 70')).toBeInTheDocument();
      expect(radio(dialog, 'Level 0')).toHaveAttribute('aria-checked', 'true');
    });

    it('sets the level on "Save", closes, and shows the "Unsaved" badge', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      expect(screen.queryByText('Unsaved')).toBeNull();
      await userEvent.click(screen.getByRole('button', { name: 'FC United' }));

      await userEvent.click(radio(modal('FC United'), 'Level +1'));
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));

      expect(screen.queryByRole('dialog')).toBeNull();
      expect(leagueConditions()).toEqual({ [testUuid(1)]: 1 });
      expect(screen.getByText('Unsaved')).toBeInTheDocument();
    });

    it('opens again at the saved level', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('button', { name: 'FC United' }));
      await userEvent.click(radio(modal('FC United'), 'Peak, level +2'));
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));

      await userEvent.click(screen.getByRole('button', { name: 'FC United' }));

      expect(radio(modal('FC United'), 'Peak, level +2')).toHaveAttribute(
        'aria-checked',
        'true'
      );
    });

    it('drops the change on "Cancel", and says "Operation cancelled"', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('button', { name: 'FC United' }));
      await userEvent.click(radio(modal('FC United'), 'Level -1'));
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(screen.queryByRole('dialog')).toBeNull();
      expect(leagueConditions()).toBeUndefined();
      expect(screen.queryByText('Unsaved')).toBeNull();
      expect(status()).toBe('Operation cancelled');
    });

    it('opens from a team name in the fixtures', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('tab', { name: 'Fixtures' }));
      await userEvent.click(screen.getByRole('button', { name: 'FC Rivals' }));

      expect(modal('FC Rivals')).toBeInTheDocument();
    });

    it('opens from a team in the Chart legend, and keeps the hover highlight', async () => {
      scorinateMatchday(LEAGUE, 1);
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('tab', { name: 'Chart' }));
      const legend = screen.getByRole('list', { name: 'Teams' });
      const item = within(legend).getByRole('button', { name: 'FC United' });

      await userEvent.hover(item);
      expect(item).toHaveAttribute('data-state', 'active');
      await userEvent.click(item);

      expect(modal('FC United')).toBeInTheDocument();
    });

    it('disables the control in a complete league, and says why', async () => {
      scorinateMatchday(LEAGUE, 1);
      scorinateMatchday(LEAGUE, 2);
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('button', { name: 'FC United' }));

      const dialog = modal('FC United');
      for (const option of within(dialog).getAllByRole('radio')) {
        expect(option).toBeDisabled();
      }
      expect(dialog).toHaveTextContent(COMPLETE_TEXT);
      expect(within(dialog).getByRole('button', { name: 'Save' })).toBeDisabled();
    });
  });

  it('opens from a team name in the group cards of a Groups phase', async () => {
    openTestLeague(
      groupsLeague(FOUR, [
        [1, 2],
        [3, 4],
      ])
    );
    render(<LeagueDetailScreen uuid={LEAGUE} />);
    const groupB = screen.getByRole('table', { name: 'Group B' });
    await userEvent.click(within(groupB).getByRole('button', { name: 'FC Town' }));

    expect(modal('FC Town')).toBeInTheDocument();
  });

  it('opens from a team name in the draw cards of a later Groups phase', async () => {
    const SIX = [
      ...FOUR,
      { name: 'FC Harbour', colour: '#00838F' },
      { name: 'FC Valley', colour: '#F9A825' },
    ];
    const base = roundRobinLeague(SIX);
    openTestLeague({
      ...base,
      content: {
        ...base.content,
        plans: [
          { format: 'round-robin', legs: 'two-way', advance: { top: 6 } },
          { format: 'groups', legs: 'two-way', grouping: { by: 'count', count: 2 } },
        ],
      },
    });
    for (let matchday = 1; matchday <= 10; matchday++)
      scorinateMatchday(LEAGUE, matchday);
    startNextPhase(LEAGUE);
    render(<LeagueDetailScreen uuid={LEAGUE} />);

    const groupA = screen.getByRole('region', { name: 'Group A' });
    const [first] = within(groupA).getAllByRole('listitem');
    const name = within(first).getAllByRole('button')[0];
    const teamName = name.textContent ?? '';
    await userEvent.click(name);

    expect(modal(teamName)).toBeInTheDocument();
  });

  describe('in a bracket phase', () => {
    beforeEach(() => {
      openTestLeague(
        groupsLeague(FOUR, [
          [1, 2],
          [3, 4],
        ])
      );
      scorinateMatchday(LEAGUE, 1);
      scorinateMatchday(LEAGUE, 2);
      startNextPhase(LEAGUE);
    });

    it('opens from a team name in a tie card', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      const tie = screen
        .getAllByRole('group')
        .find((card) => within(card).queryByRole('button', { name: 'FC United' }));
      if (!tie) throw new Error('expected a tie card with FC United');
      await userEvent.click(within(tie).getByRole('button', { name: 'FC United' }));

      expect(modal('FC United')).toBeInTheDocument();
    });

    it('opens from a team name in the Seed List', async () => {
      render(<LeagueDetailScreen uuid={LEAGUE} />);
      await userEvent.click(screen.getByRole('tab', { name: 'Seed List' }));
      const seeds = screen.getByRole('table', { name: 'Seed List' });
      await userEvent.click(within(seeds).getByRole('button', { name: 'FC Rangers' }));

      expect(modal('FC Rangers')).toBeInTheDocument();
    });
  });
});

describe('League Detail in a Season: the team modal (US-14.2, Task 230)', () => {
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

  it('sets the level of the team in that Season league', async () => {
    storeSeason(seasonWrapper());
    render(<LeagueDetailScreen seasonUuid={SEASON} uuid={LEAGUE} />);
    await userEvent.click(screen.getByRole('button', { name: 'Salt Marsh United' }));

    await userEvent.click(radio(modal('Salt Marsh United'), 'Level +1'));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(season().content.leagues[0].conditions).toEqual({ [SALT_MARSH]: 1 });
    expect(screen.getByText('Unsaved')).toBeInTheDocument();
  });

  it('disables the control in a finished Season, and says why', async () => {
    const finished = seasonWrapper();
    finished.content.finished = true;
    storeSeason(finished);
    render(<LeagueDetailScreen seasonUuid={SEASON} uuid={LEAGUE} />);
    await userEvent.click(screen.getByRole('button', { name: 'Salt Marsh United' }));

    const dialog = modal('Salt Marsh United');
    for (const option of within(dialog).getAllByRole('radio')) {
      expect(option).toBeDisabled();
    }
    expect(dialog).toHaveTextContent(FINISHED_NOTICE);
  });
});
