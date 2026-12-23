import { beforeEach, expect, it } from 'vitest';

import { testDesign } from '../testing/designFixture';
import { accountArtworkSource } from './accountArtworkSource';
import { designRepository } from './designRepository';

beforeEach(() => localStorage.clear());

it('reads artwork from the account', async () => {
  await designRepository.save({ ...testDesign, revision: 0 });

  expect(await accountArtworkSource.loadArtwork('binder')).toMatchObject([
    { design: { id: 'design' } },
  ]);
});
