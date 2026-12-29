import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createLeaf } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { flushWorkspace } from './flushWorkspace';
import { saveWorkspace } from './saveWorkspace';
import { waitForSavedLeaf } from './waitForSavedLeaf';

const getStore = () => useWorkspaceStore.getState();
const failure = 'The leaf was not saved';
const offline = () =>
  createRepositoryStub({
    save: vi.fn(async () => Promise.reject(new Error('Offline'))),
  });
const addLeaf = () => {
  const leaf = createLeaf(() => crypto.randomUUID());
  getStore().execute({ type: 'addLeaf', leaf });
  return leaf.id;
};

beforeEach(() => getStore().open(buildBinder()));

describe('waitForSavedLeaf', () => {
  it('waits through a failed save until a retry works', async () => {
    const onSaved = vi.fn();
    const waiting = waitForSavedLeaf('binder', addLeaf()).then(onSaved);
    await saveWorkspace(offline());
    expect(onSaved).not.toHaveBeenCalled();

    await saveWorkspace(createRepositoryStub());
    await waiting;
    expect(onSaved).toHaveBeenCalledOnce();
  });

  it('accepts a leaf that is saved already', async () => {
    await expect(waitForSavedLeaf('binder', 'leaf-0')).resolves.toBeUndefined();
  });

  it('follows the last save after leaving the binder', async () => {
    const waiting = waitForSavedLeaf('binder', addLeaf());
    void flushWorkspace(createRepositoryStub());
    getStore().close();
    await expect(waiting).resolves.toBeUndefined();

    getStore().open(buildBinder());
    const failing = waitForSavedLeaf('binder', addLeaf());
    void flushWorkspace(offline());
    getStore().close();
    await expect(failing).rejects.toThrow(failure);
  });

  it('gives up when the leaf is undone', async () => {
    const waiting = waitForSavedLeaf('binder', addLeaf());
    getStore().undo();

    await expect(waiting).rejects.toThrow(failure);
  });

  it('gives up when another tab changed the binder', async () => {
    const waiting = waitForSavedLeaf('binder', addLeaf());
    useWorkspaceStore.setState({ saveStatus: 'conflict' });

    await expect(waiting).rejects.toThrow(failure);
  });
});
