'use client';

import { useTranslations } from 'next-intl';
import { PageHeader } from '@/shared/components/page-header';
import { SettingsAccountCard } from '@/features/settings/components/settings-account-card';
import { SettingsNotificationsCard } from '@/features/settings/components/settings-notifications-card';
import { SettingsSaveBar } from '@/features/settings/components/settings-save-bar';
import { useSettingsForm } from '@/features/settings/hooks/use-settings-form';
import type { UserSettings } from '@/features/settings/types';

type SettingsViewProps = {
  data: UserSettings;
  profile: {
    first_name: string;
    last_name: string;
    phone: string | null;
    country: string | null;
  };
};

export function SettingsView({ data, profile }: SettingsViewProps) {
  const t = useTranslations('Settings');
  const { form, pending, saved, languages, currencies, onSubmit } =
    useSettingsForm({ data, profile });

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
      <PageHeader title={t('title')} description={t('description')} />

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
        <SettingsAccountCard
          form={form}
          languages={languages}
          currencies={currencies}
        />
        <SettingsNotificationsCard form={form} />
        <SettingsSaveBar
          saved={saved}
          pending={pending}
          isSubmitting={form.formState.isSubmitting}
        />
      </form>
    </div>
  );
}
