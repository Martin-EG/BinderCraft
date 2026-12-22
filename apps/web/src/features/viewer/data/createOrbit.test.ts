import { PerspectiveCamera } from 'three';
import { describe, expect, it, vi } from 'vitest';

import { createOrbit } from './createOrbit';

const setup = () => {
  const camera = new PerspectiveCamera(35, 1);
  const element = document.createElement('div');
  const controls = createOrbit(camera, element, 1, { width: 4, height: 2 });
  return { camera, controls, element };
};

describe('createOrbit', () => {
  it('starts in front of the binder and can return there', () => {
    const { camera, controls } = setup();
    const start = camera.position.clone();
    expect(start.z).toBeGreaterThan(4);

    camera.position.set(1, 1, 5);
    controls.reset();
    expect(camera.position.distanceTo(start)).toBeCloseTo(0, 6);
  });

  it('keeps the camera within useful bounds', () => {
    const { camera, controls } = setup();
    camera.position.set(100, 0, 1);
    controls.update();

    expect(camera.position.length()).toBeLessThanOrEqual(controls.maxDistance + 1e-6);
    expect(controls.getAzimuthalAngle()).toBeCloseTo(Math.PI * 0.3, 6);
  });

  it('keeps the binder on screen while panning', () => {
    const { controls } = setup();
    controls.target.set(50, -50, 5);
    controls.update();

    expect(controls.target.toArray()).toEqual([2, -1, 0]);
  });

  it('leaves normal scrolling to the page', () => {
    const { element } = setup();
    const onWheel = vi.fn();
    element.addEventListener('wheel', onWheel);
    element.dispatchEvent(new WheelEvent('wheel', { deltaY: 10 }));
    expect(onWheel).not.toHaveBeenCalled();

    element.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: 10 }));
    expect(onWheel).toHaveBeenCalledOnce();
  });
});
