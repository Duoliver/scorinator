import type { JSX } from 'preact';
import { Badge, Button } from '@/design-system';
import { TeamName, TeamSwatch } from '@/features/components';
import type FixturesViewProps from './types';
import { GroupTag, flashAttr, scoreText } from './helpers';
import { useFixtures } from './useFixtures';
import styles from './FixturesView.module.css';

export type { FixturesViewProps };

/** The matchday browser for one league: a header with the matchday jump
 * buttons and Scorinate matchday, then one row for each match. `useFixtures`
 * gives the data and the handlers. */
export function FixturesView(props: FixturesViewProps): JSX.Element {
  const {
    hasFixtures,
    nav,
    rows,
    byes,
    matchdayFullyPlayed,
    scorinateMatchday,
    goToCurrent,
    focus,
    locked,
    lockHint,
    completeBadge,
  } = useFixtures(props);

  if (!hasFixtures) {
    return <p class={styles.empty}>Not enough teams to generate fixtures yet.</p>;
  }

  return (
    <div class={styles.view}>
      <div class={styles.nav}>
        <div class={styles.matchdayNav}>
          <Button
            variant="secondary"
            size="sm"
            aria-label="First matchday"
            disabled={!nav.canGoBack}
            onClick={nav.goToFirst}
          >
            <span class={styles.jumpIcon} aria-hidden="true">
              «
            </span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Previous matchday"
            disabled={!nav.canGoBack}
            onClick={nav.goToPrevious}
          >
            {/* One outer span: `Button` is a flex row with a gap, and the
                inner text must keep normal word spacing. */}
            <span>
              <span aria-hidden="true">←</span>
              <span class={styles.wideOnly}> Previous matchday</span>
            </span>
          </Button>
          <span class={styles.matchday}>
            {/* Two counters, so each one stays a single text node: the full
                one for screen readers and text search, hidden from view on
                a narrow width, and a short one shown only there. */}
            <span class={styles.fullText}>
              Matchday {nav.matchday} / {nav.totalMatchdays}
            </span>
            <span class={styles.shortText} aria-hidden="true">
              {nav.matchday} / {nav.totalMatchdays}
            </span>
          </span>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Next matchday"
            disabled={!nav.canGoForward}
            onClick={nav.goToNext}
          >
            <span>
              <span class={styles.wideOnly}>Next matchday </span>
              <span aria-hidden="true">→</span>
            </span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Last matchday"
            disabled={!nav.canGoForward}
            onClick={nav.goToLast}
          >
            <span class={styles.jumpIcon} aria-hidden="true">
              »
            </span>
          </Button>
        </div>
        <div class={styles.actions} onKeyDown={focus.stopHeldEnter}>
          {nav.phaseComplete ? (
            <Badge tone="accent">
              <span class={styles.fullText}>{completeBadge.full}</span>
              <span class={styles.shortText} aria-hidden="true">
                {completeBadge.short}
              </span>
            </Badge>
          ) : (
            <Button
              ref={focus.currentButton}
              variant="secondary"
              size="sm"
              aria-label="Current matchday"
              disabled={nav.atCurrentMatchday}
              onClick={goToCurrent}
            >
              <span>
                Current<span class={styles.wideOnly}> matchday</span>
              </span>
            </Button>
          )}
          <Button
            ref={focus.scorinateButton}
            variant="primary"
            size="sm"
            aria-label="Scorinate matchday"
            disabled={locked || matchdayFullyPlayed}
            onClick={scorinateMatchday}
          >
            <span>
              Scorinate<span class={styles.wideOnly}> matchday</span>
            </span>
          </Button>
        </div>
      </div>

      {lockHint && <p class={styles.lockHint}>{lockHint}</p>}

      <div class={styles.list}>
        {rows.map((row) => (
          // The goals spans serve only the stacked layout (Task 39), where
          // each team has its own line. The score span stays the one text
          // that screen readers and tests read, in both layouts.
          <div
            class={`${styles.match} ${row.groupTag ? styles.matchWithGroup : ''}`}
            key={row.key}
          >
            {row.groupTag && <GroupTag letter={row.groupTag} />}
            <div class={styles.home}>
              <span class={styles.teamName}>
                <TeamName
                  name={row.home.name}
                  location={row.home.location}
                  onClick={row.openHome}
                />
              </span>
              {row.home.trigram && (
                <span class={styles.trigram} data-part="trigram">
                  {row.home.trigram}
                </span>
              )}
              <TeamSwatch
                colour={row.home.colour}
                size="sm"
                class={styles.homeSwatch}
              />
              <span
                class={styles.goals}
                data-goals="home"
                data-flashing={flashAttr(row.flashing)}
                aria-hidden="true"
              >
                {row.result?.homeGoals}
              </span>
            </div>
            <span class={styles.score} data-flashing={flashAttr(row.flashing)}>
              {scoreText(row.result)}
            </span>
            <div class={styles.away}>
              <TeamSwatch colour={row.away.colour} size="sm" />
              {row.away.trigram && (
                <span
                  class={`${styles.trigram} ${styles.awayTrigram}`}
                  data-part="trigram"
                >
                  {row.away.trigram}
                </span>
              )}
              <span class={styles.teamName}>
                <TeamName
                  name={row.away.name}
                  location={row.away.location}
                  onClick={row.openAway}
                />
              </span>
              <span
                class={styles.goals}
                data-goals="away"
                data-flashing={flashAttr(row.flashing)}
                aria-hidden="true"
              >
                {row.result?.awayGoals}
              </span>
            </div>
            <div class={styles.action}>
              <Button
                variant={row.result ? 'secondary' : 'primary'}
                size="sm"
                disabled={locked}
                onClick={row.scorinate}
              >
                {row.result ? 'Re-scorinate' : 'Scorinate'}
              </Button>
            </div>
          </div>
        ))}
        {byes.map((bye) => (
          <div class={styles.bye} key={bye.key}>
            {bye.groupTag && <GroupTag letter={bye.groupTag} />}
            <Badge tone="warning">Bye</Badge>
            {bye.teamName}
          </div>
        ))}
      </div>
    </div>
  );
}
FixturesView.displayName = 'FixturesView';
