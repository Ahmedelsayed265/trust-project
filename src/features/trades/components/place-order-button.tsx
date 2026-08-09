'use client';

import { Button } from '@/components/ui/button';
import { PlaceOrderConfirmSheet } from '@/features/trades/components/place-order-confirm-sheet';
import type { OrderSummaryPreviewState } from '@/features/trades/hooks/use-order-summary-preview';
import { usePlaceOrder } from '@/features/trades/hooks/use-place-order';

export function PlaceOrderButton({
  preview,
  providerId,
  quoteAsset,
  disabled,
  disabledLabel,
  onPlaced,
}: {
  preview: OrderSummaryPreviewState;
  providerId: string | null;
  quoteAsset: string;
  disabled?: boolean;
  disabledLabel?: string;
  onPlaced?: () => void;
}) {
  const {
    open,
    setOpen,
    pending,
    summary,
    previewReady,
    openReview,
    onConfirm,
    reviewButtonLabel,
  } = usePlaceOrder({ preview, providerId, quoteAsset, onPlaced });

  return (
    <>
      <Button
        type="button"
        className="h-11 w-full rounded-xl"
        disabled={disabled || pending || !previewReady}
        onClick={openReview}
      >
        {disabledLabel ?? reviewButtonLabel}
      </Button>

      <PlaceOrderConfirmSheet
        open={open}
        onOpenChange={setOpen}
        summary={summary}
        pending={pending}
        previewReady={previewReady}
        onConfirm={onConfirm}
      />
    </>
  );
}
