import { act, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize } from '@bindercraft/geometry';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { getHandlePoints } from '../data/getHandlePoints';
import * as measuring from '../data/measureTextWidth';
import { createEditedLayer } from '../testing/createEditedLayer';
import { createTestPlan } from '../testing/createTestPlan';
import { createTextLayer } from '../testing/createTextLayer';
import { LayerFrame } from './LayerFrame';

const { geometry } = testTemplate;
const plan = createTestPlan();
const page = getFaceSize(geometry);
const layer = createEditedLayer({ scale: 40 });
const pressed = { button: 0, buttons: 1, isPrimary: true, pointerId: 1 };
const onChange = vi.fn();
const onParentPress = vi.fn();

const getHandle = (name: string) => {
  const { container } = renderWithDesign(
    <div onPointerDown={onParentPress}>
      <LayerFrame geometry={geometry} layer={layer} onChange={onChange} plan={plan} />
    </div>,
  );
  const handle = container.querySelector(`[data-handle="${name}"]`);
  if (!handle) throw new Error('Expected a handle');
  return handle;
};
const drag = (handle: Element, from: number[], to: number[], options = {}) => {
  const [clientX, clientY] = from;
  fireEvent.pointerDown(handle, { ...pressed, clientX, clientY, ...options });
  fireEvent.pointerMove(handle, { ...pressed, clientX: to[0], clientY: to[1] });
  fireEvent.pointerUp(handle, pressed);
};

beforeEach(() => {
  vi.clearAllMocks();
  HTMLElement.prototype.setPointerCapture = vi.fn();
  // One pixel is one millimeter.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, page.width, page.height),
  );
});

describe('LayerFrame', () => {
  it('resizes with a corner without moving the layer itself', () => {
    const { corners } = getHandlePoints(layer, geometry, plan);
    const [start, , end] = corners;
    const half = [end.x + (end.x - start.x) / 2, end.y + (end.y - start.y) / 2];
    const handle = getHandle('2');
    drag(handle, [end.x, end.y], half);
    fireEvent.pointerMove(handle, { ...pressed, clientX: 0, clientY: 0 });

    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      'layer',
      expect.objectContaining({ scale: 60 }),
      expect.any(String),
    );
    expect(onParentPress).not.toHaveBeenCalled();
  });

  it('rotates around the center', () => {
    const { corners, rotate } = getHandlePoints(layer, geometry, plan);
    const center = {
      x: (corners[0].x + corners[2].x) / 2,
      y: (corners[0].y + corners[2].y) / 2,
    };
    drag(getHandle('rotate'), [rotate.x, rotate.y], [center.x + 50, center.y]);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      'layer',
      { rotation: 90 },
      expect.any(String),
    );
  });

  it('fits text again when its font arrives', async () => {
    const pending = Promise.withResolvers<FontFace[]>();
    vi.spyOn(document.fonts, 'load').mockReturnValue(pending.promise);
    const measure = vi.spyOn(measuring, 'measureTextWidth').mockReturnValue(100);
    const { container } = renderWithDesign(
      <LayerFrame
        geometry={geometry}
        layer={createTextLayer()}
        onChange={onChange}
        plan={plan}
      />,
    );
    const getPoints = () => container.querySelector('polygon')?.getAttribute('points');
    const before = getPoints();
    measure.mockReturnValue(200);
    await act(async () => pending.resolve([]));

    expect(getPoints()).not.toBe(before);
    measure.mockRestore();
  });

  it('ignores a second finger', () => {
    drag(getHandle('0'), [0, 0], [50, 50], { isPrimary: false });

    expect(onChange).not.toHaveBeenCalled();
  });
});
