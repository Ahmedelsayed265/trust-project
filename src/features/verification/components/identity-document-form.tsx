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
import { useIdentityDocumentForm } from '@/features/verification/hooks/use-identity-document-form';

type IdentityDocumentFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

export function IdentityDocumentForm({
  onSuccess,
  onCancel,
}: IdentityDocumentFormProps) {
  const t = useTranslations('Verification');
  const tCommon = useTranslations('Common');
  const { form, pending, identityTypes, onSubmit } = useIdentityDocumentForm({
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
              <FieldLabel htmlFor="identity-document-type">
                {t('documentType')}
              </FieldLabel>
              <FieldContent>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    if (value) field.onChange(value);
                  }}
                  items={[...identityTypes]}
                >
                  <SelectTrigger
                    id="identity-document-type"
                    className="bg-background h-12 w-full min-w-0 rounded-xl px-2.5 py-3 data-[size=default]:h-12"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="start" alignItemWithTrigger={false}>
                    {identityTypes.map((type) => (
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
              id="identity-document-front"
              label={t('frontOfDocument')}
              error={fieldState.error?.message}
              optionalLabel={t('optional')}
              fileHint={t('fileHint')}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={form.control}
          name="document_back"
          render={({ field, fieldState }) => (
            <VerificationFileField
              id="identity-document-back"
              label={t('backOfDocument')}
              optional
              optionalLabel={t('optional')}
              fileHint={t('fileHint')}
              error={fieldState.error?.message}
              onChange={field.onChange}
            />
          )}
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
