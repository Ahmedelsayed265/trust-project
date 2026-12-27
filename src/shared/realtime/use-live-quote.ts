'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { quoteStore, type LiveQuote } from '@/shared/realtime/quote-store';

/** The price fields a live tick can update on anything that carries them. */
type PriceFields = {
  symbol: string;
  price: number;
  change_24h?: number | null;
  change_24h_pct?: number | null;
  is_positive?: boolean;
  high_24h?: number | null;
  low_24h?: number | null;
  volume_24h?: number | null;
  quoted_at?: string | null;
};

export type WithLive<T> = T & {
  direction: LiveQuote['direction'];
  tick: number;
  isLive: boolean;
};

/**
 * Overlay the newest tick onto data that was rendered from the API.
 *
 * The API stays the source of the first paint and of every field the socket
 * does not carry; a tick only replaces the price fields, and only the ones it
 * actually reports — a null high from a venue does not erase a known one.
 */
export function mergeLive<T extends PriceFields>(
  base: T,
  live: LiveQuote | undefined,
): WithLive<T> {
  if (!live)
    return { ...base, direction: null, tick: 0, isLive: false } as WithLive<T>;

  const pct = live.change_24h_pct ?? base.change_24h_pct ?? null;

  // Cast: a tick can only narrow a field the base already has, but TS cannot
  // see that `number | null` from the socket fits each caller's own shape.
  return {
    ...base,
    price: live.price,
    change_24h: live.change_24h ?? base.change_24h ?? null,
    change_24h_pct: pct,
    is_positive: pct == null ? base.is_positive : pct >= 0,
    high_24h: live.high_24h ?? base.high_24h ?? null,
    low_24h: live.low_24h ?? base.low_24h ?? null,
    volume_24h: live.volume_24h ?? base.volume_24h ?? null,
    quoted_at: live.quoted_at ?? base.quoted_at ?? null,
    direction: live.direction,
    tick: live.tick,
    isLive: true,
  } as WithLive<T>;
}

/** One symbol. Re-renders only when that symbol ticks. */
export function useLiveQuote<T extends PriceFields>(base: T): WithLive<T> {
  const symbol = base.symbol;
  const subscribe = useCallback(
    (cb: () => void) => quoteStore.subscribe(symbol, cb),
    [symbol],
  );
  const live = useSyncExternalStore(
    subscribe,
    () => quoteStore.get(symbol),
    () => undefined,
  );

  return mergeLive(base, live);
}

/** Just the live price for a symbol, or the fallback until one arrives. */
export function useLivePrice(symbol: string, fallback: number): number {
  const subscribe = useCallback(
    (cb: () => void) => quoteStore.subscribe(symbol, cb),
    [symbol],
  );
  const live = useSyncExternalStore(
    subscribe,
    () => quoteStore.get(symbol),
    () => undefined,
  );

  return live?.price ?? fallback;
}

/** A whole list. Re-renders once per frame, however many rows moved. */
export function useLiveQuotes<T extends PriceFields>(
  items: T[],
): WithLive<T>[] {
  useSyncExternalStore(
    (cb) => quoteStore.subscribeAll(cb),
    () => quoteStore.version(),
    () => 0,
  );

  return items.map((item) => mergeLive(item, quoteStore.get(item.symbol)));
}
