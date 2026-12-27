'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowLeftRight, MessageCircle, Sparkles, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { marketIconBg } from '@/features/markets/lib/market-display';
import type { MarketSymbolDetail } from '@/features/markets/types';
import { cn } from '@/lib/utils';
import { Sparkline } from '@/shared/components/sparkline';
import { formatPct, formatPrice, formatPriceChange } from '@/shared/trading';
import { LiveValue, type WithLive } from '@/shared/realtime';

type MarketDetailHeroProps = {
  data: WithLive<MarketSymbolDetail>;
  watching: boolean;
  assetClassLabel: string;
  stats: { label: string; value: string }[];
  onToggleWatchlist: () => void;
};

export function MarketDetailHero({
  data,
  watching,
  assetClassLabel,
  stats,
  onToggleWatchlist,
}: MarketDetailHeroProps) {
  const t = useTranslations('Markets');

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              'flex size-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold',
              marketIconBg(data.asset_class),
            )}
          >
            {data.icon_label || data.display_symbol.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">
                {data.display_symbol || data.symbol}
              </CardTitle>
              <Badge variant="secondary" className="border-0">
                {assetClassLabel}
              </Badge>
            </div>
            <p className="text-muted-foreground text-xs">
              {data.provider_id} · {data.base_asset}/{data.quote_asset}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleWatchlist}
          className={cn(
            'rounded-lg p-2 transition-colors',
            watching
              ? 'text-primary'
              : 'text-muted-foreground hover:text-primary',
          )}
          aria-label={t('toggleWatchlist')}
        >
          <Star className="size-5" fill={watching ? 'currentColor' : 'none'} />
        </button>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-foreground text-3xl font-bold tracking-tight">
              <LiveValue
                tick={data.tick}
                direction={data.direction}
                className="px-1 tabular-nums"
              >
                <span dir="ltr">{formatPrice(data.price)}</span>
              </LiveValue>
            </p>
            <p
              className={cn(
                'mt-1 text-sm font-semibold',
                data.is_positive ? 'text-success' : 'text-destructive',
              )}
            >
              <span dir="ltr" className="tabular-nums">
                {formatPct(data.change_24h_pct ?? 0)} ·{' '}
                {formatPriceChange(Math.abs(data.change_24h ?? 0))}
              </span>
            </p>
          </div>
          {data.sparkline.length > 0 ? (
            <Sparkline
              data={data.sparkline}
              positive={data.is_positive}
              className="h-14 w-40"
              fill
              strokeWidth={2}
            />
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="border-border rounded-xl border px-3 py-2.5"
            >
              <p className="text-muted-foreground text-xs">{stat.label}</p>
              <p className="text-foreground mt-1 text-sm font-semibold">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {data.is_tradable ? (
            <Button
              className="rounded-xl"
              nativeButton={false}
              render={
                <Link
                  href={`/trades?symbol=${encodeURIComponent(data.symbol)}`}
                />
              }
            >
              <ArrowLeftRight className="size-4" />
              {t('trade')}
            </Button>
          ) : null}
          <Button
            variant="outline"
            className="rounded-xl"
            nativeButton={false}
            render={
              <Link
                href={`/ai-signals?symbol=${encodeURIComponent(data.symbol)}`}
              />
            }
          >
            <Sparkles className="size-4" />
            {t('signalsCount', { count: data.active_signals })}
          </Button>
          <Button
            variant="outline"
            className="rounded-xl"
            nativeButton={false}
            render={
              <Link
                href={`/ai-chat?q=${encodeURIComponent(t('askAiQuery', { symbol: data.display_symbol || data.symbol }))}`}
              />
            }
          >
            <MessageCircle className="size-4" />
            {t('askAi')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
