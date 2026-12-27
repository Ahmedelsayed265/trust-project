'use client';

import { cn } from '@/lib/utils';
import type { LiveQuote } from '@/shared/realtime/quote-store';

/**
 * Wraps a price so it flashes green or red when it ticks.
 *
 * Keyed on the tick counter: React remounts the span on every tick, which is
 * what restarts the CSS animation when two ticks in a row go the same way.
 */
export function LiveValue({
  tick,
  direction,
  className,
  children,
}: {
  tick: number;
  direction: LiveQuote['direction'];
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      key={tick}
      // A price is laid out left to right in every locale; in an RTL
      // paragraph the bidi algorithm would otherwise move "$" and signs.
      dir="ltr"
      className={cn(
        tick > 0 && direction === 'up' && 'animate-tick-up',
        tick > 0 && direction === 'down' && 'animate-tick-down',
        className,
      )}
    >
      {children}
    </span>
  );
}
