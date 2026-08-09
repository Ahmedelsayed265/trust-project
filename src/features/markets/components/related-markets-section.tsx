'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { marketIconBg } from '@/features/markets/lib/market-display';
import type { MarketSymbol } from '@/features/markets/types';
import { cn } from '@/lib/utils';
import { formatMoney, formatPct } from '@/shared/trading';

type RelatedMarketsSectionProps = {
  items: MarketSymbol[];
};

export function RelatedMarketsSection({ items }: RelatedMarketsSectionProps) {
  const t = useTranslations('Markets');

  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-foreground text-sm font-semibold">
        {t('relatedMarkets')}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <RelatedMarketCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

function RelatedMarketCard({ item }: { item: MarketSymbol }) {
  return (
    <Link
      href={`/markets/${encodeURIComponent(item.symbol)}`}
      className="block"
    >
      <Card className="bg-card hover:bg-card hover:border-primary/40 transition-colors">
        <CardContent className="space-y-2 pt-4">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'flex size-8 items-center justify-center rounded-full text-xs font-bold',
                marketIconBg(item.asset_class),
              )}
            >
              {item.icon_label || item.display_symbol.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="text-foreground truncate text-sm font-semibold">
                {item.display_symbol || item.symbol}
              </p>
              <p className="text-muted-foreground truncate text-xs">
                {item.name}
              </p>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-foreground text-sm font-semibold">
              {formatMoney(item.price)}
            </span>
            <span
              className={cn(
                'text-xs font-semibold',
                item.is_positive ? 'text-success' : 'text-destructive',
              )}
            >
              {formatPct(item.change_24h_pct)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
