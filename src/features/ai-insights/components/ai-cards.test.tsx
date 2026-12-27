import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import messages from '../../../../messages/en.json';

const getAiPredictionAction = vi.fn();

vi.mock('@/features/ai-insights/actions/get-ai', () => ({
  getAiPredictionAction: (...args: unknown[]) => getAiPredictionAction(...args),
}));
vi.mock('@/shared/realtime', () => ({
  useRealtime: () => ({ signalsVersion: 0 }),
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children?: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

import { PredictionCard } from '@/features/ai-insights/components/prediction-card';
import { RiskInsightCard } from '@/features/ai-insights/components/risk-insight-card';

const prediction = {
  id: 1,
  symbol: 'BTCUSDT',
  signal: 'hold',
  confidence: 99.9,
  executable: false,
  external_risk: { included: false, upgrade_plan: 'market-intel-pro' },
  reference_price: 100,
  horizon_minutes: 10,
  is_expired: false,
  generated_at: '2026-12-22T21:30:00Z',
};

function show(ui: React.ReactNode) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      {ui}
    </NextIntlClientProvider>,
  );
}

describe('PredictionCard', () => {
  beforeEach(() => getAiPredictionAction.mockReset());

  it('shows HOLD as waiting, without its confidence', async () => {
    getAiPredictionAction.mockResolvedValue({ ok: true, data: prediction });
    show(<PredictionCard symbol="BTCUSDT" />);
    expect(await screen.findByText('Wait')).toBeInTheDocument();
    expect(screen.queryByText('99.9%')).not.toBeInTheDocument();
  });

  it('says when a BUY did not pass the checks', async () => {
    getAiPredictionAction.mockResolvedValue({
      ok: true,
      data: { ...prediction, signal: 'buy', confidence: 71 },
    });
    show(<PredictionCard symbol="BTCUSDT" />);
    expect(await screen.findByText(/did not pass/)).toBeInTheDocument();
    expect(screen.getByText('71%')).toBeInTheDocument();
  });

  it('offers the plan that unlocks it', async () => {
    getAiPredictionAction.mockResolvedValue({
      ok: false,
      code: 'plan_required',
      requiredPlan: 'signal-guard',
    });
    show(<PredictionCard symbol="BTCUSDT" />);
    expect(await screen.findByRole('link')).toHaveAttribute(
      'href',
      '/profile/plans/signal-guard',
    );
  });
});

describe('RiskInsightCard', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('asks only on click, then shows the read', async () => {
    fetchMock.mockResolvedValue({
      json: async () => ({
        ok: true,
        data: {
          ...prediction,
          external_risk: {
            included: true,
            risk_level: 'high',
            sentiment: 'negative',
            risk_factors: ['ETF outflows'],
            summary: 'Weak headlines.',
            citations: [{ title: 'Bad', url: 'javascript:alert(1)' }],
          },
        },
      }),
    });
    show(<RiskInsightCard symbol="BTCUSDT" />);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button'));
    expect(await screen.findByText('High risk')).toBeInTheDocument();
    expect(screen.getByText('ETF outflows')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('reports an outage and lets the user retry', async () => {
    fetchMock.mockRejectedValue(new Error('down'));
    show(<RiskInsightCard symbol="BTCUSDT" />);
    fireEvent.click(screen.getByRole('button'));
    expect(await screen.findByText(/couldn't answer/)).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeEnabled();
  });
});
