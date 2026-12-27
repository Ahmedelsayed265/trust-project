'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Bot, Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { ChatRichText } from '@/features/ai-chat/components/chat-rich-text';
import { ChatStreamedText } from '@/features/ai-chat/components/chat-streamed-text';
import type { ChatMessage } from '@/features/ai-chat/types';

/** Closer to the end than this, the reader is following along. */
const FOLLOW_PX = 80;

function CopyButton({ text }: { text: string }) {
  const t = useTranslations('AiChat');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label={t(copied ? 'copied' : 'copy')}
      onClick={() => {
        // The reader wants the words, not the Markdown around them.
        const plain = text
          .replace(/\[([^\]\n]+)\]\([^)\s]*\)/g, '$1')
          .replaceAll('**', '');
        navigator.clipboard
          ?.writeText(plain)
          .then(() => setCopied(true))
          .catch(() => toast.error(t('copyFailed')));
      }}
      className="text-muted-foreground hover:bg-muted hover:text-foreground -ms-2 flex size-8 items-center justify-center rounded-lg transition-colors"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  );
}

function AssistantAvatar() {
  return (
    <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full">
      <Bot className="size-4" />
    </div>
  );
}

export function ChatMessageList({
  messages,
  thinking,
  streamingId,
  onStreamed,
}: {
  messages: ChatMessage[];
  thinking: boolean;
  /** The reply being typed out, if any. */
  streamingId: number | null;
  onStreamed: () => void;
}) {
  const t = useTranslations('AiChat');
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);

  // A sent message always brings the reader back to the end.
  useEffect(() => {
    if (!thinking) return;
    followRef.current = true;
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [thinking]);

  // Follow the text as it grows, unless the reader has scrolled up to read.
  useEffect(() => {
    const box = scrollRef.current;
    const content = contentRef.current;
    if (!box || !content || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (followRef.current) box.scrollTop = box.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={scrollRef}
      onScroll={(event) => {
        const box = event.currentTarget;
        followRef.current =
          box.scrollHeight - box.scrollTop - box.clientHeight < FOLLOW_PX;
      }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6"
    >
      <div ref={contentRef} className="mx-auto w-full max-w-3xl space-y-6">
        {messages.map((message) => {
          if (message.role === 'user') {
            return (
              <div key={message.id} className="flex justify-end">
                <div
                  dir="auto"
                  className="bg-muted text-foreground max-w-[85%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed wrap-anywhere whitespace-pre-wrap sm:max-w-[70%]"
                >
                  {message.content}
                </div>
              </div>
            );
          }

          const streaming = message.id === streamingId;
          return (
            <div key={message.id} className="flex gap-3">
              <AssistantAvatar />
              <div className="text-foreground min-w-0 flex-1 pt-1 text-[15px] leading-7 wrap-anywhere">
                {streaming ? (
                  <ChatStreamedText
                    text={message.content}
                    onDone={onStreamed}
                  />
                ) : (
                  <>
                    <ChatRichText text={message.content} />
                    <CopyButton text={message.content} />
                  </>
                )}
              </div>
            </div>
          );
        })}

        {thinking ? (
          <div className="flex gap-3" role="status">
            <AssistantAvatar />
            <div className="flex h-8 items-center gap-1">
              <span className="sr-only">{t('thinking')}</span>
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}ms` }}
                  className="bg-muted-foreground/60 size-2 animate-bounce rounded-full motion-reduce:animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
