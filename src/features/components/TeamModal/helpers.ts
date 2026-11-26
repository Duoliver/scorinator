import { RESTING_TEXT } from '@/features/components/seasonText';

/** The status line text after a cancel that drops a change (US-14.2). */
export const CANCELLED_TEXT = 'Operation cancelled';

/** The leagues of a Season team, or the resting text of the roster. */
export const formatLeagueNames = (names: readonly string[]): string =>
  names.length === 0 ? RESTING_TEXT : names.join(' · ');
