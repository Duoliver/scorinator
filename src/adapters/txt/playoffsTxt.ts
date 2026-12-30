import {
  TieFormat,
  TiebreakMethod,
  type TieResult,
  type TieRules,
} from '@/engine/tiebreak';
import {
  buildPlayedTieText,
  tieBlockLines,
  tieColumns,
  type NameOf,
  type TieText,
} from './tieLines';

/** What the playoffs file needs from a Season (US-13.13). A team is named
 * by an `id`. `playoffs` is in creation order, and `result` is absent until
 * the user plays the playoff. The types are declared here, not imported, so
 * the adapter does not depend on `domain/`. */
export interface PlayoffsTxtInput {
  season: { name: string; year: string };
  teams: readonly { id: string; name: string }[];
  playoffs: readonly {
    name: string;
    team1Id: string;
    team2Id: string;
    rules: TieRules;
    result?: TieResult<string>;
  }[];
}

type PlayoffInput = PlayoffsTxtInput['playoffs'][number];

// A copy of the screen texts in `features/seasons/SeasonViewScreen`
// (`tieLabels.ts` and `formatPlayoffRules`), because an adapter cannot
// import a screen. The tests pin the same texts.
const FORMAT_LABELS: Record<TieFormat, string> = {
  [TieFormat.SINGLE_MATCH]: 'Single match',
  [TieFormat.TWO_LEGGED]: 'Two-legged',
};
const METHOD_LABELS: Record<TiebreakMethod, string> = {
  [TiebreakMethod.PENALTIES]: 'Penalties',
  [TiebreakMethod.REPLAY_COIN_TOSS]: 'Replay → Coin toss',
};

function formatRules(rules: TieRules): string {
  return [
    FORMAT_LABELS[rules.format],
    ...(rules.format === TieFormat.TWO_LEGGED && rules.awayGoals
      ? ['Away goals rule']
      : []),
    ...(rules.playsAet ? ['Plays AET'] : []),
    METHOD_LABELS[rules.method],
    `Home adv. ${rules.homeAdvantage ? 'on' : 'off'}`,
  ].join(' · ');
}

function buildPlayoffText(playoff: PlayoffInput, nameOf: NameOf): TieText {
  const { team1Id, team2Id, result } = playoff;
  if (result) return buildPlayedTieText(result, team1Id, team2Id, nameOf);
  return { top: nameOf(team1Id), middle: 'vs', bottom: nameOf(team2Id), detail: '' };
}

/**
 * Builds the read-only text of all the playoffs of a Season (US-13.13): the
 * Season name and year, then for each playoff its name in upper case, its
 * rules, its match in the layout of a bracket tie, Team 1 first, and its
 * winner. Nothing parses it back.
 *
 * Plain text only, LF line endings, and no date, as `serializeResultsTxt`.
 *
 * Throws a `RangeError` for a playoff that names a team outside the Season.
 */
export function serializePlayoffsTxt(input: PlayoffsTxtInput): string {
  const { season, teams, playoffs } = input;
  const names = new Map(teams.map((team) => [team.id, team.name]));
  const nameOf: NameOf = (id) => {
    const name = names.get(id);
    if (name === undefined) {
      throw new RangeError(`Team "${id}" is not in the Season.`);
    }
    return name;
  };

  const texts = playoffs.map((playoff) => buildPlayoffText(playoff, nameOf));
  const columns = tieColumns(texts);
  const lines = [`${season.name} ${season.year}`];
  playoffs.forEach(({ name, rules, result }, index) => {
    lines.push('', name.toUpperCase(), formatRules(rules));
    lines.push(...tieBlockLines([texts[index]], columns));
    if (result) lines.push(`Winner: ${nameOf(result.winnerId)}`);
  });
  return `${lines.join('\n')}\n`;
}
