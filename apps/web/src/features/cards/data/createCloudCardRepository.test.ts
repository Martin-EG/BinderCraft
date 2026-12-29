import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { CardInUseError } from './CardInUseError';
import { createCloudCardRepository } from './createCloudCardRepository';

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
  game: '',
  photoAssetId: null,
  photoHorizontal: null,
  photoVertical: null,
  photoZoom: null,
};

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createCloudCardRepository(stub.getClient) };
};

describe('createCloudCardRepository', () => {
  it('lists newest personal cards first', async () => {
    const { readRequest, repository } = setup(200, [cardRow]);

    expect(await repository.list()).toEqual([{ ...card, game: '' }]);
    expect(readRequest().url.searchParams.get('order')).toBe('created_at.desc,id.asc');
  });

  it('lists every card when the server returns them in pages', async () => {
    const { repository, request } = setup(200, []);
    const rows = Array.from({ length: 5 }, (_, index) => ({
      ...cardRow,
      id: `card-${index}`,
    }));
    request.mockImplementation(async (url) => {
      const offset = Number(new URL(String(url)).searchParams.get('offset'));
      const headers = { 'Content-Range': `*/${rows.length}` };
      return Response.json(rows.slice(offset, offset + 2), { headers });
    });

    expect((await repository.list()).map(({ id }) => id)).toEqual(
      rows.map(({ id }) => id),
    );
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('saves normalized values without sending an owner', async () => {
    const { readRequest, repository } = setup(201);

    expect(await repository.save({ ...card, name: ' Own card ' })).toEqual(card);
    expect(readRequest().body).toEqual({
      id: 'card',
      name: 'Own card',
      set_name: 'Set',
      collector_number: '1',
      game: '',
      photo_asset_id: null,
      photo_horizontal: null,
      photo_vertical: null,
      photo_zoom: null,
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
    expect((await repository.list())[0]).toEqual({ ...card, catalog, game: '' });

    await repository.save({ ...card, catalog });
    expect(readRequest().body).toMatchObject({
      catalog_card_id: 'old-4',
      catalog_image_url: catalog.imageUrl,
    });
    expect(readRequest().url.searchParams.get('on_conflict')).toBe('id');
  });

  it('updates details without changing the catalog identity', async () => {
    const { readRequest, repository } = setup(200, { id: 'card' });
    const photo = {
      assetId: 'asset',
      framing: { zoom: 150, horizontal: 40, vertical: 60 },
    };
    await repository.update({ ...card, catalog, photo });
    const { body, method, url } = readRequest();

    expect(method).toBe('PATCH');
    expect(url.searchParams.get('id')).toBe('eq.card');
    expect(body).toMatchObject({ photo_asset_id: 'asset', photo_zoom: 150 });
    expect(body).not.toHaveProperty('catalog_card_id');
  });

  it('removes a card and recognizes one that a binder uses', async () => {
    const { readRequest, repository } = setup(204);
    await repository.remove('card');
    expect(readRequest()).toMatchObject({ method: 'DELETE' });

    const used = setup(409, { code: '23503', message: 'Still referenced' });
    await expect(used.repository.remove('card')).rejects.toBeInstanceOf(CardInUseError);
  });

  it('surfaces failures', async () => {
    const { repository } = setup(401, { code: '42501', message: 'Denied' });

    await expect(repository.list()).rejects.toMatchObject({ code: '42501' });
    await expect(repository.save(card)).rejects.toMatchObject({ code: '42501' });
    await expect(repository.update(card)).rejects.toMatchObject({ code: '42501' });
    await expect(repository.remove('card')).rejects.toMatchObject({ code: '42501' });
  });
});
