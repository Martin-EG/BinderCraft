import { renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import { PixelRatioLimitContext, usePixelRatioLimit } from './usePixelRatioLimit';

describe('usePixelRatioLimit', () => {
  it('draws at up to two pixels for each point by default', () => {
    expect(renderHook(usePixelRatioLimit).result.current).toBe(2);
  });

  it('follows a lower limit', () => {
    const { result } = renderHook(usePixelRatioLimit, {
      wrapper: ({ children }) =>
        createElement(PixelRatioLimitContext, { value: 1.5 }, children),
    });

    expect(result.current).toBe(1.5);
  });
});
