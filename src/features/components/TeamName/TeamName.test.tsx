import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { mockTextWidth, resizeText, setTextWidth } from '@/test/textWidth';
import { TeamName } from './TeamName';

const hint = (): string | null | undefined =>
  screen.queryByRole('tooltip')?.textContent;
/** The name text. The bold name of a hint also holds the name. */
const nameText = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-part="name"]') as HTMLElement;

describe('TeamName, the hint of a cut name (Task 180)', () => {
  beforeEach(() => mockTextWidth());

  it('gives a whole name with a Location the Location hint', async () => {
    setTextWidth(80, 100);
    render(<TeamName name="Ashfield Rovers" location="Ashfield" />);
    await userEvent.hover(nameText());
    expect(hint()).toBe('Ashfield');
  });

  it('gives a whole name with no Location no hint and no Tab stop', async () => {
    setTextWidth(80, 100);
    const { container } = render(<TeamName name="Ashfield Rovers" location="" />);
    expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull();
    expect(container.querySelector('[tabindex]')).toBeNull();
  });

  it('gives a cut name the name and the Location in its hint', async () => {
    setTextWidth(140, 100);
    render(<TeamName name="Ashfield Rovers" location="Ashfield" />);
    await userEvent.hover(nameText());
    expect(hint()).toBe('Ashfield Rovers · Ashfield');
    // The team name is bold in the hint (Task 180 review).
    expect(screen.getByRole('tooltip').querySelector('strong')).toHaveTextContent(
      /^Ashfield Rovers$/
    );
  });

  it('gives the trigram hint the team name in bold too (Task 180 review)', () => {
    render(<TeamName name="Ashfield Rovers" location="Ashfield" trigram="ASH" />);
    const hints = screen.getAllByRole('tooltip', { hidden: true });
    const trigramHint = hints.find(
      (h) => h.textContent === 'Ashfield Rovers · Ashfield'
    );
    expect(trigramHint?.querySelector('strong')).toHaveTextContent(/^Ashfield Rovers$/);
  });

  it('gives a cut name with no Location the name in its hint, and a Tab stop', async () => {
    setTextWidth(140, 100);
    const { container } = render(<TeamName name="Ashfield Rovers" location="" />);
    await userEvent.tab();
    expect(container.querySelector('[tabindex]')).toHaveFocus();
    expect(container.querySelector('[tabindex]')).toHaveTextContent('Ashfield Rovers');
    expect(hint()).toBe('Ashfield Rovers');
  });

  it('drops the hint when a resize makes the name whole again', () => {
    setTextWidth(140, 100);
    const { container } = render(<TeamName name="Ashfield Rovers" location="" />);
    expect(screen.getByRole('tooltip', { hidden: true })).toBeInTheDocument();
    resizeText(140, 160);
    expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull();
    expect(container.querySelector('[tabindex]')).toBeNull();
  });

  it('marks the name text as the part that the screen CSS cuts', () => {
    const { container } = render(<TeamName name="Ashfield Rovers" location="" />);
    expect(container.querySelector('[data-part="name"]')).toHaveTextContent(
      'Ashfield Rovers'
    );
  });
});

describe('TeamName with onClick (Task 230)', () => {
  beforeEach(() => mockTextWidth());

  it('is plain text with no onClick', () => {
    render(<TeamName name="Ashfield Rovers" location="Ashfield" trigram="ASH" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('makes the name a button that calls onClick', async () => {
    const onClick = vi.fn();
    render(<TeamName name="Ashfield Rovers" location="" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ashfield Rovers' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps the Location hint on the name button', async () => {
    setTextWidth(80, 100);
    render(<TeamName name="Ashfield Rovers" location="Ashfield" onClick={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Ashfield Rovers' });
    await userEvent.hover(button);
    expect(hint()).toBe('Ashfield');
    expect(button).toHaveAccessibleDescription('Ashfield');
  });

  it('makes the trigram a button too, for a narrow box', async () => {
    const onClick = vi.fn();
    const { container } = render(
      <TeamName name="Ashfield Rovers" location="" trigram="ASH" onClick={onClick} />
    );
    const short = container.querySelector('[data-part="short"]') as HTMLElement;
    await userEvent.click(within(short).getByRole('button', { name: 'ASH' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('adds no other Tab stop inside the button', () => {
    setTextWidth(140, 100);
    const { container } = render(
      <TeamName name="Ashfield Rovers" location="" onClick={vi.fn()} />
    );
    expect(container.querySelector('[tabindex]')).toBeNull();
  });
});
