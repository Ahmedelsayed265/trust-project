'use client';

import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SubscribePlanSheet } from '@/features/plans/components/subscribe-plan-sheet';
import { useSubscribePlan } from '@/features/plans/hooks/use-subscribe-plan';
import type { Plan } from '@/features/plans/types';
import { cn } from '@/lib/utils';

type SubscribePlanButtonProps = {
  plan: Pick<
    Plan,
    'key' | 'name' | 'action' | 'price_monthly' | 'price_yearly' | 'currency'
  >;
  className?: string;
  fullWidth?: boolean;
};

export function SubscribePlanButton({
  plan,
  className,
  fullWidth = true,
}: SubscribePlanButtonProps) {
  const t = useTranslations('Plans');
  const {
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
  } = useSubscribePlan(plan);

  if (plan.action === 'current') {
    return (
      <Button
        className={cn(
          'border-primary/25 bg-primary/10 text-primary hover:bg-primary/15 h-10 rounded-md border disabled:opacity-100',
          fullWidth && 'w-full',
          className,
        )}
        variant="secondary"
        disabled
      >
        <Check className="size-4" strokeWidth={2.5} />
        {t('currentPlan')}
      </Button>
    );
  }

  return (
    <>
      <Button
        className={cn('h-10 rounded-md', fullWidth && 'w-full', className)}
        variant={plan.action === 'upgrade' ? 'default' : 'outline'}
        onClick={() => setOpen(true)}
      >
        {actionLabel}
      </Button>

      <SubscribePlanSheet
        open={open}
        onOpenChange={setOpen}
        plan={plan}
        actionLabel={actionLabel}
        billingCycle={billingCycle}
        onBillingCycleChange={setBillingCycle}
        autoRenew={autoRenew}
        onAutoRenewChange={setAutoRenew}
        price={price}
        pending={pending}
        onConfirm={onConfirm}
      />
    </>
  );
}
