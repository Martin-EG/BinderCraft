import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { useLayerDrag } from './useLayerDrag';

it('prevents native dragging and lets ordinary clicks through', () => {
  const stack = { change: vi.fn(), layers: [], select: vi.fn() };
  const { result } = renderHook(() =>
    useLayerDrag({ geometry: testTemplate.geometry, plan: null, stack }),
  );
  const preventDefault = vi.fn();
  const stopPropagation = vi.fn();
  result.current.handlers.onDragStart({ preventDefault });
  result.current.handlers.onClickCapture({ detail: 1, stopPropagation } as never);

  expect(result.current.guides).toBeNull();
  expect(preventDefault).toHaveBeenCalledOnce();
  expect(stopPropagation).not.toHaveBeenCalled();
});
