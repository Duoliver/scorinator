import type { BracketPlanRules } from '@/engine/bracket';
import type { BracketPlan } from './types';
import { TieFormat, TiebreakMethod } from '@/engine/tiebreak';

/** The bracket settings of a plan with none: the defaults of the stories.
 * Single match (US-04.1), away goals off (US-04.3), AET on (US-03.1),
 * penalties (US-03.2), single-match final off (US-04.13), third place off
 * (US-04.12). */
export const DEFAULT_BRACKET_RULES: Readonly<BracketPlanRules> = {
  format: TieFormat.SINGLE_MATCH,
  awayGoals: false,
  playsAet: true,
  method: TiebreakMethod.PENALTIES,
  singleMatchFinal: false,
  thirdPlace: false,
};

/** The bracket settings as the plan holds them, or the defaults. A
 * single-match plan can hold the two settings of a two-legged one: the
 * wizard keeps them for a switch back (Task 140 choice 3). To play or to
 * describe a bracket, use `bracketRulesOf`. */
export function getStoredBracketRules(plan: BracketPlan): BracketPlanRules {
  return { ...(plan.rules ?? DEFAULT_BRACKET_RULES) };
}

/** The bracket settings that a plan plays with. A single-match plan has no
 * away goals rule and no single-match final, whatever it holds (Task 271).
 * In one match, away goals would give each draw with goals to the away
 * team. */
export function bracketRulesOf(plan: BracketPlan): BracketPlanRules {
  const rules = getStoredBracketRules(plan);
  if (rules.format === TieFormat.TWO_LEGGED) return rules;
  return { ...rules, awayGoals: false, singleMatchFinal: false };
}
