'use client';

import { useTranslations } from 'next-intl';
import { AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

type VerificationRejectionCardProps = {
  reason: string;
};

export function VerificationRejectionCard({
  reason,
}: VerificationRejectionCardProps) {
  const t = useTranslations('Verification');

  return (
    <Card className="border-destructive/30">
      <CardContent className="flex items-start gap-3">
        <div className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-xl">
          <AlertCircle className="size-5" />
        </div>
        <div>
          <p className="text-foreground text-sm font-semibold">
            {t('actionRequired')}
          </p>
          <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
            {reason}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
