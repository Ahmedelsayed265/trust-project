'use client';

import { useTranslations } from 'next-intl';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ChatComposer({
  value,
  pending,
  onChange,
  onSend,
}: {
  value: string;
  pending: boolean;
  onChange: (value: string) => void;
  onSend: (value: string) => void;
}) {
  const t = useTranslations('AiChat');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSend(value);
      }}
      className="shrink-0 px-3 pb-3 sm:px-4"
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="border-border bg-background focus-within:border-primary/40 flex items-end gap-2 rounded-3xl border p-2 shadow-sm transition-colors">
          <textarea
            // Empty, "auto" means left to right, whatever the placeholder says.
            dir={value ? 'auto' : undefined}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              // Enter also confirms a word in an input method; that is not a send.
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                onSend(value);
              }
            }}
            rows={1}
            placeholder={t('placeholder')}
            // 16px on phones: iOS zooms the page into anything smaller.
            className="placeholder:text-muted-foreground field-sizing-content max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-base outline-none sm:text-[15px]"
          />
          <Button
            type="submit"
            size="icon"
            className="size-10 shrink-0 rounded-full"
            disabled={!value.trim() || pending}
            aria-label={t('sendAria')}
          >
            <ArrowUp className="size-5" />
          </Button>
        </div>
        <p className="text-muted-foreground mt-2 text-center text-xs">
          {t('disclaimer')}
        </p>
      </div>
    </form>
  );
}
