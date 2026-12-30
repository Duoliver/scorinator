import {
  buildBracketTree,
  giveHigherSeedsLeg2,
  type BracketRules,
  type BracketTree,
} from '@/engine/bracket';
import { bracketRulesOf, PhaseFormat } from '@/engine/phases';
import type { BracketPhase, LeagueWrapper } from '@/domain';
import { getRealOvr } from './condition';

function findBracket(
  wrapper: LeagueWrapper,
  phaseIndex: number
): { phase: BracketPhase; rules: BracketRules } {
  const { phases, plans, homeAdvantage } = wrapper.content;
  const phase = phases[phaseIndex];
  const plan = plans[phaseIndex];
  if (phase?.format !== PhaseFormat.BRACKET || plan?.format !== PhaseFormat.BRACKET) {
    throw new RangeError(
      `Phase ${phaseIndex + 1} of the league is not a started bracket.`
    );
  }
  return { phase, rules: { ...bracketRulesOf(plan), homeAdvantage } };
}

/** The rules of a bracket phase: the plan rules, or the defaults, and the
 * league home advantage (Task 139 choice 2). Throws a `RangeError` for a
 * phase that is not a started bracket. */
export function bracketRulesFor(
  wrapper: LeagueWrapper,
  phaseIndex: number
): BracketRules {
  return findBracket(wrapper, phaseIndex).rules;
}

/** The tree of a bracket phase, made again from its seeds, its bye teams,
 * and the third-place setting (Task 139 choice 1). A flagged bracket after
 * Groups has no same-group first-round tie (Task 185). In a two-legged
 * bracket after another phase, the higher seed of a first-round tie is at the
 * bottom (Task 279). With too few bye teams,
 * it has the counts and no rounds (US-04.10). Throws a `RangeError` for a
 * phase that is not a started bracket. */
export function bracketTreeOf(
  wrapper: LeagueWrapper,
  phaseIndex: number
): BracketTree<string> {
  const { phase, rules } = findBracket(wrapper, phaseIndex);
  const tree = buildBracketTree(
    phaseIndex + 1,
    phase.seeds,
    phase.byeTeams,
    rules.thirdPlace,
    phase.avoidGroupTies ? groupsBefore(wrapper, phaseIndex) : undefined
  );
  if (phaseIndex === 0 || tree.status !== 'ready') return tree;
  return { ...tree, rounds: giveHigherSeedsLeg2(tree.rounds, rules) };
}

/** The group of each team of the Groups phase before a bracket, for the
 * Task 185 rule. `undefined` when the phase before is not Groups. */
function groupsBefore(
  wrapper: LeagueWrapper,
  phaseIndex: number
): Map<string, number> | undefined {
  const before = wrapper.content.phases[phaseIndex - 1];
  if (before?.format !== PhaseFormat.GROUPS) return undefined;
  return new Map(
    before.groups.flatMap((members, group) =>
      members.map((team): [string, number] => [team, group])
    )
  );
}

/** The real OVR of each team of the league, by Blueprint UUID: the stored
 * OVR with the level of the team in this league (US-14.1, US-14.2). Every
 * league match takes its OVR from here, so a match played or played again
 * after a level change uses the new level (Task 226 choice 3). */
export function leagueOvrOf(wrapper: LeagueWrapper): (uuid: string) => number {
  return (uuid) => {
    const team = wrapper.teams.find((candidate) => candidate.blueprintUuid === uuid);
    if (!team) throw new RangeError(`The league has no team with the UUID ${uuid}.`);
    return getRealOvr(team.ovr, wrapper.content.conditions, uuid);
  };
}

/** True when each tie of a bracket phase has a result: the final, and the
 * third-place tie when there is one (US-04.12). A bracket with missing byes
 * is not complete. */
export function isBracketPhaseComplete(
  wrapper: LeagueWrapper,
  phaseIndex: number
): boolean {
  const tree = bracketTreeOf(wrapper, phaseIndex);
  if (tree.status !== 'ready') return false;
  const { phase } = findBracket(wrapper, phaseIndex);
  return tree.rounds.every((round) =>
    round.ties.every(
      (tie) =>
        tie.slots[1].kind === 'bye' ||
        phase.results.some((result) => result.tieId === tie.id)
    )
  );
}
