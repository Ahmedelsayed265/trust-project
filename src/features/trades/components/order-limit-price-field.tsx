'use client';

import { useTranslations } from 'next-intl';
import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import type { OrderFormValues } from '@/features/trades/schemas/order';

export function OrderLimitPriceField() {
  const t = useTranslations('Trades');
  const form = useFormContext<OrderFormValues>();

  return (
    <Controller
      control={form.control}
      name="limitPrice"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel htmlFor="limitPrice">{t('limitPrice')}</FieldLabel>
          <FieldContent>
            <Input
              {...field}
              id="limitPrice"
              inputMode="decimal"
              className="bg-background h-11 rounded-[12px]! text-sm"
              placeholder="0.00"
            />
            {fieldState.error ? (
              <FieldError>{fieldState.error.message}</FieldError>
            ) : null}
          </FieldContent>
        </Field>
      )}
    />
  );
}
