import { ApiError } from '@/shared/lib/api/types';
import type { AiErrorCode, AiFailure } from '@/features/ai-insights/types';

const KNOWN: AiErrorCode[] = [
  'plan_required',
  'no_prediction',
  'market_closed',
];

/** The API says what went wrong in `data.error_code`; anything else is an outage. */
export function toAiFailure(error: unknown): AiFailure {
  const data =
    error instanceof ApiError
      ? (error.body?.data as
          { error_code?: string; required_plan?: string | null } | undefined)
      : undefined;
  const code = KNOWN.find((known) => known === data?.error_code);

  return {
    ok: false,
    code: code ?? 'unavailable',
    requiredPlan: data?.required_plan ?? null,
  };
}
