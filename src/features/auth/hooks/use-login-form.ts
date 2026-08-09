'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { loginAction } from '@/features/auth/actions/login';
import { startEmailVerificationAction } from '@/features/auth/actions/send-verification-code';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/auth';

export type LoginStep = 'credentials' | 'two-factor';

export function useLoginForm() {
  const t = useTranslations('AuthLogin');
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [step, setStep] = useState<LoginStep>('credentials');
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: false,
    },
  });

  async function completeLogin(
    values: LoginFormValues,
    code?: string,
  ): Promise<boolean> {
    const result = await loginAction({
      ...values,
      two_factor_code: code,
    });

    if (!result.ok) {
      if (result.twoFactorRequired === true) {
        if (values.email !== result.email) {
          form.setValue('email', result.email);
        }
        setStep('two-factor');
        setTwoFactorCode('');
        return false;
      }

      if (result.errors) {
        for (const [field, messages] of Object.entries(result.errors)) {
          form.setError(field as keyof LoginFormValues, {
            type: 'server',
            message: messages[0],
          });
        }
      }
      toast.error(result.message);
      return false;
    }

    if (!result.data.email_verified) {
      const started = await startEmailVerificationAction({
        email: result.data.email,
        token: result.data.token,
        remember: values.remember,
      });

      if (!started.ok) {
        toast.error(started.message);
        return false;
      }

      toast.message(t('toastVerifyEmail'));
      router.push('/verify-email');
      return true;
    }

    router.push('/');
    router.refresh();
    return true;
  }

  function submitCredentials(values: LoginFormValues) {
    startTransition(async () => {
      await completeLogin(values);
    });
  }

  function submitTwoFactor(nextCode = twoFactorCode) {
    if (nextCode.length !== 6) {
      toast.error(t('errorEnterTwoFactorCode'));
      return;
    }

    startTransition(async () => {
      const values = form.getValues();
      const ok = await completeLogin(values, nextCode);
      if (!ok) setTwoFactorCode('');
    });
  }

  function backToCredentials() {
    setStep('credentials');
    setTwoFactorCode('');
  }

  return {
    form,
    pending,
    step,
    twoFactorCode,
    setTwoFactorCode,
    submitCredentials,
    submitTwoFactor,
    backToCredentials,
  };
}
