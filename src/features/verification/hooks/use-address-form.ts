'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { submitVerificationStepAction } from '@/features/verification/actions/submit-verification-step';
import { appendPayload } from '@/features/verification/lib/append-payload';
import {
  addressSchema,
  type AddressValues,
} from '@/features/verification/schemas/verification-steps';

type UseAddressFormOptions = {
  onSuccess: () => void;
};

export function useAddressForm({ onSuccess }: UseAddressFormOptions) {
  const t = useTranslations('Verification');
  const [pending, startTransition] = useTransition();
  const addressTypes = [
    { value: 'utility_bill' as const, label: t('docUtilityBill') },
    { value: 'bank_statement' as const, label: t('docBankStatement') },
  ];
  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      document_type: 'utility_bill',
      address_line: '',
      city: '',
      country: '',
      postal_code: '',
    },
  });

  function onSubmit(values: AddressValues) {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('document_type', values.document_type);
      formData.append('document_front', values.document_front);
      appendPayload(formData, {
        address_line: values.address_line,
        city: values.city,
        country: values.country.toUpperCase(),
        ...(values.postal_code ? { postal_code: values.postal_code } : {}),
      });

      const result = await submitVerificationStepAction('address', formData);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(t('toastAddress'));
      onSuccess();
    });
  }

  return {
    form,
    pending,
    addressTypes,
    onSubmit,
  };
}
