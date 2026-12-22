import { expect, it } from 'vitest';

import { parseCardQuery } from './parseCardQuery';

it.each([
  ['  porygon ', 'porygon', null, null],
  ['Porygon2', 'Porygon2', null, null],
  ['charizard ex 199/165', 'charizard ex', '199', 165],
  ['#58 pikachu', 'pikachu', '58', null],
  ['pikachu TG05/TG30', 'pikachu', 'TG05', 30],
  ['', '', null, null],
])('reads %j', (query, name, number, total) => {
  expect(parseCardQuery(query)).toEqual({ name, number, total });
});
