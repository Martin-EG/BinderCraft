import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTestPlan } from '../testing/createTestPlan';
import { useLayerTransform } from './useLayerTransform';

it('changes nothing before a handle is pressed', () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useLayerTransform({
      geometry: testTemplate.geometry,
      layer: createEditedLayer(),
      onChange,
      plan: createTestPlan(),
    }),
  );
  const stopPropagation = vi.fn();
  result.current(0).onPointerMove({ pointerId: 1, stopPropagation } as never);

  expect(stopPropagation).toHaveBeenCalledOnce();
  expect(onChange).not.toHaveBeenCalled();
});
