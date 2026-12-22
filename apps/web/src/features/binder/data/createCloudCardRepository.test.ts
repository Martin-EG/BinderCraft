import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '../testing/createSupabaseStub';
import { createCloudCardRepository } from './createCloudCardRepository';
import { sampleCards } from './sampleCards';

const card = { id: 'card', name: 'Own card', setName: 'Set', collectorNumber: '1' };

const catalog = {
  provider: 'tcgdex',
  cardId: 'old-4',
  language: 'en',
  imageUrl: 'https://assets.tcgdex.net/en/old/4',
} as const;
const cardRow = {
  ...card,
  catalogCardId: null,
  catalogImageUrl: null,
  catalogLanguage: null,
  catalogProvider: null,
};

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createCloudCardRepository(stub.getClient) };
};

describe('createCloudCardRepository', () => {
  it('lists newest personal cards before samples', async () => {
    const { readRequest, repository } = setup(200, [cardRow]);

    expect(await repository.list()).toEqual([card, ...sampleCards]);
    expect(readRequest().url.searchParams.get('order')).toBe('created_at.desc');
  });

  it('saves normalized values without sending an owner', async () => {
    const { readRequest, repository } = setup(201);

    expect(await repository.save({ ...card, name: ' Own card ' })).toEqual(card);
    expect(readRequest().body).toEqual({
      id: 'card',
      name: 'Own card',
      set_name: 'Set',
      collector_number: '1',
      catalog_provider: null,
      catalog_card_id: null,
      catalog_language: null,
      catalog_image_url: null,
    });
  });

  it('keeps catalog references', async () => {
    const row = {
      ...cardRow,
      catalogCardId: catalog.cardId,
      catalogImageUrl: catalog.imageUrl,
      catalogLanguage: catalog.language,
      catalogProvider: catalog.provider,
    };
    const { readRequest, repository } = setup(200, [row]);
    expect((await repository.list())[0]).toEqual({ ...card, catalog });

    await repository.save({ ...card, catalog });
    expect(readRequest().body).toMatchObject({
      catalog_card_id: 'old-4',
      catalog_image_url: catalog.imageUrl,
    });
    expect(readRequest().url.searchParams.get('on_conflict')).toBe('id');
  });

  it('surfaces failures', async () => {
    const { repository } = setup(401, { code: '42501', message: 'Denied' });

    await expect(repository.list()).rejects.toMatchObject({ code: '42501' });
    await expect(repository.save(card)).rejects.toMatchObject({ code: '42501' });
  });
});
