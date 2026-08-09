'use client';

import { useTranslations } from 'next-intl';
import { Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type VerificationUpdateDocsCardProps = {
  onResubmit: () => void;
};

export function VerificationUpdateDocsCard({
  onResubmit,
}: VerificationUpdateDocsCardProps) {
  const t = useTranslations('Verification');

  return (
    <Card>
      <CardHeader className="border-border border-b">
        <div className="flex items-start gap-3">
          <div className="bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Clock3 className="size-5" />
          </div>
          <div>
            <CardTitle>{t('updateDocsTitle')}</CardTitle>
            <p className="text-muted-foreground mt-1 text-sm">
              {t('updateDocsDesc')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">{t('reviewTimeHint')}</p>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={onResubmit}
        >
          {t('resubmitDocuments')}
        </Button>
      </CardContent>
    </Card>
  );
}
