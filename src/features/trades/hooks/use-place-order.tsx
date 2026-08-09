'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { useFormContext } from 'react-hook-form';
import { toast } from 'sonner';
import { placeOrderAction } from '@/features/orders/actions/get-orders';
import type { OrderSummaryPreviewState } from '@/features/trades/hooks/use-order-summary-preview';
import { isQuoteAmountCurrency } from '@/features/trades/lib/trade-symbol';
import {
  parseAmount,
  type OrderFormValues,
} from '@/features/trades/schemas/order';

export function usePlaceOrder({
  preview,
  providerId,
  quoteAsset,
  onPlaced,
}: {
  preview: OrderSummaryPreviewState;
  providerId: string | null;
  quoteAsset: string;
  onPlaced?: () => void;
}) {
  const t = useTranslations('Trades');
  const form = useFormContext<OrderFormValues>();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const { summary, error, loading } = preview;
  const previewReady =
    Boolean(summary) && !loading && !error && (summary?.price ?? 0) > 0;

  function openReview() {
    void form.handleSubmit(() => {
      if (!providerId) {
        toast.error(t('toastConnectFirst'));
        return;
      }
      if (loading) {
        toast.error(t('toastWaitPreview'));
        return;
      }
      if (error) {
        toast.error(error);
        return;
      }
      if (!summary || summary.price <= 0) {
        toast.error(t('toastNoMarketPrice'));
        return;
      }
      setOpen(true);
    })();
  }

  function onConfirm() {
    if (!providerId || !previewReady || !summary) return;

    const values = form.getValues();
    const amount = parseAmount(values.amount);
    const limitPrice = parseAmount(values.limitPrice ?? '');
    const useQuote = isQuoteAmountCurrency(values.currency, quoteAsset);

    startTransition(async () => {
      const result = await placeOrderAction({
        provider_id: providerId,
        symbol: values.pair,
        side: values.side,
        type: values.orderType,
        quote_amount: useQuote ? amount : undefined,
        qty: useQuote ? undefined : amount,
        limit_price: values.orderType === 'limit' ? limitPrice : undefined,
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      const order = result.data;
      toast.success(
        <span>
          {t('toastOrderPlaced', {
            symbol: order.display_symbol || order.symbol,
          })}{' '}
          <Link
            href={`/orders/${encodeURIComponent(order.id)}?provider_id=${encodeURIComponent(order.provider_id)}`}
            className="underline"
          >
            {t('viewOrder')}
          </Link>
        </span>,
      );
      setOpen(false);
      form.setValue('amount', '');
      form.setValue('percent', 0);
      onPlaced?.();
      router.refresh();
    });
  }

  const reviewButtonLabel = loading
    ? t('updatingPreview')
    : error
      ? t('previewUnavailable')
      : summary && summary.price <= 0
        ? t('noPriceAvailable')
        : t('reviewOrder');

  return {
    open,
    setOpen,
    pending,
    summary,
    previewReady,
    openReview,
    onConfirm,
    reviewButtonLabel,
  };
}
