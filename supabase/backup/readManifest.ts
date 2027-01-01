import { toManifestKey } from './snapshotKeys';
import type { Archive } from './types/archive';
import type { Manifest } from './types/manifest';

export const readManifest = async (archive: Archive, id: string): Promise<Manifest> => {
  const bytes = await archive.read(toManifestKey(id));
  return JSON.parse(new TextDecoder().decode(bytes)) as Manifest;
};
