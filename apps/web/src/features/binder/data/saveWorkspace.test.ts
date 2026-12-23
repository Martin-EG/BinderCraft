import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { RevisionConflictError } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { saveWorkspace } from './saveWorkspace';

const binder = buildBinder();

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
