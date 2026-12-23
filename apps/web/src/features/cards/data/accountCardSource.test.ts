import { beforeEach, expect, it } from 'vitest';

import { photoCard } from '../testing/photoCard';
import { accountCardSource } from './accountCardSource';
import { cardRepository } from './cardRepository';

beforeEach(() => localStorage.clear());

it('reads cards and photos from the account', async () => {
  await cardRepository.save(photoCard);

  expect(await accountCardSource.loadCards()).toEqual([photoCard]);
  expect(await accountCardSource.loadPhotoUrls(['a'])).toEqual({ a: 'https://files/a' });
});
