import { describe, expect, it } from 'vitest';
import { revealed, splitForReveal } from '@/features/ai-chat/lib/stream-text';

const TEXT =
  'افتح [إشارات ال AI](/ai-signals) الآن.\n\n- **سعر البيتكوين** 47,000\n1. **[BTC/USDT](/markets/BTCUSDT)** ok';

describe('stream-text', () => {
  it('ends on exactly the original text', () => {
    const pieces = splitForReveal(TEXT);
    expect(revealed(pieces, pieces.length)).toBe(TEXT);
  });

  it('never shows half a link or an open bold run', () => {
    const pieces = splitForReveal(TEXT);
    for (let count = 1; count <= pieces.length; count += 1) {
      const text = revealed(pieces, count);
      expect((text.match(/\*\*/g) ?? []).length % 2).toBe(0);
      expect(text.replace(/\[[^\]]+\]\([^)]+\)/g, '')).not.toMatch(/[[\]]/);
    }
  });
});
