'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  isVerificationStepKey,
  type UserVerification,
  type VerificationStep,
} from '@/features/verification/types';

export function useVerificationView(data: UserVerification) {
  const t = useTranslations('Verification');
  const locale = useLocale();
  const [activeStep, setActiveStep] = useState<VerificationStep | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  function formatDate(value: string | null) {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  }

  function formatDocumentType(value: string | null) {
    if (!value) return null;
    if (value === 'passport') return t('docPassport');
    if (value === 'national_id') return t('docNationalId');
    if (value === 'driving_license') return t('docDrivingLicense');
    if (value === 'utility_bill') return t('docUtilityBill');
    if (value === 'bank_statement') return t('docBankStatement');
    return value
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  function stepStatusLabel(status: string) {
    if (status === 'complete') return t('statusComplete');
    if (status === 'rejected') return t('statusRejected');
    if (status === 'in_review') return t('statusInReview');
    if (status === 'pending') return t('statusPending');
    return status.replaceAll('_', ' ');
  }

  function stepActionLabel(status: string) {
    if (status === 'rejected') return t('actionFix');
    if (status === 'complete') return t('actionUpdate');
    return t('actionSubmit');
  }

  const reviewedAt = formatDate(data.reviewed_at);
  const submittedAt = formatDate(data.submitted_at);
  const progress = Math.min(100, Math.max(0, data.progress));

  function openStep(step: VerificationStep) {
    if (!isVerificationStepKey(step.key)) return;
    setActiveStep(step);
    setSheetOpen(true);
  }

  function openFirstActionableStep() {
    const target =
      data.steps.find(
        (step) =>
          isVerificationStepKey(step.key) &&
          (step.status === 'rejected' ||
            step.status === 'pending' ||
            step.status !== 'complete'),
      ) ?? data.steps.find((step) => isVerificationStepKey(step.key));

    if (target) openStep(target);
  }

  return {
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
  };
}
