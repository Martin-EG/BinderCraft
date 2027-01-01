import { afterEach, describe, expect, it, vi } from 'vitest';

import { readDevice } from './readDevice';

const define = (name: string, value: unknown) =>
  Object.defineProperty(navigator, name, { configurable: true, value });

afterEach(() => {
  define('userAgentData', undefined);
  define('deviceMemory', undefined);
  vi.restoreAllMocks();
});

const stubGraphics = (context: object | null) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);

describe('readDevice', () => {
  it('names the phone and its graphics when the browser tells', async () => {
    stubGraphics({
      getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }),
      getParameter: () => 'Test GPU',
    });
    define('userAgentData', {
      getHighEntropyValues: async () => ({ model: 'Phone', platformVersion: '15' }),
    });
    define('deviceMemory', 4);

    await expect(readDevice()).resolves.toMatchObject({
      gpu: 'Test GPU',
      isMotionReduced: false,
      memoryGigabytes: 4,
      model: 'Phone (15)',
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    });
  });

  it('leaves unknown values empty', async () => {
    stubGraphics(null);
    define('userAgentData', { getHighEntropyValues: async () => ({}) });

    await expect(readDevice()).resolves.toMatchObject({
      gpu: null,
      memoryGigabytes: null,
      model: null,
    });
  });

  it('goes on when the browser refuses the details', async () => {
    stubGraphics(null);
    define('userAgentData', {
      getHighEntropyValues: () => Promise.reject(new Error('NotAllowedError')),
    });

    await expect(readDevice()).resolves.toMatchObject({ model: null });
  });

  it('accepts a model without a system version', async () => {
    stubGraphics(null);
    define('userAgentData', {
      getHighEntropyValues: async () => ({ model: 'Phone' }),
    });

    await expect(readDevice()).resolves.toMatchObject({ model: 'Phone (?)' });
  });
});
