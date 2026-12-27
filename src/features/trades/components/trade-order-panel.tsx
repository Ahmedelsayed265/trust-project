'use client';

import { Fragment, useEffect, useRef } from 'react';
import { PredictionCard } from '@/features/ai-insights/components/prediction-card';
import { RiskInsightCard } from '@/features/ai-insights/components/risk-insight-card';
import { hasAiCoverage } from '@/features/ai-insights/lib/ai-display';
import type { Signal } from '@/features/ai-signals/types';
import type { MarketSymbol } from '@/features/markets/types';
import type { PortfolioPosition } from '@/features/portfolio/types';
import { OrderEntry } from '@/features/trades/components/order-entry';
import { OrderSummary } from '@/features/trades/components/order-summary';
import { TradeAiSignal } from '@/features/trades/components/trade-ai-signal';
import { OpenPositions } from '@/features/trades/components/open-positions';
import { useOrderSummaryPreview } from '@/features/trades/hooks/use-order-summary-preview';

export function TradeOrderPanel({
  markets,
  market,
  providerId,
  buyingPower,
  positions,
  currency,
  signal,
  focusToken,
  onSymbolChange,
  onApplySignal,
  onPlaced,
}: {
  markets: MarketSymbol[];
  market: MarketSymbol | null;
  providerId: string | null;
  buyingPower: number;
  positions: PortfolioPosition[];
  currency: string;
  signal: Signal | null;
  focusToken: number;
  onSymbolChange: (symbol: string) => void;
  onApplySignal: (signal: Signal) => void;
  onPlaced?: () => void;
}) {
  const preview = useOrderSummaryPreview({
    providerId,
    quoteAsset: market?.quote_asset ?? 'USDT',
  });
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focusToken) return;
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [focusToken]);

  return (
    <div ref={panelRef} className="grid gap-4 lg:gap-5 xl:grid-cols-3">
      <OrderEntry
        preview={preview}
        markets={markets}
        market={market}
        providerId={providerId}
        buyingPower={buyingPower}
        focusToken={focusToken}
        onSymbolChange={onSymbolChange}
        onPlaced={onPlaced}
      />
      <div className="flex flex-col gap-4">
        <OrderSummary preview={preview} />
        <TradeAiSignal signal={signal} onApply={onApplySignal} />
        {market && hasAiCoverage(market.asset_class) ? (
          <Fragment key={market.symbol}>
            <PredictionCard symbol={market.symbol} />
            <RiskInsightCard symbol={market.symbol} />
          </Fragment>
        ) : null}
      </div>
      <OpenPositions
        positions={positions}
        currency={currency}
        onSelectSymbol={onSymbolChange}
      />
    </div>
  );
}
