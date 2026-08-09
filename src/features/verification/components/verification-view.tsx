'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { VerificationProgressCard } from '@/features/verification/components/verification-progress-card';
import { VerificationRejectionCard } from '@/features/verification/components/verification-rejection-card';
import { VerificationStatusCard } from '@/features/verification/components/verification-status-card';
import { VerificationStepCard } from '@/features/verification/components/verification-step-card';
import { VerificationStepSheet } from '@/features/verification/components/verification-step-sheet';
import { VerificationUpdateDocsCard } from '@/features/verification/components/verification-update-docs-card';
import { useVerificationView } from '@/features/verification/hooks/use-verification-view';
import type { UserVerification } from '@/features/verification/types';
import { PageHeader } from '@/shared/components/page-header';
import { useCurrentUser } from '@/shared/providers/user-provider';
import { cn } from '@/lib/utils';

export function VerificationView({ data }: { data: UserVerification }) {
  const t = useTranslations('Verification');
  const user = useCurrentUser();
  const {
    activeStep,
    sheetOpen,
    setSheetOpen,
    reviewedAt,
    submittedAt,
    progress,
    formatDocumentType,
    formatDate,
    stepStatusLabel,
    stepActionLabel,
    openStep,
    openFirstActionableStep,
  } = useVerificationView(data);

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Badge
            className={cn(
              'border-0',
              data.is_verified
                ? 'text-success bg-emerald-50 hover:bg-emerald-50 dark:bg-emerald-950/40'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300',
            )}
          >
            {data.status_label}
          </Badge>
        }
      />

      <VerificationStatusCard
        data={data}
        userName={user.name}
        reviewedAt={reviewedAt}
        submittedAt={submittedAt}
      />

      <VerificationProgressCard data={data} progress={progress} />

      {data.rejection_reason ? (
        <VerificationRejectionCard reason={data.rejection_reason} />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {data.steps.map((step) => (
          <VerificationStepCard
            key={step.key}
            step={step}
            documentLabel={formatDocumentType(step.document_type)}
            completedAt={formatDate(step.completed_at)}
            statusLabel={stepStatusLabel(step.status)}
            actionLabel={stepActionLabel(step.status)}
            onOpen={() => openStep(step)}
          />
        ))}
      </div>

      <VerificationUpdateDocsCard onResubmit={openFirstActionableStep} />

      <VerificationStepSheet
        step={activeStep}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}
