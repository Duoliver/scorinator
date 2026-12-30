import type { JSX } from 'preact';
import { Button, Tooltip } from '@/design-system';
import { TeamName, TeamSwatch } from '@/features/components';
import type TieCardProps from './types';
import styles from './TieCard.module.css';

export type { TieCardProps };

/**
 * One tie of the tree (US-04.8): two team rows with a score column for
 * each match, the score header with the title (choice 3, Task 187), and a
 * footer with the aggregate, the decision tag, and the "⚽" button (choice
 * 5). A bye card shows its team and "BYE — advances automatically"
 * (US-04.11). The winner row is bold, with the positive tint (choice 4).
 */
export function TieCard({ card, onScorinate, onTeamClick }: TieCardProps): JSX.Element {
  const [top, bottom] = card.rows;
  const label = `${top.name} v ${bottom.name}`;
  const button = (
    <Tooltip
      content={card.hasResult ? 'Scorinate this tie again' : 'Scorinate this tie'}
    >
      {(describedBy) => (
        <Button
          size="icon"
          fill
          aria-label={`Scorinate ${label}`}
          aria-describedby={describedBy}
          disabled={!card.canScorinate}
          onClick={() => onScorinate(card.id)}
        >
          ⚽
        </Button>
      )}
    </Tooltip>
  );

  if (card.isBye) {
    return (
      <div role="group" aria-label={label} class={`${styles.card} ${styles.bye}`}>
        <div class={`${styles.row} ${styles.winnerRow}`}>
          <TeamSwatch colour={top.colour} size="sm" />
          <span class={styles.name}>
            <TeamName
              name={top.name}
              location={top.location}
              onClick={
                onTeamClick && !top.isTbd ? (): void => onTeamClick(top.key) : undefined
              }
            />
          </span>
        </div>
        <div class={styles.footer}>
          <span class={styles.byeText}>BYE — advances automatically</span>
          <span class={styles.action}>{button}</span>
        </div>
      </div>
    );
  }

  return (
    <div role="group" aria-label={label} class={styles.card}>
      {card.columns.length > 0 ? (
        // One header row: the title over the names, then the score labels
        // (Task 187). Only the labels are hidden from a screen reader.
        <div class={`${styles.row} ${styles.headRow}`}>
          <span class={`${styles.name} ${styles.title}`}>{card.title}</span>
          {card.columns.map((column) => (
            <span key={column} class={styles.head} aria-hidden="true">
              {column}
            </span>
          ))}
        </div>
      ) : (
        card.title && <p class={`${styles.title} ${styles.titleRow}`}>{card.title}</p>
      )}
      {card.rows.map((row) => (
        <div
          key={row.key}
          class={`${styles.row} ${row.isWinner ? styles.winnerRow : ''} ${row.isTbd ? styles.tbd : ''}`}
        >
          <TeamSwatch colour={row.colour} size="sm" />
          <span class={styles.name}>
            <TeamName
              name={row.name}
              location={row.location}
              onClick={
                onTeamClick && !row.isTbd ? (): void => onTeamClick(row.key) : undefined
              }
            />
          </span>
          {row.scores.map((score, i) => (
            <span key={i} class={styles.score}>
              {score}
            </span>
          ))}
        </div>
      ))}
      <div class={styles.footer}>
        <span class={styles.footerText}>
          {card.aggregate !== null && (
            <>
              <Tooltip underline content="Aggregate">
                Agg
              </Tooltip>{' '}
              {card.aggregate}
              {card.footer && ' · '}
            </>
          )}
          {card.footer}
        </span>
        <span class={styles.action}>{button}</span>
      </div>
    </div>
  );
}
TieCard.displayName = 'TieCard';
