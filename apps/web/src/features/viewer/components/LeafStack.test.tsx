import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { renderScene } from '../testing/renderScene';
import type { BinderMotion } from '../types/viewer';
import { LeafStack } from './LeafStack';

const faceSize = { width: 160, height: 200 };
const createMotion = (closure: number) => ({
  current: { closure, dragPosition: null, position: 0 } as BinderMotion,
});

describe('LeafStack', () => {
  it.each([
    ['left', 0, -1],
    ['left', 1, 1],
    ['right', 0, 1],
    ['right', 1, 1],
  ] as const)('places the %s stack at closure %i', async (side, closure, direction) => {
    const { advance, findMeshes } = await renderScene(
      <LeafStack
        count={5}
        faceSize={faceSize}
        leafCount={10}
        leafPitch={2.4}
        motion={createMotion(closure)}
        side={side}
      />,
    );
    await advance();
    const [stack] = findMeshes(`stack-${side}`);
    const center = stack?.getWorldPosition(new Vector3());

    expect(Math.sign(center?.x ?? 0)).toBe(direction);
    expect(center?.z).toBeGreaterThan(0);
  });

  it('disappears without hidden leaves', async () => {
    const { findMeshes } = await renderScene(
      <LeafStack
        count={0}
        faceSize={faceSize}
        leafCount={2}
        leafPitch={2.4}
        motion={createMotion(0)}
        side="left"
      />,
    );

    expect(findMeshes('stack-left')).toEqual([]);
  });
});
