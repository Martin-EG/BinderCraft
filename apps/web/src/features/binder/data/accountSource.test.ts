import { beforeEach, expect, it } from 'vitest';

import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';

import { photoCard } from '../testing/photoCard';
import { accountSource } from './accountSource';
import { cardRepository } from './cardRepository';

beforeEach(() => localStorage.clear());

it('reads cards, artwork and photos from the account', async () => {
  await cardRepository.save(photoCard);
  await designRepository.save({ ...testDesign, revision: 0 });

  expect(await accountSource.loadCards()).toEqual([photoCard]);
  expect(await accountSource.loadArtwork('binder')).toMatchObject([
    { design: { id: 'design' } },
  ]);
  expect(await accountSource.loadPhotoUrls(['a'])).toEqual({ a: 'https://files/a' });
});
