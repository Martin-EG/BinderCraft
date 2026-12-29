import { expect, it } from 'vitest';

import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { listPhotoIds } from './listPhotoIds';

it('lists the photos of the cards that have one', () => {
  expect(listPhotoIds([pickedCard, photoCard])).toEqual(['photo-asset']);
});
