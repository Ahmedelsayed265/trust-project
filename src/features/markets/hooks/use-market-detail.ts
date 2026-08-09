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
import { formatMoney } from '@/shared/trading';

export function useMarketDetail(initialData: MarketSymbolDetail) {
  const t = useTranslations('Markets');
  const [watching, setWatching] = useState(
    isWatchlisted(initialData.is_watchlisted),
  );
  const [, startToggle] = useTransition();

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
    { label: t('high24h'), value: formatMoney(initialData.high_24h ?? 0) },
    { label: t('low24h'), value: formatMoney(initialData.low_24h ?? 0) },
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
    watching,
    onToggleWatchlist,
    assetClassLabel,
    stats,
  };
}
