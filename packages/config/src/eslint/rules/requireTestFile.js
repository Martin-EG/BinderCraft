import { existsSync } from 'node:fs';

const SOURCE_EXTENSION = /\.(tsx?|js)$/;

export const requireTestFile = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      missing: 'Missing test file. Expected "{{testFile}}" beside this module.',
    },
  },
  create(context) {
    return {
      Program(node) {
        const candidates = ['.test.ts', '.test.tsx', '.test.js'].map((suffix) =>
          context.filename.replace(SOURCE_EXTENSION, suffix),
        );
        if (candidates.some((candidate) => existsSync(candidate))) return;
        const testFile = candidates[context.filename.endsWith('.tsx') ? 1 : 0];
        context.report({ node, messageId: 'missing', data: { testFile } });
      },
    };
  },
};
