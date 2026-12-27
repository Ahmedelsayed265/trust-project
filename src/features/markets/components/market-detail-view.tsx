'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PredictionCard } from '@/features/ai-insights/components/prediction-card';
import { RiskInsightCard } from '@/features/ai-insights/components/risk-insight-card';
import { hasAiCoverage } from '@/features/ai-insights/lib/ai-display';
import { MarketDetailHero } from '@/features/markets/components/market-detail-hero';
import { RelatedMarketsSection } from '@/features/markets/components/related-markets-section';
import { useMarketDetail } from '@/features/markets/hooks/use-market-detail';
import type { MarketSymbolDetail } from '@/features/markets/types';
import { PageHeader } from '@/shared/components/page-header';

export function MarketDetailView({
  initialData,
}: {
  initialData: MarketSymbolDetail;
}) {
  const tCommon = useTranslations('Common');
  const { data, watching, onToggleWatchlist, assetClassLabel, stats } =
    useMarketDetail(initialData);

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
      <PageHeader
        title={initialData.display_symbol || initialData.symbol}
        description={initialData.name}
        actions={
          <Button
            variant="outline"
            className="rounded-xl"
            nativeButton={false}
            render={<Link href="/markets" />}
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {tCommon('back')}
          </Button>
        }
      />

      <MarketDetailHero
        data={data}
        watching={watching}
        assetClassLabel={assetClassLabel(initialData.asset_class)}
        stats={stats}
        onToggleWatchlist={onToggleWatchlist}
      />

      {hasAiCoverage(initialData.asset_class) ? (
        <div
          key={initialData.symbol}
          className="grid items-start gap-4 sm:gap-5 lg:grid-cols-2"
        >
          <PredictionCard symbol={initialData.symbol} />
          <RiskInsightCard symbol={initialData.symbol} />
        </div>
      ) : null}

      <RelatedMarketsSection items={initialData.related} />
    </div>
  );
}
