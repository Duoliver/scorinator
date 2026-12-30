import { useState } from 'preact/hooks';
import {
  applySeasonSlugListExport,
  exportSeasonPlayoffs,
  planSeasonSlugListExport,
  reportExportCanceled,
  type SeasonSlugListPlan,
} from '@/app/exportActions';
import type { ConfirmDialogProps, DropdownMenuItem } from '@/design-system';
import type { SeasonWrapper } from '@/domain';
import { formatReplaceQuestion } from './helpers';

/** The "Export" menu of one Season (US-13.12, US-13.13, Task 277), and its
 * one question before the slug lists replace files in the folder. An export
 * changes no data, so a finished Season keeps the menu. */
export function useSeasonExport(season: SeasonWrapper | undefined): {
  exportItems: DropdownMenuItem[];
  replaceConfirm: ConfirmDialogProps | null;
} {
  // A plan that waits for the answer of the user.
  const [pending, setPending] = useState<SeasonSlugListPlan | null>(null);
  if (!season) return { exportItems: [], replaceConfirm: null };

  const exportSlugLists = async (): Promise<void> => {
    const plan = await planSeasonSlugListExport(season);
    if (plan === null) return;
    if (plan.existingNames.length > 0) setPending(plan);
    else await applySeasonSlugListExport(plan);
  };

  return {
    exportItems: [
      {
        label: 'Export slug lists (.txt)',
        disabled: season.content.leagues.length === 0,
        onSelect: () => void exportSlugLists(),
      },
      {
        label: 'Export playoffs (.txt)',
        disabled: season.content.playoffs.length === 0,
        onSelect: () => void exportSeasonPlayoffs(season),
      },
    ],
    replaceConfirm: pending && {
      ...formatReplaceQuestion(pending.existingNames),
      confirmLabel: 'Replace',
      tone: 'destructive',
      onConfirm: (): void => {
        setPending(null);
        void applySeasonSlugListExport(pending);
      },
      onCancel: (): void => {
        setPending(null);
        reportExportCanceled();
      },
    },
  };
}
