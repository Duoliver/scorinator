import type { JSX } from 'preact';
import type TeamLabelProps from './types';
import styles from './TeamLabel.module.css';

export type { TeamLabelProps };

/** A team name with its Location below it, or on its line with `inline`, in
 * smaller muted text. It takes the free width of its row, so the item after
 * it sits at the row end (Task 120 review). The name is `data-part="name"`
 * and the Location `data-part="location"`, so a screen CSS can style each
 * one alone (Tasks 254, 257). With `onClick`, the name is a button
 * (Task 230). */
export function TeamLabel({
  name,
  location,
  inline = false,
  onClick,
}: TeamLabelProps): JSX.Element {
  return (
    <span class={inline ? `${styles.label} ${styles.inline}` : styles.label}>
      {onClick ? (
        <button type="button" class={styles.button} data-part="name" onClick={onClick}>
          {name}
        </button>
      ) : (
        <span data-part="name">{name}</span>
      )}
      {location !== '' && (
        <span class={styles.location} data-part="location">
          {location}
        </span>
      )}
    </span>
  );
}
TeamLabel.displayName = 'TeamLabel';
