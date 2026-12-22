import type { SupabaseClient } from '@supabase/supabase-js';
import { AuthApiError } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { createAuthRepository } from './authRepository';

const credentials = { email: 'collector@example.com', password: 'long-password' };

const setup = (error: Error | null = null) => {
  const respond = () => vi.fn(async () => ({ data: {}, error }));
  const auth = {
    signInWithPassword: respond(),
    signUp: respond(),
    signOut: respond(),
    resetPasswordForEmail: respond(),
    updateUser: respond(),
  };
  const client = { auth } as unknown as SupabaseClient;
  return { auth, repository: createAuthRepository(() => client) };
};

describe('authRepository', () => {
  it('signs in and signs out only this browser', async () => {
    const { auth, repository } = setup();
    await repository.signIn(credentials);
    await repository.signOut();

    expect(auth.signInWithPassword).toHaveBeenCalledExactlyOnceWith(credentials);
    expect(auth.signOut).toHaveBeenCalledExactlyOnceWith({ scope: 'local' });
  });

  it('returns email links to this site', async () => {
    const { auth, repository } = setup();
    await repository.signUp(credentials);
    await repository.requestReset(credentials);
    const callback = `${window.location.origin}/auth/callback`;

    expect(auth.signUp).toHaveBeenCalledExactlyOnceWith({
      ...credentials,
      options: { emailRedirectTo: `${callback}?next=%2F` },
    });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledExactlyOnceWith(
      credentials.email,
      { redirectTo: `${callback}?next=%2Freset-password` },
    );
  });

  it('updates only the password', async () => {
    const { auth, repository } = setup();
    await repository.updatePassword(credentials);

    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({
      password: credentials.password,
    });
  });

  it('throws provider errors', async () => {
    const error = new AuthApiError('Invalid', 400, 'invalid_credentials');

    await expect(setup(error).repository.signIn(credentials)).rejects.toBe(error);
  });
});
