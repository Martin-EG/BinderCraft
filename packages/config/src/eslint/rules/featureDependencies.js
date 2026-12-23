import { createImportVisitor, toPosixPath } from './createImportVisitor.js';

const FEATURE = /\/features\/([^/]+)\//;

// Features missing here still depend on each other. See ADR 0029.
const ALLOWED_FEATURES = {
  artwork: ['auth', 'cards', 'common', 'images'],
  auth: ['common'],
  cards: ['auth', 'catalog', 'common', 'images'],
  catalog: ['common'],
  common: [],
  images: ['auth', 'common'],
  invitations: ['auth', 'common'],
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
    },
  },
  create(context) {
    const filename = toPosixPath(context.filename);
    const from = FEATURE.exec(filename)?.[1];
    const allowed = ALLOWED_FEATURES[from];
    if (!allowed) return {};

    return createImportVisitor(filename, ({ node, path }) => {
      const to = FEATURE.exec(path)?.[1];
      if (!to || to === from || allowed.includes(to)) return;
      context.report({ node, messageId: 'forbidden', data: { from, to } });
    });
  },
};
