import { describe, expect, it } from 'vitest';

import type { History } from '@bindercraft/shared/history';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createStudio } from '../testing/createStudio';
import type { StudioState } from '../types/studio';
import { limitStudioHistory } from './limitStudioHistory';

const createState = (width: number): StudioState => {
  const { image, ...layer } = createEditedLayer();
  const source = { close: () => undefined, height: 10_000, width };
  return createStudio({ layers: [{ ...layer, image: { ...image, source } }] });
};
const createHistory = (...past: StudioState[]): History<StudioState> => ({
  future: [],
  past,
  present: createState(6000),
});

describe('limitStudioHistory', () => {
  it('drops the oldest steps that hold too many image pixels', () => {
    const recent = createState(3000);
    const history = createHistory(createState(5000), recent);

    expect(limitStudioHistory(history).past).toEqual([recent]);
  });

  it('can drop every earlier step', () => {
    expect(limitStudioHistory(createHistory(createState(5000))).past).toEqual([]);
  });

  it('keeps a history within the limit', () => {
    const history = createHistory(createState(1000), createState(3000));
    const empty = createHistory();

    expect(limitStudioHistory(history)).toBe(history);
    expect(limitStudioHistory(empty)).toBe(empty);
  });
});
