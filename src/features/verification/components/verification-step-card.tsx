'use client';

import { useTranslations } from 'next-intl';
import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VerificationStepIcon } from '@/features/verification/lib/verification-icons';
import {
  isVerificationStepKey,
  type VerificationStep,
} from '@/features/verification/types';
import { cn } from '@/lib/utils';

type VerificationStepCardProps = {
  step: VerificationStep;
  documentLabel: string | null;
  completedAt: string | null;
  statusLabel: string;
  actionLabel: string;
  onOpen: () => void;
};

export function VerificationStepCard({
  step,
  documentLabel,
  completedAt,
  statusLabel,
  actionLabel,
  onOpen,
}: VerificationStepCardProps) {
  const t = useTranslations('Verification');
  const complete = step.status === 'complete';
  const rejected = step.status === 'rejected';
  const canSubmit = isVerificationStepKey(step.key);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl',
            complete
              ? 'text-success bg-emerald-50 dark:bg-emerald-950/40'
              : rejected
                ? 'bg-destructive/10 text-destructive'
                : 'bg-muted text-muted-foreground',
          )}
        >
          <VerificationStepIcon name={step.icon} className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">{step.title}</CardTitle>
            {complete ? (
              <CheckCircle2 className="text-success size-4" />
            ) : (
              <Badge
                variant="secondary"
                className="rounded-md px-1.5 py-0 text-[10px] font-medium"
              >
                {statusLabel}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
            {step.description}
          </p>
          {documentLabel ? (
            <p className="text-foreground mt-2 text-xs font-medium">
              {t('documentLabel', { type: documentLabel })}
            </p>
          ) : null}
          {step.rejection_reason ? (
            <p className="text-destructive mt-2 text-xs leading-relaxed">
              {step.rejection_reason}
            </p>
          ) : null}
          {completedAt ? (
            <p className="text-muted-foreground mt-2 text-xs">
              {t('completed', { date: completedAt })}
            </p>
          ) : null}
        </div>
      </CardHeader>
      {canSubmit ? (
        <CardContent className="mt-auto pt-0">
          <Button
            type="button"
            variant={complete ? 'outline' : 'default'}
            className="w-full rounded-xl"
            onClick={onOpen}
          >
            {actionLabel}
          </Button>
        </CardContent>
      ) : null}
    </Card>
  );
}
