import { describe, expect, it } from 'vitest';
import {
  hasAiCoverage,
  planLabelKey,
  riskLevel,
  safeCitations,
} from '@/features/ai-insights/lib/ai-display';

describe('safeCitations', () => {
  it('keeps web links only, once each', () => {
    const links = safeCitations([
      { title: 'A', url: 'https://www.example.com/a' },
      { title: 'A again', url: 'https://www.example.com/a' },
      { title: 'Bad', url: 'javascript:alert(1)' },
      { title: 'Broken', url: 'not a url' },
      { title: null, url: 'http://news.test/b' },
      { title: 'None', url: null },
    ]);
    expect(links).toEqual([
      { url: 'https://www.example.com/a', host: 'example.com', title: 'A' },
      { url: 'http://news.test/b', host: 'news.test', title: 'news.test' },
    ]);
  });

  it('survives a missing list', () => {
    expect(safeCitations(undefined)).toEqual([]);
  });
});

describe('labels', () => {
  it('knows covered classes, plans and levels, and nothing else', () => {
    expect(hasAiCoverage('crypto')).toBe(true);
    expect(hasAiCoverage('forex')).toBe(false);
    expect(planLabelKey('market-intel-pro')).toBe('planMarketIntelPro');
    expect(planLabelKey('toString')).toBeNull();
    expect(riskLevel('HIGH')).toBe('high');
    expect(riskLevel('weird')).toBeNull();
  });
});
