import { createImportVisitor, toPosixPath } from './createImportVisitor.js';

const FEATURE = /\/features\/([^/]+)\//;

const ALLOWED_FEATURES = {
  account: ['auth', 'common', 'images'],
  artwork: ['auth', 'cards', 'common', 'images'],
  auth: ['common'],
  benchmark: ['artwork', 'binder', 'cards', 'common', 'viewer', 'workspace'],
  binder: [
    'artwork',
    'auth',
    'cards',
    'catalog',
    'common',
    'images',
    'invitations',
    'moderation',
    'viewer',
    'workspace',
  ],
  cards: ['auth', 'catalog', 'common', 'images'],
  catalog: ['common'],
  common: [],
  images: ['auth', 'common'],
  invitations: ['auth', 'common'],
  landing: ['auth', 'common'],
  legal: ['common'],
  moderation: ['auth', 'common'],
  share: ['artwork', 'auth', 'binder', 'cards', 'common', 'images', 'workspace'],
  shell: ['auth', 'common'],
  viewer: ['artwork', 'cards', 'common', 'workspace'],
  workspace: [],
};

export const featureDependencies = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      forbidden:
        'The {{from}} feature cannot import from {{to}}. Dependencies between features go one way.',
      undeclared:
        'Declare what the {{from}} feature may import in the feature-dependencies rule.',
    },
  },
  create(context) {
    const filename = toPosixPath(context.filename);
    const from = FEATURE.exec(filename)?.[1];
    if (!from) return {};

    const allowed = ALLOWED_FEATURES[from];
    if (!allowed) {
      return {
        Program: (node) =>
          context.report({ node, messageId: 'undeclared', data: { from } }),
      };
    }

    return createImportVisitor(filename, ({ node, path }) => {
      const to = FEATURE.exec(path)?.[1];
      if (!to || to === from || allowed.includes(to)) return;
      context.report({ node, messageId: 'forbidden', data: { from, to } });
    });
  },
};
