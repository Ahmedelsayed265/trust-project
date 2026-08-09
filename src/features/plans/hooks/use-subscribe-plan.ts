'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { toast } from 'sonner';
import { subscribePlanAction } from '@/features/plans/actions/get-plans';
import type { BillingCycle, Plan } from '@/features/plans/types';

export function useSubscribePlan(
  plan: Pick<
    Plan,
    'key' | 'name' | 'action' | 'price_monthly' | 'price_yearly' | 'currency'
  >,
) {
  const t = useTranslations('Plans');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [autoRenew, setAutoRenew] = useState(true);
  const [pending, startTransition] = useTransition();

  const actionLabel =
    plan.action === 'upgrade'
      ? t('upgrade')
      : plan.action === 'downgrade'
        ? t('downgrade')
        : t('currentPlan');

  const price =
    billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;

  function onConfirm() {
    startTransition(async () => {
      const result = await subscribePlanAction({
        plan_key: plan.key,
        billing_cycle: billingCycle,
        auto_renew: autoRenew,
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(
        plan.action === 'downgrade'
          ? t('toastDowngraded', { name: plan.name })
          : t('toastSubscribed', { name: plan.name }),
      );
      setOpen(false);
      router.refresh();
      router.push('/profile/plans');
    });
  }

  return {
    open,
    setOpen,
    billingCycle,
    setBillingCycle,
    autoRenew,
    setAutoRenew,
    pending,
    actionLabel,
    price,
    onConfirm,
  };
}
