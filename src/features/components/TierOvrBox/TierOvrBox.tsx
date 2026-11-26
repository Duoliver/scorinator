import type { JSX } from 'preact';
import type TierOvrBoxProps from './types';
import styles from './TierOvrBox.module.css';

export type { TierOvrBoxProps };

/** The base Tier and OVR of a team in one outlined box, the Tier on black
 * (Task 249). Read only. One box, so each screen shows the base the same
 * way (Task 230). */
export function TierOvrBox({ tier, ovr }: TierOvrBoxProps): JSX.Element {
  return (
    <span class={styles.box} aria-label={`Tier ${tier}, OVR ${ovr}`}>
      <span class={styles.tier}>{tier}</span>
      <span class={styles.ovr}>{ovr}</span>
    </span>
  );
}
TierOvrBox.displayName = 'TierOvrBox';
