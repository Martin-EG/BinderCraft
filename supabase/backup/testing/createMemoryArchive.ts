import type { Archive } from '../types/archive';

export const createMemoryArchive = () => {
  const objects = new Map<string, Uint8Array>();
  const archive: Archive = {
    list: async (prefix) => [...objects.keys()].filter((key) => key.startsWith(prefix)),
    read: async (key) => {
      const bytes = objects.get(key);
      if (!bytes) throw new Error(`Missing ${key}`);
      return bytes;
    },
    remove: async (key) => {
      objects.delete(key);
    },
    write: async (key, bytes) => {
      objects.set(key, bytes);
    },
  };
  return { archive, objects };
};
