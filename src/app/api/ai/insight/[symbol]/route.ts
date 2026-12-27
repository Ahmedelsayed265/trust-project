import { NextResponse } from 'next/server';
import type { ApiSuccessResponse } from '@/features/auth/types';
import { getAuthToken } from '@/features/auth/session';
import { toAiFailure } from '@/features/ai-insights/lib/ai-error';
import type { AiPrediction, AiResult } from '@/features/ai-insights/types';
import { api } from '@/shared/lib/api';

/*
 * A route, not a server action. The browser runs server actions one at a time,
 * and this one waits on a news search and an LLM: as an action it would hold
 * back everything behind it, including placing an order.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ symbol: string }> },
): Promise<NextResponse<AiResult<AiPrediction>>> {
  const { symbol } = await params;
  const token = await getAuthToken();

  if (!token) {
    return NextResponse.json(
      { ok: false, code: 'unavailable', requiredPlan: null },
      { status: 401 },
    );
  }

  try {
    const response = await api.get<ApiSuccessResponse<AiPrediction>>(
      `/user/ai/insight/${encodeURIComponent(symbol)}`,
      { token, cache: 'no-store', signal: request.signal },
    );
    return NextResponse.json({ ok: true, data: response.data });
  } catch (error) {
    // The body carries the reason; the page branches on that, not the status.
    return NextResponse.json(toAiFailure(error));
  }
}
