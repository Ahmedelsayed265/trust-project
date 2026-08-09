'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { OrderAmountFields } from '@/features/trades/components/order-amount-fields';
import { OrderEntryHeader } from '@/features/trades/components/order-entry-header';
import { OrderLimitPriceField } from '@/features/trades/components/order-limit-price-field';
import { OrderSideToggle } from '@/features/trades/components/order-side-toggle';
import { OrderTypeToggle } from '@/features/trades/components/order-type-toggle';
import { PlaceOrderButton } from '@/features/trades/components/place-order-button';
import type { OrderSummaryPreviewState } from '@/features/trades/hooks/use-order-summary-preview';
import { useOrderEntry } from '@/features/trades/hooks/use-order-entry';
import type { MarketSymbol } from '@/features/markets/types';

export function OrderEntry({
  preview,
  markets,
  market,
  providerId,
  buyingPower,
  focusToken = 0,
  onSymbolChange,
  onPlaced,
}: {
  preview: OrderSummaryPreviewState;
  markets: MarketSymbol[];
  market: MarketSymbol | null;
  providerId: string | null;
  buyingPower: number;
  focusToken?: number;
  onSymbolChange: (symbol: string) => void;
  onPlaced?: () => void;
}) {
  const t = useTranslations('Trades');
  const tValidation = useTranslations('Validation');
  const {
    summary,
    side,
    orderType,
    percent,
    currency,
    pair,
    quoteAsset,
    displayCurrency,
    power,
    displayPrice,
    sparkline,
    marketItems,
    currencyItems,
    applyPercent,
    marketMatchesProvider,
    canTrade,
  } = useOrderEntry({
    preview,
    markets,
    market,
    providerId,
    buyingPower,
    focusToken,
  });

  return (
    <Card>
      <OrderEntryHeader
        markets={markets}
        market={market}
        marketItems={marketItems}
        displayPrice={displayPrice}
        displayCurrency={displayCurrency}
        sparkline={sparkline}
        iconLabel={market?.icon_label || summary?.display_symbol || pair}
        titleFallback={summary?.display_symbol || pair}
        onSymbolChange={onSymbolChange}
      />

      <CardContent className="space-y-4">
        <OrderTypeToggle orderType={orderType} />
        <OrderSideToggle side={side} />

        {orderType === 'limit' ? <OrderLimitPriceField /> : null}

        <OrderAmountFields
          percent={percent}
          currency={currency}
          quoteAsset={quoteAsset}
          power={power}
          displayCurrency={displayCurrency}
          currencyItems={currencyItems}
          applyPercent={applyPercent}
        />

        <div className="bg-muted/60 rounded-xl px-3 py-2.5 text-sm">
          <span className="text-muted-foreground">
            {t('estimatedQuantity')}{' '}
          </span>
          <span className="text-foreground font-semibold">
            {summary?.qty_label ?? '—'}
          </span>
        </div>

        <PlaceOrderButton
          preview={preview}
          providerId={providerId}
          quoteAsset={quoteAsset}
          disabled={!canTrade}
          disabledLabel={
            !providerId
              ? t('connectToTrade')
              : !market
                ? tValidation('selectMarket')
                : !marketMatchesProvider
                  ? t('switchAccountForMarket')
                  : undefined
          }
          onPlaced={onPlaced}
        />
      </CardContent>
    </Card>
  );
}
