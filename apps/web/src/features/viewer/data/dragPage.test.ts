import { invalidate } from '@react-three/fiber';
import { describe, expect, it, vi } from 'vitest';

import type { BinderMotion } from '../types/viewer';
import { dragPage } from './dragPage';

vi.mock('@react-three/fiber', () => ({ invalidate: vi.fn() }));

describe('dragPage', () => {
  it('stores the position and draws a frame', () => {
    const motion: BinderMotion = { closure: 0, dragPosition: null, position: 0 };
    dragPage(motion, 0.5);

    expect(motion.dragPosition).toBe(0.5);
    expect(invalidate).toHaveBeenCalledOnce();
  });
});
