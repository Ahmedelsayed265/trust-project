'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { History, SquarePen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ChatComposer } from '@/features/ai-chat/components/chat-composer';
import { ChatConversationsList } from '@/features/ai-chat/components/chat-conversations-list';
import { ChatEmptyState } from '@/features/ai-chat/components/chat-empty-state';
import { ChatMessageList } from '@/features/ai-chat/components/chat-message-list';
import type { useAiChat } from '@/features/ai-chat/hooks/use-ai-chat';

export function ChatPanel({ chat }: { chat: ReturnType<typeof useAiChat> }) {
  const t = useTranslations('AiChat');
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-border flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2 lg:hidden">
        <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
          <SheetTrigger
            render={<Button type="button" variant="ghost" size="sm" />}
          >
            <History className="size-4" />
            {t('conversations')}
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="pt-10 data-[side=bottom]:h-[70svh]"
          >
            <SheetTitle className="sr-only">{t('conversations')}</SheetTitle>
            <ChatConversationsList
              items={chat.conversations}
              activeId={chat.activeId}
              pending={chat.pending}
              onSelect={(id) => {
                setHistoryOpen(false);
                chat.selectConversation(id);
              }}
              onCreate={() => {
                setHistoryOpen(false);
                chat.newConversation();
              }}
              onDelete={chat.deleteConversation}
            />
          </SheetContent>
        </Sheet>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={chat.pending}
          onClick={chat.newConversation}
        >
          <SquarePen className="size-4" />
          {t('newChat')}
        </Button>
      </div>

      {chat.isEmpty ? (
        <ChatEmptyState
          greeting={chat.greeting}
          suggestions={chat.suggestions}
          pending={chat.pending}
          onSelect={chat.sendMessage}
        />
      ) : (
        <ChatMessageList
          key={chat.listKey}
          messages={chat.displayMessages}
          thinking={chat.thinking}
          streamingId={chat.streamingId}
          onStreamed={chat.finishStreaming}
        />
      )}

      <ChatComposer
        value={chat.input}
        pending={chat.pending}
        onChange={chat.setInput}
        onSend={chat.sendMessage}
      />
    </div>
  );
}
