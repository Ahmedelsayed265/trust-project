'use client';

import { useTranslations } from 'next-intl';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { Check, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import type { ContactFormValues } from '@/features/contact/schemas/contact';
import { FormTextField } from '@/shared/components/form-text-field';
import { cn } from '@/lib/utils';

type ContactMessageFormProps = {
  form: UseFormReturn<ContactFormValues>;
  pending: boolean;
  successMessage: string | null;
  onSubmit: (values: ContactFormValues) => void;
};

export function ContactMessageForm({
  form,
  pending,
  successMessage,
  onSubmit,
}: ContactMessageFormProps) {
  const t = useTranslations('Contact');
  const tCommon = useTranslations('Common');

  const categories = [
    { value: 'account' as const, label: t('categoryAccount') },
    { value: 'trading' as const, label: t('categoryTrading') },
    { value: 'billing' as const, label: t('categoryBilling') },
    { value: 'technical' as const, label: t('categoryTechnical') },
    { value: 'other' as const, label: t('categoryOther') },
  ];

  return (
    <Card>
      <CardHeader className="border-border border-b">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
            <MessageCircle className="size-5" />
          </div>
          <div className="min-w-0">
            <CardTitle>Send a message</CardTitle>
            <CardDescription>
              Include as much detail as you can so we can help faster.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-1">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormTextField
              control={form.control}
              name="name"
              label={t('name')}
              autoComplete="name"
              inputClassName="h-12 rounded-xl bg-background px-2.5"
            />
            <FormTextField
              control={form.control}
              name="email"
              label={t('email')}
              type="email"
              autoComplete="email"
              inputClassName="h-12 rounded-xl bg-background px-2.5"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={form.control}
              name="category"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor="category">Category</FieldLabel>
                  <FieldContent>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value);
                      }}
                      items={[...categories]}
                    >
                      <SelectTrigger
                        id="category"
                        className="bg-background h-12 w-full min-w-0 rounded-xl px-2.5 py-3 data-[size=default]:h-12"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="start" alignItemWithTrigger={false}>
                        {categories.map((category) => (
                          <SelectItem
                            key={category.value}
                            value={category.value}
                          >
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <FieldError>{fieldState.error.message}</FieldError>
                    )}
                  </FieldContent>
                </Field>
              )}
            />

            <FormTextField
              control={form.control}
              name="subject"
              label={t('subject')}
              placeholder={t('subjectPlaceholder')}
              inputClassName="h-12 rounded-xl bg-background px-2.5"
            />
          </div>

          <Controller
            control={form.control}
            name="message"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="message">Message</FieldLabel>
                <FieldContent>
                  <textarea
                    {...field}
                    id="message"
                    rows={7}
                    placeholder={t('messagePlaceholder')}
                    aria-invalid={fieldState.invalid}
                    className={cn(
                      'border-input bg-background placeholder:text-muted-foreground focus-visible:border-input aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 w-full min-w-0 resize-y rounded-xl border px-2.5 py-3 text-sm transition-colors outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3',
                    )}
                  />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </FieldContent>
              </Field>
            )}
          />

          <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <div className="min-h-5">
              {successMessage ? (
                <p className="text-success inline-flex items-center gap-1.5 text-sm font-medium">
                  <Check className="size-4 shrink-0" />
                  {successMessage}
                </p>
              ) : null}
            </div>
            <Button
              type="submit"
              className="rounded-xl px-5"
              disabled={pending}
            >
              {pending ? tCommon('sendingEllipsis') : t('sendMessage')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
