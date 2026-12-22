import { Box3, Object3D, Texture } from 'three';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize } from '@bindercraft/geometry';
import { useWorkspaceStore } from '@features/binder/data/workspaceStore';

import { renderScene } from '../testing/renderScene';
import type { BinderMotion } from '../types/viewer';
import { LeafView } from './LeafView';

const binder = buildBinder([{}, {}]);
const [leaf] = binder.leaves;

beforeEach(() => useWorkspaceStore.getState().open(binder));

describe('LeafView', () => {
  it('moves both faces between sides and into the closed cover', async () => {
    if (!leaf) throw new Error('Expected a leaf');
    const motion = {
      current: { closure: 0, dragPosition: null, position: 0 } as BinderMotion,
    };
    const { advance, findMeshes } = await renderScene(
      <LeafView
        faceSize={getFaceSize(testTemplate.geometry)}
        highlights={[]}
        leaf={leaf}
        leafCount={2}
        leafIndex={0}
        motion={motion}
        textures={{ back: new Texture(), front: new Texture() }}
      />,
    );
    const getBox = () => {
      const [group] = findMeshes('leaf');
      group?.parent?.updateMatrixWorld(true);
      return new Box3().setFromObject(group ?? new Object3D(), true);
    };
    await advance();
    expect(getBox().min.x).toBeGreaterThan(0);

    motion.current.position = 1;
    await advance();
    expect(getBox().max.x).toBeLessThan(0);

    motion.current.closure = 1;
    await advance();
    expect(getBox().min.x).toBeGreaterThan(0);
    expect(getBox().max.z).toBeLessThan(36);
  });
});
