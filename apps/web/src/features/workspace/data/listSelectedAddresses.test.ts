import { describe, expect, it } from 'vitest';

import { listSelectedAddresses } from './listSelectedAddresses';

const position = { row: 0, column: 0 };
const other = { row: 1, column: 0 };

describe('listSelectedAddresses', () => {
  it('lists the pockets of every kind of selection', () => {
    const address = { faceId: 'face', position };

    expect(listSelectedAddresses(null)).toEqual([]);
    expect(listSelectedAddresses({ kind: 'card', cardId: 'a' })).toEqual([]);
    expect(listSelectedAddresses({ kind: 'pocket', address })).toEqual([address]);
    expect(
      listSelectedAddresses({
        kind: 'group',
        faceId: 'face',
        positions: [position, other],
      }),
    ).toEqual([address, { faceId: 'face', position: other }]);
  });
});
