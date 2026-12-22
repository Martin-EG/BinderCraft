import { describe, expect, it, vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';

import { getPendingSave, readAfterSave, trackSave } from './pendingSave';

const binder = buildBinder();

describe('pendingSave', () => {
  it('reads only after the active save finishes', async () => {
    const saving = Promise.withResolvers<Binder>();
    void trackSave(binder, saving.promise);
    const read = vi.fn(async () => 'latest');
    const result = readAfterSave(read);
    await Promise.resolve();
    expect(read).not.toHaveBeenCalled();

    saving.resolve({ ...binder, revision: 5 });

    expect(await result).toBe('latest');
    expect(getPendingSave().binder).toBe(binder);
    expect(await getPendingSave().revision).toBe(5);
  });

  it('does not block reads after a failure', async () => {
    const saving = Promise.reject(new Error('Offline'));
    await expect(trackSave(binder, saving)).rejects.toThrow('Offline');

    expect(await readAfterSave(async () => 'stored')).toBe('stored');
    expect(await getPendingSave().revision).toBeNull();
  });
});
