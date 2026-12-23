import { posix } from 'node:path';

const FEATURE_LAYER = /\/features\/[^/]+\/(types|data|hooks|components)\/(.+)$/;
const APP_COMPONENT = /\/src\/app\/.+\.tsx$/;
const STATE_PACKAGE = /^(?:zustand|@supabase)(?:\/|$)/;
const STATE_MODULE =
  /(?:Archive|Client|Provider|Repository|Source|Storage|Store)$|^fetch[A-Z]/;
const PURE_MODULE = /^to[A-Z]/;

const FORBIDDEN_LAYERS = {
  types: ['data', 'hooks', 'components'],
  data: ['hooks', 'components'],
  hooks: ['components'],
  components: [],
};

const toPosixPath = (path) => path.replaceAll('\\', '/');

const getLayer = (filename) =>
  FEATURE_LAYER.exec(filename)?.[1] ??
  (APP_COMPONENT.test(filename) ? 'components' : null);

const resolveImport = (filename, source) => {
  if (source.startsWith('.')) return posix.join(posix.dirname(filename), source);
  return source.replace(/^@features\//, '/features/');
};

const isTypeOnly = ({ exportKind, importKind, specifiers = [] }) =>
  importKind === 'type' ||
  exportKind === 'type' ||
  (specifiers.length > 0 &&
    specifiers.every((specifier) =>
      [specifier.importKind, specifier.exportKind].includes('type'),
    ));

const accessesState = (source, target) => {
  if (STATE_PACKAGE.test(source)) return true;
  if (target?.[1] !== 'data') return false;
  const moduleName = posix.basename(target[2]).replace(/\.[jt]sx?$/, '');
  return STATE_MODULE.test(moduleName) && !PURE_MODULE.test(moduleName);
};

export const layerBoundaries = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      direction:
        'The {{from}} layer cannot import from {{to}}. Follow Data -> Hooks -> Components.',
      stateAccess: 'Components cannot access "{{source}}" directly. Use a hook.',
    },
  },
  create(context) {
    const filename = toPosixPath(context.filename);
    const layer = getLayer(filename);
    if (!layer) return {};

    const checkImport = (node) => {
      const source = node.source?.value;
      if (typeof source !== 'string') return;
      const target = FEATURE_LAYER.exec(resolveImport(filename, source));
      const to = target?.[1];
      if (FORBIDDEN_LAYERS[layer].includes(to)) {
        context.report({ node, messageId: 'direction', data: { from: layer, to } });
      }
      if (layer === 'components' && !isTypeOnly(node) && accessesState(source, target)) {
        context.report({ node, messageId: 'stateAccess', data: { source } });
      }
    };

    return {
      ExportAllDeclaration: checkImport,
      ExportNamedDeclaration: checkImport,
      ImportDeclaration: checkImport,
      ImportExpression: checkImport,
    };
  },
};
