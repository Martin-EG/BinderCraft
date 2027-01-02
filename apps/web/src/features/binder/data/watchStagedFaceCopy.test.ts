import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { trackSave } from './pendingSave';
import { watchStagedFaceCopy } from './watchStagedFaceCopy';

const binder = buildBinder();
const [first] = binder.leaves;
if (!first) throw new Error('Expected a leaf');
const face = { ...first.front, id: 'copy' };
const getStore = () => useWorkspaceStore.getState();
const prepareCopy = () => {
  const discard = vi.fn(async () => undefined);
  getStore().execute({ type: 'replaceFace', face, faceId: first.front.id });
  watchStagedFaceCopy(binder.id, face.id, discard);
  return discard;
};

beforeEach(() => getStore().open(binder));

describe('watchStagedFaceCopy', () => {
  it('keeps an undone copy until a new edit drops redo', () => {
    const discard = prepareCopy();
    getStore().undo();
    expect(discard).not.toHaveBeenCalled();

    getStore().redo();
    expect(discard).not.toHaveBeenCalled();

    getStore().undo();
    getStore().execute({
      type: 'setCover',
      cover: { coverCardId: null, coverColor: 'forest', hasCoverTitle: false },
    });
    expect(discard).toHaveBeenCalledOnce();
  });

  it('cleans up after a save conflict', () => {
    const discard = prepareCopy();
    useWorkspaceStore.setState({ saveStatus: 'conflict' });
    expect(discard).toHaveBeenCalledOnce();
  });

  it('waits for the last save on close', async () => {
    const discard = prepareCopy();
    const saving = Promise.withResolvers<typeof binder>();
    void trackSave(binder, saving.promise);
    getStore().close();
    expect(discard).not.toHaveBeenCalled();

    saving.resolve(binder);
    await vi.waitFor(() => expect(discard).toHaveBeenCalledOnce());
  });

  it('stops watching an activated copy', () => {
    const discard = prepareCopy();
    useWorkspaceStore.setState(({ session }) => ({
      session: session && { ...session, savedBinder: session.history.present },
    }));
    getStore().close();
    expect(discard).not.toHaveBeenCalled();
  });
});
