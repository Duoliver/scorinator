import type { JSX } from 'preact';
import { Badge, Button, type PickerItem } from '@/design-system';
import type { TeamBlueprint } from '@/domain';
import { pickJoinNames } from '@/engine/identity';
import { TeamLabel, TeamSwatch } from '@/features/components';
import type { OpenSeasonView } from './types';
import styles from './SeasonViewScreen.module.css';

export const ADD_TEAMS_TEXT =
  'Each team gets its OVR rolled once, for the whole Season. A team cannot leave the Season.';

/** One Blueprint in the "Add teams" dialog. The search reads the name and
 * the Location, as the wizard does (US-15.6). */
export const toPickerItem = (blueprint: TeamBlueprint): PickerItem => ({
  id: blueprint.uuid,
  label: blueprint.name,
  searchText: `${blueprint.name} ${blueprint.location}`,
  content: (
    <span class={styles.pickRow}>
      <TeamSwatch colour={blueprint.colour} />
      <TeamLabel name={blueprint.name} location={blueprint.location} />
      <Badge tone="dark">{blueprint.tier}</Badge>
    </span>
  ),
});

/**
 * The hint of the "Add teams" dialog: the new name of each picked team whose
 * name a Season team has (Task 213 choice 5). The roster keeps its names,
 * so the rule of Task 208 gives the name with no OVR roll. A clash between
 * two picked teams depends on the roll, so it gets no hint.
 */
export function formatJoinHints(
  rosterNames: readonly string[],
  picked: readonly TeamBlueprint[]
): string[] {
  return picked.flatMap((blueprint) => {
    const name = pickJoinNames(rosterNames, [
      {
        id: blueprint.uuid,
        name: blueprint.name,
        location: blueprint.location,
        ovr: 0,
        lot: 0,
      },
    ]).get(blueprint.uuid);
    if (name === undefined || name === blueprint.name) return [];
    const from =
      blueprint.location.trim() === '' ? '' : ` from ${blueprint.location.trim()}`;
    return [`"${blueprint.name}"${from} joins as "${name}".`];
  });
}

/** The action of the open tab, on the tab row (Task 220 choice 1). A
 * finished Season is read only (US-13.9), so its actions are disabled. */
export function findTabAction(view: OpenSeasonView): JSX.Element | undefined {
  switch (view.activeTab) {
    case 'leagues':
      // A link cannot be disabled, so a finished Season has a button.
      return view.isFinished ? (
        <Button size="sm" disabled>
          + New league
        </Button>
      ) : (
        <Button href={view.newLeaguePath} size="sm">
          + New league
        </Button>
      );
    case 'teams':
      return (
        <Button
          size="sm"
          variant="secondary"
          disabled={view.isFinished}
          onClick={view.openPicker}
        >
          + Add teams
        </Button>
      );
    case 'playoffs':
      return (
        <Button
          size="sm"
          variant="secondary"
          disabled={view.isFinished}
          onClick={view.openPlayoffDialog}
        >
          + New playoff
        </Button>
      );
    default:
      return undefined;
  }
}

/** The question before the slug lists replace files (US-13.12): one for all
 * the files, with their names. */
export function formatReplaceQuestion(names: readonly string[]): {
  title: string;
  message: string;
} {
  const isOne = names.length === 1;
  return {
    title: `Replace ${names.length} ${isOne ? 'file' : 'files'}?`,
    message: `The folder has ${isOne ? 'this file' : 'these files'} already: ${names.join(', ')}. If you cancel, the export writes no file.`,
  };
}
