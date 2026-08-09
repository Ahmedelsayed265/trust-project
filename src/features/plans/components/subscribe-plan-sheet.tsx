'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { BillingCycle, Plan } from '@/features/plans/types';
import { cn } from '@/lib/utils';

export function SubscribePlanSheet({
  open,
  onOpenChange,
  plan,
  actionLabel,
  billingCycle,
  onBillingCycleChange,
  autoRenew,
  onAutoRenewChange,
  price,
  pending,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: Pick<Plan, 'name' | 'price_monthly' | 'price_yearly' | 'currency'>;
  actionLabel: string;
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  autoRenew: boolean;
  onAutoRenewChange: (value: boolean) => void;
  price: number;
  pending: boolean;
  onConfirm: () => void;
}) {
  const t = useTranslations('Plans');
  const tCommon = useTranslations('Common');

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {t('subscribeTitle', { action: actionLabel, name: plan.name })}
          </SheetTitle>
          <SheetDescription>{t('subscribeDesc')}</SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 py-2">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  value: 'monthly' as const,
                  label: t('monthly'),
                  price: plan.price_monthly,
                  unit: t('perMonth'),
                },
                {
                  value: 'yearly' as const,
                  label: t('yearly'),
                  price: plan.price_yearly,
                  unit: t('perYear'),
                },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onBillingCycleChange(option.value)}
                className={cn(
                  'border-border rounded-xl border px-3 py-3 text-left transition-colors',
                  billingCycle === option.value
                    ? 'border-primary bg-primary/10'
                    : 'hover:bg-muted/50',
                )}
              >
                <p className="text-foreground text-sm font-semibold">
                  {option.label}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  ${option.price}/{option.unit}
                </p>
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoRenew}
              onChange={(event) => onAutoRenewChange(event.target.checked)}
              className="accent-primary size-4 rounded"
            />
            <span className="text-foreground">{t('autoRenew')}</span>
          </label>

          <p className="text-muted-foreground text-sm">
            {t('billedAmount', {
              amount: `$${price} ${plan.currency}`,
              cycle:
                billingCycle === 'yearly'
                  ? t('perYearPhrase')
                  : t('perMonthPhrase'),
            })}
          </p>
        </div>

        <SheetFooter className="mt-auto gap-2 border-t px-4 py-4 sm:flex-row">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {tCommon('cancel')}
          </Button>
          <Button className="rounded-xl" disabled={pending} onClick={onConfirm}>
            {pending
              ? t('processing')
              : t('confirmAction', { action: actionLabel })}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
