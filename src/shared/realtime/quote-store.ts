/**
 * Live prices, outside React.
 *
 * A frame arrives every couple of seconds carrying only the symbols that
 * moved. Keeping them in React state at the provider would re-render every
 * price on the page for every frame; here each row subscribes to its own
 * symbol and only the rows whose price changed render again.
 */

export type LiveQuote = {
  symbol: string;
  price: number;
  change_24h: number | null;
  change_24h_pct: number | null;
  high_24h: number | null;
  low_24h: number | null;
  volume_24h: number | null;
  quoted_at: string | null;
  /** Which way the last tick moved — drives the green/red flash. */
  direction: 'up' | 'down' | null;
  /** Increments per tick, so a component can restart its flash animation. */
  tick: number;
};

export type QuotesFrame = {
  quotes: Array<Omit<LiveQuote, 'direction' | 'tick'>>;
  at?: string;
};

type Listener = () => void;

/** `BTC/USDT`, `btcusdt` and `BTCUSDT` are one market. */
export function quoteKey(symbol: string) {
  return symbol.replace('/', '').toUpperCase();
}

class QuoteStore {
  private quotes = new Map<string, LiveQuote>();
  private bySymbol = new Map<string, Set<Listener>>();
  private any = new Set<Listener>();
  private lastFrameAt: string | null = null;
  private frames = 0;

  get(symbol: string): LiveQuote | undefined {
    return this.quotes.get(quoteKey(symbol));
  }

  apply(frame: QuotesFrame) {
    // After a reconnect an older frame can arrive behind a newer one; an
    // old price must never overwrite a new one.
    if (frame.at && this.lastFrameAt && frame.at < this.lastFrameAt) return;
    if (frame.at) this.lastFrameAt = frame.at;

    const changed: string[] = [];

    for (const raw of frame.quotes ?? []) {
      if (!raw?.symbol || typeof raw.price !== 'number') continue;

      const key = quoteKey(raw.symbol);
      const previous = this.quotes.get(key);
      const direction =
        previous && raw.price !== previous.price
          ? raw.price > previous.price
            ? 'up'
            : 'down'
          : (previous?.direction ?? null);

      this.quotes.set(key, {
        ...raw,
        symbol: key,
        direction,
        tick: (previous?.tick ?? 0) + 1,
      });
      changed.push(key);
    }

    for (const key of changed) {
      this.bySymbol.get(key)?.forEach((listener) => listener());
    }
    if (changed.length > 0) {
      this.frames += 1;
      this.any.forEach((listener) => listener());
    }
  }

  subscribe(symbol: string, listener: Listener) {
    const key = quoteKey(symbol);
    let set = this.bySymbol.get(key);
    if (!set) {
      set = new Set();
      this.bySymbol.set(key, set);
    }
    set.add(listener);

    return () => {
      set.delete(listener);
    };
  }

  subscribeAll(listener: Listener) {
    this.any.add(listener);

    return () => {
      this.any.delete(listener);
    };
  }

  /** Changes whenever any quote does — the snapshot key for list hooks. */
  version() {
    return this.frames;
  }
}

export const quoteStore = new QuoteStore();
