import { describe, expect, it } from 'vitest';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { ProtectorMeshes } from './ProtectorMeshes';

const size = { width: 76, height: 102, thickness: 1.9 };

describe('ProtectorMeshes', () => {
  it('adds a solid protector centered in each pocket', async () => {
    const pockets = [
      { hasCard: true, rect: { x: 22, y: 6, width: 79, height: 105 } },
      { hasCard: false, rect: { x: 105, y: 6, width: 79, height: 105 } },
    ];
    const { findMeshes } = await renderScene(
      <LeafStage>
        <ProtectorMeshes isSettled={{ current: true }} pockets={pockets} size={size} />
      </LeafStage>,
    );
    const [protector, ...others] = findMeshes('protector');
    protector?.geometry.computeBoundingBox();
    const box = protector?.geometry.boundingBox;

    expect(others).toHaveLength(1);
    expect(protector?.parent?.position.y).toBeGreaterThan(0);
    expect(others[0]?.parent?.position.y).toBe(0);
    expect(box?.min.x).toBeCloseTo(23.5, 4);
    expect(box?.max.x).toBeCloseTo(99.5, 4);
    expect((box?.max.z ?? 0) - (box?.min.z ?? 0)).toBeCloseTo(1.9, 4);
  });
});
