'use server';

import { api } from '@/shared/lib/api';
import { getAuthToken } from '@/features/auth/session';
import type { ApiSuccessResponse } from '@/features/auth/types';

type Ticket = { ticket: string; expires_at: string; socket_url: string };

/**
 * A short-lived socket ticket, minted with the session cookie on the server.
 *
 * The session token is httpOnly precisely so page JavaScript cannot read it;
 * the socket client runs in page JavaScript. The ticket can only identify the
 * user to the relay — every other API route refuses it — so handing it to the
 * browser gives up nothing.
 */
export async function getRealtimeTicketAction(): Promise<string | null> {
  const token = await getAuthToken();
  if (!token) return null;

  try {
    const response = await api.post<ApiSuccessResponse<Ticket>>(
      '/user/realtime/ticket',
      {},
      { token, cache: 'no-store' },
    );

    return response.data.ticket;
  } catch {
    // No ticket means no live updates, not a broken page: everything on
    // screen was rendered from the API and stays correct, just not moving.
    return null;
  }
}
