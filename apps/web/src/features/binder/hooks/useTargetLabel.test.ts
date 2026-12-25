import { act } from '@testing-library/react';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useTargetLabel } from './useTargetLabel';

it('names the pocket that waits for a card', () => {
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(buildBinder([{ front: [[0, 0, 'a']] }]));
  const { result } = renderFeatureHook(() => useTargetLabel());
  expect(result.current).toBeNull();

  act(() => useWorkspaceStore.getState().openPicker(null));
  expect(result.current).toBe('Pocket 2: choose a card');
});
