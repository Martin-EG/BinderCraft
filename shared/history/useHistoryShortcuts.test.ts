import { fireEvent, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { useHistoryShortcuts } from './useHistoryShortcuts';

it('undoes and redoes except while text is edited', () => {
  const redo = vi.fn();
  const undo = vi.fn();
  const { unmount } = renderHook(() => useHistoryShortcuts(undo, redo));
  const input = document.body.appendChild(document.createElement('input'));

  fireEvent.keyDown(window, { key: 'z' });
  fireEvent.keyDown(input, { key: 'z', metaKey: true });
  input.remove();
  expect(undo).not.toHaveBeenCalled();

  fireEvent.keyDown(window, { key: 'z', metaKey: true });
  expect(undo).toHaveBeenCalledOnce();
  fireEvent.keyDown(window, { ctrlKey: true, key: 'Z', shiftKey: true });
  expect(redo).toHaveBeenCalledOnce();

  unmount();
  fireEvent.keyDown(window, { key: 'z', metaKey: true });
  expect(undo).toHaveBeenCalledOnce();
});
