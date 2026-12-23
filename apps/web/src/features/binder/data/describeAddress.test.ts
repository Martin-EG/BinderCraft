import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { en } from '@i18n/en';

import { describeAddress } from './describeAddress';

const position = { row: 1, column: 0 };

describe('describeAddress', () => {
  it.each([
    ['leaf-0-front', 'Leaf 1 · front, pocket 3'],
    ['leaf-1-back', 'Leaf 2 · back, pocket 3'],
  ])('names the leaf, side and pocket of %s', (faceId, expected) => {
    expect(describeAddress(en, buildBinder(), { faceId, position })).toBe(expected);
  });

  it('has no name for a face outside the binder', () => {
    expect(describeAddress(en, buildBinder(), { faceId: 'other', position })).toBeNull();
  });
});
