'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type {
  SignalSide,
  SignalStatus,
  SignalStrength,
  SignalsListData,
  SignalsStats,
} from '@/features/ai-signals/types';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/shared/components/page-header';
import { SignalsFilters } from '@/features/ai-signals/components/signals-filters';
import { SignalsList } from '@/features/ai-signals/components/signals-list';
import { SignalsPaginationBar } from '@/features/ai-signals/components/signals-pagination';
import { SignalsStatsCards } from '@/features/ai-signals/components/signals-stats';
import { useSignalsList } from '@/features/ai-signals/hooks/use-signals-list';

export function AiSignalsView({
  initialData,
  initialStats,
  initialSymbol,
  latestReads,
}: {
  initialData: SignalsListData;
  initialStats: SignalsStats;
  initialSymbol?: string;
  latestReads?: React.ReactNode;
}) {
  const t = useTranslations('AiSignals');
  const {
    status,
    setStatus,
    side,
    setSide,
    strength,
    setStrength,
    symbolDraft,
    setSymbolDraft,
    setPage,
    items,
    stats,
    pagination,
    applySymbolFilter,
    loading,
    startLoading,
    showAll,
    resetPage,
  } = useSignalsList(initialData, initialStats, initialSymbol);

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button
            className="rounded-xl"
            nativeButton={false}
            render={<Link href="/trades" />}
          >
            {t('openTradeDesk')}
          </Button>
        }
      />

      <SignalsStatsCards stats={stats} />

      {latestReads}

      <SignalsFilters
        status={status}
        side={side}
        strength={strength}
        symbolDraft={symbolDraft}
        onStatusChange={(value: SignalStatus) => {
          if (value !== status) startLoading();
          resetPage();
          setStatus(value);
        }}
        onSideChange={(value: 'all' | SignalSide) => {
          if (value !== side) startLoading();
          resetPage();
          setSide(value);
        }}
        onStrengthChange={(value: 'all' | SignalStrength) => {
          if (value !== strength) startLoading();
          resetPage();
          setStrength(value);
        }}
        onSymbolDraftChange={setSymbolDraft}
        onSymbolSubmit={applySymbolFilter}
      />

      <SignalsList
        items={items}
        loading={loading}
        onShowAll={status === 'active' ? showAll : undefined}
      />

      <SignalsPaginationBar pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
