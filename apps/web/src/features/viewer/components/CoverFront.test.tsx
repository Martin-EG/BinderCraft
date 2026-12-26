import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { renderScene } from '../testing/renderScene';
import { CoverFront } from './CoverFront';

const size = { width: 166, height: 212 };
const binder = {
  ...buildBinder([{ front: [[0, 0, 'sample-1']] }]),
  coverCardId: 'sample-1',
};

describe('CoverFront', () => {
  it('faces away from the pages with the card on top', async () => {
    const { findMeshes } = await renderScene(
      <CoverFront binder={binder} size={size} x={-100} />,
    );
    const [front] = findMeshes('cover-front');
    const [card] = findMeshes('cover-card');

    expect(front?.getWorldDirection(new Vector3()).z).toBeCloseTo(-1, 6);
    expect(front?.getWorldPosition(new Vector3()).x).toBeCloseTo(-100, 6);
    expect(card?.getWorldPosition(new Vector3()).z).toBeLessThan(
      front?.getWorldPosition(new Vector3()).z ?? -Infinity,
    );
  });

  it('shows no card after it leaves the binder', async () => {
    const { findMeshes } = await renderScene(
      <CoverFront
        binder={{ ...buildBinder(), coverCardId: 'sample-1' }}
        size={size}
        x={0}
      />,
    );

    expect(findMeshes('cover-front')).toHaveLength(1);
    expect(findMeshes('cover-card')).toHaveLength(0);
  });
});
