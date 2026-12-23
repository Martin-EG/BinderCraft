import { describe, expect, it } from 'vitest';

import { getLeafDepths } from '@bindercraft/geometry';

import { LeafFaceContext } from '../hooks/useLeafFace';
import { renderScene } from '../testing/renderScene';
import { BentMesh } from './BentMesh';

const rect = { x: 0, y: 0, width: 100, height: 150 };

describe('BentMesh', () => {
  it('follows the turn of its leaf', async () => {
    let progress = 0;
    const surface = {
      depths: getLeafDepths({ protector: null }),
      faceSize: { width: 100, height: 150 },
      getProgress: () => progress,
      maxBend: 0.5,
      side: 'front' as const,
    };
    const { advance, findMeshes } = await renderScene(
      <LeafFaceContext value={surface}>
        <BentMesh name="sheet" offset={0} rect={rect}>
          <meshBasicMaterial />
        </BentMesh>
      </LeafFaceContext>,
    );
    const getOuterX = () =>
      findMeshes('sheet')[0]?.geometry.getAttribute('position').getX(10);
    await advance();
    expect(getOuterX()).toBeCloseTo(100, 4);

    progress = 1;
    await advance();
    expect(getOuterX()).toBeCloseTo(-100, 4);
  });
});
