import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import * as playoffsTxt from '@/app/data/playoffsTxt';
import * as seasonSlugLists from '@/app/data/seasonSlugLists';
import type { SeasonSlugListPlan } from '@/app/data/seasonSlugLists';
import { useDatabaseStore } from '@/app/state/databaseStore';
import { createPlayoff } from '@/app/state/seasonPlayoffActions';
import { finishSeason } from '@/app/state/seasonActions';
import { useStatusLineStore } from '@/app/state/statusLineStore';
import {
  HARBORVIEW,
  openTestDatabase,
  SALT_MARSH,
  SEASON,
  seasonRow,
  seasonWrapper,
} from '@/test/databaseRecords';
import { SeasonViewScreen } from './SeasonViewScreen';

const SLUG_LISTS = 'Export slug lists (.txt)';
const PLAYOFFS = 'Export playoffs (.txt)';

const PLAN: SeasonSlugListPlan = {
  folder: '/rankings',
  files: [
    { name: 'primera-ranking.txt', contents: 'a' },
    { name: 'segunda-ranking.txt', contents: 'b' },
  ],
  existingNames: [],
};

/** An open Season with one league and one playoff. */
function openSeasonWithPlayoff(): void {
  const season = seasonWrapper();
  openTestDatabase([]);
  useDatabaseStore.setState({
    seasons: { [SEASON]: season },
    savedSeasons: { [SEASON]: season },
    seasonRows: [seasonRow()],
    savedSeasonRows: [seasonRow()],
  });
  createPlayoff(SEASON, {
    name: 'Super Cup',
    team1Uuid: SALT_MARSH,
    team2Uuid: HARBORVIEW,
    rules: {
      format: 'single-match',
      awayGoals: false,
      playsAet: true,
      method: 'penalties',
      homeAdvantage: false,
    },
  });
}

const openMenu = (): Promise<void> =>
  userEvent.click(screen.getByRole('button', { name: /^Export/ }));
async function pickItem(name: string): Promise<void> {
  await openMenu();
  await userEvent.click(screen.getByRole('menuitem', { name }));
}
const season = (): unknown => useDatabaseStore.getState().seasons[SEASON];
const statusLine = (): string | undefined =>
  useStatusLineStore.getState().status?.message;

beforeEach(() => {
  vi.restoreAllMocks();
  openSeasonWithPlayoff();
  useStatusLineStore.setState({ status: null });
});

describe('SeasonViewScreen: the Export menu (US-13.12, US-13.13, Task 277)', () => {
  it('has two items, and stays in the header with every tab', async () => {
    render(<SeasonViewScreen uuid={SEASON} />);
    for (const tab of ['Teams', 'Playoffs', 'Resume', 'Leagues']) {
      await userEvent.click(screen.getByRole('tab', { name: tab }));
      expect(screen.getByRole('button', { name: /^Export/ })).toBeInTheDocument();
    }
    await openMenu();
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      SLUG_LISTS,
      PLAYOFFS,
    ]);
  });

  it('disables each item that has nothing to export', async () => {
    const empty = seasonWrapper();
    empty.content.leagues = [];
    useDatabaseStore.setState({ seasons: { [SEASON]: empty } });
    render(<SeasonViewScreen uuid={SEASON} />);
    await openMenu();
    expect(screen.getByRole('menuitem', { name: SLUG_LISTS })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByRole('menuitem', { name: PLAYOFFS })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('exports the playoffs, also in a finished Season', async () => {
    const write = vi
      .spyOn(playoffsTxt, 'exportPlayoffsTxt')
      .mockResolvedValue('/season-playoffs.txt');
    finishSeason(SEASON);
    render(<SeasonViewScreen uuid={SEASON} />);
    await pickItem(PLAYOFFS);
    await waitFor(() => expect(statusLine()).toBe('Saved to /season-playoffs.txt'));
    expect(write.mock.calls[0][0]).toBe(season());
  });
});

describe('SeasonViewScreen: the slug lists export (US-13.12, Task 277)', () => {
  const mockPlan = (plan: SeasonSlugListPlan | null): void => {
    vi.spyOn(seasonSlugLists, 'planSeasonSlugLists').mockResolvedValue(plan);
  };
  const mockWrite = (): MockInstance<typeof seasonSlugLists.writeSeasonSlugLists> =>
    vi.spyOn(seasonSlugLists, 'writeSeasonSlugLists').mockResolvedValue();

  it('writes with no question when the folder has none of the files', async () => {
    mockPlan(PLAN);
    const write = mockWrite();
    finishSeason(SEASON);
    render(<SeasonViewScreen uuid={SEASON} />);
    await pickItem(SLUG_LISTS);
    await waitFor(() => expect(statusLine()).toBe('Saved 2 files to /rankings'));
    expect(write.mock.calls[0][0]).toBe(PLAN);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('asks one question that lists the files, then replaces them', async () => {
    const plan = {
      ...PLAN,
      existingNames: ['primera-ranking.txt', 'segunda-ranking.txt'],
    };
    mockPlan(plan);
    const write = mockWrite();
    render(<SeasonViewScreen uuid={SEASON} />);
    await pickItem(SLUG_LISTS);

    const dialog = await screen.findByRole('dialog', { name: 'Replace 2 files?' });
    expect(dialog).toHaveTextContent('primera-ranking.txt, segunda-ranking.txt');
    expect(write).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Replace' }));
    await waitFor(() => expect(statusLine()).toBe('Saved 2 files to /rankings'));
    expect(write.mock.calls[0][0]).toBe(plan);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('writes no file at all after a "Cancel"', async () => {
    mockPlan({ ...PLAN, existingNames: ['primera-ranking.txt'] });
    const write = mockWrite();
    render(<SeasonViewScreen uuid={SEASON} />);
    await pickItem(SLUG_LISTS);

    const dialog = await screen.findByRole('dialog', { name: 'Replace 1 file?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(statusLine()).toBe('Export canceled.');
    expect(write).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('says so when the user cancels the folder dialog', async () => {
    mockPlan(null);
    render(<SeasonViewScreen uuid={SEASON} />);
    await pickItem(SLUG_LISTS);
    await waitFor(() => expect(statusLine()).toBe('Export canceled.'));
  });

  it('shows the error of a failed plan or a failed write', async () => {
    vi.spyOn(seasonSlugLists, 'planSeasonSlugLists').mockRejectedValueOnce(
      new Error('No slug.')
    );
    render(<SeasonViewScreen uuid={SEASON} />);
    await pickItem(SLUG_LISTS);
    await waitFor(() => expect(statusLine()).toBe('No slug.'));

    mockPlan(PLAN);
    mockWrite().mockRejectedValue(new Error('Disk is full.'));
    await pickItem(SLUG_LISTS);
    await waitFor(() => expect(statusLine()).toBe('Disk is full.'));
  });
});
