import { describe, expect, it } from 'vitest';

import { binderTemplates } from './binderTemplates';

describe('binderTemplates', () => {
  it.each([
    ['standard-9', 3, 3],
    ['compact-6', 3, 2],
    ['compact-4', 2, 2],
  ])('defines %s as %d x %d', (key, columns, rows) => {
    const template = binderTemplates.find((candidate) => candidate.key === key);

    expect(template?.geometry).toMatchObject({ columns, rows });
  });

  it('has unique key and version pairs', () => {
    const identities = binderTemplates.map(({ key, version }) => `${key}@${version}`);

    expect(new Set(identities).size).toBe(identities.length);
  });

  it('keeps unmeasured templates unverified', () => {
    expect(
      binderTemplates.every(
        ({ verificationStatus }) => verificationStatus === 'unverified',
      ),
    ).toBe(true);
  });
});
