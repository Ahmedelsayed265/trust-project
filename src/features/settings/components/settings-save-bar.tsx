'use client';

import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SettingsSaveBarProps = {
  saved: boolean;
  pending: boolean;
  isSubmitting: boolean;
};

export function SettingsSaveBar({
  saved,
  pending,
  isSubmitting,
}: SettingsSaveBarProps) {
  const tCommon = useTranslations('Common');

  return (
    <div className="border-border bg-card flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
      <div className="min-h-5">
        {saved && (
          <p className="text-success inline-flex items-center gap-1.5 text-sm font-medium">
            <Check className="size-4" />
            {tCommon('saved')}
          </p>
        )}
      </div>
      <Button
        type="submit"
        className="rounded-xl px-5"
        disabled={pending || isSubmitting}
      >
        {pending ? tCommon('saving') : tCommon('save')}
      </Button>
    </div>
  );
}
