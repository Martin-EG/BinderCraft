import { describe, expect, it } from 'vitest';

import { getLeafDepths } from '@bindercraft/geometry';

import { binderTemplates } from './binderTemplates';
import { getTemplate } from './getTemplate';

const flexible = {
  aperture: { width: 66, height: 91 },
  pitch: { x: 70, y: 95 },
  margin: { top: 6, right: 6, bottom: 6, left: 22 },
  leaf: { maxBend: 0.5, pitch: 2.4, protector: null },
  maxLeaves: 20,
};
const toploader = {
  aperture: { width: 79, height: 105 },
  pitch: { x: 83, y: 109 },
  margin: { top: 6, right: 6, bottom: 6, left: 22 },
  leaf: {
    maxBend: 0,
    pitch: 5,
    protector: { width: 76, height: 102, thickness: 1.9 },
  },
  maxLeaves: 12,
};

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

  it.each([
    ['standard-9', flexible],
    ['compact-6', flexible],
    ['compact-4', flexible],
    ['toploader-4', toploader],
    ['toploader-9', toploader],
  ] as const)('never changes the first version of %s', (key, expected) => {
    const { geometry, leaf, maxLeaves, verificationStatus } = getTemplate(key, 1);
    const { aperture, margin, pitch } = geometry;

    expect({ aperture, leaf, margin, maxLeaves, pitch }).toEqual(expected);
    expect(verificationStatus).toBe('unverified');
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
