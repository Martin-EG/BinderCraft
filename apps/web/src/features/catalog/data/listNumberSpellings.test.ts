import { expect, it } from 'vitest';

import { listNumberSpellings } from './listNumberSpellings';

it.each([
  ['4', ['4', '04', '004']],
  ['004', ['4', '04', '004']],
  ['199', ['199', '0199']],
  ['tg5', ['TG5', 'TG05', 'TG005']],
  ['24a', ['24a', '24A', '024a', '024A']],
  ['0', ['0', '00', '000']],
  ['?', ['?']],
])('lists how %j can be printed', (number, spellings) => {
  expect(listNumberSpellings(number)).toEqual(spellings);
});
