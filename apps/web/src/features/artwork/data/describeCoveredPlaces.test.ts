import { expect, it } from 'vitest';

import { describeCoveredPlaces } from './describeCoveredPlaces';

it('describes only the places inside the picture', () => {
  const inside = { pocket: 2, left: 827, top: 0, right: 1577, bottom: 1050 };
  const outside = { pocket: 3, left: 1654, top: 0, right: 2404, bottom: 1050 };

  expect(
    describeCoveredPlaces({ height: 1050, otherCards: [inside, outside], width: 1577 }),
  ).toEqual(['A place inside the image, from x 827 to 1577 and y 0 to 1050 pixels.']);
});
