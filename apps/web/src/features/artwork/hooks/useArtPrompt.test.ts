import { act } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import type { CropPlan } from '@bindercraft/geometry';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { pickedCard } from '@features/cards/testing/pickedCard';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { artworkFace } from '../testing/artworkFixture';
import { createTestPlan } from '../testing/createTestPlan';
import { useArtPrompt } from './useArtPrompt';

const { geometry } = testTemplate;
const gapMode = 'compensated';

afterEach(() => usePickedCardStore.setState({ cards: [] }));

it('keeps choices while the pockets change', () => {
  let plan: CropPlan | null = createTestPlan();
  const { rerender, result } = renderFeatureHook(() =>
    useArtPrompt(artworkFace, { gapMode, geometry, plan }, 3),
  );
  expect(result.current.insertCount).toBe(2);
  expect(result.current.text).toContain('"referencePocket": 3');
  expect(result.current.picture).toBeNull();

  act(() => result.current.change({ scene: 'A quiet forest' }));
  expect(result.current.text).toContain('A quiet forest');

  plan = null;
  rerender();
  expect(result.current.text).toBe('');
  expect(result.current.insertCount).toBe(0);
  expect(result.current.settings.scene).toBe('A quiet forest');
});

it('offers a page picture for a card with an image', () => {
  usePickedCardStore.setState({ cards: [pickedCard] });
  const face = {
    ...artworkFace,
    placements: artworkFace.placements.map((placement) => ({
      ...placement,
      cardId: pickedCard.id,
    })),
  };
  const region = [
    { row: 0, column: 0 },
    { row: 1, column: 1 },
  ];
  const plan = createArtworkPlan({ face, gapMode, geometry, region });
  const { result } = renderFeatureHook(() =>
    useArtPrompt(face, { gapMode, geometry, plan }, 3),
  );
  expect(result.current.picture).toMatchObject({
    card: { pocket: 3 },
    url: expect.stringContaining('/high.webp') as string,
  });
  expect(result.current.text).toContain('Outpaint the attached picture');

  act(() => result.current.change({ extent: 'reference' }));
  expect(result.current.picture).not.toBeNull();
  expect(result.current.text).toContain('only as a reference');

  act(() => result.current.change({ extent: 'original' }));
  expect(result.current.picture).toBeNull();
  expect(result.current.text).toContain('Create one original landscape');

  act(() => result.current.change({ cardPocket: null, extent: 'artwork' }));
  expect(result.current.picture).toBeNull();
});
