import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { useArtworkDesign } from './useArtworkDesign';

const setup = () => renderHook(() => useArtworkDesign(artworkBinder, artworkFace));

describe('useArtworkDesign', () => {
  it('starts with a two-pocket composition', () => {
    const { result } = setup();

    expect(result.current.plan?.windows).toHaveLength(2);
    expect(result.current.framing).toEqual({ zoom: 1, focusX: 0.5, focusY: 0.5 });
  });

  it('restores saved settings', () => {
    const { result } = renderHook(() =>
      useArtworkDesign(artworkBinder, artworkFace, testDesign),
    );

    expect(result.current.region).toEqual(testDesign.region);
    expect(result.current.framing).toEqual({ zoom: 1.5, focusX: 0.25, focusY: 0.75 });
  });

  it('toggles pockets and handles an empty region', () => {
    const { result } = setup();
    act(() => result.current.togglePocket({ row: 1, column: 1 }));
    expect(result.current.plan?.windows).toHaveLength(3);

    act(() => [...result.current.region].forEach(result.current.togglePocket));
    expect(result.current.plan).toBeNull();
  });

  it('changes the master when gaps are ignored', () => {
    const { result } = setup();
    expect(result.current.plan?.masterMm.width).toBe(133.5);

    act(() => result.current.setGapMode('continuous'));
    expect(result.current.plan?.masterMm.width).toBe(127);
  });
});
