import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AiNotice } from '@/features/ai-insights/components/ai-notice';
import { DecisionBadge } from '@/features/ai-insights/components/decision-badge';
import type { AiPrediction, AiResult } from '@/features/ai-insights/types';

/** Every tracked symbol's newest read, HOLD included: a quiet signals list
 *  should look like "nothing to do", not like a broken page. */
export async function LatestReads({
  result,
}: {
  result: AiResult<AiPrediction[]>;
}) {
  const t = await getTranslations('AiInsights');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('latestTitle')}</CardTitle>
      </CardHeader>
      <CardContent>
        {!result.ok ? (
          <AiNotice failure={result} />
        ) : result.data.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {t('error.no_prediction')}
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((prediction) => (
              <li key={prediction.id}>
                <Link
                  href={`/markets/${encodeURIComponent(prediction.symbol)}`}
                  className="border-border hover:bg-muted/50 flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors"
                >
                  <span className="min-w-0">
                    <span className="text-foreground block truncate text-sm font-semibold">
                      {prediction.display_symbol || prediction.symbol}
                    </span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {prediction.is_expired ? t('expired') : prediction.name}
                    </span>
                  </span>
                  <DecisionBadge signal={prediction.signal} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
