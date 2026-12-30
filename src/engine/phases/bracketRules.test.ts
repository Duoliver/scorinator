import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BRACKET_RULES,
  bracketRulesOf,
  getStoredBracketRules,
  type BracketPlan,
} from './index';

describe('bracketRulesOf (Task 139 choice 2)', () => {
  it('gives the story defaults for a plan with no rules', () => {
    expect(bracketRulesOf({ format: 'bracket' })).toEqual(DEFAULT_BRACKET_RULES);
  });

  it('the defaults: single match, away goals off, AET on, penalties, both toggles off', () => {
    expect(DEFAULT_BRACKET_RULES).toEqual({
      format: 'single-match',
      awayGoals: false,
      playsAet: true,
      method: 'penalties',
      singleMatchFinal: false,
      thirdPlace: false,
    });
  });

  it('gives the rules of the plan when it has them', () => {
    const rules = {
      ...DEFAULT_BRACKET_RULES,
      format: 'two-legged' as const,
      thirdPlace: true,
    };
    expect(bracketRulesOf({ format: 'bracket', rules })).toEqual(rules);
  });
});

describe('the hidden rules of a single-match plan (Task 271)', () => {
  const planOf = (format: 'single-match' | 'two-legged'): BracketPlan => ({
    format: 'bracket',
    rules: {
      ...DEFAULT_BRACKET_RULES,
      format,
      awayGoals: true,
      singleMatchFinal: true,
      thirdPlace: true,
    },
  });

  it('bracketRulesOf turns off away goals and the single-match final', () => {
    expect(bracketRulesOf(planOf('single-match'))).toEqual({
      ...DEFAULT_BRACKET_RULES,
      thirdPlace: true,
    });
  });

  it('bracketRulesOf keeps both for a two-legged plan', () => {
    const plan = planOf('two-legged');
    expect(bracketRulesOf(plan)).toEqual(plan.rules);
  });

  it('getStoredBracketRules gives the values as the plan holds them', () => {
    const plan = planOf('single-match');
    expect(getStoredBracketRules(plan)).toEqual(plan.rules);
    expect(getStoredBracketRules({ format: 'bracket' })).toEqual(DEFAULT_BRACKET_RULES);
  });
});
