import { act, fireEvent, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { createStudio } from '../testing/createStudio';
import { useStudioHistory } from './useStudioHistory';

it('undoes with a shortcut and retains removed layers', () => {
  const { result } = renderHook(() => useStudioHistory(createStudio));
  expect(result.current).toMatchObject({ canRedo: false, canUndo: false });

  act(() => result.current.edit({ type: 'remove' }));
  expect(result.current.state.layers).toEqual([]);
  expect(result.current.retainedLayers).toHaveLength(1);

  fireEvent.keyDown(window, { key: 'z', metaKey: true });
  expect(result.current).toMatchObject({ canRedo: true, canUndo: false });
  expect(result.current.state.layers).toHaveLength(1);
  act(() => result.current.redo());
  expect(result.current.canUndo).toBe(true);
});
