'use client';

import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { SubmitButton } from '@/shared/components/submit-button';

type LoginTwoFactorStepProps = {
  email: string;
  code: string;
  pending: boolean;
  onCodeChange: (code: string) => void;
  onSubmit: (code?: string) => void;
  onBack: () => void;
};

export function LoginTwoFactorStep({
  email,
  code,
  pending,
  onCodeChange,
  onSubmit,
  onBack,
}: LoginTwoFactorStepProps) {
  const t = useTranslations('AuthLogin');
  const tCommon = useTranslations('Common');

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
          {t('twoFactorTitle')}
        </h2>
        <p className="text-muted-foreground text-sm">
          {t('twoFactorSubtitle')}
        </p>
      </div>

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t('twoFactorFor', { email })}
        </p>

        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={code}
            onChange={onCodeChange}
            onComplete={onSubmit}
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
      </form>
    </>
  );
}
