'use client';

import { useTranslations } from 'next-intl';
import { ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { HoldingsSortKey } from '@/features/portfolio/hooks/use-holdings-table';

export function HoldingsTableHead({
  sortKey,
  onSort,
}: {
  sortKey: HoldingsSortKey;
  onSort: (key: HoldingsSortKey) => void;
}) {
  const t = useTranslations('Portfolio');
  const tCommon = useTranslations('Common');

  const sortable = (
    key: HoldingsSortKey,
    label: string,
    align: 'start' | 'end',
  ) => (
    <button
      type="button"
      onClick={() => onSort(key)}
      className={cn(
        'hover:text-foreground inline-flex items-center gap-1 transition-colors',
        sortKey === key && 'text-foreground',
        align === 'end' && 'flex-row-reverse',
      )}
    >
      {label}
      <ArrowUpDown className="size-3" />
    </button>
  );

  return (
    <thead>
      <tr className="border-border text-muted-foreground border-b text-xs font-medium">
        <th className="px-4 py-2.5 text-start font-medium">
          {sortable('asset', t('colAsset'), 'start')}
        </th>
        <th className="px-4 py-2.5 text-end font-medium">{t('colQuantity')}</th>
        <th className="px-4 py-2.5 text-end font-medium">{t('colAvgEntry')}</th>
        <th className="px-4 py-2.5 text-end font-medium">{t('colMark')}</th>
        <th className="px-4 py-2.5 text-start font-medium">
          {sortable('allocation', t('colAllocation'), 'start')}
        </th>
        <th className="px-4 py-2.5 text-end font-medium">
          {sortable('value', t('colValue'), 'end')}
        </th>
        <th className="px-4 py-2.5 text-end font-medium">
          {sortable('pnl', t('unrealizedPnl'), 'end')}
        </th>
        <th className="px-4 py-2.5 text-start font-medium">{t('colTrend')}</th>
        <th className="px-4 py-2.5 text-end font-medium">
          <span className="sr-only">{tCommon('actions')}</span>
        </th>
      </tr>
    </thead>
  );
}
