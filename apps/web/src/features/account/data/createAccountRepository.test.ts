import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { createAccountRepository } from './createAccountRepository';

const setup = (email?: string, error: Error | null = null) => {
  const session = email ? { user: { email } } : null;
  const rpc = vi.fn(async () => ({ error }));
  const client = {
    auth: { getSession: async () => ({ data: { session }, error }) },
    rpc,
  } as unknown as SupabaseClient;
  return { repository: createAccountRepository(() => client), rpc };
};

describe('createAccountRepository', () => {
  it('reads the email of the account', async () => {
    expect(await setup('me@example.com').repository.getEmail()).toBe('me@example.com');
    expect(await setup().repository.getEmail()).toBeNull();
  });

  it('removes the account', async () => {
    const { repository, rpc } = setup();
    await repository.remove();

    expect(rpc).toHaveBeenCalledExactlyOnceWith('delete_account');
  });

  it('reports failures', async () => {
    const { repository } = setup(undefined, new Error('Offline'));

    await expect(repository.getEmail()).rejects.toThrow('Offline');
    await expect(repository.remove()).rejects.toThrow('Offline');
  });
});
