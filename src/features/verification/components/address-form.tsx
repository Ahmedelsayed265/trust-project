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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SheetFooter } from '@/components/ui/sheet';
import { VerificationFileField } from '@/features/verification/components/verification-file-field';
import { useAddressForm } from '@/features/verification/hooks/use-address-form';
import { FormTextField } from '@/shared/components/form-text-field';

type AddressFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

export function AddressForm({ onSuccess, onCancel }: AddressFormProps) {
  const t = useTranslations('Verification');
  const tCommon = useTranslations('Common');
  const { form, pending, addressTypes, onSubmit } = useAddressForm({
    onSuccess,
  });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="space-y-4 overflow-y-auto px-4 py-2">
        <Controller
          control={form.control}
          name="document_type"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="address-document-type">
                {t('documentType')}
              </FieldLabel>
              <FieldContent>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    if (value) field.onChange(value);
                  }}
                  items={[...addressTypes]}
                >
                  <SelectTrigger
                    id="address-document-type"
                    className="bg-background h-12 w-full min-w-0 rounded-xl px-2.5 py-3 data-[size=default]:h-12"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="start" alignItemWithTrigger={false}>
                    {addressTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error ? (
                  <FieldError>{fieldState.error.message}</FieldError>
                ) : null}
              </FieldContent>
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="document_front"
          render={({ field, fieldState }) => (
            <VerificationFileField
              id="address-document-front"
              label={t('proofOfAddress')}
              error={fieldState.error?.message}
              optionalLabel={t('optional')}
              fileHint={t('fileHint')}
              onChange={field.onChange}
            />
          )}
        />
        <FormTextField
          control={form.control}
          name="address_line"
          label={t('addressLine')}
          autoComplete="street-address"
          inputClassName="h-12 rounded-xl bg-background px-2.5"
        />
        <FormTextField
          control={form.control}
          name="city"
          label={t('city')}
          autoComplete="address-level2"
          inputClassName="h-12 rounded-xl bg-background px-2.5"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormTextField
            control={form.control}
            name="country"
            label={tCommon('country')}
            placeholder={t('nationalityPlaceholder')}
            autoComplete="country"
            inputClassName="h-12 rounded-xl bg-background px-2.5 uppercase"
          />
          <FormTextField
            control={form.control}
            name="postal_code"
            label={t('postalCode')}
            autoComplete="postal-code"
            inputClassName="h-12 rounded-xl bg-background px-2.5"
          />
        </div>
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
