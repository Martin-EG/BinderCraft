import { describe, expect, it, vi } from 'vitest';

import type { CheckedImage } from '@bindercraft/images';
import { imageLimits } from '@bindercraft/images';
import {
  createJpeg,
  createJpegSegment,
  createPng,
  SECRET,
} from '@bindercraft/images/testing';

import { createStoreImage } from './createStoreImage';

const ID = '0b2d4a5e-7c1f-4e7a-9d53-0f6f2f1c8a11';

const setup = () => {
  const services = {
    getUserId: vi.fn(async (token: string) => (token === 'valid' ? 'user' : null)),
    hasSpace: vi.fn(async () => true),
    store: vi.fn<(path: string, image: CheckedImage) => Promise<void>>(
      async () => undefined,
    ),
  };
  const handle = createStoreImage(services);
  const send = (body: BodyInit, { role = 'original', token = 'valid' } = {}) =>
    handle(
      new Request(`https://files/store-image?asset=${ID}&role=${role}`, {
        body,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/png' },
        method: 'POST',
      }),
    );
  return { ...services, handle, send };
};

describe('createStoreImage', () => {
  it('stores a clean copy in the folder of the account', async () => {
    const { send, store } = setup();
    const file = createJpeg(30, 20, createJpegSegment(0xfe, SECRET));
    const response = await send(file);
    const [path, image] = store.mock.calls[0] ?? [];

    expect(response.status).toBe(201);
    expect(path).toBe(`user/${ID}/original`);
    expect(image?.type).toBe('image/jpeg');
    expect(new TextDecoder().decode(image?.bytes)).not.toContain(SECRET);
  });

  it.each([
    ['a false image', 'original', '<svg/>', 415, 'type'],
    ['a damaged image', 'original', new Uint8Array([0xff, 0xd8, 0xff]), 422, 'damaged'],
    ['an enormous image', 'original', createPng(60_000, 60_000), 413, 'size'],
    [
      'an enormous file',
      'original',
      new Uint8Array(imageLimits.original.bytes + 1),
      413,
      'size',
    ],
    ['an enormous preview', 'preview', createJpeg(1601, 1601), 413, 'size'],
  ])('never stores %s', async (_, role, file, status, code) => {
    const { send, store } = setup();
    const response = await send(file, { role });

    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ code });
    expect(store).not.toHaveBeenCalled();
  });

  it('refuses other sessions and full accounts before reading the file', async () => {
    const { hasSpace, send, store } = setup();
    hasSpace.mockResolvedValue(false);

    expect((await send(createPng(1, 1), { token: 'expired' })).status).toBe(401);
    expect((await send(createPng(1, 1), { token: '' })).status).toBe(401);
    const full = await send(createPng(1, 1));
    expect(full.status).toBe(507);
    expect(await full.json()).toEqual({ code: 'storage_full' });
    expect(store).not.toHaveBeenCalled();
  });

  it('hides the reason of an internal failure', async () => {
    const { send, store } = setup();
    store.mockRejectedValue(new Error('internal address'));
    const response = await send(createPng(1, 1));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ code: 'unavailable' });
  });

  it('answers the browser check and refuses other requests', async () => {
    const { handle } = setup();
    const address = 'https://files/store-image';
    const check = await handle(new Request(address, { method: 'OPTIONS' }));

    expect(check.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect((await handle(new Request(address))).status).toBe(405);
    expect((await handle(new Request(address, { method: 'POST' }))).status).toBe(400);
  });
});
