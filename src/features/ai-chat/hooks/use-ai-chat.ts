'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  deleteChatConversationAction,
  getChatConversationAction,
  sendChatMessageAction,
} from '@/features/ai-chat/actions/chat';
import type {
  ChatListData,
  ChatMessage,
  ChatSuggestionsData,
} from '@/features/ai-chat/types';

/**
 * Keeps the open conversation in the address, so following a link out of a
 * reply and coming back, or reloading, returns to it.
 */
function rememberInUrl(id: number | null) {
  const url = new URL(window.location.href);
  url.searchParams.delete('q');
  if (id == null) url.searchParams.delete('c');
  else url.searchParams.set('c', String(id));
  window.history.replaceState(null, '', url);
}

export function useAiChat({
  initialList,
  initialSuggestions,
  initialQuery = '',
}: {
  initialList: ChatListData;
  initialSuggestions: ChatSuggestionsData;
  initialQuery?: string;
}) {
  const t = useTranslations('AiChat');
  const defaultSuggestions = initialList.suggestions.length
    ? initialList.suggestions
    : initialSuggestions.suggestions;

  const [conversations, setConversations] = useState(initialList.items);
  const [greeting] = useState(
    initialSuggestions.greeting || t('defaultGreeting'),
  );
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [outgoing, setOutgoing] = useState<ChatMessage | null>(null);
  const [input, setInput] = useState(initialQuery);
  const [pending, startTransition] = useTransition();
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const finishStreaming = useCallback(() => setStreamingId(null), []);
  // Changes when another conversation is opened, not when a new one gets its
  // id: remounting the list then would restart the reply being typed.
  const [listKey, setListKey] = useState(0);

  const linkedId = Number(useSearchParams().get('c')) || null;
  const [restoring, setRestoring] = useState(linkedId != null);
  // Only an address opened with a conversation restores one. The id this page
  // writes there itself is of a conversation already on screen.
  const restoredRef = useRef(linkedId == null);

  useEffect(() => {
    if (linkedId == null || restoredRef.current) return;
    restoredRef.current = true;
    void getChatConversationAction(linkedId).then((result) => {
      if (result.ok) {
        setActiveId(result.data.id);
        setMessages(result.data.messages);
      } else {
        // Deleted, or someone else's link.
        rememberInUrl(null);
      }
      setRestoring(false);
    });
  }, [linkedId]);

  function selectConversation(id: number) {
    startTransition(async () => {
      const result = await getChatConversationAction(id);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setActiveId(result.data.id);
      setMessages(result.data.messages);
      setStreamingId(null);
      setListKey((key) => key + 1);
      rememberInUrl(result.data.id);
    });
  }

  function resetToEmpty() {
    setActiveId(null);
    setMessages([]);
    setStreamingId(null);
    rememberInUrl(null);
  }

  function deleteConversation(id: number) {
    startTransition(async () => {
      const result = await deleteChatConversationAction(id);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setConversations((prev) => prev.filter((item) => item.id !== id));
      if (activeId === id) resetToEmpty();
      toast.success(t('toastDeleted'));
    });
  }

  function sendMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed || pending || restoring) return;

    const conversationId = activeId;
    setInput('');
    setStreamingId(null);
    // Shown at once: the hosted assistant can take the better part of a
    // minute, and a message that vanishes for that long looks lost.
    setOutgoing({
      id: -1,
      role: 'user',
      content: trimmed,
      meta: null,
      created_at: new Date().toISOString(),
    });
    startTransition(async () => {
      const result = await sendChatMessageAction({
        message: trimmed,
        conversation_id: conversationId ?? undefined,
      });

      if (!result.ok) {
        toast.error(result.message);
        setOutgoing(null);
        setInput((current) => current || trimmed);
        return;
      }

      const { conversation_id, user_message, reply } = result.data;
      setOutgoing(null);
      setActiveId(conversation_id);
      setStreamingId(reply.id);
      rememberInUrl(conversation_id);
      setMessages((prev) => {
        if (conversationId == null && prev.length === 0) {
          return [user_message, reply];
        }
        return [...prev, user_message, reply];
      });

      setConversations((prev) => {
        const existing = prev.find((item) => item.id === conversation_id);
        const summary = {
          id: conversation_id,
          title:
            existing?.title ??
            (trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed),
          messages_count: (existing?.messages_count ?? 0) + 2,
          last_message_at: reply.created_at,
          last_message_label: t('justNow'),
          created_at: existing?.created_at ?? reply.created_at,
        };
        return [summary, ...prev.filter((item) => item.id !== conversation_id)];
      });
    });
  }

  return {
    conversations,
    suggestions: defaultSuggestions,
    greeting,
    activeId,
    listKey,
    isEmpty: messages.length === 0 && !outgoing && !restoring,
    displayMessages: outgoing ? [...messages, outgoing] : messages,
    streamingId,
    finishStreaming,
    input,
    setInput,
    pending,
    thinking: outgoing != null || restoring,
    selectConversation,
    newConversation: resetToEmpty,
    deleteConversation,
    sendMessage,
  };
}
