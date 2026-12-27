'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  formatCompactMoney,
  isWatchlisted,
} from '@/features/markets/lib/market-display';
import type { MarketSymbolDetail } from '@/features/markets/types';
import { toggleWatchlistAction } from '@/features/watchlist/actions/watchlist';
import { formatPrice } from '@/shared/trading';
import { useLiveQuote } from '@/shared/realtime';

export function useMarketDetail(initialData: MarketSymbolDetail) {
  const t = useTranslations('Markets');
  const [watching, setWatching] = useState(
    isWatchlisted(initialData.is_watchlisted),
  );
  const [, startToggle] = useTransition();
  // The page was rendered from the API; ticks move the price, the change and
  // the session range on top of it.
  const data = useLiveQuote(initialData);

  function assetClassLabel(assetClass: string) {
    if (
      assetClass === 'crypto' ||
      assetClass === 'stocks' ||
      assetClass === 'metals' ||
      assetClass === 'forex' ||
      assetClass === 'indices'
    ) {
      return t(`assetClass.${assetClass}`);
    }
    return assetClass;
  }

  function onToggleWatchlist() {
    const previous = watching;
    setWatching(!previous);

    startToggle(async () => {
      const result = await toggleWatchlistAction(initialData.symbol);
      if (!result.ok) {
        setWatching(previous);
        toast.error(result.message);
        return;
      }

      const next = result.data.watching ?? result.data.in_watchlist;
      if (typeof next === 'boolean') setWatching(next);
    });
  }

  const stats = [
    // An unknown high is a dash, not "$0.00" — zero is a price.
    {
      label: t('high24h'),
      value: data.high_24h != null ? formatPrice(data.high_24h) : '—',
    },
    {
      label: t('low24h'),
      value: data.low_24h != null ? formatPrice(data.low_24h) : '—',
    },
    {
      label: t('volume24h'),
      value:
        initialData.quote_volume_24h != null
          ? formatCompactMoney(initialData.quote_volume_24h)
          : '—',
    },
    {
      label: t('marketCap'),
      value:
        initialData.market_cap != null
          ? formatCompactMoney(initialData.market_cap)
          : '—',
    },
  ];

  return {
    data,
    watching,
    onToggleWatchlist,
    assetClassLabel,
    stats,
  };
}
