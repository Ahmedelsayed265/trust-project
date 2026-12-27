'use client';

import { useSyncExternalStore } from 'react';
import { quoteStore } from '@/shared/realtime/quote-store';

export type ValuedPosition = {
  symbol: string;
  side: string;
  qty: number;
  avg_entry_price: number;
  mark_price: number;
  market_value: number;
  unrealized_pnl: number;
  unrealized_pnl_pct: number;
  is_positive: boolean;
};

/**
 * Re-mark a position at a new price, with the same arithmetic the API uses:
 * value is quantity × mark, and P&L is the move from the average entry, in the
 * position's direction.
 */
export function revalue<T extends ValuedPosition>(
  position: T,
  mark: number,
): T {
  if (!(mark > 0)) return position;

  const direction = position.side?.toLowerCase() === 'short' ? -1 : 1;
  const pnl = (mark - position.avg_entry_price) * position.qty * direction;
  const pct =
    position.avg_entry_price > 0
      ? ((mark - position.avg_entry_price) / position.avg_entry_price) *
        100 *
        direction
      : 0;

  return {
    ...position,
    mark_price: mark,
    market_value: position.qty * mark,
    unrealized_pnl: pnl,
    unrealized_pnl_pct: pct,
    is_positive: pnl >= 0,
  };
}

/** Every position re-marked at its newest tick; re-renders once per frame. */
export function useLivePositions<T extends ValuedPosition>(
  positions: T[],
): T[] {
  useSyncExternalStore(
    (cb) => quoteStore.subscribeAll(cb),
    () => quoteStore.version(),
    () => 0,
  );

  return positions.map((p) => {
    const live = quoteStore.get(p.symbol);
    return live ? revalue(p, live.price) : p;
  });
}

/**
 * Equity moved by exactly what the positions moved since the API valued them.
 *
 * Cash does not tick; positions do. Rather than re-deriving equity from
 * balances the client does not fully know, take the API's figure and add the
 * difference between the live and the API valuation of the positions.
 */
export function liveEquityDelta<T extends ValuedPosition>(
  original: T[],
  live: T[],
): number {
  let delta = 0;
  for (let i = 0; i < original.length; i++) {
    delta += (live[i]?.market_value ?? 0) - (original[i]?.market_value ?? 0);
  }
  return delta;
}

type PortfolioFigures<Pos extends ValuedPosition> = {
  equity: number;
  day_pnl: number;
  day_pnl_pct: number;
  open_pnl: number;
  is_positive?: boolean;
  positions: Pos[];
};

/**
 * A portfolio whose position-driven figures follow the market.
 *
 * Cash does not tick, positions do, so equity, day P&L and open P&L each move
 * by exactly what the positions moved since the API valued them. Buying power
 * is cash and is left alone.
 */
export function useLivePortfolio<
  Pos extends ValuedPosition,
  P extends PortfolioFigures<Pos>,
>(portfolio: P | null): P | null {
  const positions = useLivePositions(portfolio?.positions ?? []);

  if (!portfolio) return null;

  const moved = liveEquityDelta(portfolio.positions, positions);
  if (moved === 0) return portfolio;

  const dayStart = portfolio.equity - portfolio.day_pnl;
  const dayPnl = portfolio.day_pnl + moved;

  return {
    ...portfolio,
    positions,
    equity: portfolio.equity + moved,
    day_pnl: dayPnl,
    day_pnl_pct:
      dayStart > 0 ? (dayPnl / dayStart) * 100 : portfolio.day_pnl_pct,
    open_pnl: portfolio.open_pnl + moved,
    is_positive: dayPnl >= 0,
  };
}
