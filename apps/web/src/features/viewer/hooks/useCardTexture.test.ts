import { act } from '@testing-library/react';
import { Texture, TextureLoader } from 'three';
import { afterEach, expect, it, vi } from 'vitest';

import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { pickedCard } from '@features/cards/testing/pickedCard';
import { renderWithCardsHook } from '@features/cards/testing/renderWithCards';

import { useCardTexture } from './useCardTexture';

afterEach(() => {
  vi.restoreAllMocks();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
});

it('shows a drawn card until its picture loads', () => {
  usePickedCardStore.setState({ cards: [pickedCard], savedIds: [] });
  const picture = new Texture<HTMLImageElement>();
  let finish: (() => void) | undefined;
  vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((_, onLoad) => {
    finish = () => onLoad?.(picture);
    return picture;
  });
  const { result } = renderWithCardsHook(() => useCardTexture('picked'));
  expect(result.current.image).toBeInstanceOf(HTMLCanvasElement);

  act(() => finish?.());
  expect(result.current).toBe(picture);
});
