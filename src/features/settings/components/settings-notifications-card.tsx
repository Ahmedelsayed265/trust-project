'use client';

import { useTranslations } from 'next-intl';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { Bell, Globe2, Mail, Sparkles } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import type { SettingsFormValues } from '@/features/settings/schemas/settings';
import { cn } from '@/lib/utils';

type SettingsNotificationsCardProps = {
  form: UseFormReturn<SettingsFormValues>;
};

export function SettingsNotificationsCard({
  form,
}: SettingsNotificationsCardProps) {
  const t = useTranslations('Settings');

  const notificationOptions = [
    {
      name: 'emailAlerts' as const,
      title: t('emailAlerts'),
      description: t('emailAlertsDesc'),
      icon: Mail,
    },
    {
      name: 'pushAlerts' as const,
      title: t('pushAlerts'),
      description: t('pushAlertsDesc'),
      icon: Bell,
    },
    {
      name: 'aiDigest' as const,
      title: t('aiDigest'),
      description: t('aiDigestDesc'),
      icon: Sparkles,
    },
  ];

  return (
    <Card>
      <CardHeader className="border-border border-b">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300">
            <Globe2 className="size-5" />
          </div>
          <div className="min-w-0">
            <CardTitle>{t('notificationsTitle')}</CardTitle>
            <CardDescription>{t('notificationsDesc')}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-1">
        {notificationOptions.map(({ name, title, description, icon: Icon }) => (
          <Controller
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <label
                className={cn(
                  'border-border bg-background hover:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors',
                  field.value && 'border-primary/25 bg-primary/3',
                )}
              >
                <div className="bg-muted text-muted-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-foreground text-sm font-semibold">
                    {title}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                    {description}
                  </p>
                </div>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                  className="mt-1"
                />
              </label>
            )}
          />
        ))}
      </CardContent>
    </Card>
  );
}
