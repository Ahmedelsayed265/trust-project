'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { submitVerificationStepAction } from '@/features/verification/actions/submit-verification-step';
import { appendPayload } from '@/features/verification/lib/append-payload';
import {
  personalDetailsSchema,
  type PersonalDetailsValues,
} from '@/features/verification/schemas/verification-steps';

type UsePersonalDetailsFormOptions = {
  onSuccess: () => void;
};

export function usePersonalDetailsForm({
  onSuccess,
}: UsePersonalDetailsFormOptions) {
  const t = useTranslations('Verification');
  const [pending, startTransition] = useTransition();
  const form = useForm<PersonalDetailsValues>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: {
      legal_first_name: '',
      legal_last_name: '',
      date_of_birth: '',
      nationality: '',
    },
  });

  function onSubmit(values: PersonalDetailsValues) {
    startTransition(async () => {
      const formData = new FormData();
      appendPayload(formData, {
        legal_first_name: values.legal_first_name,
        legal_last_name: values.legal_last_name,
        date_of_birth: values.date_of_birth,
        nationality: values.nationality.toUpperCase(),
      });

      const result = await submitVerificationStepAction(
        'personal_details',
        formData,
      );

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(t('toastPersonal'));
      onSuccess();
    });
  }

  return {
    form,
    pending,
    onSubmit,
  };
}
