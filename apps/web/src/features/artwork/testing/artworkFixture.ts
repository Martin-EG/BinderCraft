import { buildBinder } from '@bindercraft/domain/testing';

export const artworkBinder = {
  ...buildBinder([{ front: [[1, 0, 'sample-1']] }]),
  revision: 0,
};

const [leaf] = artworkBinder.leaves;
if (!leaf) throw new Error('Expected a leaf');

export const artworkFace = leaf.front;
