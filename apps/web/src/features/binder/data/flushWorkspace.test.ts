import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { createServerStub } from '../testing/createServerStub';
import { flushWorkspace } from './flushWorkspace';
import { saveWorkspace } from './saveWorkspace';

const addLeaf = () =>
  useWorkspaceStore.getState().execute({
    type: 'addLeaf',
    leaf: {
      id: crypto.randomUUID(),
      front: { id: crypto.randomUUID(), side: 'front', placements: [] },
      back: { id: crypto.randomUUID(), side: 'back', placements: [] },
    },
  });

beforeEach(() => useWorkspaceStore.getState().open({ ...buildBinder(), revision: 3 }));

describe('flushWorkspace', () => {
  it('saves edits that autosave has not sent', async () => {
    const repository = createRepositoryStub();
    addLeaf();
    await flushWorkspace(repository);

    expect(repository.save).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ revision: 3 }),
    );
  });

  it('continues from a save that is still running after closing', async () => {
    const first = Promise.withResolvers<Binder>();
    const save = vi
      .fn<(binder: Binder) => Promise<Binder>>()
      .mockReturnValueOnce(first.promise)
      .mockImplementation(async (binder) => binder);
    const repository = createRepositoryStub({ save });
    addLeaf();
    const saving = saveWorkspace(repository);
    addLeaf();
    const flushing = flushWorkspace(repository);
    useWorkspaceStore.getState().close();
    expect(save).toHaveBeenCalledOnce();

    first.resolve({ ...buildBinder(), revision: 4 });
    await Promise.all([saving, flushing]);

    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.lastCall?.[0]).toMatchObject({ revision: 4 });
  });

  it('does nothing when everything is saved, saving or conflicted', async () => {
    const repository = createRepositoryStub();
    await flushWorkspace(repository);
    expect(repository.save).not.toHaveBeenCalled();

    addLeaf();
    const saving = saveWorkspace(repository);
    await flushWorkspace(repository);
    await saving;
    expect(repository.save).toHaveBeenCalledOnce();

    addLeaf();
    useWorkspaceStore.setState({ saveStatus: 'conflict' });
    await flushWorkspace(repository);
    expect(repository.save).toHaveBeenCalledOnce();
  });

  it('saves over an earlier save whose answer was lost', async () => {
    const server = createServerStub({ ...buildBinder(), revision: 3 });
    const lose = async (binder: Binder): Promise<Binder> => {
      await server.repository.save(binder);
      throw new Error('Offline');
    };
    addLeaf();
    await saveWorkspace(createRepositoryStub({ save: lose }));
    addLeaf();
    await flushWorkspace(server.repository);

    expect(server.read().revision).toBe(5);
    expect(server.read().leaves).toHaveLength(4);
  });

  it('never rejects while the page is closing', async () => {
    const save = vi.fn(async () => Promise.reject(new Error('Offline')));
    addLeaf();

    await expect(flushWorkspace(createRepositoryStub({ save }))).resolves.toBeUndefined();
  });
});
