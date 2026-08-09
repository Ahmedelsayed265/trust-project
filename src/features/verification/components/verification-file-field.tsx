'use client';

import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type VerificationFileFieldProps = {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  optionalLabel: string;
  fileHint: string;
  onChange: (file: File | null) => void;
};

export function VerificationFileField({
  id,
  label,
  error,
  optional,
  optionalLabel,
  fileHint,
  onChange,
}: VerificationFileFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>
        {label}
        {optional ? (
          <span className="text-muted-foreground font-normal">
            {' '}
            {optionalLabel}
          </span>
        ) : null}
      </FieldLabel>
      <FieldContent>
        <Input
          id={id}
          type="file"
          accept="image/*,.pdf"
          className="h-12 rounded-xl px-2.5 py-2.5 file:mr-3"
          onChange={(event) => {
            onChange(event.target.files?.[0] ?? null);
          }}
        />
        <p className="text-muted-foreground text-xs">{fileHint}</p>
        {error ? <FieldError>{error}</FieldError> : null}
      </FieldContent>
    </Field>
  );
}
