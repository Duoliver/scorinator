import type { JSX } from 'preact';
import type NoticeProps from './types';
import styles from './Notice.module.css';

export type { NoticeProps };

/** The yellow notice of a lock, such as a finished Season or a complete
 * league: one look on each screen (Task 269). A plain paragraph, so a
 * screen reader reads it in the page order, with no announcement. */
export function Notice({ children }: NoticeProps): JSX.Element {
  return <p class={styles.notice}>{children}</p>;
}
Notice.displayName = 'Notice';
