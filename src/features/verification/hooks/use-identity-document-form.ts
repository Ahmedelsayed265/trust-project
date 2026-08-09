'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { submitVerificationStepAction } from '@/features/verification/actions/submit-verification-step';
import {
  identityDocumentSchema,
  type IdentityDocumentValues,
} from '@/features/verification/schemas/verification-steps';

type UseIdentityDocumentFormOptions = {
  onSuccess: () => void;
};

export function useIdentityDocumentForm({
  onSuccess,
}: UseIdentityDocumentFormOptions) {
  const t = useTranslations('Verification');
  const [pending, startTransition] = useTransition();
  const identityTypes = [
    { value: 'passport' as const, label: t('docPassport') },
    { value: 'national_id' as const, label: t('docNationalId') },
    { value: 'driving_license' as const, label: t('docDrivingLicense') },
  ];
  const form = useForm<IdentityDocumentValues>({
    resolver: zodResolver(identityDocumentSchema),
    defaultValues: {
      document_type: 'passport',
      document_back: null,
    },
  });

  function onSubmit(values: IdentityDocumentValues) {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('document_type', values.document_type);
      formData.append('document_front', values.document_front);
      if (values.document_back) {
        formData.append('document_back', values.document_back);
      }

      const result = await submitVerificationStepAction(
        'identity_document',
        formData,
      );

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(t('toastIdentity'));
      onSuccess();
    });
  }

  return {
    form,
    pending,
    identityTypes,
    onSubmit,
  };
}
