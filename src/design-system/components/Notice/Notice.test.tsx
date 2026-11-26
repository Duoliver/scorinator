import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/preact';
import { Notice } from './Notice';

describe('Notice (Task 269)', () => {
  it('shows its text in a paragraph with no role', () => {
    const { container } = render(<Notice>This Season is finished.</Notice>);
    const notice = screen.getByText('This Season is finished.');
    expect(notice.tagName).toBe('P');
    expect(container.querySelector('[role]')).toBeNull();
  });
});
