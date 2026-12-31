import perfectionist from 'eslint-plugin-perfectionist';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import { featureDependencies } from './rules/featureDependencies.js';
import { layerBoundaries } from './rules/layerBoundaries.js';
import { noRawVisualValues } from './rules/noRawVisualValues.js';
import { requireTestFile } from './rules/requireTestFile.js';

const bindercraft = {
  rules: {
    'feature-dependencies': featureDependencies,
    'layer-boundaries': layerBoundaries,
    'no-raw-visual-values': noRawVisualValues,
    'require-test-file': requireTestFile,
  },
};

const UNTESTED_BY_DESIGN = [
  '**/i18n/**',
  '**/types/**',
  '**/testing/**',
  '**/tokens/**',
  '**/index.{ts,js}',
  '**/*.{types,styles,stories,test,config,setup}.*',
  '**/*.d.ts',
  '**/.storybook/**',
  '**/e2e/**',
];

export const createEslintConfig = () =>
  tseslint.config(
    {
      ignores: [
        '.claude/worktrees/**',
        '**/node_modules/**',
        '**/.next*/**',
        '**/.turbo/**',
        '**/coverage/**',
        '**/dist/**',
        'supabase/functions/*/bundle/**',
        '**/storybook-static/**',
        '**/playwright-report/**',
        '**/test-results/**',
        '**/next-env.d.ts',
      ],
    },
    ...tseslint.configs.strict,
    {
      languageOptions: { globals: { ...globals.browser, ...globals.node } },
      plugins: { bindercraft, perfectionist },
      rules: {
        'no-console': 'error',
        '@typescript-eslint/consistent-type-imports': 'error',
        '@typescript-eslint/no-empty-object-type': [
          'error',
          { allowInterfaces: 'with-single-extends' },
        ],
        'bindercraft/no-raw-visual-values': 'error',
        'perfectionist/sort-imports': [
          'error',
          {
            type: 'alphabetical',
            groups: [
              ['builtin', 'external'],
              'internal',
              ['parent', 'sibling', 'index'],
              'style',
              ['side-effect', 'side-effect-style'],
            ],
            internalPattern: ['^@bindercraft/', '^@features/', '^@app/', '^@i18n'],
            newlinesBetween: 1,
          },
        ],
        'perfectionist/sort-named-imports': ['error', { type: 'alphabetical' }],
      },
    },
    { files: ['**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
    {
      files: ['**/*.tsx'],
      ignores: ['**/*.test.tsx'],
      rules: {
        'max-lines': ['error', { max: 150, skipBlankLines: false, skipComments: false }],
      },
    },
    {
      files: [
        '{apps,packages}/*/src/**/*.{ts,tsx,js}',
        'shared/**/*.{ts,tsx}',
        'supabase/functions/**/*.ts',
      ],
      ignores: UNTESTED_BY_DESIGN,
      rules: { 'bindercraft/require-test-file': 'error' },
    },
    {
      files: ['apps/web/src/features/**/*.{ts,tsx}'],
      rules: { 'bindercraft/feature-dependencies': 'error' },
    },
    {
      files: ['apps/web/src/**/*.{ts,tsx}'],
      ignores: ['**/*.test.*'],
      rules: { 'bindercraft/layer-boundaries': 'error' },
    },
  );
