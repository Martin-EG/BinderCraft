import { expect, it } from 'vitest';

import { en } from '@i18n/en';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { getLayerName } from './getLayerName';

it.each([
  [createEditedLayer(), 'art.png'],
  [createEditedLayer({ name: '' }), 'Image'],
  [createTextLayer({ content: '\nTitle\nMore' }), 'Title'],
  [createTextLayer({ content: ' ' }), 'Text'],
  [createFillLayer(), 'Background color'],
])('names %j', (layer, name) => {
  expect(getLayerName(en, layer)).toBe(name);
});
