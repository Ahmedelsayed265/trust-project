import { getTranslations } from 'next-intl/server';
import {
  getSignalsAction,
  getSignalsStatsAction,
} from '@/features/ai-signals/actions/get-signals';
import { AiSignalsView } from '@/features/ai-signals';
import { getAiPredictionsAction } from '@/features/ai-insights/actions/get-ai';
import { LatestReads } from '@/features/ai-insights/components/latest-reads';

export default async function AiSignalsPage({
  searchParams,
}: {
  searchParams: Promise<{ symbol?: string }>;
}) {
  const symbol = (await searchParams).symbol?.trim() || '';
  const t = await getTranslations('AiSignals');
  const [listResult, statsResult, readsResult] = await Promise.all([
    getSignalsAction({ status: 'active', symbol, per_page: 20 }),
    getSignalsStatsAction(),
    getAiPredictionsAction(),
  ]);

  if (!listResult.ok) {
    return (
      <div className="border-border bg-card rounded-lg border px-4 py-10 text-center">
        <p className="text-foreground text-sm font-medium">{t('loadError')}</p>
        <p className="text-muted-foreground mt-1 text-sm">
          {listResult.message}
        </p>
      </div>
    );
  }

  const stats = statsResult.ok
    ? statsResult.data
    : (listResult.data.stats ?? {
        active_signals: 0,
        avg_confidence: 0,
        win_rate_30d: 0,
        closed_30d: 0,
        strong_signals: 0,
      });

  return (
    <AiSignalsView
      key={symbol}
      initialData={listResult.data}
      initialStats={stats}
      initialSymbol={symbol}
      latestReads={<LatestReads result={readsResult} />}
    />
  );
}
