import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { useFaceTextures } from './useFaceTextures';

describe('useFaceTextures', () => {
  it('draws one reusable page and sleeve per side', () => {
    const { rerender, result } = renderHook(() =>
      useFaceTextures(testTemplate.geometry, 'back'),
    );
    const { current: first } = result;
    rerender();

    expect(result.current).toBe(first);
    expect(first.page.image).not.toBe(first.sleeve.image);
  });
});
