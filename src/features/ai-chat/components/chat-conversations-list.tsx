'use client';

import { useTranslations } from 'next-intl';
import { MessageSquarePlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ChatConversationSummary } from '@/features/ai-chat/types';
import { cn } from '@/lib/utils';

export function ChatConversationsList({
  items,
  activeId,
  pending,
  onSelect,
  onCreate,
  onDelete,
}: {
  items: ChatConversationSummary[];
  activeId: number | null;
  pending: boolean;
  onSelect: (id: number) => void;
  onCreate: () => void;
  onDelete: (id: number) => void;
}) {
  const t = useTranslations('AiChat');
  const tCommon = useTranslations('Common');

  return (
    <div className="border-border flex h-full min-h-0 flex-col lg:border-e">
      <div className="border-border flex h-13.5 items-center justify-between gap-2 border-b px-3 py-3">
        <p className="text-foreground text-sm font-semibold">
          {t('conversations')}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-xl"
          disabled={pending}
          onClick={onCreate}
        >
          <MessageSquarePlus className="size-4" />
          {tCommon('new')}
        </Button>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        {items.length === 0 ? (
          <p className="text-muted-foreground px-2 py-8 text-center text-xs">
            {t('noConversations')}
          </p>
        ) : (
          items.map((item) => {
            const active = item.id === activeId;
            return (
              <div
                key={item.id}
                className={cn(
                  'group flex items-start gap-1 rounded-xl',
                  active ? 'bg-primary/8' : 'hover:bg-muted/50',
                )}
              >
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => onSelect(item.id)}
                  className="min-w-0 flex-1 px-2.5 py-2.5 text-start"
                >
                  <p className="text-foreground truncate text-sm font-medium">
                    {item.title}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {item.last_message_label ?? t('noMessages')}
                    {` · ${item.messages_count}`}
                  </p>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive me-1 mt-1 size-8 shrink-0 rounded-lg group-hover:opacity-100 focus-visible:opacity-100 lg:opacity-0"
                  disabled={pending}
                  aria-label={t('deleteAria', { title: item.title })}
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
