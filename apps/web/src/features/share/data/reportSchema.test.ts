import { expect, it } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { REPORT_DETAILS_LENGTH, reportSchema } from './reportSchema';

const report = { details: '', reason: 'rights', token: testToken };

it.each([
  [report, true],
  [{ ...report, details: 'a'.repeat(REPORT_DETAILS_LENGTH) }, true],
  [{ ...report, details: 'a'.repeat(REPORT_DETAILS_LENGTH + 1) }, false],
  [{ ...report, reason: 'spam' }, false],
  [{ ...report, token: 'short' }, false],
])('checks report %#', (value, isValid) => {
  expect(reportSchema.safeParse(value).success).toBe(isValid);
});
