import { Box3, Object3D } from 'three';
import { describe, expect, it } from 'vitest';

import { renderScene } from '../testing/renderScene';
import { BinderRings } from './BinderRings';

describe('BinderRings', () => {
  it('rises from the spine toward the reader', async () => {
    const { findMeshes } = await renderScene(
      <BinderRings height={200} spineWidth={40} />,
    );
    const rings = findMeshes('ring');
    const box = new Box3().setFromObject(rings[0] ?? new Object3D(), true);

    expect(rings).toHaveLength(3);
    expect(box.max.z).toBeGreaterThan(15);
    expect(box.min.z).toBeGreaterThan(-2);
  });
});
