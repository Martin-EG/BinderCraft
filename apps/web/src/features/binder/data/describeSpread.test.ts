import { describe, expect, it } from 'vitest';

import { getSpreads } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { en } from '@i18n/en';

import { describeSpread } from './describeSpread';

const [first, second] = getSpreads(
  buildBinder([{ back: [[0, 0, 'a']] }, { front: [[0, 1, 'b']] }]),
);
if (!first || !second) throw new Error('Expected two spreads');

describe('describeSpread', () => {
  it('counts the cards on both pages', () => {
    expect(describeSpread(en, second, 2, false)).toBe('Go to spread 2: 2 cards');
  });

  it('mentions artwork', () => {
    expect(describeSpread(en, first, 1, true)).toBe('Go to spread 1: no cards, artwork');
  });
});
