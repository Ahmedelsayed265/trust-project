'use client';

import { useCallback, useEffect, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAiPredictionAction } from '@/features/ai-insights/actions/get-ai';
import { AiNotice } from '@/features/ai-insights/components/ai-notice';
import { DecisionBadge } from '@/features/ai-insights/components/decision-badge';
import type { AiPrediction, AiResult } from '@/features/ai-insights/types';
import { cn } from '@/lib/utils';
import { useRealtime } from '@/shared/realtime';
import { formatPrice } from '@/shared/trading';

/** The AI's newest read on one symbol. Mount with `key={symbol}`. */
export function PredictionCard({ symbol }: { symbol: string }) {
  const t = useTranslations('AiInsights');
  const tCommon = useTranslations('Common');
  const format = useFormatter();
  const { signalsVersion } = useRealtime();
  const [result, setResult] = useState<AiResult<AiPrediction> | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      getAiPredictionAction(symbol).catch(
        () => ({ ok: false, code: 'unavailable', requiredPlan: null }) as const,
      ),
    [symbol],
  );

  // Reads what the server already computed; `signals.updated` says when a
  // call changed, so there is no polling here.
  useEffect(() => {
    let active = true;
    void load().then((next) => {
      if (!active) return;
      setResult(next);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [load, signalsVersion]);

  function refresh() {
    setLoading(true);
    void load().then((next) => {
      setResult(next);
      setLoading(false);
    });
  }

  const prediction = result?.ok ? result.data : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('predictionTitle')}</CardTitle>
        <CardAction>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-lg"
            onClick={refresh}
            disabled={loading}
            aria-label={t('refresh')}
          >
            <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {!result ? (
          <div className="space-y-3" aria-label={tCommon('loading')}>
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : !result.ok ? (
          <AiNotice failure={result} />
        ) : prediction ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <DecisionBadge
                signal={prediction.signal}
                className="h-7 px-3 text-sm font-semibold"
              />
              {prediction.is_expired ? (
                <span className="text-muted-foreground text-xs">
                  {t('expired')}
                </span>
              ) : null}
            </div>
            <p className="text-foreground text-sm">
              {prediction.signal === 'hold'
                ? t('holdExplain')
                : prediction.executable
                  ? t('passedChecks')
                  : t('blockedByChecks')}
            </p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {/* A HOLD's confidence reads like conviction about the market,
                  and it is not that, so it is shown for BUY and SELL only. */}
              {prediction.signal !== 'hold' ? (
                <div>
                  <dt className="text-muted-foreground text-xs">
                    {tCommon('confidence')}
                  </dt>
                  <dd className="font-semibold">{prediction.confidence}%</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-muted-foreground text-xs">
                  {t('horizon')}
                </dt>
                <dd className="font-semibold">
                  {t('minutes', { count: prediction.horizon_minutes })}
                </dd>
              </div>
              {prediction.reference_price != null ? (
                <div>
                  <dt className="text-muted-foreground text-xs">
                    {t('priceAtRead')}
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    <span dir="ltr">
                      {formatPrice(prediction.reference_price)}
                    </span>
                  </dd>
                </div>
              ) : null}
              {prediction.generated_at ? (
                <div>
                  <dt className="text-muted-foreground text-xs">
                    {t('readAt')}
                  </dt>
                  <dd className="font-semibold">
                    {format.dateTime(new Date(prediction.generated_at), {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </dd>
                </div>
              ) : null}
            </dl>
            <p className="text-muted-foreground text-xs">{t('disclaimer')}</p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
