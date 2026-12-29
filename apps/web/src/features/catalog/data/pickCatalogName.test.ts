import { expect, it } from 'vitest';

import { pickCatalogName } from './pickCatalogName';

const sets = [
  { cardTotal: 25, id: 'hgssp', name: 'HGSS Black Star Promos' },
  { cardTotal: 12, id: 'tk-xy-su', name: 'XY trainer Kit (Suicune)' },
  { cardTotal: 99, id: 'pl4', name: 'Arceus' },
];

it.each([
  ['suicune', 'suicune'],
  ['suicune hgss promo', 'suicune'],
  ['promo hgss Suicune', 'Suicune'],
  ['arceus promo', 'arceus'],
  ['mr. mime', 'mime'],
  ['', ''],
])('asks the catalog for one word of %j', (name, expected) => {
  expect(pickCatalogName(name, sets)).toBe(expected);
});
