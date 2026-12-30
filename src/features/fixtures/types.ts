import type { RefObject, TargetedKeyboardEvent } from 'preact';
import type { ButtonHandle } from '@/design-system';
import type { TeamDisplay } from '@/features/components';
import type { LeagueWrapper, PhaseResult } from '@/domain';
import type { LeagueRef } from '@/app/state/databaseStore';

export default interface FixturesViewProps {
  league: LeagueWrapper;
  /** The started phase to show, from 0. The current phase when not given. */
  phaseIndex?: number;
  /** Which matchday is visible on mount. Uncontrolled after that, the same
   * convention as `Tabs`' `defaultTab`. */
  initialMatchday?: number;
  /** Notified whenever the visible matchday changes. `Tabs` unmounts an
   * inactive tab, so a parent that must keep the matchday across a tab
   * switch stores it here and passes it back as `initialMatchday`. */
  onMatchdayChange?: (matchday: number) => void;
  /** The address of the league for its actions: a Season league needs its
   * Season (Task 219 choice 3). The league UUID when not given. */
  leagueRef?: LeagueRef;
  /** Turns off every control that changes the league, as in a finished
   * Season (US-13.9). */
  readOnly?: boolean;
  /** Makes each team name of a match a button that calls it with the
   * Blueprint UUID (US-14.2: a team name opens the team modal). */
  onTeamClick?: (blueprintUuid: string) => void;
}

/** What `useMatchdayNav` gives the header: the visible matchday, where it
 * sits, and one handler for each jump button. */
export interface MatchdayNav {
  matchday: number;
  totalMatchdays: number;
  canGoBack: boolean;
  canGoForward: boolean;
  /** True when every match of the phase has a result: the header shows a
   * completed badge in place of the Current matchday button. */
  phaseComplete: boolean;
  /** True when the visible matchday is the first one with an unplayed
   * match. Always false for a complete phase. */
  atCurrentMatchday: boolean;
  goToFirst: () => void;
  goToPrevious: () => void;
  goToNext: () => void;
  goToLast: () => void;
  goToCurrent: () => void;
}

/** What `useMatchdayFocus` gives: the refs of the two buttons, and the
 * calls that move the focus between them after the next render. */
export interface MatchdayFocus {
  currentButton: RefObject<ButtonHandle>;
  scorinateButton: RefObject<ButtonHandle>;
  focusCurrent: () => void;
  focusScorinate: () => void;
  /** Drops the repeats of a held Enter key: one press, one step. */
  stopHeldEnter: (event: TargetedKeyboardEvent<HTMLElement>) => void;
}

/** One match row of the visible matchday, ready to render. */
export interface FixtureRow {
  key: string;
  /** The group letter of the match in a Groups phase ("A"), or `undefined`
   * in a round robin (Task 131 choice 6). */
  groupTag: string | undefined;
  home: TeamDisplay;
  away: TeamDisplay;
  result: PhaseResult | undefined;
  /** True for `SCORE_FLASH_MS` after the score of this match is generated. */
  flashing: boolean;
  /** Scorinate for an unplayed match, Re-scorinate for a played one. */
  scorinate: () => void;
  /** The clicks of the two team names (Task 230), or `undefined`. */
  openHome: (() => void) | undefined;
  openAway: (() => void) | undefined;
}

/** One team with a bye on the visible matchday. A Groups phase has one
 * for each group with a bye, with its group letter (Task 131 choice 6). */
export interface ByeRow {
  key: string;
  groupTag: string | undefined;
  teamName: string;
}

/** What `useFixtures` gives `FixturesView`. */
export interface Fixtures {
  hasFixtures: boolean;
  nav: MatchdayNav;
  rows: FixtureRow[];
  /** The byes of the visible matchday, in group order. */
  byes: ByeRow[];
  matchdayFullyPlayed: boolean;
  /** Plays the matchday, then moves the focus to "Current matchday". */
  scorinateMatchday: () => void;
  /** Shows the current matchday, then moves the focus to "Scorinate
   * matchday". */
  goToCurrent: () => void;
  focus: Pick<MatchdayFocus, 'currentButton' | 'scorinateButton' | 'stopHeldEnter'>;
  /** True for a phase before the latest started one (US-07.3): every
   * Scorinate button is off. */
  locked: boolean;
  /** "Phase 2 started. This phase is locked." for a locked phase. */
  lockHint: string | undefined;
  /** The badge of a complete phase (Task 132 choice 7): "League completed"
   * for the last phase, "Phase complete" for another. */
  completeBadge: { full: string; short: string };
}
