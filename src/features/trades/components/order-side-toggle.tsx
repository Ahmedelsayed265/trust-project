'use client';

import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import type { OrderFormValues } from '@/features/trades/schemas/order';
import { cn } from '@/lib/utils';

type OrderSideToggleProps = {
  side: OrderFormValues['side'];
};

export function OrderSideToggle({ side }: OrderSideToggleProps) {
  const t = useTranslations('Trades');
  const tCommon = useTranslations('Common');
  const form = useFormContext<OrderFormValues>();

  return (
    <div>
      <p className="text-foreground mb-2 text-sm font-medium">{t('side')}</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => form.setValue('side', 'buy')}
          className={cn(
            'rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-colors',
            side === 'buy'
              ? 'border-success text-success bg-emerald-50 dark:bg-emerald-950/30'
              : 'border-border text-muted-foreground hover:border-success/50',
          )}
        >
          {tCommon('buy')}
        </button>
        <button
          type="button"
          onClick={() => form.setValue('side', 'sell')}
          className={cn(
            'rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-colors',
            side === 'sell'
              ? 'border-destructive text-destructive bg-red-50 dark:bg-red-950/30'
              : 'border-border text-muted-foreground hover:border-destructive/50',
          )}
        >
          {tCommon('sell')}
        </button>
      </div>
    </div>
  );
}
