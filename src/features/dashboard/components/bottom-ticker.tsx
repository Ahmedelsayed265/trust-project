'use client';

import type { MarketTickerItem } from '@/features/markets/types';
import { formatMoney, formatPct } from '@/shared/trading';
import { LiveValue, useLiveQuotes } from '@/shared/realtime';

function TickerItems({ items }: { items: MarketTickerItem[] }) {
  const live = useLiveQuotes(items);

  return (
    <>
      {live.map((item) => (
        <div
          key={item.symbol}
          className="flex shrink-0 items-center gap-2 px-6 text-sm"
        >
          <span className="text-foreground font-semibold">
            {item.display_symbol || item.symbol}
          </span>
          <LiveValue
            tick={item.tick}
            direction={item.direction}
            className="text-muted-foreground px-0.5 tabular-nums"
          >
            {formatMoney(item.price)}
          </LiveValue>
          <span
            className={
              item.is_positive
                ? 'text-success font-semibold'
                : 'text-destructive font-semibold'
            }
          >
            {formatPct(item.change_24h_pct ?? 0)}
          </span>
        </div>
      ))}
    </>
  );
}

export function BottomTicker({ items }: { items: MarketTickerItem[] }) {
  if (items.length === 0) return null;

  return (
    <div
      dir="ltr"
      className="border-border bg-card shrink-0 overflow-hidden border-t py-4.5"
    >
      <div className="animate-ticker flex w-max">
        <TickerItems items={items} />
        <TickerItems items={items} />
      </div>
    </div>
  );
}
