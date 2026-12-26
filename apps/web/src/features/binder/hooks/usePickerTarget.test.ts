import { act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { usePickerTarget } from './usePickerTarget';

const getStore = () => useWorkspaceStore.getState();
const createAddress = (faceId: string, row: number, column: number) => ({
  faceId,
  position: { row, column },
});

beforeEach(() => {
  localStorage.clear();
  mockScreenWidth(390);
  getStore().close();
});
afterEach(() => vi.restoreAllMocks());

describe('usePickerTarget', () => {
  it('targets the first empty pocket of the visible page', () => {
    getStore().open(buildBinder([{ front: [[0, 0, 'a']] }, {}]));
    const { result } = renderFeatureHook(() => usePickerTarget());
    expect(result.current).toMatchObject({ isFull: false, isOpen: false, target: null });

    act(() => result.current.open());
    expect(result.current.target).toEqual(createAddress('leaf-0-front', 0, 1));

    act(() => getStore().goToPage(1));
    expect(result.current.target).toEqual(createAddress('leaf-0-back', 0, 0));

    act(() => result.current.close());
    expect(result.current.target).toBeNull();
  });

  it('reports a full page instead of leaving it', () => {
    const front = [
      [0, 0, 'a'],
      [0, 1, 'a'],
      [1, 0, 'a'],
      [1, 1, 'a'],
    ] as const;
    getStore().open(buildBinder([{ front }]));
    const { result } = renderFeatureHook(() => usePickerTarget());
    act(() => result.current.open());

    expect(result.current).toMatchObject({ isFull: true, target: null });
  });

  it('targets a filled pocket only while its card is replaced there', () => {
    getStore().open(buildBinder([{ front: [[0, 0, 'a']] }, {}]));
    const { result } = renderFeatureHook(() => usePickerTarget());
    const filled = createAddress('leaf-0-front', 0, 0);
    act(() => result.current.replace(filled));
    expect(result.current).toMatchObject({ isReplacing: true, target: filled });

    act(() => getStore().goToPage(1));
    expect(result.current).toMatchObject({
      isReplacing: false,
      target: createAddress('leaf-0-back', 0, 0),
    });
  });

  it.each([390, 1280])('returns to the card it replaces at %i pixels', (width) => {
    mockScreenWidth(width);
    getStore().open(buildBinder([{ front: [[0, 0, 'a']] }, {}]));
    getStore().goToPage(2);
    const { result } = renderFeatureHook(() => usePickerTarget());
    const filled = createAddress('leaf-0-front', 0, 0);
    act(() => result.current.replace(filled));

    expect(result.current).toMatchObject({ isReplacing: true, target: filled });
  });

  it('continues on the other visible page of a wide screen', () => {
    mockScreenWidth(1280);
    const back = [[1, 1, 'a']] as const;
    getStore().open(buildBinder([{ back }, {}]));
    getStore().goToSpread(1);
    const { result } = renderFeatureHook(() => usePickerTarget());
    act(() => getStore().openPicker(createAddress('leaf-0-back', 1, 1)));

    expect(result.current.target).toEqual(createAddress('leaf-1-front', 0, 0));
  });

  it('skips pockets with art', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    getStore().open(buildBinder());
    const { result } = renderFeatureHook(() => usePickerTarget());
    act(() => result.current.open());
    const covered = testDesign.region.map(({ row, column }) => `${row}-${column}`);

    await waitFor(() => {
      const position = result.current.target?.position;
      expect(covered).not.toContain(`${position?.row}-${position?.column}`);
    });
  });
});
