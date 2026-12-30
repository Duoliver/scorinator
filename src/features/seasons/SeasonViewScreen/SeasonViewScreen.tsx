import type { JSX } from 'preact';
import {
  Badge,
  Button,
  ConfirmDialog,
  DropdownMenu,
  Notice,
  PickerDialog,
  Tabs,
} from '@/design-system';
import { ROUTES } from '@/app/routes';
import {
  FINISHED_SEASON_NOTICE,
  LeagueList,
  SeasonTeamDrawer,
} from '@/features/components';
import { PlayoffDialog } from './PlayoffDialog';
import { PlayoffsTab } from './PlayoffsTab';
import { ResumeTab } from './ResumeTab';
import { TeamsTab } from './TeamsTab';
import type SeasonViewScreenProps from './types';
import type { SeasonTab } from './types';
import { findTabAction } from './helpers';
import { useSeasonView } from './useSeasonView';
import styles from './SeasonViewScreen.module.css';

export type { SeasonViewScreenProps };

/** The view of one Season (US-13.3): its header, and one tab each for
 * its leagues, its teams, its playoffs, and its resume. */
export function SeasonViewScreen({ uuid }: SeasonViewScreenProps): JSX.Element {
  const state = useSeasonView(uuid);
  const backLink = (
    <a href={ROUTES.seasons} class={styles.backLink}>
      ← Seasons
    </a>
  );

  if (state.kind !== 'open') {
    return (
      <div class={styles.screen}>
        {backLink}
        {state.kind === 'not-found' && <p>Season not found.</p>}
        {state.kind === 'opening' && <p role="status">Opening the Season…</p>}
        {state.kind === 'error' && (
          <p role="alert">The Season could not open: {state.message}</p>
        )}
      </div>
    );
  }

  const { view } = state;
  return (
    <div class={styles.screen}>
      <div>
        {backLink}
        <div class={styles.header}>
          <div>
            <div class={styles.titleRow}>
              <h1 class={styles.title}>{view.name}</h1>
              <Badge tone="dark">{view.year}</Badge>
              {view.isUnsaved && <Badge tone="warning">Unsaved</Badge>}
            </div>
            <span class={styles.meta}>{view.meta}</span>
          </div>
          <div class={styles.headerEnd}>
            <Badge tone={view.isFinished ? 'accent' : 'neutral'}>
              {view.isFinished ? 'Finished' : 'Running'}
            </Badge>
            <Button variant="secondary" size="sm" onClick={view.toggleFinished}>
              {view.isFinished ? 'Reopen Season' : 'Finish Season'}
            </Button>
            <DropdownMenu label="Export" align="end" items={view.exportItems} />
          </div>
        </div>
      </div>

      {view.isFinished && <Notice>{FINISHED_SEASON_NOTICE}</Notice>}

      <Tabs
        tabs={[
          {
            id: 'leagues',
            label: 'Leagues',
            content:
              view.leagueCards.length > 0 ? (
                <LeagueList leagues={view.leagueCards} />
              ) : (
                <p class={styles.note}>No leagues yet.</p>
              ),
          },
          {
            id: 'teams',
            label: 'Teams',
            content: (
              <TeamsTab
                rows={view.rosterRows}
                isFinished={view.isFinished}
                onEdit={view.openDrawer}
              />
            ),
          },
          {
            id: 'playoffs',
            label: 'Playoffs',
            content: (
              <PlayoffsTab
                rows={view.playoffRows}
                isFinished={view.isFinished}
                hasAetKey={view.hasAetKey}
              />
            ),
          },
          {
            id: 'resume',
            label: 'Resume',
            content: <ResumeTab cards={view.resumeCards} />,
          },
        ]}
        defaultTab={view.activeTab}
        onChange={(id) => view.setActiveTab(id as SeasonTab)}
        actions={findTabAction(view)}
      />

      {view.finishConfirm && <ConfirmDialog {...view.finishConfirm} />}
      {view.replaceConfirm && <ConfirmDialog {...view.replaceConfirm} />}
      {view.picker && <PickerDialog {...view.picker} />}
      {view.drawer && <SeasonTeamDrawer {...view.drawer} />}
      {view.playoffDialog && <PlayoffDialog {...view.playoffDialog} />}
    </div>
  );
}
SeasonViewScreen.displayName = 'SeasonViewScreen';
