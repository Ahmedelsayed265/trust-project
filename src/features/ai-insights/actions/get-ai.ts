'use server';

import type { ApiSuccessResponse } from '@/features/auth/types';
import { requireAuth } from '@/features/auth/session';
import { toAiFailure } from '@/features/ai-insights/lib/ai-error';
import type {
  AiOverview,
  AiPrediction,
  AiResult,
} from '@/features/ai-insights/types';
import { api } from '@/shared/lib/api';

async function read<T>(path: string): Promise<AiResult<T>> {
  const token = await requireAuth();
  try {
    const response = await api.get<ApiSuccessResponse<T>>(path, {
      token,
      cache: 'no-store',
    });
    return { ok: true, data: response.data };
  } catch (error) {
    return toAiFailure(error);
  }
}

export async function getAiOverviewAction() {
  return read<AiOverview>('/user/ai');
}

export async function getAiPredictionsAction() {
  return read<AiPrediction[]>('/user/ai/predictions');
}

export async function getAiPredictionAction(symbol: string) {
  return read<AiPrediction>(
    `/user/ai/predictions/${encodeURIComponent(symbol)}`,
  );
}
