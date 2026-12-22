import { RuleTester } from 'eslint';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, it } from 'vitest';

import { requireTestFile } from './requireTestFile.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const testedFile = fileURLToPath(new URL('./requireTestFile.js', import.meta.url));
const untestedFile = fileURLToPath(new URL('./untested.js', import.meta.url));

new RuleTester().run('require-test-file', requireTestFile, {
  valid: [{ code: 'export const value = 1;', filename: testedFile }],
  invalid: [
    {
      code: 'export const value = 1;',
      filename: untestedFile,
      errors: [{ messageId: 'missing' }],
    },
  ],
});
