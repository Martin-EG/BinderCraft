import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { RevisionConflictError } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { saveWorkspace } from './saveWorkspace';
import { startSaveRetry } from './startSaveRetry';

const getStatus = () => useWorkspaceStore.getState().saveStatus;
const failingSave = () =>
  vi.fn<(binder: Binder) => Promise<Binder>>().mockRejectedValue(new Error('Offline'));
const setOnline = (isOnline: boolean) =>
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(isOnline);
const reconnect = async () => {
  setOnline(true);
  window.dispatchEvent(new Event('online'));
  await vi.advanceTimersByTimeAsync(0);
};

let stop: () => void;
const start = async (save: ReturnType<typeof failingSave>) => {
  const repository = createRepositoryStub({ save });
  stop = startSaveRetry(repository);
  await saveWorkspace(repository);
};

beforeEach(() => {
  vi.useFakeTimers();
  useWorkspaceStore.getState().open(buildBinder());
});

afterEach(() => {
  stop();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('startSaveRetry', () => {
  it('waits longer each time and then stops', async () => {
    const save = failingSave();
    await start(save);

    for (const [delay, calls] of [
      [2000, 2],
      [4000, 3],
      [8000, 4],
      [16000, 5],
      [32000, 6],
    ] as const) {
      await vi.advanceTimersByTimeAsync(delay - 1);
      expect(save).toHaveBeenCalledTimes(calls - 1);
      await vi.advanceTimersByTimeAsync(1);
      expect(save).toHaveBeenCalledTimes(calls);
    }
    await vi.advanceTimersByTimeAsync(600_000);

    expect(save).toHaveBeenCalledTimes(6);
    expect(getStatus()).toBe('error');
  });

  it('waits for the connection and saves as soon as it returns', async () => {
    setOnline(false);
    const save = failingSave();
    await start(save);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(save).toHaveBeenCalledOnce();

    save.mockImplementation(async (binder) => ({ ...binder, revision: 2 }));
    await reconnect();

    expect(save).toHaveBeenCalledTimes(2);
    expect(getStatus()).toBe('saved');
  });

  it('starts a new series after the connection returns', async () => {
    const save = failingSave();
    await start(save);
    await vi.advanceTimersByTimeAsync(600_000);
    await reconnect();
    await vi.advanceTimersByTimeAsync(2000);

    expect(save).toHaveBeenCalledTimes(8);
  });

  it('leaves a conflict and a saved binder alone', async () => {
    const save = failingSave().mockRejectedValue(new RevisionConflictError());
    await start(save);
    await reconnect();
    await vi.advanceTimersByTimeAsync(600_000);
    expect(save).toHaveBeenCalledOnce();

    useWorkspaceStore.getState().open(buildBinder());
    await reconnect();
    expect(save).toHaveBeenCalledOnce();
  });

  it('stops with the workspace', async () => {
    const save = failingSave();
    await start(save);
    stop();
    await reconnect();
    await vi.advanceTimersByTimeAsync(600_000);

    expect(save).toHaveBeenCalledOnce();
  });
});
