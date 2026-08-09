'use client';

import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { SubmitButton } from '@/shared/components/submit-button';
import {
  formatResendTimer,
  useVerifyEmailForm,
} from '@/features/auth/hooks/use-verify-email-form';

export function VerifyEmailForm({
  email,
  purpose,
}: {
  email: string;
  purpose: 'signup' | 'reset';
}) {
  const t = useTranslations('AuthVerifyEmail');
  const tCommon = useTranslations('Common');
  const {
    code,
    setCode,
    secondsLeft,
    pending,
    resending,
    isReset,
    onVerify,
    onResend,
    onBack,
  } = useVerifyEmailForm(purpose);

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        disabled={pending}
        className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1.5 text-sm font-medium disabled:opacity-60"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" />
        {tCommon('back')}
      </button>

      <div className="mb-8 space-y-2">
        <h2 className="text-foreground text-2xl font-bold tracking-tight">
          {isReset ? t('titleReset') : t('titleSignup')}
        </h2>
        <p className="text-muted-foreground text-sm">
          {isReset ? t('subtitleReset') : t('subtitleSignup')}
        </p>
      </div>

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          onVerify();
        }}
      >
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t('sentTo', { email })}
        </p>

        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={code}
            onChange={setCode}
            onComplete={onVerify}
            disabled={pending}
            containerClassName="gap-2"
          >
            <InputOTPGroup className="gap-2.5 bg-transparent">
              {Array.from({ length: 6 }).map((_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="bg-card data-[active=true]:border-primary data-[active=true]:ring-primary/20 size-12 rounded-[12px]! border border-neutral-300 text-base font-semibold shadow-none first:rounded-[12px]! first:border-l last:rounded-[12px]! data-[active=true]:ring-3 dark:border-neutral-600"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <SubmitButton
          loading={pending}
          loadingText={t('submitting')}
          disabled={code.length !== 6}
        >
          {t('submit')}
        </SubmitButton>

        <p className="text-muted-foreground text-center text-sm">
          {secondsLeft > 0 ? (
            <>{t('resendIn', { time: formatResendTimer(secondsLeft) })}</>
          ) : (
            <button
              type="button"
              onClick={onResend}
              disabled={resending}
              className="text-primary font-medium hover:underline disabled:opacity-60"
            >
              {resending ? t('resending') : t('resend')}
            </button>
          )}
        </p>
      </form>
    </>
  );
}
