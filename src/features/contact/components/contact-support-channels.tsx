'use client';

import { useTranslations } from 'next-intl';
import { createElement } from 'react';
import {
  Clock3,
  Mail,
  MessageCircle,
  MessagesSquare,
  Phone,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAppSettings } from '@/shared/providers/app-settings-provider';

type SupportChannel = {
  title: string;
  description: string;
  icon: LucideIcon;
  meta: string;
};

export function ContactSupportChannels() {
  const t = useTranslations('Contact');
  const settings = useAppSettings();

  const supportChannels: SupportChannel[] = [
    {
      title: t('channelEmail'),
      description: t('channelEmailDesc'),
      icon: Mail,
      meta: settings.support_email,
    },
    ...(settings.support_phone
      ? [
          {
            title: t('channelPhone'),
            description: t('channelPhoneDesc'),
            icon: Phone,
            meta: settings.support_phone,
          },
        ]
      : []),
    ...(settings.whatsapp
      ? [
          {
            title: t('channelWhatsApp'),
            description: t('channelWhatsAppDesc'),
            icon: MessageCircle,
            meta: settings.whatsapp,
          },
        ]
      : []),
    {
      title: t('liveHours'),
      description: t('liveHoursDesc'),
      icon: Clock3,
      meta: t('liveHoursMeta'),
    },
    {
      title: t('ticketUpdates'),
      description: t('ticketUpdatesDesc'),
      icon: MessagesSquare,
      meta: t('ticketUpdatesMeta'),
    },
  ];

  return (
    <div className="space-y-4">
      {supportChannels.map((channel) => (
        <Card key={channel.title}>
          <CardContent className="flex items-start gap-3 pt-1">
            <div className="bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
              {createElement(channel.icon, { className: 'size-5' })}
            </div>
            <div className="min-w-0">
              <p className="text-foreground text-sm font-semibold">
                {channel.title}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                {channel.description}
              </p>
              <p className="text-primary mt-2 text-xs font-medium">
                {channel.meta}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
