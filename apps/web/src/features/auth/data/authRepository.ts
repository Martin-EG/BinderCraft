import type { AuthError, SupabaseClient } from '@supabase/supabase-js';

import type { Credentials } from '../types/auth';
import { getSupabaseClient } from './getSupabaseClient';

const throwOnError = async (
  request: Promise<{ readonly error: AuthError | null }>,
): Promise<void> => {
  const { error } = await request;
  if (error) throw error;
};

const getCallbackUrl = (nextPath: string): string =>
  `${window.location.origin}/auth/callback?${new URLSearchParams({ next: nextPath })}`;

export const createAuthRepository = (getClient: () => SupabaseClient) => ({
  signIn: (credentials: Credentials) =>
    throwOnError(getClient().auth.signInWithPassword(credentials)),
  signUp: (credentials: Credentials) =>
    throwOnError(
      getClient().auth.signUp({
        ...credentials,
        options: { emailRedirectTo: getCallbackUrl('/') },
      }),
    ),
  signOut: () => throwOnError(getClient().auth.signOut({ scope: 'local' })),
  requestReset: ({ email }: Credentials) =>
    throwOnError(
      getClient().auth.resetPasswordForEmail(email, {
        redirectTo: getCallbackUrl('/reset-password'),
      }),
    ),
  updatePassword: ({ password }: Credentials) =>
    throwOnError(getClient().auth.updateUser({ password })),
});

export const authRepository = createAuthRepository(getSupabaseClient);
