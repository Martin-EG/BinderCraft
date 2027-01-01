import { describe, expect, it } from 'vitest';

import { testQueue } from '../testing/testQueue';
import { moderationSchema } from './moderationSchema';

describe('moderationSchema', () => {
  it('reads the queue of the database', () => {
    expect(moderationSchema.parse(testQueue)).toEqual(testQueue);
  });

  it('refuses links that leave the site', () => {
    const cases = testQueue.cases.map((reported) => ({
      ...reported,
      link: 'https://example.com',
    }));

    expect(moderationSchema.safeParse({ ...testQueue, cases }).success).toBe(false);
  });
});
