import type { MeshStandardMaterial } from 'three';
import { AdditiveBlending, Texture } from 'three';
import { expect, it } from 'vitest';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { SleeveMesh } from './SleeveMesh';

it('covers the page with light instead of paint', async () => {
  const texture = new Texture();
  const { findMeshes } = await renderScene(
    <LeafStage>
      <SleeveMesh rect={{ x: 0, y: 0, width: 160, height: 200 }} texture={texture} />
    </LeafStage>,
  );
  const material = findMeshes('sleeve')[0]?.material as MeshStandardMaterial;

  expect(material).toMatchObject({
    blending: AdditiveBlending,
    depthWrite: false,
    map: texture,
  });
});
