import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { renderScene } from '../testing/renderScene';
import type { BinderMotion } from '../types/viewer';
import { BinderCover } from './BinderCover';

describe('BinderCover', () => {
  it('folds the front over the back', async () => {
    const motion = {
      current: { closure: 0, dragPosition: null, position: 0 } as BinderMotion,
    };
    const { advance, findMeshes } = await renderScene(
      <BinderCover
        binder={buildBinder()}
        motion={motion}
        size={{ width: 166, height: 212 }}
        spineWidth={40}
      />,
    );
    const getX = (name: string) => findMeshes(name)[0]?.getWorldPosition(new Vector3()).x;
    await advance();
    expect(getX('front-cover')).toBeCloseTo(-103, 6);

    motion.current.closure = 1;
    await advance();
    expect(getX('front-cover')).toBeCloseTo(getX('back-cover') ?? 0, 6);
  });
});
