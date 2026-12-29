import { expect, it } from 'vitest';

import { toSearchText } from './toSearchText';

it('ignores case and accents but keeps Japanese sounds apart', () => {
  expect(toSearchText('Promoción FLABÉBÉ')).toBe('promocion flabebe');
  expect(toSearchText('ピ')).not.toBe(toSearchText('ヒ'));
});
