import type { RootState } from '@react-three/fiber';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createFiberState } from '../testing/fiberStub';
import type { SceneControls } from '../types/viewer';
import { useSceneControls } from './useSceneControls';

const { camera, domElement, state } = createFiberState();
vi.mock('@react-three/fiber', () => ({
  useThree: (select: (root: RootState) => unknown) => select(state),
}));

beforeEach(() => {
  domElement.getBoundingClientRect = () => new DOMRect(0, 0, 400, 400);
});

describe('useSceneControls', () => {
  it('exposes camera actions while the scene exists', () => {
    const controls: { current: SceneControls | null } = { current: null };
    const onZoomChange = vi.fn();
    const content = { depth: 1, height: 2, width: 4 };
    const { unmount } = renderHook(() =>
      useSceneControls(controls, content, onZoomChange),
    );
    const start = camera.position.length();

    controls.current?.zoom(2);
    expect(camera.position.length()).toBeCloseTo(start / 2, 6);
    expect(controls.current?.isZoomed()).toBe(true);
    expect(onZoomChange).toHaveBeenLastCalledWith(true);
    const { x } = camera.position;
    controls.current?.pan({ x: -1, y: 0 });
    expect(camera.position.x).toBeLessThan(x);
    controls.current?.resetView();
    expect(onZoomChange).toHaveBeenLastCalledWith(false);
    expect(camera.position.length()).toBeCloseTo(start, 6);
    controls.current?.setDragging(false);
    controls.current?.setRotation(false);
    expect(controls.current?.pickPage(200, 200)).toBeNull();

    unmount();
    expect(controls.current).toBeNull();
  });
});
