import { describe, expect, it } from 'vitest';

import { testTemplate } from '../testing/buildBinder';
import { createIdSequence } from '../testing/createIdSequence';
import { createBinder } from './createBinder';

const input = {
  name: ' Favorites ',
  template: testTemplate,
  coverColor: 'violet',
  leafCount: 3,
} as const;

describe('createBinder', () => {
  it('pins the template version and creates every face', () => {
    const binder = createBinder(input, createIdSequence());

    expect(binder).toMatchObject({
      name: 'Favorites',
      templateKey: 'compact-4',
      templateVersion: 1,
      coverCardId: null,
      hasCoverTitle: true,
      revision: 0,
    });
    expect(binder.leaves).toHaveLength(3);
  });

  it('gives each face a unique identity', () => {
    const { leaves } = createBinder(input, createIdSequence());
    const faceIds = leaves.flatMap(({ back, front }) => [front.id, back.id]);

    expect(new Set(faceIds).size).toBe(6);
  });

  it.each([0, 1.5, 21])('rejects %d leaves', (leafCount) => {
    expect(() => createBinder({ ...input, leafCount }, createIdSequence())).toThrow(
      'INVALID_LEAF_COUNT',
    );
  });
});
