import type { SupabaseClient } from '@supabase/supabase-js';
import { AuthError } from '@supabase/supabase-js';

import type { Locale } from '@i18n/types/locale';

import type { Credentials, NewAccount } from '../types/auth';
import { getSupabaseClient } from './getSupabaseClient';
import { normalizeInvitationCode } from './normalizeInvitationCode';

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
  signUp: async ({ email, invitationCode = '', locale, password }: NewAccount) => {
    const client = getClient();
    const code = normalizeInvitationCode(invitationCode);
    const { data: isOpen, error: checkError } = await client.rpc('is_invitation_open', {
      invitation_code: code,
    });
    if (checkError) throw checkError;
    if (!isOpen) throw new AuthError('Invitation refused', 400, 'invitation_invalid');

    const { data, error } = await client.auth.signUp({
      email,
      options: {
        data: { invitation_code: code, locale },
        emailRedirectTo: getCallbackUrl('/binders'),
      },
      password,
    });
    if (error) throw error;
    return { isSignedIn: data.session !== null };
  },
  signOut: () => throwOnError(getClient().auth.signOut({ scope: 'local' })),
  requestReset: ({ email }: Credentials) =>
    throwOnError(
      getClient().auth.resetPasswordForEmail(email, {
        redirectTo: getCallbackUrl('/reset-password'),
      }),
    ),
  saveLocale: async (locale: Locale) => {
    const { auth } = getClient();
    const { data, error } = await auth.getSession();
    if (error) throw error;
    if (data.session) await throwOnError(auth.updateUser({ data: { locale } }));
  },
  saveMissingLocale: async (locale: Locale) => {
    const { auth } = getClient();
    const { data, error } = await auth.getSession();
    if (error) throw error;
    if (data.session && !data.session.user.user_metadata.locale)
      await throwOnError(auth.updateUser({ data: { locale } }));
  },
  updatePassword: ({ password }: Credentials) =>
    throwOnError(getClient().auth.updateUser({ password })),
});

export const authRepository = createAuthRepository(getSupabaseClient);
