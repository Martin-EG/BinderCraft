import { expect, it } from 'vitest';

import { en } from '@i18n/en';

import { REPORT_REASONS } from './reportReasons';

it('lists every reason that has a text', () => {
  expect(REPORT_REASONS.toSorted()).toEqual(Object.keys(en.report.reasons).toSorted());
});
