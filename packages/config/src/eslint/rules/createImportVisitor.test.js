import { describe, expect, it, vi } from 'vitest';

import { createImportVisitor, toPosixPath } from './createImportVisitor.js';

const filename = '/repo/src/features/binder/hooks/useTile.ts';
const readPath = (source) => {
  const checkImport = vi.fn();
  createImportVisitor(filename, checkImport).ImportDeclaration({ source });
  return checkImport.mock.lastCall?.[0].path;
};

describe('createImportVisitor', () => {
  it('resolves relative, aliased and package imports', () => {
    expect(readPath({ value: '../data/tile' })).toBe(
      '/repo/src/features/binder/data/tile',
    );
    expect(readPath({ value: '@features/cards/data/card' })).toBe(
      '/features/cards/data/card',
    );
    expect(readPath({ value: 'react' })).toBe('react');
  });

  it('skips exports without a source and computed imports', () => {
    expect(readPath(null)).toBeUndefined();
    expect(readPath({ name: 'path' })).toBeUndefined();
  });
});

it('normalizes Windows paths', () => {
  expect(toPosixPath('C:\\repo\\src')).toBe('C:/repo/src');
});
