'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { submitContactAction } from '@/features/contact/actions/submit-contact';
import {
  contactSchema,
  type ContactFormValues,
} from '@/features/contact/schemas/contact';
import { useCurrentUser } from '@/shared/providers/user-provider';

export function useContactForm() {
  const t = useTranslations('Contact');
  const user = useCurrentUser();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      category: 'account',
      subject: '',
      message: '',
    },
  });

  function onSubmit(values: ContactFormValues) {
    setSuccessMessage(null);

    startTransition(async () => {
      const result = await submitContactAction(values);

      if (!result.ok) {
        if (result.errors) {
          for (const [field, messages] of Object.entries(result.errors)) {
            const message = messages?.[0];
            if (!message) continue;
            form.setError(field as keyof ContactFormValues, {
              type: 'server',
              message,
            });
          }
        }
        toast.error(result.message);
        return;
      }

      setSuccessMessage(result.data.message || t('toastSuccessFallback'));
      form.reset({
        name: user.name,
        email: user.email,
        category: 'account',
        subject: '',
        message: '',
      });
    });
  }

  return {
    form,
    pending,
    successMessage,
    onSubmit,
  };
}
