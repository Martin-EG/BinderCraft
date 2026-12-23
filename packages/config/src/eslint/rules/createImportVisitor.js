import { posix } from 'node:path';

export const toPosixPath = (path) => path.replaceAll('\\', '/');

const resolveImport = (filename, source) => {
  if (source.startsWith('.')) return posix.join(posix.dirname(filename), source);
  return source.replace(/^@features\//, '/features/');
};

export const createImportVisitor = (filename, checkImport) => {
  const visit = (node) => {
    const source = node.source?.value;
    if (typeof source !== 'string') return;
    checkImport({ node, path: resolveImport(filename, source), source });
  };

  return {
    ExportAllDeclaration: visit,
    ExportNamedDeclaration: visit,
    ImportDeclaration: visit,
    ImportExpression: visit,
  };
};
