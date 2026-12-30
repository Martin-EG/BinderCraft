import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { RevisionConflictError } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { createServerStub } from '../testing/createServerStub';
import { saveWorkspace } from './saveWorkspace';

const binder = buildBinder([{}, {}]);

beforeEach(() => {
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(binder);
});

describe('saveWorkspace', () => {
  it('advances the saved revision', async () => {
    await saveWorkspace(createRepositoryStub());

    expect(useWorkspaceStore.getState()).toMatchObject({
      saveStatus: 'saved',
      session: { revision: 2, savedBinder: binder },
    });
  });

  it.each([
    [new RevisionConflictError(), 'conflict'],
    [new Error('Quota exceeded'), 'error'],
  ])('keeps local changes after %s', async (error, saveStatus) => {
    await saveWorkspace(createRepositoryStub({ save: vi.fn().mockRejectedValue(error) }));

    expect(useWorkspaceStore.getState()).toMatchObject({
      saveStatus,
      session: { revision: 1, failedBinder: binder, history: { present: binder } },
    });
  });

  it('recovers when the answer of a save is lost', async () => {
    const server = createServerStub(binder);
    const lose = async (sent: Binder): Promise<Binder> => {
      await server.repository.save(sent);
      throw new Error('Offline');
    };
    await saveWorkspace(createRepositoryStub({ save: lose }));
    useWorkspaceStore
      .getState()
      .execute({ type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 });
    await saveWorkspace(server.repository);

    const { saveStatus, session } = useWorkspaceStore.getState();
    expect(saveStatus).toBe('saved');
    expect(session).toMatchObject({ revision: 3, unconfirmed: [] });
    expect(server.read().leaves.map(({ id }) => id)).toEqual(['leaf-1', 'leaf-0']);
  });

  it('does not keep a save that started offline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValueOnce(false);
    const save = vi.fn().mockRejectedValue(new Error('Offline'));
    await saveWorkspace(createRepositoryStub({ save }));

    expect(useWorkspaceStore.getState()).toMatchObject({
      saveStatus: 'error',
      session: { failedBinder: binder, unconfirmed: [] },
    });
  });

  it('ignores results after the session closes', async () => {
    const pending = saveWorkspace(createRepositoryStub());
    useWorkspaceStore.getState().close();
    await pending;

    expect(useWorkspaceStore.getState().session).toBeNull();
  });

  it('does nothing without a session', async () => {
    const repository = createRepositoryStub();
    useWorkspaceStore.getState().close();
    await saveWorkspace(repository);

    expect(repository.save).not.toHaveBeenCalled();
  });
});
