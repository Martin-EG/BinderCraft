import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { testDesign } from '@features/artwork/testing/designFixture';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { stageFaceCopy } from '../data/stageFaceCopy';
import { useDuplicatePageFace } from './useDuplicatePageFace';
import { useLeafCopyStatus } from './useLeafCopyStatus';

vi.mock('../data/discardStagedFaceCopy', () => ({
  discardStagedFaceCopy: vi.fn(async () => undefined),
}));
vi.mock('../data/stageFaceCopy', () => ({ stageFaceCopy: vi.fn(async () => undefined) }));

const binder = buildBinder([
  { front: [[1, 0, 'incoming']], back: [[1, 1, 'other']] },
  { back: [[0, 1, 'existing']] },
]);
const [first, second] = binder.leaves;
if (!first || !second) throw new Error('Expected two leaves');
const getStore = () => useWorkspaceStore.getState();
const getTarget = () => getStore().session?.history.present.leaves[1]?.back;
const render = () =>
  renderFeatureHook(() => ({
    duplicate: useDuplicatePageFace(),
    artwork: useBinderArtwork(binder.id),
    status: useLeafCopyStatus(),
  }));

beforeEach(async () => {
  vi.clearAllMocks();
  localStorage.clear();
  getStore().open(binder);
  await designRepository.save({ ...testDesign, faceId: first.front.id, revision: 0 });
  await designRepository.save({
    ...testDesign,
    id: 'old-art',
    faceId: second.back.id,
    revision: 0,
  });
});

describe('useDuplicatePageFace', () => {
  it.each(['cards', 'artwork', 'both'] as const)(
    'copies %s and undoes and redoes in one step',
    async (mode) => {
      const { result } = render();
      act(() =>
        result.current.duplicate({
          mode,
          source: first.front,
          target: second.back,
          targetArtwork: { 'old-art': 1 },
          targetLeafId: second.id,
        }),
      );

      await waitFor(() => expect(getTarget()).not.toBe(second.back));
      const copied = getTarget();
      if (!copied) throw new Error('Expected a copied face');
      expect(copied.placements[0]?.cardId).toBe(
        mode === 'artwork' ? 'existing' : 'incoming',
      );
      if (mode !== 'artwork')
        expect(copied.placements[0]?.id).not.toBe(first.front.placements[0]?.id);
      expect(copied.side).toBe('back');
      expect(getStore().session?.history.present.leaves[0]).toBe(first);
      expect(getStore().session?.history.present.leaves[1]?.front).toBe(second.front);
      await waitFor(() =>
        expect(result.current.artwork.getArtworks(copied.id)).toHaveLength(1),
      );
      if (mode === 'cards') {
        expect(copied.id).toBe(second.back.id);
        expect(stageFaceCopy).not.toHaveBeenCalled();
      } else {
        expect(stageFaceCopy).toHaveBeenCalledWith(second.back.id, copied.id, {
          'old-art': 1,
        });
        expect(result.current.artwork.getArtworks(copied.id)[0]?.design.assetId).not.toBe(
          testDesign.assetId,
        );
      }

      act(() => getStore().undo());
      expect(getStore().session?.history.present).toBe(binder);
      expect(result.current.artwork.getArtworks(second.back.id)[0]?.design.id).toBe(
        'old-art',
      );
      act(() => getStore().redo());
      expect(getTarget()).toBe(copied);
    },
  );

  it('preserves the destination when the source artwork was deleted', async () => {
    await designRepository.remove(testDesign.id);
    const { result } = render();
    act(() =>
      result.current.duplicate({
        mode: 'artwork',
        source: first.front,
        target: second.back,
        targetArtwork: { 'old-art': 1 },
        targetLeafId: second.id,
      }),
    );

    await waitFor(() => expect(result.current.status.hasError).toBe(true));
    expect(getTarget()).toBe(second.back);
    expect(getStore().session?.history.past).toEqual([]);
  });

  it('preserves the destination when artwork staging fails', async () => {
    vi.mocked(stageFaceCopy).mockRejectedValueOnce(new Error('Offline'));
    const { result } = render();
    act(() =>
      result.current.duplicate({
        mode: 'both',
        source: first.front,
        target: second.back,
        targetArtwork: { 'old-art': 1 },
        targetLeafId: second.id,
      }),
    );

    await waitFor(() => expect(result.current.status.hasError).toBe(true));
    expect(getTarget()).toBe(second.back);
    expect(getStore().session?.history.past).toEqual([]);
  });
});
