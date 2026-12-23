import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadRemoteImage } from './loadRemoteImage';

const stubDecode = (decode: () => Promise<void>) =>
  Object.assign(HTMLImageElement.prototype, { decode: vi.fn(decode) });

afterEach(() => {
  Reflect.deleteProperty(HTMLImageElement.prototype, 'decode');
});

describe('loadRemoteImage', () => {
  it('loads an image that a canvas may export', async () => {
    stubDecode(async () => undefined);

    expect(await loadRemoteImage('https://files/card')).toMatchObject({
      crossOrigin: 'anonymous',
      src: 'https://files/card',
    });
  });

  it('reports an image that cannot be loaded', async () => {
    stubDecode(async () => Promise.reject(new Error('Offline')));

    await expect(loadRemoteImage('https://files/card')).rejects.toThrow('Offline');
  });
});
