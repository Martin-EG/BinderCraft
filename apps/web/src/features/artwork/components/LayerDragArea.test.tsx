import { cleanup, fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { artworkFace } from '../testing/artworkFixture';
import { createEditedLayer } from '../testing/createEditedLayer';
import { testDesign } from '../testing/designFixture';
import type { EditedLayer } from '../types/layer';
import { LayerDragArea } from './LayerDragArea';

const { geometry } = testTemplate;
const face = getFaceSize(geometry);
const pocket = getPocketRect(geometry, { column: 0, row: 0 });
const start = { clientX: pocket.x + 30, clientY: pocket.y + 40 };
const pressed = { button: 0, buttons: 1, isPrimary: true, pointerId: 1 };
const change = vi.fn();
const onToggle = vi.fn();
const select = vi.fn();

const setup = (layers: readonly EditedLayer[] = [createEditedLayer()], region = true) => {
  const plan = createArtworkPlan({
    face: artworkFace,
    gapMode: 'compensated',
    geometry,
    region: region ? testDesign.region : [],
  });
  renderWithDesign(
    <LayerDragArea
      geometry={geometry}
      plan={plan}
      selected={layers[0] ?? null}
      stack={{ change, layers, select }}
    >
      <button aria-pressed onClick={onToggle} type="button">
        Pocket
      </button>
    </LayerDragArea>,
  );
  return screen.getByRole('button');
};

beforeEach(() => {
  vi.clearAllMocks();
  HTMLElement.prototype.setPointerCapture = vi.fn();
  // One pixel is one millimeter.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, face.width, face.height),
  );
});

describe('LayerDragArea', () => {
  it('moves a layer in one step without toggling the pocket', () => {
    const target = setup();
    fireEvent.pointerDown(target, { ...pressed, ...start });
    fireEvent.pointerMove(target, {
      ...pressed,
      altKey: true,
      clientX: start.clientX + 13.35,
      clientY: start.clientY,
    });
    fireEvent.pointerMove(target, {
      ...pressed,
      altKey: true,
      clientX: start.clientX + 26.7,
      clientY: start.clientY,
    });
    fireEvent.pointerUp(target, pressed);
    fireEvent.click(target, { detail: 1 });

    expect(select).toHaveBeenCalledExactlyOnceWith('layer');
    expect(change.mock.calls.map(([id, changes]) => [id, changes])).toEqual([
      ['layer', { x: 60, y: 50 }],
      ['layer', { x: 70, y: 50 }],
    ]);
    expect(change.mock.calls[0]?.[2]).toBe(change.mock.calls[1]?.[2]);
    expect(onToggle).not.toHaveBeenCalled();

    fireEvent.click(target, { detail: 1 });
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('reaches through a layer that is hidden in this pocket', () => {
    const elsewhere = [{ column: 1, row: 0 }];
    const target = setup([
      createEditedLayer({ id: 'base' }),
      createEditedLayer({ id: 'top', pockets: elsewhere }),
    ]);
    fireEvent.pointerDown(target, { ...pressed, ...start });
    fireEvent.pointerMove(target, {
      ...pressed,
      clientX: start.clientX + 20,
      clientY: start.clientY,
    });

    expect(select).toHaveBeenCalledExactlyOnceWith('base');
  });

  it('snaps to the center and shows a guide while dragging', () => {
    const target = setup([createEditedLayer({ x: 60 })]);
    fireEvent.pointerDown(target, { ...pressed, ...start });
    fireEvent.pointerMove(target, {
      ...pressed,
      clientX: start.clientX - 12,
      clientY: start.clientY,
    });
    expect(change).toHaveBeenLastCalledWith('layer', { x: 50, y: 50 }, expect.anything());
    expect(document.querySelectorAll('line')).toHaveLength(2);

    fireEvent.pointerUp(target, pressed);
    expect(document.querySelectorAll('line')).toHaveLength(0);
  });

  it('frames only a layer that can be changed', () => {
    setup([createEditedLayer({ isLocked: true })]);
    expect(document.querySelector('[data-handle]')).toBeNull();
    cleanup();

    setup();
    expect(document.querySelectorAll('[data-handle]')).toHaveLength(5);
  });

  it('treats a small movement as a click', () => {
    const target = setup();
    fireEvent.pointerDown(target, { ...pressed, ...start });
    fireEvent.pointerMove(target, {
      ...pressed,
      clientX: start.clientX + 3,
      clientY: start.clientY,
    });
    fireEvent.pointerUp(target, pressed);
    fireEvent.click(target, { detail: 1 });

    expect(change).not.toHaveBeenCalled();
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('keeps the keyboard working after a drag', () => {
    const target = setup();
    fireEvent.pointerDown(target, { ...pressed, ...start });
    fireEvent.pointerMove(target, { ...pressed, clientX: 90, clientY: 90 });
    fireEvent.pointerCancel(target, pressed);
    fireEvent.click(target, { detail: 0 });

    expect(onToggle).toHaveBeenCalledOnce();
  });

  it.each([
    ['a released button', { pointerMove: { buttons: 0 } }],
    ['a second finger', { pointerDown: { isPrimary: false } }],
    ['another pointer', { pointerMove: { pointerId: 2 } }],
    ['a locked layer', { layers: [createEditedLayer({ isLocked: true })] }],
    ['no pockets', { region: false }],
  ])('ignores %s', (_, options: Record<string, unknown>) => {
    const { layers, pointerDown, pointerMove, region } = options as {
      layers?: EditedLayer[];
      pointerDown?: object;
      pointerMove?: object;
      region?: boolean;
    };
    const target = setup(layers, region);
    fireEvent.pointerDown(target, { ...pressed, ...start, ...pointerDown });
    fireEvent.pointerMove(target, {
      ...pressed,
      clientX: 90,
      clientY: 90,
      ...pointerMove,
    });

    expect(change).not.toHaveBeenCalled();
  });

  it('prevents the browser from dragging the image itself', () => {
    expect(fireEvent.dragStart(setup())).toBe(false);
  });
});
