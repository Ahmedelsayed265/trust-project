'use client';

import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import type { OrderFormValues } from '@/features/trades/schemas/order';
import { cn } from '@/lib/utils';

type OrderTypeToggleProps = {
  orderType: OrderFormValues['orderType'];
};

export function OrderTypeToggle({ orderType }: OrderTypeToggleProps) {
  const t = useTranslations('Trades');
  const tCommon = useTranslations('Common');
  const form = useFormContext<OrderFormValues>();

  return (
    <div>
      <p className="text-foreground mb-2 text-sm font-medium">
        {t('orderType')}
      </p>
      <div className="bg-muted grid grid-cols-2 gap-2 rounded-xl p-1">
        {(['market', 'limit'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => form.setValue('orderType', type)}
            className={cn(
              'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
              orderType === type
                ? 'bg-card text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {type === 'market' ? tCommon('market') : tCommon('limit')}
          </button>
        ))}
      </div>
    </div>
  );
}
