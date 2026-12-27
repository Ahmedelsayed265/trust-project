'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SignalCard } from '@/features/ai-signals/components/signal-card';
import type { Signal } from '@/features/ai-signals/types';
import { cn } from '@/lib/utils';

export function SignalsList({
  items,
  loading = false,
  onShowAll,
}: {
  items: Signal[];
  loading?: boolean;
  /** Given while only active signals are shown, which may well be none. */
  onShowAll?: () => void;
}) {
  const t = useTranslations('AiSignals');

  if (items.length === 0) {
    return (
      <Card aria-busy={loading} className={cn(loading && 'opacity-50')}>
        <CardContent className="py-10 text-center">
          <p className="text-foreground text-sm font-medium">
            {onShowAll ? t('emptyActive') : t('empty')}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">{t('emptyHint')}</p>
          {onShowAll ? (
            <Button
              variant="outline"
              className="mt-4 rounded-xl"
              onClick={onShowAll}
            >
              {t('showAll')}
            </Button>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      aria-busy={loading}
      className={cn(
        'grid gap-4 transition-opacity md:grid-cols-2',
        loading && 'opacity-50',
      )}
    >
      {items.map((signal) => (
        <SignalCard key={signal.id} signal={signal} />
      ))}
    </div>
  );
}
