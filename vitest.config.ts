import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const toPath = (relativePath: string): string =>
  fileURLToPath(new URL(relativePath, import.meta.url));

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: [
        '{apps,packages}/*/src/**/*.{ts,tsx}',
        'shared/{design,history,identity,images,saving,ui}/**/*.{ts,tsx}',
        'supabase/{backup,functions}/**/*.ts',
      ],
      exclude: [
        '**/*.{test,stories,types,d}.*',
        '**/i18n/**',
        '**/types/**',
        '**/testing/**',
        '**/index.ts',
        '**/dist/**',
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        statements: 90,
        branches: 85,
        'packages/{geometry,domain,contracts,images,print}/src/**': {
          lines: 100,
          functions: 100,
          statements: 100,
          branches: 95,
        },
      },
    },
    projects: [
      {
        test: {
          name: 'node',
          environment: 'node',
          include: ['{packages,supabase}/**/*.test.{ts,js}', '.claude/hooks/*.test.js'],
        },
      },
      {
        plugins: [react()],
        resolve: {
          alias: {
            '@features': toPath('./apps/web/src/features'),
            '@i18n': toPath('./apps/web/src/i18n'),
            'styled-components': toPath(
              './shared/node_modules/styled-components/dist/styled-components.browser.esm.js',
            ),
          },
        },
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['{shared,apps}/**/*.test.{ts,tsx}'],
          setupFiles: ['./vitest.setup.ts'],
          testTimeout: 15_000,
        },
      },
    ],
  },
});
