'use client';

import { useEffect, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import type { OrderSummaryPreviewState } from '@/features/trades/hooks/use-order-summary-preview';
import type { OrderFormValues } from '@/features/trades/schemas/order';
import type { MarketSymbol } from '@/features/markets/types';
import { useLivePrice } from '@/shared/realtime';

export const ORDER_PERCENT_PRESETS = [25, 50, 75, 100] as const;

export function useOrderEntry({
  preview,
  markets,
  market,
  providerId,
  buyingPower,
  focusToken = 0,
}: {
  preview: OrderSummaryPreviewState;
  markets: MarketSymbol[];
  market: MarketSymbol | null;
  providerId: string | null;
  buyingPower: number;
  focusToken?: number;
}) {
  const form = useFormContext<OrderFormValues>();
  const { summary } = preview;
  const side = form.watch('side');
  const orderType = form.watch('orderType');
  const percent = form.watch('percent');
  const currency = form.watch('currency');
  const pair = form.watch('pair');

  useEffect(() => {
    if (!focusToken) return;
    const input = document.getElementById('amount');
    if (input instanceof HTMLInputElement) {
      window.setTimeout(() => {
        input.focus();
        input.select();
      }, 180);
    }
  }, [focusToken]);

  const quoteAsset = market?.quote_asset ?? summary?.currency ?? 'USDT';
  const baseAsset = market?.base_asset ?? 'BTC';
  const displayCurrency = summary?.currency ?? quoteAsset;
  const power = summary?.buying_power ?? buyingPower;
  // The live tick first: the preview is re-fetched as the market moves, but
  // between ticks and re-fetches the header must not lag the market.
  const livePrice = useLivePrice(market?.symbol ?? pair ?? '', Number.NaN);
  const displayPrice = Number.isFinite(livePrice)
    ? livePrice
    : (summary?.market_price ?? summary?.price ?? market?.price ?? null);
  const sparkline =
    market?.sparkline?.length && market.sparkline.length > 1
      ? market.sparkline
      : [40, 42, 38, 45, 48, 46, 52, 55, 58, 62, 65];

  const marketItems = useMemo(
    () =>
      markets.map((item) => ({
        value: item.symbol,
        label: item.display_symbol || item.symbol,
      })),
    [markets],
  );

  const currencyItems = [
    { value: quoteAsset, label: quoteAsset },
    { value: baseAsset, label: baseAsset },
  ];

  function applyPercent(value: number) {
    form.setValue('percent', value);
    const quoteNotional = (power * value) / 100;
    const useQuote = currency.toUpperCase() === quoteAsset.toUpperCase();
    const nextAmount =
      useQuote || !displayPrice || displayPrice <= 0
        ? quoteNotional
        : quoteNotional / displayPrice;
    form.setValue('amount', nextAmount.toFixed(useQuote ? 2 : 6), {
      shouldValidate: true,
    });
  }

  const marketMatchesProvider =
    !market || !providerId || market.provider_id === providerId;
  const canTrade = Boolean(
    providerId && market?.is_tradable !== false && marketMatchesProvider,
  );

  return {
    form,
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
  };
}
