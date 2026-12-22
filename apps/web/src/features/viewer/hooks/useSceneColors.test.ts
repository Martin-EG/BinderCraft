import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { darkColors, lightColors, useColorMode } from '@bindercraft/shared/design';

import { useSceneColors } from './useSceneColors';

describe('useSceneColors', () => {
  it('uses real color values from the active theme', () => {
    const { result } = renderHook(() => ({
      colors: useSceneColors(),
      mode: useColorMode(),
    }));
    expect(result.current.colors).toBe(lightColors);

    act(() => result.current.mode.toggleMode());
    expect(result.current.colors).toBe(darkColors);
    act(() => result.current.mode.toggleMode());
  });
});
