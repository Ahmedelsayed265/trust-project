'use client';

import { useTranslations } from 'next-intl';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { TwoFactorQrPreview } from '@/features/security/components/two-factor-qr-preview';
import { useEnableTwoFactor } from '@/features/security/hooks/use-enable-two-factor';
import type { TwoFactorEnableData } from '@/features/security/types';

export function EnableTwoFactorSheet({
  open,
  setup,
  onOpenChange,
  onConfirmed,
}: {
  open: boolean;
  setup: TwoFactorEnableData | null;
  onOpenChange: (open: boolean) => void;
  onConfirmed: (codes: string[]) => void;
}) {
  const t = useTranslations('Security');
  const tCommon = useTranslations('Common');
  const {
    code,
    setCode,
    copied,
    pending,
    handleOpenChange,
    copyKey,
    onConfirm,
  } = useEnableTwoFactor({ setup, onOpenChange, onConfirmed });

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="flex w-full flex-col sm:max-w-md" side="right">
        <SheetHeader>
          <SheetTitle>{t('setupTitle')}</SheetTitle>
          <SheetDescription>{t('setupDesc')}</SheetDescription>
        </SheetHeader>

        <div className="space-y-5 overflow-y-auto px-4 py-2">
          {setup?.provisioning_uri ? (
            <TwoFactorQrPreview
              key={setup.provisioning_uri}
              uri={setup.provisioning_uri}
              alt={t('qrAlt')}
            />
          ) : (
            <div className="border-border bg-muted/40 mx-auto size-48 animate-pulse rounded-xl border" />
          )}

          <div className="space-y-2">
            <p className="text-foreground text-sm font-medium">
              {t('manualKey')}
            </p>
            <div className="flex gap-2">
              <code className="border-border bg-muted/40 text-foreground flex-1 truncate rounded-xl border px-3 py-3 text-xs font-semibold tracking-wide">
                {setup?.manual_entry_key ?? '—'}
              </code>
              <Button
                type="button"
                variant="outline"
                className="h-auto shrink-0 rounded-xl px-3"
                onClick={copyKey}
              >
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-foreground text-sm font-medium">
              {t('verificationCode')}
            </p>
            <InputOTP
              maxLength={6}
              value={code}
              onChange={setCode}
              containerClassName="justify-center"
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }).map((_, index) => (
                  <InputOTPSlot key={index} index={index} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
        </div>

        <SheetFooter className="mt-auto gap-2 border-t px-4 py-4 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={pending}
            onClick={() => handleOpenChange(false)}
          >
            {tCommon('cancel')}
          </Button>
          <Button
            type="button"
            className="rounded-xl"
            disabled={pending || code.length !== 6}
            onClick={onConfirm}
          >
            {pending ? t('confirming') : t('confirmEnable')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
