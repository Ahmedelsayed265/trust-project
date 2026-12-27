'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChatRichText } from '@/features/ai-chat/components/chat-rich-text';
import { revealed, splitForReveal } from '@/features/ai-chat/lib/stream-text';

const TICK_MS = 35;
/** A long answer speeds up rather than keeping the reader waiting. */
const MAX_MS = 5000;

export function ChatStreamedText({
  text,
  onDone,
}: {
  text: string;
  onDone: () => void;
}) {
  const pieces = useMemo(() => splitForReveal(text), [text]);
  const [count, setCount] = useState(1);
  const done = count >= pieces.length;

  useEffect(() => {
    if (
      done ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      onDone();
      return;
    }

    const step = Math.max(1, Math.ceil(pieces.length / (MAX_MS / TICK_MS)));
    const timer = setTimeout(() => setCount((n) => n + step), TICK_MS);
    return () => clearTimeout(timer);
  }, [count, done, pieces.length, onDone]);

  return <ChatRichText text={revealed(pieces, count)} />;
}
