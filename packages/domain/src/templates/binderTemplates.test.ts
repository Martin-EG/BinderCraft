import { describe, expect, it } from 'vitest';

import { getLeafDepths } from '@bindercraft/geometry';

import { binderTemplates } from './binderTemplates';

describe('binderTemplates', () => {
  it.each([
    ['standard-9', 3, 3],
    ['compact-6', 3, 2],
    ['compact-4', 2, 2],
    ['toploader-4', 2, 2],
    ['toploader-9', 3, 3],
  ])('defines %s as %d x %d', (key, columns, rows) => {
    const template = binderTemplates.find((candidate) => candidate.key === key);

    expect(template?.geometry).toMatchObject({ columns, rows });
  });

  it('has unique key and version pairs', () => {
    const identities = binderTemplates.map(({ key, version }) => `${key}@${version}`);

    expect(new Set(identities).size).toBe(identities.length);
  });

  it('leaves room for pocket contents on both sides of every leaf', () => {
    for (const { geometry, leaf } of binderTemplates) {
      expect(getLeafDepths(leaf).sleeve * 2).toBeLessThanOrEqual(leaf.pitch);
      if (!leaf.protector) continue;
      expect(leaf.protector.width).toBeLessThan(geometry.aperture.width);
      expect(leaf.protector.height).toBeLessThan(geometry.aperture.height);
    }
  });

  it('keeps unmeasured templates unverified', () => {
    expect(
      binderTemplates.every(
        ({ verificationStatus }) => verificationStatus === 'unverified',
      ),
    ).toBe(true);
  });
});
