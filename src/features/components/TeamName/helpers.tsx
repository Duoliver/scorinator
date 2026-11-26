import type { ComponentChildren, JSX } from 'preact';
import { Tooltip } from '@/design-system';
import styles from './TeamName.module.css';

/** A hint with the team name in bold, then the Location when the team has
 * one: the hint of a trigram (Task 157 choice 2) and of a cut name (Task
 * 180). The bold name is from the Task 180 review. */
export const renderNameHint = (name: string, location: string): JSX.Element => (
  <>
    <strong>{name}</strong>
    {location && ` · ${location}`}
  </>
);

/** The hint of the name (Task 180): the name and the Location when the
 * screen cuts the name, else the Location. Empty means no hint. */
export const getNameHint = (
  name: string,
  location: string,
  cut: boolean
): ComponentChildren => (cut ? renderNameHint(name, location) : location);

/** One part of the name: plain text, or a button with `onClick`, with
 * the hint when it has one. */
export function renderPart(
  content: ComponentChildren,
  hint: ComponentChildren,
  onClick: (() => void) | undefined
): ComponentChildren {
  if (!onClick) {
    return hint ? (
      <Tooltip content={hint} notHoverable>
        {content}
      </Tooltip>
    ) : (
      content
    );
  }
  const button = (describedBy?: string): JSX.Element => (
    <button
      type="button"
      class={styles.button}
      aria-describedby={describedBy}
      onClick={onClick}
    >
      {content}
    </button>
  );
  return hint ? (
    <Tooltip content={hint} notHoverable>
      {button}
    </Tooltip>
  ) : (
    button()
  );
}
