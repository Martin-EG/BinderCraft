import type { Zippable } from 'fflate';
import { zipSync } from 'fflate';

import type { FileBytes } from '../types/print';

export const createZip = (files: Readonly<Record<string, Uint8Array>>): FileBytes => {
  const entries: Zippable = Object.fromEntries(
    Object.entries(files).map(([name, bytes]) => [name, [bytes, { level: 0 }]]),
  );
  return new Uint8Array(zipSync(entries));
};
