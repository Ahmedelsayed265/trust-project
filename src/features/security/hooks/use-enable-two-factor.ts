'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { confirmTwoFactorAction } from '@/features/security/actions/two-factor';
import type { TwoFactorEnableData } from '@/features/security/types';

export function useEnableTwoFactor({
  setup,
  onOpenChange,
  onConfirmed,
}: {
  setup: TwoFactorEnableData | null;
  onOpenChange: (open: boolean) => void;
  onConfirmed: (codes: string[]) => void;
}) {
  const t = useTranslations('Security');
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setCode('');
      setCopied(false);
    }
    onOpenChange(next);
  }

  async function copyKey() {
    if (!setup?.manual_entry_key) return;
    try {
      await navigator.clipboard.writeText(setup.manual_entry_key);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(t('toastCopyKeyFailed'));
    }
  }

  function onConfirm() {
    if (code.length !== 6) {
      toast.error(t('toastEnterAuthenticatorCode'));
      return;
    }

    startTransition(async () => {
      const result = await confirmTwoFactorAction({ code });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(t('toast2faEnabled'));
      onConfirmed(result.data.recovery_codes);
    });
  }

  return {
    code,
    setCode,
    copied,
    pending,
    handleOpenChange,
    copyKey,
    onConfirm,
  };
}
