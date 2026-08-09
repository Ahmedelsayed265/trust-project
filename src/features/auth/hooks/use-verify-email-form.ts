'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState, useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { toast } from 'sonner';
import { sendVerificationCodeAction } from '@/features/auth/actions/send-verification-code';
import {
  cancelEmailVerificationAction,
  verifyEmailAction,
} from '@/features/auth/actions/verify-email';
import {
  cancelPasswordResetAction,
  resendPasswordResetCodeAction,
  verifyResetCodeAction,
} from '@/features/auth/actions/forgot-password';

const RESEND_SECONDS = 3 * 60;

export function formatResendTimer(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function useVerifyEmailForm(purpose: 'signup' | 'reset') {
  const t = useTranslations('AuthVerifyEmail');
  const router = useRouter();
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [pending, startTransition] = useTransition();
  const [resending, startResend] = useTransition();
  const isReset = purpose === 'reset';

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [secondsLeft]);

  function onVerify(nextCode = code) {
    if (nextCode.length !== 6) {
      toast.error(t('errorEnterCode'));
      return;
    }

    startTransition(async () => {
      const result = isReset
        ? await verifyResetCodeAction({ code: nextCode })
        : await verifyEmailAction({ code: nextCode });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(isReset ? t('toastCodeVerified') : t('toastEmailVerified'));
      router.push(result.data.next);
      router.refresh();
    });
  }

  function onResend() {
    if (secondsLeft > 0 || resending) return;

    startResend(async () => {
      const result = isReset
        ? await resendPasswordResetCodeAction()
        : await sendVerificationCodeAction();

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setCode('');
      setSecondsLeft(RESEND_SECONDS);
      toast.success(t('toastResent'));
    });
  }

  function onBack() {
    startTransition(async () => {
      if (isReset) {
        await cancelPasswordResetAction();
        router.push('/forgot-password');
      } else {
        await cancelEmailVerificationAction();
        router.push('/login');
      }
      router.refresh();
    });
  }

  return {
    code,
    setCode,
    secondsLeft,
    pending,
    resending,
    isReset,
    onVerify,
    onResend,
    onBack,
  };
}
