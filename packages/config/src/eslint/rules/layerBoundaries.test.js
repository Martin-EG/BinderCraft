import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, it } from 'vitest';

import { layerBoundaries } from './layerBoundaries.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const feature = '/repo/apps/web/src/features/binder';
const component = `${feature}/components/library/Tile.tsx`;
const hook = `${feature}/hooks/useTile.ts`;
const dataModule = `${feature}/data/tile.ts`;
const typeModule = `${feature}/types/tile.ts`;
const page = '/repo/apps/web/src/app/login/page.tsx';
const route = '/repo/apps/web/src/app/api/route.ts';

const direction = [{ messageId: 'direction' }];
const stateAccess = [{ messageId: 'stateAccess' }];

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

tester.run('layer-boundaries', layerBoundaries, {
  valid: [
    { filename: component, code: "import { useTile } from '../../hooks/useTile';" },
    { filename: component, code: "import { getTone } from '../../data/getTone';" },
    { filename: component, code: "import { toSource } from '../../data/toSource';" },
    { filename: component, code: "import type { Row } from '../../data/rowStore';" },
    { filename: component, code: "import { type Row } from '../../data/rowStore';" },
    { filename: component, code: "import type { User } from '@supabase/supabase-js';" },
    { filename: component, code: "import { Provider } from './SourceProvider';" },
    { filename: component, code: 'export const value = 1; import(path);' },
    { filename: hook, code: "import { tileStore } from '../data/tileStore';" },
    { filename: hook, code: "import { useArt } from '@features/artwork/hooks/useArt';" },
    { filename: dataModule, code: "import { create } from 'zustand';" },
    { filename: dataModule, code: "import type { Tile } from '../types/tile';" },
    { filename: route, code: "import { a } from '@features/auth/data/createClient';" },
  ],
  invalid: [
    {
      filename: component,
      code: "import { tileRepository } from '../../data/tileRepository';",
      errors: stateAccess,
    },
    {
      filename: component,
      code: "import { store, type Row } from '@features/artwork/data/rowStore';",
      errors: stateAccess,
    },
    {
      filename: component.replaceAll('/', '\\'),
      code: "import { store } from '../../data/rowStore';",
      errors: stateAccess,
    },
    {
      filename: component,
      code: "import { fetchTile } from '../../data/fetchTile.ts';",
      errors: stateAccess,
    },
    {
      filename: component,
      code: "import { create } from 'zustand';",
      errors: stateAccess,
    },
    { filename: component, code: "import('../../data/rowStore');", errors: stateAccess },
    {
      filename: component,
      code: "export { store } from '../../data/rowStore';",
      errors: stateAccess,
    },
    {
      filename: page,
      code: "import { authRepository } from '@features/auth/data/authRepository';",
      errors: stateAccess,
    },
    {
      filename: hook,
      code: "import { Tile } from '../components/Tile';",
      errors: direction,
    },
    {
      filename: dataModule,
      code: "import { useTile } from '../hooks/useTile';",
      errors: direction,
    },
    {
      filename: dataModule,
      code: "export * from '@features/artwork/components/Art';",
      errors: direction,
    },
    {
      filename: typeModule,
      code: "import type { Row } from '../data/rowStore';",
      errors: direction,
    },
  ],
});
