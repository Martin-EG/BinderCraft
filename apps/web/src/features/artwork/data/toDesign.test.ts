import { describe, expect, it } from 'vitest';

import { testDesign } from '../testing/designFixture';
import { toDesign } from './toDesign';

const { framing, ...columns } = testDesign;
const row = { ...columns, ...framing, layers: undefined };

describe('toDesign', () => {
  it('groups framing and treats missing layers as none', () => {
    expect(toDesign(row)).toEqual(testDesign);
  });

  it('rejects unknown gap modes', () => {
    expect(() => toDesign({ ...row, gapMode: 'other' })).toThrow();
  });
});
