'use client';

import { useTranslations } from 'next-intl';
import { Lock } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { planLabelKey } from '@/features/ai-insights/lib/ai-display';
import type { AiFailure } from '@/features/ai-insights/types';

export function UpgradeButton({ plan }: { plan: string | null }) {
  const t = useTranslations('AiInsights');
  const tSignals = useTranslations('AiSignals');
  const label = planLabelKey(plan);

  return (
    <Button
      variant="outline"
      className="rounded-xl"
      nativeButton={false}
      render={
        <Link href={plan ? `/profile/plans/${plan}` : '/profile/plans'} />
      }
    >
      <Lock className="size-3.5" />
      {label
        ? tSignals('unlockWithPlan', { plan: tSignals(label) })
        : t('upgrade')}
    </Button>
  );
}

export function AiNotice({ failure }: { failure: AiFailure }) {
  const t = useTranslations('AiInsights');

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-muted-foreground text-sm">
        {t(`error.${failure.code}`)}
      </p>
      {failure.code === 'plan_required' ? (
        <UpgradeButton plan={failure.requiredPlan} />
      ) : null}
    </div>
  );
}
