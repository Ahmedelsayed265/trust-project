'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { OrderSummaryPreview } from '@/features/orders/types';
import { formatMoney } from '@/shared/trading';

function Row({
  label,
  value,
  className,
  bold,
}: {
  label: string;
  value: string;
  className?: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={[
          'text-foreground font-medium',
          bold ? 'text-base font-bold' : '',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {value}
      </span>
    </div>
  );
}

export function PlaceOrderConfirmSheet({
  open,
  onOpenChange,
  summary,
  pending,
  previewReady,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: OrderSummaryPreview | null;
  pending: boolean;
  previewReady: boolean;
  onConfirm: () => void;
}) {
  const t = useTranslations('Trades');
  const tCommon = useTranslations('Common');

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t('confirmOrder')}</SheetTitle>
          <SheetDescription>{t('confirmDescription')}</SheetDescription>
        </SheetHeader>

        {summary ? (
          <div className="space-y-3 px-4 py-2 text-sm">
            <Row
              label={tCommon('pair')}
              value={summary.display_symbol || summary.symbol}
            />
            <Row
              label={tCommon('side')}
              value={summary.side.toUpperCase()}
              className={
                summary.side === 'buy' ? 'text-success' : 'text-destructive'
              }
            />
            <Row
              label={tCommon('type')}
              value={
                summary.type === 'limit' ? tCommon('limit') : tCommon('market')
              }
            />
            <Row label={tCommon('quantity')} value={summary.qty_label} />
            <Row
              label={tCommon('price')}
              value={formatMoney(summary.price, summary.currency)}
            />
            <Row
              label={t('feeWithRate', { rate: summary.fee_rate_pct })}
              value={formatMoney(summary.fee, summary.currency)}
            />
            <Row
              label={tCommon('total')}
              value={formatMoney(summary.total, summary.currency)}
              bold
            />
          </div>
        ) : null}

        <SheetFooter className="mt-auto gap-2 border-t px-4 py-4 sm:flex-row">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {tCommon('back')}
          </Button>
          <Button
            className="rounded-xl"
            disabled={pending || !previewReady}
            onClick={onConfirm}
          >
            {pending ? t('placing') : t('placeOrder')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
