import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, it } from 'vitest';

import { featureDependencies } from './featureDependencies.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const features = '/repo/apps/web/src/features';
const benchmark = `${features}/benchmark/hooks/useRun.ts`;
const artwork = `${features}/artwork/components/Editor.tsx`;
const binder = `${features}/binder/components/studio/Studio.tsx`;
const cards = `${features}/cards/hooks/useCards.ts`;
const common = `${features}/common/components/Link.tsx`;
const share = `${features}/share/components/ShareButton.tsx`;
const viewer = `${features}/viewer/components/BinderViewer.tsx`;
const workspace = `${features}/workspace/hooks/useSpread.ts`;
const errors = [{ messageId: 'forbidden' }];

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

tester.run('feature-dependencies', featureDependencies, {
  valid: [
    { filename: benchmark, code: "import { a } from '@features/binder/data/a';" },
    { filename: artwork, code: "import { a } from '@features/cards/hooks/useCards';" },
    { filename: artwork, code: "import { a } from '../hooks/useStudio';" },
    { filename: artwork, code: "import { useState } from 'react';" },
    { filename: binder, code: "import { a } from '@features/artwork/data/design';" },
    { filename: binder, code: "import { a } from '@features/viewer/hooks/useView';" },
    { filename: share, code: "import { a } from '@features/binder/data/toBinder';" },
    {
      filename: viewer,
      code: "import { a } from '@features/workspace/hooks/useSpread';",
    },
    {
      filename: '/repo/apps/web/src/app/page.tsx',
      code: "import { a } from '@features/binder/components/Library';",
    },
  ],
  invalid: [
    { filename: binder, code: "import { a } from '@features/benchmark/data/a';", errors },
    {
      filename: artwork,
      code: "import { a } from '@features/binder/hooks/useBinder';",
      errors,
    },
    {
      filename: artwork,
      code: "import type { A } from '../../binder/types/binder';",
      errors,
    },
    {
      filename: artwork.replace('.tsx', '.test.tsx'),
      code: "import { a } from '@features/binder/data/binderRepository';",
      errors,
    },
    { filename: binder, code: "import { a } from '@features/share/data/a';", errors },
    { filename: cards, code: "import { a } from '@features/artwork/data/a';", errors },
    { filename: cards, code: "export * from '@features/binder/data/a';", errors },
    { filename: viewer, code: "import { a } from '@features/binder/data/a';", errors },
    { filename: workspace, code: "import { a } from '@features/binder/data/a';", errors },
    { filename: common, code: "import('@features/auth/data/a');", errors },
    {
      filename: `${features}/search/data/find.ts`,
      code: 'export const find = 1;',
      errors: [{ messageId: 'undeclared' }],
    },
  ],
});
