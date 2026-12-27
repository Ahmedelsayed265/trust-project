'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Newspaper } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AiNotice } from '@/features/ai-insights/components/ai-notice';
import {
  riskLevel,
  safeCitations,
  sentiment,
} from '@/features/ai-insights/lib/ai-display';
import type { AiPrediction, AiResult } from '@/features/ai-insights/types';
import { cn } from '@/lib/utils';

const RISK_TONE = {
  low: 'bg-success/10 text-success',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  high: 'bg-destructive/10 text-destructive',
  critical: 'bg-destructive/10 text-destructive',
} as const;

const UNAVAILABLE: AiResult<AiPrediction> = {
  ok: false,
  code: 'unavailable',
  requiredPlan: null,
};

/** News and risk read, run only when asked: it takes seconds and costs money. */
export function RiskInsightCard({ symbol }: { symbol: string }) {
  const t = useTranslations('AiInsights');
  const format = useFormatter();
  const [result, setResult] = useState<AiResult<AiPrediction> | null>(null);
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function analyse() {
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const response = await fetch(
        `/api/ai/insight/${encodeURIComponent(symbol)}`,
        { method: 'POST', signal: controller.signal },
      );
      const next = (await response.json()) as AiResult<AiPrediction>;
      if (!controller.signal.aborted) setResult(next);
    } catch {
      if (!controller.signal.aborted) setResult(UNAVAILABLE);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const prediction = result?.ok ? result.data : null;
  const risk = prediction?.external_risk.included
    ? prediction.external_risk
    : null;
  const level = riskLevel(risk?.risk_level);
  const mood = sentiment(risk?.sentiment);
  const citations = safeCitations(risk?.citations);
  const canRun = !result || result.ok || result.code !== 'plan_required';

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('riskTitle')}</CardTitle>
        <CardDescription>{t('riskDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4" aria-busy={loading}>
        {result && !result.ok ? <AiNotice failure={result} /> : null}

        {risk && prediction ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {level ? (
                <Badge className={cn('border-0', RISK_TONE[level])}>
                  {t(`riskLevel.${level}`)}
                </Badge>
              ) : null}
              {mood ? (
                <Badge variant="secondary">{t(`sentiment.${mood}`)}</Badge>
              ) : null}
            </div>
            {risk.summary ? (
              <p className="text-foreground text-sm leading-relaxed" dir="auto">
                {risk.summary}
              </p>
            ) : null}
            {risk.risk_factors?.length ? (
              <ul
                dir="auto"
                className="text-foreground list-disc space-y-1 ps-5 text-sm"
              >
                {risk.risk_factors.map((factor) => (
                  <li key={factor}>{factor}</li>
                ))}
              </ul>
            ) : null}
            {citations.length ? (
              <div>
                <p className="text-muted-foreground mb-1 text-xs">
                  {t('sources')}
                </p>
                <ul className="space-y-1 text-sm">
                  {citations.map((citation) => (
                    <li key={citation.url} className="min-w-0">
                      <a
                        href={citation.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="text-primary block truncate hover:underline"
                        dir="auto"
                      >
                        {citation.title}
                      </a>
                      <span className="text-muted-foreground text-xs" dir="ltr">
                        {citation.host}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="text-muted-foreground text-xs">
              {prediction.generated_at
                ? `${t('readAt')}: ${format.dateTime(
                    new Date(prediction.generated_at),
                    { dateStyle: 'short', timeStyle: 'short' },
                  )} · `
                : null}
              {t('riskDisclaimer')}
            </p>
          </div>
        ) : null}

        {canRun ? (
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => void analyse()}
            disabled={loading}
          >
            <Newspaper className="size-4" />
            {loading
              ? t('analysing')
              : prediction
                ? t('analyseAgain')
                : t('analyse')}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
