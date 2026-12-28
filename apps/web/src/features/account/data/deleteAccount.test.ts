import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { authRepository } from '@features/auth/data/authRepository';
import { artworkStorage } from '@features/images/data/artworkStorage';

import { accountRepository } from './accountRepository';
import { deleteAccount } from './deleteAccount';

const steps: string[] = [];
const record = (step: string) => async () => {
  steps.push(step);
};

beforeEach(() => {
  steps.length = 0;
  vi.spyOn(accountRepository, 'getEmail').mockResolvedValue('me@example.com');
  vi.spyOn(authRepository, 'signIn').mockImplementation(record('password'));
  vi.spyOn(artworkStorage, 'removeAll').mockImplementation(record('files'));
  vi.spyOn(accountRepository, 'remove').mockImplementation(record('account'));
  vi.spyOn(authRepository, 'signOut').mockImplementation(record('session'));
});
afterEach(() => vi.restoreAllMocks());

describe('deleteAccount', () => {
  it('checks the password before it removes files and then the account', async () => {
    await deleteAccount('secret');

    expect(steps).toEqual(['password', 'files', 'account', 'session']);
    expect(authRepository.signIn).toHaveBeenCalledExactlyOnceWith({
      email: 'me@example.com',
      password: 'secret',
    });
  });

  it('removes nothing with a wrong password or without a session', async () => {
    vi.mocked(authRepository.signIn).mockRejectedValueOnce(new Error('Wrong'));
    await expect(deleteAccount('wrong')).rejects.toThrow('Wrong');
    vi.mocked(accountRepository.getEmail).mockResolvedValueOnce(null);
    await expect(deleteAccount('secret')).rejects.toThrow('Authentication required');

    expect(steps).toEqual([]);
  });

  it('keeps the account when files remain', async () => {
    vi.mocked(artworkStorage.removeAll).mockRejectedValueOnce(new Error('Offline'));
    await expect(deleteAccount('secret')).rejects.toThrow('Offline');

    expect(accountRepository.remove).not.toHaveBeenCalled();
  });

  it('succeeds when only the sign-out fails', async () => {
    vi.mocked(authRepository.signOut).mockRejectedValueOnce(new Error('Offline'));

    await expect(deleteAccount('secret')).resolves.toBeUndefined();
  });
});
