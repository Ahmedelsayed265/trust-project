'use server';

import type { AuthUser, LoginApiResponse } from '@/features/auth/types';
import type { LoginFormValues } from '@/features/auth/schemas/auth';
import { api, mapActionError, ApiError } from '@/shared/lib/api';
import { setAuthToken } from '@/features/auth/session';

export type LoginActionResult =
  | { ok: true; data: AuthUser }
  | {
      ok: false;
      twoFactorRequired: true;
      email: string;
      message: string;
    }
  | {
      ok: false;
      twoFactorRequired?: false;
      message: string;
      errors?: Record<string, string[]>;
      status?: number;
    };

function readTwoFactorChallenge(
  error: ApiError,
  fallbackEmail: string,
): { email: string } | null {
  if (error.status !== 409) return null;

  const data = error.body?.data;
  if (data && typeof data === 'object') {
    const payload = data as {
      two_factor_required?: boolean;
      email?: string;
    };
    if (payload.two_factor_required) {
      return { email: payload.email || fallbackEmail };
    }
  }

  if (/two-factor/i.test(error.message)) {
    return { email: fallbackEmail };
  }

  return null;
}

export async function loginAction(
  input: LoginFormValues,
): Promise<LoginActionResult> {
  const { email, password, remember = false, two_factor_code } = input;

  try {
    const response = await api.post<LoginApiResponse>('/user/auth/login', {
      email,
      password,
      remember,
      device_name: 'web',
      ...(two_factor_code ? { two_factor_code } : {}),
    });

    const user = response.data;
    if (!user?.token) {
      return {
        ok: false,
        message: 'Login succeeded but no token was returned.',
      };
    }

    // Unverified users must complete OTP before getting a session cookie.
    if (!user.email_verified) {
      return { ok: true, data: user };
    }

    await setAuthToken(user.token, remember);

    return { ok: true, data: user };
  } catch (error) {
    if (error instanceof ApiError) {
      const challenge = readTwoFactorChallenge(error, email);
      if (challenge) {
        return {
          ok: false,
          twoFactorRequired: true,
          email: challenge.email,
          message: error.message,
        };
      }
    }

    return mapActionError(error, 'Invalid email or password.');
  }
}
