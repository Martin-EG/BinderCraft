import type { GpuTracker } from '../types/benchmark';
import { getTextureImageBytes, getTextureStorageBytes } from './getTextureBytes';

type Method = (...parameters: unknown[]) => unknown;

export type GraphicsPrototype = Record<string, Method>;

// Counts the graphics objects themselves, so it works in every browser.
export const trackGpuResources = (prototype: GraphicsPrototype): GpuTracker => {
  const textures = new Map<unknown, number>();
  const buffers = new Set<unknown>();
  const bound = new Map<unknown, unknown>();
  const originals = new Map<string, Method>();

  const observe = (
    name: string,
    after: (parameters: unknown[], result: unknown) => void,
  ) => {
    const original = prototype[name];
    if (!original) return;
    originals.set(name, original);
    prototype[name] = function (this: unknown, ...parameters: unknown[]) {
      const result = original.apply(this, parameters);
      after(parameters, result);
      return result;
    };
  };
  const resize = (target: unknown, bytes: number) => {
    const texture = bound.get(target);
    if (textures.has(texture) && bytes > 0) textures.set(texture, bytes);
  };

  observe('createTexture', (_, texture) => textures.set(texture, 0));
  observe('deleteTexture', ([texture]) => textures.delete(texture));
  observe('createBuffer', (_, buffer) => buffers.add(buffer));
  observe('deleteBuffer', ([buffer]) => buffers.delete(buffer));
  observe('bindTexture', ([target, texture]) => bound.set(target, texture));
  observe('texStorage2D', (parameters) =>
    resize(parameters[0], getTextureStorageBytes(parameters)),
  );
  observe('texImage2D', (parameters) =>
    resize(parameters[0], getTextureImageBytes(parameters)),
  );

  return {
    read: () => {
      const bytes = [...textures.values()].reduce((sum, size) => sum + size, 0);
      return {
        buffers: buffers.size,
        textureMegabytes: Math.round(bytes / 1_048_576),
        textures: textures.size,
      };
    },
    restore: () =>
      originals.forEach((original, name) => {
        prototype[name] = original;
      }),
  };
};
