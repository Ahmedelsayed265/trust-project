'use client';

import { useTranslations } from 'next-intl';
import { Controller, useFormContext } from 'react-hook-form';
import { CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sparkline } from '@/shared/components/sparkline';
import type { OrderFormValues } from '@/features/trades/schemas/order';
import type { MarketSymbol } from '@/features/markets/types';
import { formatMoney } from '@/shared/trading';
import { LiveChangePct, LivePrice } from '@/shared/realtime';

type OrderEntryHeaderProps = {
  markets: MarketSymbol[];
  market: MarketSymbol | null;
  marketItems: { value: string; label: string }[];
  displayPrice: number | null;
  displayCurrency: string;
  sparkline: number[];
  iconLabel: string;
  titleFallback: string;
  onSymbolChange: (symbol: string) => void;
};

export function OrderEntryHeader({
  markets,
  market,
  marketItems,
  displayPrice,
  displayCurrency,
  sparkline,
  iconLabel,
  titleFallback,
  onSymbolChange,
}: OrderEntryHeaderProps) {
  const t = useTranslations('Trades');
  const tValidation = useTranslations('Validation');
  const form = useFormContext<OrderFormValues>();

  return (
    <CardHeader className="border-b [.border-b]:pb-4">
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold">
            {iconLabel.slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            {markets.length > 0 ? (
              <Controller
                control={form.control}
                name="pair"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (!value) return;
                      field.onChange(value);
                      onSymbolChange(value);
                    }}
                    items={marketItems}
                  >
                    <SelectTrigger className="bg-background h-10 w-full min-w-0 rounded-[12px]! px-2.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start" alignItemWithTrigger={false}>
                      {markets.map((item) => (
                        <SelectItem key={item.symbol} value={item.symbol}>
                          {item.display_symbol || item.symbol}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            ) : (
              <CardTitle className="text-base">{titleFallback}</CardTitle>
            )}
            <p className="text-muted-foreground mt-1 text-xs">
              {market?.name ??
                (markets.length === 0
                  ? t('noTradableMarkets')
                  : tValidation('selectMarket'))}
            </p>
          </div>
        </div>
        <div className="text-end">
          <p className="text-foreground text-sm font-semibold">
            {displayPrice == null ? (
              '—'
            ) : market ? (
              <LivePrice
                symbol={market.symbol}
                price={displayPrice}
                currency={displayCurrency}
              />
            ) : (
              formatMoney(displayPrice, displayCurrency)
            )}
          </p>
          {market ? (
            <LiveChangePct
              symbol={market.symbol}
              price={market.price}
              changePct={market.change_24h_pct}
              className="text-xs font-semibold"
            />
          ) : null}
        </div>
      </div>
      <Sparkline
        data={sparkline}
        className="mt-2 h-8 w-full"
        fill
        strokeWidth={1.75}
      />
    </CardHeader>
  );
}
