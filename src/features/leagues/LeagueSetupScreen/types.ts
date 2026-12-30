import type { BracketPlanRules } from '@/engine/bracket';
import type { RefObject } from 'preact';
import type { FieldHandle } from '@/design-system';
import type { LeagueDraftDetails, LeagueSetupStep } from '@/app/state/leagueDraftStore';
import type { PhasePlan, PlanZone } from '@/engine/phases';
import type { GroupBy } from '@/engine/round-robin';
import type {
  ConditionLevels,
  SeasonWrapper,
  TeamBlueprint,
  TeamInstance,
} from '@/domain';
import type { ConditionLevel } from '@/engine/tier-ovr';
import type { SeasonTeamRows } from './seasonTeams';
import type { DetailsStepHandle } from '@/features/leagues/LeagueSetupScreen/steps/DetailsStep';
import type { TeamInstanceEdit } from '@/features/leagues/LeagueSetupScreen/steps/TeamsStep/EditTeamDrawer';
import type { PhaseFormatKey } from './phasePlans';

/** What `useTeamList` gives: the team list of the Teams step, and the ways
 * to change it. */
export interface TeamList {
  teams: TeamInstance[];
  /** Adds an Instance, with a rolled OVR, for each Blueprint that is not in
   * the list, in the given order (Task 81). */
  addTeams: (blueprints: readonly TeamBlueprint[]) => void;
  /** Takes the team out of the list, with its fixed trigram. */
  removeTeam: (blueprintUuid: string) => void;
  /** Puts a new Instance of the Blueprint, with a rolled OVR, in the place
   * of the team. Its edits and its fixed trigram are lost (US-08.5). */
  switchTeam: (blueprintUuid: string, replacement: TeamBlueprint) => void;
  /** Changes one Instance, and sets or clears its fixed trigram, from the
   * Edit drawer (US-08.4, Task 172). */
  updateTeam: (blueprintUuid: string, edit: TeamInstanceEdit) => void;
  /** The trigrams fixed in the Edit drawer, by Blueprint UUID (Task 172). */
  fixedTrigrams: Record<string, string>;
  /** The condition levels, by Blueprint UUID, with no level 0 (US-14.2). */
  conditions: ConditionLevels;
  /** Sets the level of one team. Level 0 removes its entry. */
  setCondition: (blueprintUuid: string, level: ConditionLevel) => void;
  /** Adds the levels of a slug list import (US-14.4). */
  addConditions: (levels: Readonly<ConditionLevels>) => void;
}

/** What `usePhaseList` gives: the phase chain of the Phases step, a stable
 * key for each phase card, and the ways to change the chain (Task 129). */
export interface PhaseList {
  plans: PhasePlan[];
  /** One key for each phase, in the same order. A key moves with its
   * phase, so the uncontrolled fields of a card keep their values. */
  phaseKeys: number[];
  addPhase: () => void;
  removePhase: (index: number) => void;
  movePhase: (index: number, step: -1 | 1) => void;
  setFormat: (index: number, key: PhaseFormatKey) => void;
  setGroupBy: (index: number, by: GroupBy) => void;
  setGroupNumber: (index: number, value: number) => void;
  setTop: (index: number, top: number) => void;
  setBestOfNext: (index: number, bestOfNext: number) => void;
  /** Changes the bracket settings of a Bracket phase (Task 140). */
  setBracketRules: (index: number, change: Partial<BracketPlanRules>) => void;
  /** Sets the stored zones of a round-robin or Groups phase (Task 189). */
  setZones: (index: number, zones: PlanZone[]) => void;
}

export default interface LeagueSetupScreenProps {
  /** The Season of the new league. Absent for a standalone league (Task 218
   * choice 1). */
  seasonUuid?: string;
}

/** The Season of the wizard: none for a standalone league, or where its
 * open stands. */
export type WizardSeasonState =
  | { kind: 'standalone' }
  | { kind: 'opening' }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string }
  | { kind: 'finished'; label: string }
  | { kind: 'open'; season: SeasonWrapper; label: string };

/** What `useLeagueSetup` gives `LeagueSetupScreen`. */
export interface LeagueSetup extends TeamList {
  /** The team list as the create in a Season gives it, or `undefined` for a
   * standalone league (Task 218 choice 6). */
  seasonRows: SeasonTeamRows | undefined;
  step: LeagueSetupStep;
  details: LeagueDraftDetails;
  /** Why the league cannot have a name, or `null` (US-16.1). */
  findNameProblem: (name: string) => string | null;
  /** Why the league cannot start, or `null`: the name (Task 179), the team
   * list (US-08.8), or a phase problem. */
  createProblem: string | null;
  /** The texts of the phase chain and fit problems (Task 177). */
  phaseProblems: string[];
  /** The message of the last failed create, shown under the steps. */
  status: string | null;
  stepsRef: RefObject<FieldHandle<string>>;
  detailsStepRef: RefObject<DetailsStepHandle>;
  /** The phase chain of the Phases step (Task 129). */
  phaseList: PhaseList;
  /** The phase-1 draw as Blueprint UUIDs, or `null` (Task 130). */
  groups: string[][] | null;
  /** The line under the phase-1 group cards, or `undefined`. */
  groupsAdvanceText: string | undefined;
  /** The team count of the bracket phase, when known (Task 140). */
  bracketQualifiers: number | undefined;
  /** The US-04.9 power-of-2 warning, or `undefined` (Task 140). */
  bracketWarning: string | undefined;
  shuffleGroups: () => void;
  moveTeam: (blueprintUuid: string, groupIndex: number) => void;
  goToDetails: () => void;
  goToPhases: () => void;
  goToTeams: () => void;
  goToReview: () => void;
  /** For a click on a step tab. */
  handleTabChange: (id: string) => void;
  handleCreate: () => void;
}
