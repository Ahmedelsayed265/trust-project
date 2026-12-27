'use client';

import { cn } from '@/lib/utils';
import { formatPct, formatPrice } from '@/shared/trading';
import { LiveValue } from '@/shared/realtime/live-value';
import { useLiveQuote } from '@/shared/realtime/use-live-quote';

type Base = {
  symbol: string;
  price: number;
  change_24h_pct?: number | null;
  is_positive?: boolean;
};

/**
 * Drop-in live price for server components.
 *
 * A server component cannot subscribe to the socket, and cannot pass a
 * formatter function to a client one — so the formatting lives here and the
 * server component passes plain data.
 */
export function LivePrice({
  symbol,
  price,
  currency,
  className,
}: {
  symbol: string;
  price: number;
  currency?: string;
  className?: string;
}) {
  const live = useLiveQuote<Base>({ symbol, price });

  return (
    <LiveValue
      tick={live.tick}
      direction={live.direction}
      className={cn('tabular-nums', className)}
    >
      {formatPrice(live.price, currency)}
    </LiveValue>
  );
}

/** The 24h change, recoloured as it crosses zero. */
export function LiveChangePct({
  symbol,
  price,
  changePct,
  className,
  positiveClassName = 'text-success',
  negativeClassName = 'text-destructive',
}: {
  symbol: string;
  price: number;
  changePct: number | null;
  className?: string;
  positiveClassName?: string;
  negativeClassName?: string;
}) {
  const live = useLiveQuote<Base>({ symbol, price, change_24h_pct: changePct });
  const pct = live.change_24h_pct ?? 0;

  return (
    <span
      // "+1.50%" must not become "1.50%+" in Arabic.
      dir="ltr"
      className={cn(
        'inline-block tabular-nums',
        pct >= 0 ? positiveClassName : negativeClassName,
        className,
      )}
    >
      {formatPct(pct)}
    </span>
  );
}
