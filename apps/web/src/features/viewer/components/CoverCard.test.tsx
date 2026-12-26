import type { MeshStandardMaterial } from 'three';
import { expect, it } from 'vitest';

import { renderScene } from '../testing/renderScene';
import { CoverCard } from './CoverCard';

it('prints the card over its place on the cover', async () => {
  const { findMeshes } = await renderScene(
    <CoverCard
      cardId="sample-1"
      coverSize={{ width: 200, height: 300 }}
      slot={{ x: 34, y: 20, width: 132, height: 182 }}
    />,
  );
  const [card] = findMeshes('cover-card');
  card?.geometry.computeBoundingBox();

  expect(card?.position.x).toBeCloseTo(0, 6);
  expect(card?.position.y).toBeCloseTo(39, 6);
  expect(card?.geometry.boundingBox?.max.x).toBeCloseTo(63, 6);
  expect((card?.material as MeshStandardMaterial).map).toBeTruthy();
});
