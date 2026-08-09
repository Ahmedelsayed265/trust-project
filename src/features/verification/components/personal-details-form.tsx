'use client';

import { useTranslations } from 'next-intl';
import { Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { SheetFooter } from '@/components/ui/sheet';
import { usePersonalDetailsForm } from '@/features/verification/hooks/use-personal-details-form';
import { FormTextField } from '@/shared/components/form-text-field';
import { DateInput } from '@/shared/components/date-input';

type PersonalDetailsFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

export function PersonalDetailsForm({
  onSuccess,
  onCancel,
}: PersonalDetailsFormProps) {
  const t = useTranslations('Verification');
  const tCommon = useTranslations('Common');
  const { form, pending, onSubmit } = usePersonalDetailsForm({ onSuccess });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="space-y-4 overflow-y-auto px-4 py-2">
        <FormTextField
          control={form.control}
          name="legal_first_name"
          label={t('legalFirstName')}
          autoComplete="given-name"
          inputClassName="h-12 rounded-xl bg-background px-2.5"
        />
        <FormTextField
          control={form.control}
          name="legal_last_name"
          label={t('legalLastName')}
          autoComplete="family-name"
          inputClassName="h-12 rounded-xl bg-background px-2.5"
        />
        <Controller
          control={form.control}
          name="date_of_birth"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="date_of_birth">
                {t('dateOfBirth')}
              </FieldLabel>
              <FieldContent>
                <DateInput
                  id="date_of_birth"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder={t('dobPlaceholder')}
                  invalid={fieldState.invalid}
                  adultOnly
                />
                {fieldState.error ? (
                  <FieldError>{fieldState.error.message}</FieldError>
                ) : null}
              </FieldContent>
            </Field>
          )}
        />
        <FormTextField
          control={form.control}
          name="nationality"
          label={t('nationality')}
          placeholder={t('nationalityPlaceholder')}
          inputClassName="h-12 rounded-xl bg-background px-2.5 uppercase"
        />
      </div>
      <SheetFooter className="mt-auto gap-2 border-t px-4 py-4 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          disabled={pending}
          onClick={onCancel}
        >
          {tCommon('cancel')}
        </Button>
        <Button type="submit" className="rounded-xl" disabled={pending}>
          {pending ? t('submitting') : t('submitStep')}
        </Button>
      </SheetFooter>
    </form>
  );
}
