import type { AiCitation } from '@/features/ai-insights/types';

/** Only these classes have a model behind them. */
export function hasAiCoverage(assetClass: string | null | undefined) {
  return assetClass === 'crypto' || assetClass === 'stocks';
}

const PLAN_LABELS = {
  'signal-guard': 'planSignalGuard',
  'signal-guard-plus': 'planSignalGuardPlus',
  'market-intel-pro': 'planMarketIntelPro',
} as const;

export function planLabelKey(plan: string | null | undefined) {
  return plan && Object.hasOwn(PLAN_LABELS, plan)
    ? PLAN_LABELS[plan as keyof typeof PLAN_LABELS]
    : null;
}

const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;
const SENTIMENTS = ['positive', 'neutral', 'negative', 'mixed'] as const;

export function riskLevel(value: string | null | undefined) {
  return RISK_LEVELS.find((level) => level === value?.toLowerCase()) ?? null;
}

export function sentiment(value: string | null | undefined) {
  return SENTIMENTS.find((item) => item === value?.toLowerCase()) ?? null;
}

/**
 * Citation links come from a web search on someone else's server, so only
 * plain web addresses become links — never `javascript:` or the like.
 */
export function safeCitations(citations: AiCitation[] | null | undefined) {
  const seen = new Set<string>();

  return (citations ?? []).flatMap(({ title, url }) => {
    // The same article often comes back from several regional mirrors.
    const label = title?.trim();
    if (!url || seen.has(url) || (label && seen.has(label))) return [];
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
        return [];
      seen.add(url);
      if (label) seen.add(label);
      const host = parsed.hostname.replace(/^www\./, '');
      return [{ url: parsed.href, host, title: label || host }];
    } catch {
      return [];
    }
  });
}
