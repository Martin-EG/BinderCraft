import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { testDesign } from '@features/artwork/testing/designFixture';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { useAutosave } from './useAutosave';
import { useDuplicateLeaf } from './useDuplicateLeaf';

const getLeaves = () =>
  useWorkspaceStore.getState().session?.history.present.leaves ?? [];
const render = () =>
  renderFeatureHook(() => {
    useAutosave();
    return { artwork: useBinderArtwork('binder'), duplicate: useDuplicateLeaf() };
  });

beforeEach(async () => {
  localStorage.clear();
  const binder = buildBinder([{ front: [[1, 1, 'a']] }, {}]);
  useWorkspaceStore
    .getState()
    .open(await binderRepository.save({ ...binder, revision: 0 }));
});

describe('useDuplicateLeaf', () => {
  it('adds the copy after its source and brings its artwork', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const { result } = render();
    act(() => result.current.duplicate(0));
    const [, copy] = getLeaves();

    expect(getLeaves().map(({ id }) => id)).toEqual(['leaf-0', copy?.id, 'leaf-1']);
    expect(copy?.front.placements).toMatchObject([{ cardId: 'a' }]);
    expect(useWorkspaceStore.getState()).toMatchObject({ side: 'right', spreadIndex: 1 });
    await waitFor(() =>
      expect(result.current.artwork.getArtworks(copy?.front.id ?? '')).toHaveLength(1),
    );
  });

  it('copies the artwork of a copy that was just made', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const { result } = render();
    act(() => result.current.duplicate(0));
    act(() => result.current.duplicate(1));
    const faceId = getLeaves()[2]?.front.id ?? '';

    await waitFor(() =>
      expect(result.current.artwork.getArtworks(faceId)).toHaveLength(1),
    );
  });

  it('is undone in one step and ignores unknown leaves', () => {
    const { result } = render();
    act(() => result.current.duplicate(9));
    expect(getLeaves()).toHaveLength(2);

    act(() => result.current.duplicate(0));
    act(() => useWorkspaceStore.getState().undo());
    expect(getLeaves().map(({ id }) => id)).toEqual(['leaf-0', 'leaf-1']);
  });
});
