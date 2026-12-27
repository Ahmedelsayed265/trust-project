'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChatConversationsList } from '@/features/ai-chat/components/chat-conversations-list';
import { ChatPanel } from '@/features/ai-chat/components/chat-panel';
import { UpgradeButton } from '@/features/ai-insights/components/ai-notice';
import { useAiChat } from '@/features/ai-chat/hooks/use-ai-chat';
import type {
  ChatListData,
  ChatSuggestionsData,
} from '@/features/ai-chat/types';
import { PageHeader } from '@/shared/components/page-header';

type AiChatViewProps = {
  initialList: ChatListData;
  initialSuggestions: ChatSuggestionsData;
  initialQuery?: string;
  /** What the plan says about the hosted assistant; null when unknown. */
  chatbot?: { included: boolean; upgrade_plan: string | null } | null;
};

export function AiChatView({
  initialList,
  initialSuggestions,
  initialQuery = '',
  chatbot = null,
}: AiChatViewProps) {
  const t = useTranslations('AiChat');
  const chat = useAiChat({
    initialList,
    initialSuggestions,
    initialQuery,
  });

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-4">
      <div className="shrink-0">
        <PageHeader
          title={t('title')}
          description={t('description')}
          actions={
            <Button
              variant="outline"
              className="hidden rounded-xl sm:inline-flex"
              nativeButton={false}
              render={<Link href="/ai-signals" />}
            >
              <Sparkles />
              {t('viewAiSignals')}
            </Button>
          }
        />
      </div>

      {chatbot && !chatbot.included ? (
        <div className="border-border bg-card flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3">
          <p className="text-muted-foreground text-sm">{t('basicAssistant')}</p>
          <UpgradeButton plan={chatbot.upgrade_plan} />
        </div>
      ) : null}

      <Card className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0">
        <CardContent className="grid h-[max(26rem,calc(100svh-14rem))] min-h-0 grid-cols-1 grid-rows-[minmax(0,1fr)] p-0 lg:h-[max(26rem,calc(100svh-11.25rem))] lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="hidden h-full overflow-hidden lg:block">
            <ChatConversationsList
              items={chat.conversations}
              activeId={chat.activeId}
              pending={chat.pending}
              onSelect={chat.selectConversation}
              onCreate={chat.newConversation}
              onDelete={chat.deleteConversation}
            />
          </div>

          <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            <ChatPanel chat={chat} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
