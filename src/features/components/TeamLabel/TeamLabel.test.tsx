import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { TeamLabel } from './TeamLabel';

describe('TeamLabel (Task 120 review)', () => {
  it('puts the name above the Location, as two lines', () => {
    render(<TeamLabel name="Ashfield Rovers" location="Ashfield" />);
    const name = screen.getByText('Ashfield Rovers');
    const location = screen.getByText('Ashfield');
    expect(name).not.toContainElement(location);
    expect(
      name.compareDocumentPosition(location) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(name.parentElement).toBe(location.parentElement);
  });

  it('shows the name alone for an empty Location', () => {
    const { container } = render(<TeamLabel name="Old Town" location="" />);
    expect(container.textContent).toBe('Old Town');
  });

  it('marks the name and the Location, for a screen CSS (Tasks 254, 257)', () => {
    render(<TeamLabel name="Ashfield Rovers" location="Ashfield" />);
    expect(screen.getByText('Ashfield Rovers')).toHaveAttribute('data-part', 'name');
    expect(screen.getByText('Ashfield')).toHaveAttribute('data-part', 'location');
  });
});

describe('TeamLabel with onClick (Task 230)', () => {
  it('is plain text with no onClick', () => {
    render(<TeamLabel name="Old Town" location="Ashfield" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('makes the name a button that calls onClick, and keeps the Location', async () => {
    const onClick = vi.fn();
    render(<TeamLabel name="Old Town" location="Ashfield" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Old Town' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByText('Ashfield')).toBeInTheDocument();
  });
});
