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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ORDER_PERCENT_PRESETS } from '@/features/trades/hooks/use-order-entry';
import type { OrderFormValues } from '@/features/trades/schemas/order';
import { formatMoney } from '@/shared/trading';
import { cn } from '@/lib/utils';

type OrderAmountFieldsProps = {
  percent: number;
  currency: string;
  quoteAsset: string;
  power: number;
  displayCurrency: string;
  currencyItems: { value: string; label: string }[];
  applyPercent: (value: number) => void;
};

export function OrderAmountFields({
  percent,
  currency,
  quoteAsset,
  power,
  displayCurrency,
  currencyItems,
  applyPercent,
}: OrderAmountFieldsProps) {
  const t = useTranslations('Trades');
  const form = useFormContext<OrderFormValues>();

  return (
    <>
      <Controller
        control={form.control}
        name="amount"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor="amount">{t('amount')}</FieldLabel>
            <FieldContent>
              <div className="relative flex items-center">
                <Input
                  {...field}
                  id="amount"
                  inputMode="decimal"
                  className="bg-background h-11 rounded-[12px]! pr-24 text-sm"
                  placeholder="0.00"
                />
                <div className="absolute right-1.5">
                  <Controller
                    control={form.control}
                    name="currency"
                    render={({ field: currencyField }) => (
                      <Select
                        value={currencyField.value}
                        onValueChange={(value) => {
                          if (value) currencyField.onChange(value);
                        }}
                        items={currencyItems}
                      >
                        <SelectTrigger className="bg-muted h-8 w-auto min-w-20 rounded-lg border px-2 text-xs font-semibold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="end" alignItemWithTrigger={false}>
                          {currencyItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              {fieldState.error ? (
                <FieldError>{fieldState.error.message}</FieldError>
              ) : null}
            </FieldContent>
          </Field>
        )}
      />

      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-foreground font-medium">
            {t('amountPercent')}
          </span>
          <span className="text-muted-foreground">{percent}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          onChange={(e) => {
            applyPercent(Number(e.target.value));
          }}
          className="bg-muted accent-primary h-2 w-full cursor-pointer appearance-none rounded-full"
        />
        <div className="mt-2 flex justify-between gap-2">
          {ORDER_PERCENT_PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => applyPercent(p)}
              className={cn(
                'flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors',
                percent === p
                  ? 'border-primary bg-accent text-primary'
                  : 'border-border text-muted-foreground hover:bg-muted',
              )}
            >
              {p}%
            </button>
          ))}
        </div>
        <p className="text-muted-foreground mt-2 text-xs">
          {t('buyingPower')}: {formatMoney(power, displayCurrency)}
          {currency !== quoteAsset
            ? ` · ${t('amountIn', { currency })}`
            : ` · ${t('quoteAsset', { asset: quoteAsset })}`}
        </p>
      </div>
    </>
  );
}
