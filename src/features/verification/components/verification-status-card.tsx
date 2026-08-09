'use client';

import { useTranslations } from 'next-intl';
import { BadgeCheck, Clock3 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { UserVerification } from '@/features/verification/types';
import { cn } from '@/lib/utils';

type VerificationStatusCardProps = {
  data: UserVerification;
  userName: string;
  reviewedAt: string | null;
  submittedAt: string | null;
};

export function VerificationStatusCard({
  data,
  userName,
  reviewedAt,
  submittedAt,
}: VerificationStatusCardProps) {
  const t = useTranslations('Verification');

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex size-12 shrink-0 items-center justify-center rounded-2xl',
              data.is_verified
                ? 'text-success bg-emerald-50 dark:bg-emerald-950/40'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
            )}
          >
            {data.is_verified ? (
              <BadgeCheck className="size-6" />
            ) : (
              <Clock3 className="size-6" />
            )}
          </div>
          <div>
            <p className="text-muted-foreground text-sm">{t('kycStatus')}</p>
            <p className="text-foreground mt-1 text-2xl font-bold tracking-tight">
              {data.status_label}
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              {userName}
              {reviewedAt
                ? ` · ${t('reviewed', { date: reviewedAt })}`
                : submittedAt
                  ? ` · ${t('submitted', { date: submittedAt })}`
                  : null}
            </p>
          </div>
        </div>
        <div className="border-border bg-muted/40 rounded-xl border px-3 py-2 text-sm">
          <p className="text-muted-foreground">{t('reviewLevel')}</p>
          <p className="text-foreground mt-0.5 font-semibold">
            {data.level_label}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
