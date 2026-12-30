import { expect, it } from 'vitest';

import { createJpeg, createPng, createWebpImage } from '../testing/imageFixtures';
import { joinParts } from '../testing/metadataFixtures';
import { listCleanParts } from './listCleanParts';

it.each([
  ['jpeg', createJpeg(3, 2)],
  ['png', createPng(3, 2)],
  ['webp', createWebpImage(3, 2)],
] as const)('keeps every part of a clean %s file', (format, file) => {
  expect(joinParts(listCleanParts(file, format))).toEqual([...file]);
});
