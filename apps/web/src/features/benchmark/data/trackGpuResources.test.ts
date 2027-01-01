import { describe, expect, it } from 'vitest';

import type { GraphicsPrototype } from './trackGpuResources';
import { trackGpuResources } from './trackGpuResources';

const createGraphics = (): GraphicsPrototype => ({
  createTexture: () => ({}),
  deleteTexture: () => undefined,
  createBuffer: () => ({}),
  deleteBuffer: () => undefined,
  bindTexture: () => undefined,
  texStorage2D: () => undefined,
  texImage2D: () => undefined,
});

describe('trackGpuResources', () => {
  it('counts live textures, their size and buffers', () => {
    const graphics = createGraphics();
    const tracker = trackGpuResources(graphics);
    const first = graphics.createTexture?.();
    const second = graphics.createTexture?.();
    const buffer = graphics.createBuffer?.();
    graphics.bindTexture?.('2d', first);
    graphics.texStorage2D?.('2d', 1, 0, 512, 512);
    graphics.bindTexture?.('2d', second);
    graphics.texImage2D?.('2d', 0, 0, 512, 1024, 0, 0, 0, null);

    expect(tracker.read()).toEqual({ buffers: 1, textureMegabytes: 3, textures: 2 });

    graphics.deleteTexture?.(first);
    graphics.deleteBuffer?.(buffer);
    expect(tracker.read()).toEqual({ buffers: 0, textureMegabytes: 2, textures: 1 });
  });

  it('gives the methods back', () => {
    const graphics = createGraphics();
    const original = graphics.createTexture;

    trackGpuResources(graphics).restore();

    expect(graphics.createTexture).toBe(original);
  });

  it('skips methods that the browser does not have', () => {
    const tracker = trackGpuResources({});

    expect(tracker.read()).toEqual({ buffers: 0, textureMegabytes: 0, textures: 0 });
  });
});
