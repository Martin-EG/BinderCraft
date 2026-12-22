import { RuleTester } from 'eslint';
import { afterAll, describe, it } from 'vitest';

import { noRawVisualValues } from './noRawVisualValues.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});
const errors = [{ messageId: 'rawValue' }];

tester.run('no-raw-visual-values', noRawVisualValues, {
  valid: [
    'styled.div`color: ${({ theme }) => theme.colors.text.primary}; margin: 0;`',
    'styled(Button)`width: 100%; grid-template-columns: 1fr 2fr;`',
    'const label = `12px`;',
    '<div style={{ left: position }} />',
  ],
  invalid: [
    { code: 'styled.div`color: #fff;`', errors },
    { code: 'styled(Button)`padding: 12px;`', errors },
    { code: 'styled.div.attrs({})`margin: -0.5rem;`', errors },
    { code: 'css`transition: opacity 200ms;`', errors },
    { code: 'createGlobalStyle`body { color: rgb(0 0 0); }`', errors },
    { code: '<div style={{ width: "20px" }} />', errors },
  ],
});
