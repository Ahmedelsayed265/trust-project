'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { registerAction } from '@/features/auth/actions/register';
import { startEmailVerificationAction } from '@/features/auth/actions/send-verification-code';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/auth';

export function useRegisterForm() {
  const t = useTranslations('AuthRegister');
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      password_confirmation: '',
      terms: false,
    },
  });

  function onSubmit(values: RegisterFormValues) {
    startTransition(async () => {
      const result = await registerAction(values);

      if (!result.ok) {
        if (result.errors) {
          for (const [field, messages] of Object.entries(result.errors)) {
            form.setError(field as keyof RegisterFormValues, {
              type: 'server',
              message: messages[0],
            });
          }
        }
        toast.error(result.message);
        return;
      }

      const started = await startEmailVerificationAction({
        email: result.data.email,
        token: result.data.token,
        remember: true,
      });

      if (!started.ok) {
        toast.error(started.message);
        return;
      }

      toast.success(t('toastCreated'));
      router.push('/verify-email');
    });
  }

  return {
    form,
    pending,
    onSubmit,
  };
}
