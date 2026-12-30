import type { Rng } from '@/engine/rng';
import {
  applyHomeAdvantage,
  rollElasticity,
  scorinateExtraTime,
  scorinatePeriod,
  type MatchScore,
} from '@/engine/scorination';
import { scorinatePenalties, tossCoin } from './penalties';
import {
  TieDecision,
  type TieMatch,
  TieMatchPart,
  type TieResult,
  type TieRules,
  type TieTeam,
  TiebreakMethod,
  CoinSide,
  TieFormat,
} from './types';

// A played match, with what its AET needs: the OVRs it played with, home
// boost included, and its elasticity roll (Task 134).
interface PlayedMatch<TeamId> {
  match: TieMatch<TeamId>;
  home: TieTeam<TeamId>;
  away: TieTeam<TeamId>;
  homeOvr: number;
  elasticity: number;
}

function playPart<TeamId>(
  part: TieMatchPart,
  home: TieTeam<TeamId>,
  away: TieTeam<TeamId>,
  homeBoost: boolean,
  rng: Rng
): PlayedMatch<TeamId> {
  const homeOvr = homeBoost ? applyHomeAdvantage(home.ovr) : home.ovr;
  const elasticity = rollElasticity(rng);
  const score = scorinatePeriod(homeOvr, away.ovr, elasticity, 1, rng);
  return {
    match: { part, homeId: home.id, awayId: away.id, score },
    home,
    away,
    homeOvr,
    elasticity,
  };
}

// Plays the AET of a level match, at the same venue and with the same
// elasticity. Gives the AET winner, or undefined when the AET is level.
function playAet<TeamId>(
  played: PlayedMatch<TeamId>,
  rng: Rng
): TieTeam<TeamId> | undefined {
  const aet = scorinateExtraTime(
    played.homeOvr,
    played.away.ovr,
    played.elasticity,
    rng
  );
  played.match.aet = aet;
  return pickWinner(aet, played);
}

function pickWinner<TeamId>(
  score: MatchScore,
  played: PlayedMatch<TeamId>
): TieTeam<TeamId> | undefined {
  if (score.homeGoals > score.awayGoals) return played.home;
  if (score.awayGoals > score.homeGoals) return played.away;
  return undefined;
}

function goalsFor<TeamId>(played: PlayedMatch<TeamId>, team: TieTeam<TeamId>): number {
  const { score } = played.match;
  return played.home === team ? score.homeGoals : score.awayGoals;
}

// The winner after 90 or 180 minutes: the higher aggregate, then the away
// goals when the rule is on. AET goals are not played yet, so they never
// count as away goals.
function pickRegularWinner<TeamId>(
  legs: PlayedMatch<TeamId>[],
  leg2Host: TieTeam<TeamId>,
  leg1Host: TieTeam<TeamId>,
  awayGoals: boolean
): [TieTeam<TeamId>, TieDecision] | undefined {
  const total = (team: TieTeam<TeamId>): number =>
    legs.reduce((sum, leg) => sum + goalsFor(leg, team), 0);
  if (total(leg2Host) !== total(leg1Host)) {
    return [
      total(leg2Host) > total(leg1Host) ? leg2Host : leg1Host,
      TieDecision.REGULATION,
    ];
  }
  if (!awayGoals) return undefined;
  const away = (team: TieTeam<TeamId>): number =>
    legs
      .filter((leg) => leg.away === team)
      .reduce((sum, leg) => sum + goalsFor(leg, team), 0);
  if (away(leg2Host) === away(leg1Host)) return undefined;
  return [
    away(leg2Host) > away(leg1Host) ? leg2Host : leg1Host,
    TieDecision.AWAY_GOALS,
  ];
}

function playLegs<TeamId>(
  leg2Host: TieTeam<TeamId>,
  leg1Host: TieTeam<TeamId>,
  rules: TieRules,
  rng: Rng
): PlayedMatch<TeamId>[] {
  // A single match is at a neutral venue (Task 74). The L2 host takes
  // the home slot, with no boost (Task 135 choice 4).
  if (rules.format === TieFormat.SINGLE_MATCH)
    return [playPart(TieMatchPart.LEG1, leg2Host, leg1Host, false, rng)];
  return [
    playPart(TieMatchPart.LEG1, leg1Host, leg2Host, rules.homeAdvantage, rng),
    playPart(TieMatchPart.LEG2, leg2Host, leg1Host, rules.homeAdvantage, rng),
  ];
}

// The replay, a one-shot fallback: a neutral match with its own elasticity,
// then its AET when the phase plays AET, then the coin toss.
function playReplay<TeamId>(
  leg2Host: TieTeam<TeamId>,
  leg1Host: TieTeam<TeamId>,
  playsAet: boolean,
  matches: TieMatch<TeamId>[],
  rng: Rng
): [TieTeam<TeamId>, TieDecision] {
  const replay = playPart(TieMatchPart.REPLAY, leg2Host, leg1Host, false, rng);
  matches.push(replay.match);
  const winner =
    pickWinner(replay.match.score, replay) ??
    (playsAet ? playAet(replay, rng) : undefined);
  if (winner) return [winner, TieDecision.REPLAY];
  return [
    tossCoin(rng) === CoinSide.HOME ? replay.home : replay.away,
    TieDecision.COIN_TOSS,
  ];
}

/**
 * Plays one whole bracket tie, every step it needs, in one call (US-04.5).
 * First the single match or the two legs. A tie level on aggregate then
 * goes to the away goals when the rule is on, then to the US-03.2 sequence:
 * AET when the phase plays it, then penalties or a replay and a coin toss.
 * The AET follows the last match at its venue, and penalties use the stored
 * OVRs (Task 80). The caller builds the fixture ids from each match part.
 *
 * In a two-legged tie, `leg1Host` plays the first leg at home, and
 * `leg2Host` the second. The caller decides the hosts (Task 279).
 */
export function playTie<TeamId>(
  leg2Host: TieTeam<TeamId>,
  leg1Host: TieTeam<TeamId>,
  rules: TieRules,
  rng: Rng
): TieResult<TeamId> {
  const legs = playLegs(leg2Host, leg1Host, rules, rng);
  const matches = legs.map((leg) => leg.match);
  const finish = ([winner, decidedBy]: [
    TieTeam<TeamId>,
    TieDecision,
  ]): TieResult<TeamId> => ({
    matches,
    winnerId: winner.id,
    loserId: winner === leg2Host ? leg1Host.id : leg2Host.id,
    decidedBy,
  });

  const regular = pickRegularWinner(legs, leg2Host, leg1Host, rules.awayGoals);
  if (regular) return finish(regular);

  const last = legs[legs.length - 1];
  const aetWinner = rules.playsAet ? playAet(last, rng) : undefined;
  if (aetWinner) return finish([aetWinner, TieDecision.AET]);

  if (rules.method === TiebreakMethod.REPLAY_COIN_TOSS) {
    return finish(playReplay(leg2Host, leg1Host, rules.playsAet, matches, rng));
  }
  const penalties = scorinatePenalties(last.home.ovr, last.away.ovr, rng);
  const winner = penalties.homeGoals > penalties.awayGoals ? last.home : last.away;
  return { ...finish([winner, TieDecision.PENALTIES]), penalties };
}
