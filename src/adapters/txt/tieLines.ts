import {
  TieDecision,
  TieMatchPart,
  type TieMatch,
  type TieResult,
} from '@/engine/tiebreak';

/* The text of a tie, for a bracket phase (US-10.6) and for a Season playoff
 * (US-13.13), so the two files have one layout. The texts are a copy of the
 * tie card texts in `features/bracket/BracketView/helpers.ts` (Task 148
 * choice 1). */

export type NameOf = (id: string) => string;

export type Align = 'left' | 'right';

export function pad(text: string, width: number, align: Align): string {
  return align === 'left' ? text.padEnd(width) : text.padStart(width);
}

export function center(text: string, width: number): string {
  const extra = width - text.length;
  const left = Math.floor(extra / 2);
  return ' '.repeat(left) + text + ' '.repeat(extra - left);
}

/** The goals of one team in one match, AET goals included. */
function goalsIn(match: TieMatch<string>, teamId: string): number {
  const side = match.homeId === teamId ? 'homeGoals' : 'awayGoals';
  return match.score[side] + (match.aet?.[side] ?? 0);
}

/** The texts of one tie: the two names, the middle cell of the main line,
 * and the detail line below it, empty when the tie has none. */
export interface TieText {
  top: string;
  middle: string;
  bottom: string;
  detail: string;
}

/** The tag of the decision. The penalties put the top team first. */
function decisionTags(
  result: TieResult<string>,
  top: string,
  bottom: string
): string[] {
  const last = result.matches[result.matches.length - 1];
  const { penalties } = result;
  if (result.decidedBy === TieDecision.PENALTIES && penalties && last) {
    const pens = (id: string): number =>
      last.homeId === id ? penalties.homeGoals : penalties.awayGoals;
    return [`Pens ${pens(top)}-${pens(bottom)}`];
  }
  if (result.decidedBy === TieDecision.COIN_TOSS) return ['Coin toss'];
  if (result.decidedBy === TieDecision.AWAY_GOALS) return ['Away goals'];
  return [];
}

/** The text of a played tie, from the view of the top team. */
export function buildPlayedTieText(
  result: TieResult<string>,
  top: string,
  bottom: string,
  nameOf: NameOf
): TieText {
  // The main line holds the total of the legs. A replay is not part of it.
  const legs = result.matches.filter((match) => match.part !== TieMatchPart.REPLAY);
  const total = (id: string): number =>
    legs.reduce((sum, leg) => sum + goalsIn(leg, id), 0);
  const scores = result.matches.map((match) => {
    const cell = `${goalsIn(match, top)}-${goalsIn(match, bottom)}`;
    return match.aet ? `${cell}*` : cell;
  });
  // One match with no extra time: the main line already says it all.
  const showScores = scores.length > 1 || result.matches.some((match) => match.aet);
  return {
    top: nameOf(top),
    middle: `${total(top)} - ${total(bottom)}`,
    bottom: nameOf(bottom),
    detail: [
      ...(showScores ? [scores.join(', ')] : []),
      ...decisionTags(result, top, bottom),
    ].join(' · '),
  };
}

/** A detail line on the centre of the middle cell. A line too wide for the
 * space before that cell starts at the first column. */
function centredDetail(detail: string, topWidth: number, middleWidth: number): string {
  const start = topWidth + 2 + Math.ceil((middleWidth - detail.length) / 2);
  return ' '.repeat(Math.max(0, start)) + detail;
}

/** The widths of the name column and the middle column. The ties of a
 * bracket, or all the playoffs of a Season, share them, so `vs` and the
 * scores line up (Task 148 review). */
export function tieColumns(ties: readonly TieText[]): { top: number; middle: number } {
  return {
    top: Math.max(0, ...ties.map((tie) => tie.top.length)),
    middle: Math.max(0, ...ties.map((tie) => tie.middle.length)),
  };
}

/** The ties under one heading: the top names end at one column, and the
 * middle cell and the detail line share one centre. */
export function tieBlockLines(
  ties: readonly TieText[],
  { top: topWidth, middle: middleWidth }: ReturnType<typeof tieColumns>
): string[] {
  return ties.flatMap((tie) => [
    `${pad(tie.top, topWidth, 'right')}  ${center(tie.middle, middleWidth)}  ${tie.bottom}`.trimEnd(),
    ...(tie.detail ? [centredDetail(tie.detail, topWidth, middleWidth)] : []),
  ]);
}
