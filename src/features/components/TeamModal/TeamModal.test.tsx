import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { useStatusLineStore } from '@/app/state/statusLineStore';
import { instance } from '@/test/databaseRecords';
import { TeamModal, type TeamModalProps } from './TeamModal';

const TEAM = instance();
const radio = (name: string): HTMLElement => screen.getByRole('radio', { name });
const status = (): string | undefined => useStatusLineStore.getState().status?.message;

function renderModal(overrides: Partial<TeamModalProps> = {}): {
  onSave: ReturnType<typeof vi.fn>;
  onClose: ReturnType<typeof vi.fn>;
} {
  const onSave = vi.fn();
  const onClose = vi.fn();
  render(
    <TeamModal
      team={TEAM}
      location="Ashfield"
      condition={{ level: 0, onSave }}
      onClose={onClose}
      {...overrides}
    />
  );
  return { onSave, onClose };
}

beforeEach(() => {
  useStatusLineStore.setState({ status: null });
});

describe('TeamModal in a league (US-14.2, Task 230)', () => {
  it('is a dialog named by the team, with the colour, the Location, and the trigram', () => {
    renderModal();
    const dialog = screen.getByRole('dialog', { name: 'Salt Marsh United' });
    expect(dialog).toHaveTextContent('Salt Marsh United');
    expect(dialog).toHaveTextContent('Ashfield');
    expect(dialog).toHaveTextContent('SMU');
  });

  it('shows the base Tier and OVR, read only', () => {
    renderModal();
    expect(screen.getByLabelText('Tier B, OVR 74')).toHaveTextContent('B74');
    expect(screen.getByText('Base')).toBeInTheDocument();
    expect(screen.queryByRole('spinbutton')).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('shows the control at the current level, and no real OVR', () => {
    renderModal({ condition: { level: 2, onSave: vi.fn() } });
    expect(
      screen.getByRole('radiogroup', { name: 'Condition of Salt Marsh United' })
    ).toBeInTheDocument();
    expect(radio('Peak, level +2')).toHaveAttribute('aria-checked', 'true');
    // 74 at +20% is 89. No screen shows it (US-14.2).
    expect(screen.getByRole('dialog')).not.toHaveTextContent('89');
  });

  it('has "Cancel" and "Save", and no X', () => {
    renderModal();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('disables "Save" until the level changes, then says there are unsaved changes', async () => {
    renderModal();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.queryByText('There are unsaved changes')).toBeNull();

    await userEvent.click(radio('Level +1'));

    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
    expect(screen.getByText('There are unsaved changes')).toBeInTheDocument();
  });

  it('turns "Save" off again when the level goes back to the start level', async () => {
    renderModal();
    await userEvent.click(radio('Level +1'));
    await userEvent.click(radio('Level 0'));
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.queryByText('There are unsaved changes')).toBeNull();
  });

  it('gives the new level to onSave', async () => {
    const { onSave, onClose } = renderModal();
    await userEvent.click(radio('Level -1'));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(-1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on "Cancel" after a change, and says "Operation cancelled"', async () => {
    const { onSave, onClose } = renderModal();
    await userEvent.click(radio('Level +1'));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
    expect(status()).toBe('Operation cancelled');
  });

  it('closes on Escape after a change, and says "Operation cancelled"', async () => {
    const { onClose } = renderModal();
    await userEvent.click(radio('Level +1'));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
    expect(status()).toBe('Operation cancelled');
  });

  it('closes on "Cancel" with no change, and says nothing', async () => {
    const { onClose } = renderModal();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(status()).toBeUndefined();
  });

  it('disables the control and says why, when the level cannot change', () => {
    renderModal({
      condition: {
        level: 1,
        lockReason: 'This league is complete. The condition cannot change.',
        onSave: vi.fn(),
      },
    });
    for (const option of screen.getAllByRole('radio')) expect(option).toBeDisabled();
    expect(
      screen.getByText('This league is complete. The condition cannot change.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('shows no Leagues line', () => {
    renderModal();
    expect(screen.queryByText('Leagues')).toBeNull();
  });
});

describe('TeamModal from the Season "Teams" tab (US-14.2, Task 230)', () => {
  it('has no control, names the leagues of the team, and has one "Close" button', async () => {
    const { onClose } = renderModal({
      condition: undefined,
      leagueNames: ['Coastal Premier', 'Taça Norte'],
    });
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(screen.getByText('Leagues')).toBeInTheDocument();
    expect(screen.getByText('Coastal Premier · Taça Norte')).toBeInTheDocument();
    expect(screen.getByLabelText('Tier B, OVR 74')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(status()).toBeUndefined();
  });

  it('says so for a team in no league', () => {
    renderModal({ condition: undefined, leagueNames: [] });
    expect(screen.getByText('Rests: in no league')).toBeInTheDocument();
  });
});
