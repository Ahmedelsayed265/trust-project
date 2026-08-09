'use client';

import { useTranslations } from 'next-intl';
import { ContactMessageForm } from '@/features/contact/components/contact-message-form';
import { ContactSupportChannels } from '@/features/contact/components/contact-support-channels';
import { useContactForm } from '@/features/contact/hooks/use-contact-form';
import { PageHeader } from '@/shared/components/page-header';

export function ContactView() {
  const t = useTranslations('Contact');
  const { form, pending, successMessage, onSubmit } = useContactForm();

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
      <PageHeader title={t('title')} description={t('description')} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <ContactMessageForm
          form={form}
          pending={pending}
          successMessage={successMessage}
          onSubmit={onSubmit}
        />
        <ContactSupportChannels />
      </div>
    </div>
  );
}
