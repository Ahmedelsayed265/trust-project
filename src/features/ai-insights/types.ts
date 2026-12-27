export type AiSide = 'buy' | 'sell' | 'hold';

export type AiCapability = 'signals' | 'chatbot' | 'memory' | 'external_risk';

export type AiOverview = {
  enabled: boolean;
  plan: string | null;
  capabilities: Record<
    AiCapability,
    { included: boolean; upgrade_plan: string | null }
  >;
  refresh_seconds: number;
  disclaimer: string;
};

export type AiCitation = { title: string | null; url: string | null };

export type AiExternalRisk =
  | { included: false; upgrade_plan: string | null }
  | {
      included: true;
      risk_level: string | null;
      sentiment: string | null;
      risk_factors: string[] | null;
      recommended_action: string | null;
      confidence_adjustment: number | null;
      summary: string | null;
      citations: AiCitation[];
    };

export type AiPrediction = {
  id: number;
  symbol: string;
  display_symbol: string | null;
  name: string | null;
  asset_class: string | null;
  mode: 'fast' | 'full';
  /** The gated decision. The only field to show or act on. */
  signal: AiSide;
  confidence: number;
  /** True only for a BUY/SELL both gates approved. */
  executable: boolean;
  external_risk: AiExternalRisk;
  reference_price: number | null;
  horizon_minutes: number;
  bar_at: string | null;
  expires_at: string | null;
  is_expired: boolean;
  generated_at: string | null;
};

export type AiErrorCode =
  'plan_required' | 'no_prediction' | 'market_closed' | 'unavailable';

export type AiFailure = {
  ok: false;
  code: AiErrorCode;
  requiredPlan: string | null;
};

export type AiResult<T> = { ok: true; data: T } | AiFailure;
