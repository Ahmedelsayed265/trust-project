'use client';

import { useTranslations } from 'next-intl';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { UserRound } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Field, FieldContent, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FormTextField } from '@/shared/components/form-text-field';
import type { SettingsFormValues } from '@/features/settings/schemas/settings';
import type { SettingsOption } from '@/features/settings/types';

type SettingsAccountCardProps = {
  form: UseFormReturn<SettingsFormValues>;
  languages: SettingsOption[];
  currencies: SettingsOption[];
};

export function SettingsAccountCard({
  form,
  languages,
  currencies,
}: SettingsAccountCardProps) {
  const t = useTranslations('Settings');
  const tCommon = useTranslations('Common');

  return (
    <Card>
      <CardHeader className="border-border border-b">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
            <UserRound className="size-5" />
          </div>
          <div className="min-w-0">
            <CardTitle>{t('accountTitle')}</CardTitle>
            <CardDescription>{t('accountDesc')}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-1">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormTextField
            control={form.control}
            name="firstName"
            label={t('firstName')}
            autoComplete="given-name"
            inputClassName="h-12 rounded-[12px]! bg-background px-2.5"
          />
          <FormTextField
            control={form.control}
            name="lastName"
            label={t('lastName')}
            autoComplete="family-name"
            inputClassName="h-12 rounded-[12px]! bg-background px-2.5"
          />
        </div>

        <FormTextField
          control={form.control}
          name="displayName"
          label={t('displayName')}
          autoComplete="nickname"
          inputClassName="h-12 rounded-[12px]! bg-background px-2.5"
        />

        <FormTextField
          control={form.control}
          name="email"
          label={tCommon('email')}
          type="email"
          autoComplete="email"
          disabled
          description={t('emailReadonlyHint')}
          inputClassName="h-12 rounded-[12px]! bg-background px-2.5"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormTextField
            control={form.control}
            name="phone"
            label={t('phone')}
            type="tel"
            autoComplete="tel"
            inputClassName="h-12 rounded-[12px]! bg-background px-2.5"
          />
          <FormTextField
            control={form.control}
            name="country"
            label={t('country')}
            placeholder={t('countryPlaceholder')}
            autoComplete="country"
            description={t('countryHint')}
            inputClassName="h-12 rounded-[12px]! bg-background px-2.5 uppercase"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="language"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="language">{t('language')}</FieldLabel>
                <FieldContent>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value);
                    }}
                    items={[...languages]}
                  >
                    <SelectTrigger
                      id="language"
                      className="bg-background h-12 w-full min-w-0 rounded-[12px]! px-2.5 py-3 data-[size=default]:h-12"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start" alignItemWithTrigger={false}>
                      {languages.map((language) => (
                        <SelectItem key={language.value} value={language.value}>
                          {language.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldContent>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="currency"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="currency">
                  {t('displayCurrency')}
                </FieldLabel>
                <FieldContent>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value);
                    }}
                    items={[...currencies]}
                  >
                    <SelectTrigger
                      id="currency"
                      className="bg-background h-12 w-full min-w-0 rounded-[12px]! px-2.5 py-3 data-[size=default]:h-12"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start" alignItemWithTrigger={false}>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldContent>
              </Field>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
