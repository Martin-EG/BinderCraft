import { beforeEach, expect, it, vi } from 'vitest';

import { createTestImage } from '@features/images/testing/createTestImage';

import { alignResult } from './alignResult';
import { findCardDrift } from './findCardDrift';
import { getResultPlacement } from './getResultPlacement';
import { loadRemoteImage } from './loadRemoteImage';

vi.mock('./findCardDrift');
vi.mock('./loadRemoteImage');

const picture = {
  art: { height: 300, left: 0, top: 0, width: 300 },
  card: { pocket: 5, left: 125, top: 115, right: 175, bottom: 185 },
  height: 300,
  otherCards: [],
  url: 'https://files/card',
  width: 300,
};
const { source } = createTestImage();

beforeEach(() => vi.clearAllMocks());

it('corrects the drift of the card', async () => {
  const card = new Image();
  const drift = { scale: 1, x: -4, y: -9 };
  vi.mocked(loadRemoteImage).mockResolvedValue(card);
  vi.mocked(findCardDrift).mockReturnValue(drift);

  expect(await alignResult(picture, source)).toEqual(
    getResultPlacement(picture, source, drift),
  );
  expect(loadRemoteImage).toHaveBeenCalledWith('https://files/card');
  expect(findCardDrift).toHaveBeenCalledWith(card, source, picture);
});

it('keeps the expected place when the card cannot be loaded', async () => {
  vi.mocked(loadRemoteImage).mockRejectedValue(new Error('Offline'));

  expect(await alignResult(picture, source)).toEqual(getResultPlacement(picture, source));
});
