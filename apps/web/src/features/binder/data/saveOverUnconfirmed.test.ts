import { describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { RevisionConflictError } from '@bindercraft/shared/saving';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { createServerStub } from '../testing/createServerStub';
import { saveOverUnconfirmed } from './saveOverUnconfirmed';

const binder = { ...buildBinder(), name: 'Latest' };
const sent = { ...buildBinder(), name: 'Sent' };

describe('saveOverUnconfirmed', () => {
  it('saves once when the revision is current', async () => {
    const { repository } = createServerStub(buildBinder());

    const saved = await saveOverUnconfirmed(repository, {
      binder,
      revision: 1,
      unconfirmed: [sent],
    });

    expect(saved.revision).toBe(2);
    expect(repository.save).toHaveBeenCalledOnce();
  });

  it('continues after a save whose answer was lost', async () => {
    const server = createServerStub(buildBinder());
    await server.repository.save({ ...sent, revision: 1 });
    const onConfirm = vi.fn();

    const saved = await saveOverUnconfirmed(server.repository, {
      binder,
      revision: 1,
      unconfirmed: [{ ...buildBinder(), name: 'Never sent' }, sent],
      onConfirm,
    });

    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(sent, 2);
    expect(saved.revision).toBe(3);
    expect(server.read().name).toBe('Latest');
  });

  it('keeps changes made somewhere else', async () => {
    const server = createServerStub(buildBinder());
    await server.repository.save({ ...buildBinder(), name: 'Other tab', revision: 1 });

    await expect(
      saveOverUnconfirmed(server.repository, {
        binder,
        revision: 1,
        unconfirmed: [sent],
      }),
    ).rejects.toThrow(RevisionConflictError);
    expect(server.read().name).toBe('Other tab');
  });

  it('reports a lost connection while it checks an earlier save', async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(new RevisionConflictError())
      .mockRejectedValueOnce(new Error('Offline'));

    await expect(
      saveOverUnconfirmed(createRepositoryStub({ save }), {
        binder,
        revision: 1,
        unconfirmed: [sent],
      }),
    ).rejects.toThrow('Offline');
  });
});
