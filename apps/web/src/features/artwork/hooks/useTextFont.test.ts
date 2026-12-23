import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createTextLayer } from '../testing/createTextLayer';
import { useTextFont } from './useTextFont';

describe('useTextFont', () => {
  it('renders again when a font arrives', async () => {
    const pending = Promise.withResolvers<FontFace[]>();
    const load = vi.spyOn(document.fonts, 'load').mockReturnValue(pending.promise);
    const onRender = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ layer }) => {
        onRender();
        useTextFont(layer);
      },
      { initialProps: { layer: createTextLayer() } },
    );
    expect(onRender).toHaveBeenCalledOnce();
    await act(async () => pending.resolve([]));
    expect(onRender).toHaveBeenCalledTimes(2);

    rerender({ layer: createTextLayer({ x: 10 }) });
    expect(load).toHaveBeenCalledOnce();
    rerender({ layer: createTextLayer({ isBold: true }) });
    expect(load).toHaveBeenCalledTimes(2);
    unmount();
  });

  it('loads nothing for other layers', () => {
    const load = vi.spyOn(document.fonts, 'load');
    renderHook(() => useTextFont(null));

    expect(load).not.toHaveBeenCalled();
  });

  it('keeps showing text when a font is unavailable', async () => {
    vi.spyOn(document.fonts, 'load').mockRejectedValue(new Error('Offline'));

    await expect(
      act(async () => renderHook(() => useTextFont(createTextLayer()))),
    ).resolves.toBeDefined();
  });
});
