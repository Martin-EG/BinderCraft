import type { SupabaseClient } from '@supabase/supabase-js';
import { AuthApiError } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { createAuthRepository } from './authRepository';

const credentials = { email: 'collector@example.com', password: 'long-password' };

const invited = {
  ...credentials,
  invitationCode: 'a1b2-c3d4-e5f6',
  locale: 'es',
} as const;

const setup = (error: Error | null = null, isOpen = true) => {
  const respond = () => vi.fn(async () => ({ data: {}, error }));
  const auth = {
    getSession: vi.fn(async () => ({ data: { session: {} as object | null }, error })),
    signInWithPassword: respond(),
    signUp: vi.fn(async () => ({ data: { session: null as object | null }, error })),
    signOut: respond(),
    resetPasswordForEmail: respond(),
    updateUser: respond(),
  };
  const rpc = vi.fn(async () => ({ data: isOpen, error: null as Error | null }));
  const client = { auth, rpc } as unknown as SupabaseClient;
  return { auth, rpc, repository: createAuthRepository(() => client) };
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
    expect(await repository.signUp(invited)).toEqual({ isSignedIn: false });
    await repository.requestReset(credentials);
    const callback = `${window.location.origin}/auth/callback`;

    expect(auth.signUp).toHaveBeenCalledExactlyOnceWith({
      ...credentials,
      options: {
        data: { invitation_code: 'A1B2C3D4E5F6', locale: 'es' },
        emailRedirectTo: `${callback}?next=%2Fbinders`,
      },
    });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledExactlyOnceWith(
      credentials.email,
      { redirectTo: `${callback}?next=%2Freset-password` },
    );
  });

  it('knows when no email confirmation is needed', async () => {
    const { auth, repository } = setup();
    auth.signUp.mockResolvedValue({ data: { session: {} }, error: null });

    expect(await repository.signUp(invited)).toEqual({ isSignedIn: true });
  });

  it('stops before sign-up when the code does not work', async () => {
    const { auth, repository, rpc } = setup(null, false);
    await expect(repository.signUp(invited)).rejects.toMatchObject({
      code: 'invitation_invalid',
    });
    rpc.mockResolvedValue({ data: false, error: new Error('Offline') });
    await expect(repository.signUp({ ...credentials, locale: 'en' })).rejects.toThrow(
      'Offline',
    );

    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('updates only the password', async () => {
    const { auth, repository } = setup();
    await repository.updatePassword(credentials);

    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({
      password: credentials.password,
    });
  });

  it('saves the language on the account of a signed-in person', async () => {
    const { auth, repository } = setup();
    await repository.saveLocale('es');

    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({ data: { locale: 'es' } });
  });

  it('changes no account for a signed-out visitor', async () => {
    const { auth, repository } = setup();
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    await repository.saveLocale('es');

    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it('saves a language only on an account that has none', async () => {
    const { auth, repository } = setup();
    const openSession = (metadata: object) =>
      auth.getSession.mockResolvedValue({
        data: { session: { user: { user_metadata: metadata } } },
        error: null,
      });
    openSession({ locale: 'en' });
    await repository.saveMissingLocale('es');
    expect(auth.updateUser).not.toHaveBeenCalled();

    openSession({});
    await repository.saveMissingLocale('es');
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({ data: { locale: 'es' } });
  });

  it('throws provider errors', async () => {
    const error = new AuthApiError('Invalid', 400, 'invalid_credentials');

    await expect(setup(error).repository.signIn(credentials)).rejects.toBe(error);
    await expect(setup(error).repository.signUp(invited)).rejects.toBe(error);
    await expect(setup(error).repository.saveLocale('es')).rejects.toBe(error);
    await expect(setup(error).repository.saveMissingLocale('es')).rejects.toBe(error);
  });
});
