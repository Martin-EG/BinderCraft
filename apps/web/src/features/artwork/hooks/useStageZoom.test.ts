import { act, renderHook } from '@testing-library/react';
import { useInsertionEffect } from 'react';
import { describe, expect, it } from 'vitest';

import { useStageZoom } from './useStageZoom';

const setup = () => {
  const rendered = { zoom: 100 };
  const { result } = renderHook(() => {
    const stage = useStageZoom();
    // The browser applies the new size before the layout effect runs.
    useInsertionEffect(() => {
      rendered.zoom = stage.zoom;
    }, [stage.zoom]);
    return stage;
  });
  const viewport = document.createElement('div');
  const define = (name: string, get: () => number) =>
    Object.defineProperty(viewport, name, { get });
  define('clientWidth', () => 400);
  define('clientHeight', () => 600);
  define('scrollWidth', () => 4 * rendered.zoom);
  define('scrollHeight', () => 6 * rendered.zoom);
  result.current.viewport.current = viewport;
  return { result, viewport };
};

describe('useStageZoom', () => {
  it('keeps the visible center when the zoom changes', () => {
    const { result, viewport } = setup();
    act(() => result.current.show({ center: { x: 0.75, y: 0.5 }, zoom: 200 }));
    expect([viewport.scrollLeft, viewport.scrollTop]).toEqual([400, 300]);

    act(() => result.current.step(1));
    expect(result.current.zoom).toBe(300);
    expect([viewport.scrollLeft, viewport.scrollTop]).toEqual([700, 600]);

    act(() => result.current.step(-1));
    expect([viewport.scrollLeft, viewport.scrollTop]).toEqual([400, 300]);
  });

  it('moves by a quarter of the visible area', () => {
    const { result, viewport } = setup();
    act(() => result.current.show({ center: { x: 0.5, y: 0.5 }, zoom: 300 }));
    act(() => result.current.pan(1, -1));

    expect([viewport.scrollLeft, viewport.scrollTop]).toEqual([500, 450]);
  });

  it('waits for the page before it moves', () => {
    const { result } = renderHook(useStageZoom);
    act(() => result.current.pan(1, 1));
    act(() => result.current.step(1));

    expect(result.current.zoom).toBe(150);
  });
});
