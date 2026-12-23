import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import type { CropPlan } from '@bindercraft/geometry';

import { artworkFace } from '../testing/artworkFixture';
import { createTestPlan } from '../testing/createTestPlan';
import { useArtPrompt } from './useArtPrompt';

const { geometry } = testTemplate;

it('keeps choices while the pockets change', () => {
  const initialProps: { plan: CropPlan | null } = { plan: createTestPlan() };
  const { rerender, result } = renderHook(
    ({ plan }) =>
      useArtPrompt(artworkFace, { gapMode: 'compensated', geometry, plan }, 3),
    { initialProps },
  );
  expect(result.current.insertCount).toBe(2);
  expect(result.current.text).toContain('"referencePocket": 3');

  act(() => result.current.change({ scene: 'A quiet forest' }));
  expect(result.current.text).toContain('A quiet forest');

  rerender({ plan: null });
  expect(result.current.text).toBe('');
  expect(result.current.insertCount).toBe(0);
  expect(result.current.settings.scene).toBe('A quiet forest');
});
