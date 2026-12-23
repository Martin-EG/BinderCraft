import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { renderScene } from '../testing/renderScene';
import type { BinderMotion } from '../types/viewer';
import { BinderScene } from './BinderScene';

const createMotion = () => ({
  current: { closure: 0, dragPosition: null, position: 0 } as BinderMotion,
});

beforeEach(() =>
  useWorkspaceStore.getState().open(buildBinder(Array.from({ length: 20 }, () => ({})))),
);

describe('BinderScene', () => {
  it('shows the logical spread after a turn', async () => {
    const motion = createMotion();
    const { advance, findMeshes } = await renderScene(
      <BinderScene highlights={[]} isOpen motion={motion} />,
    );
    expect(findMeshes('leaf')).toHaveLength(2);

    await act(async () => useWorkspaceStore.getState().goToSpread(10));
    await advance(90);

    expect(motion.current.position).toBe(10);
    expect(findMeshes('page').map(({ userData }) => userData.page.faceId)).toEqual([
      'leaf-8-front',
      'leaf-8-back',
      'leaf-9-front',
      'leaf-9-back',
      'leaf-10-front',
      'leaf-10-back',
      'leaf-11-front',
      'leaf-11-back',
    ]);
  });

  it('keeps a constant number of leaves while browsing', async () => {
    const motion = createMotion();
    const { advance, findMeshes } = await renderScene(
      <BinderScene highlights={[]} isOpen motion={motion} />,
    );
    for (let spread = 1; spread <= 20; spread += 1) {
      await act(async () => useWorkspaceStore.getState().goToSpread(spread));
      await advance(70);
      expect(findMeshes('leaf').length).toBeLessThanOrEqual(4);
    }

    expect(motion.current.position).toBe(20);
  });

  it('centers the closed binder', async () => {
    const motion = createMotion();
    const { advance, findMeshes } = await renderScene(
      <BinderScene highlights={[]} isOpen={false} motion={motion} />,
    );
    await advance(90);

    expect(motion.current.closure).toBe(1);
    expect(findMeshes('binder')[0]?.position.x).toBeLessThan(-80);
  });
});
