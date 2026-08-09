'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from '@/i18n/navigation';
import { toast } from 'sonner';
import { updateUserProfileAction } from '@/features/settings/actions/update-user-profile';
import { updateUserSettingsAction } from '@/features/settings/actions/update-user-settings';
import {
  settingsSchema,
  type SettingsFormValues,
} from '@/features/settings/schemas/settings';
import type { UserSettings } from '@/features/settings/types';

type UseSettingsFormParams = {
  data: UserSettings;
  profile: {
    first_name: string;
    last_name: string;
    phone: string | null;
    country: string | null;
  };
};

function mapServerField(field: string): keyof SettingsFormValues | null {
  switch (field) {
    case 'first_name':
      return 'firstName';
    case 'last_name':
      return 'lastName';
    case 'display_name':
      return 'displayName';
    case 'email_alerts':
      return 'emailAlerts';
    case 'push_alerts':
      return 'pushAlerts';
    case 'ai_digest':
      return 'aiDigest';
    case 'phone':
    case 'country':
    case 'language':
    case 'currency':
    case 'email':
      return field;
    default:
      return null;
  }
}

export function useSettingsForm({ data, profile }: UseSettingsFormParams) {
  const t = useTranslations('Settings');
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      firstName: profile.first_name,
      lastName: profile.last_name,
      phone: profile.phone ?? '',
      country: profile.country ?? '',
      displayName: data.display_name,
      email: data.email,
      language: data.language,
      currency: data.currency,
      emailAlerts: data.email_alerts,
      pushAlerts: data.push_alerts,
      aiDigest: data.ai_digest,
    },
  });

  function applyServerErrors(
    errors: Record<string, string[] | undefined> | undefined,
  ) {
    if (!errors) return;
    for (const [field, messages] of Object.entries(errors)) {
      const message = messages?.[0];
      const formField = mapServerField(field);
      if (!message || !formField) continue;
      form.setError(formField, { type: 'server', message });
    }
  }

  function onSubmit(values: SettingsFormValues) {
    startTransition(async () => {
      const profileResult = await updateUserProfileAction({
        first_name: values.firstName,
        last_name: values.lastName,
        phone: values.phone,
        country: values.country.toUpperCase(),
      });

      if (!profileResult.ok) {
        applyServerErrors(profileResult.errors);
        toast.error(profileResult.message);
        return;
      }

      const settingsResult = await updateUserSettingsAction({
        display_name: values.displayName,
        language: values.language,
        currency: values.currency,
        email_alerts: values.emailAlerts,
        push_alerts: values.pushAlerts,
        ai_digest: values.aiDigest,
      });

      if (!settingsResult.ok) {
        applyServerErrors(settingsResult.errors);
        toast.error(settingsResult.message);
        return;
      }

      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
      toast.success(t('toastSaved'));

      const nextLocale = values.language;
      if (nextLocale === 'en' || nextLocale === 'ar' || nextLocale === 'es') {
        router.replace('/settings', { locale: nextLocale });
      } else {
        router.refresh();
      }
    });
  }

  return {
    form,
    pending,
    saved,
    languages: data.options.languages,
    currencies: data.options.currencies,
    onSubmit,
  };
}
