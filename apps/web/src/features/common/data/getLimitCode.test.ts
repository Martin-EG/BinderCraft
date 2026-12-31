import { StorageApiError } from '@supabase/supabase-js';
import { expect, it } from 'vitest';

import { getLimitCode } from './getLimitCode';

const refused = 'new row violates row-level security policy';

it.each([
  [{ code: 'PT413', message: 'Account limit reached' }, 'items'],
  [{ code: 'PT429', message: 'Too many changes' }, 'requests'],
  [{ code: 'storage_full' }, 'storage'],
  [new StorageApiError(refused, 400, '403'), 'storage'],
  [new StorageApiError('Object not found', 400, '404'), null],
  [{ code: '42501', message: refused }, null],
  [new Error('Offline'), null],
  [null, null],
])('recognizes the limit behind %o', (error, code) => {
  expect(getLimitCode(error)).toBe(code);
});
