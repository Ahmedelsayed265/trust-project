'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import type { UserVerification } from '@/features/verification/types';
import { cn } from '@/lib/utils';

type VerificationProgressCardProps = {
  data: UserVerification;
  progress: number;
};

export function VerificationProgressCard({
  data,
  progress,
}: VerificationProgressCardProps) {
  const t = useTranslations('Verification');

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground">{t('progress')}</p>
          <p className="text-foreground font-semibold">
            {t('stepsProgress', {
              approved: data.approved_steps,
              total: data.total_steps,
              percent: progress,
            })}
          </p>
        </div>
        <div className="bg-muted h-2 overflow-hidden rounded-full">
          <div
            className={cn(
              'h-full rounded-full transition-[width]',
              data.is_verified ? 'bg-emerald-500' : 'bg-primary',
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
