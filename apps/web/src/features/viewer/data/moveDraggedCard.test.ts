import { describe, expect, it } from 'vitest';

import { moveDraggedCard } from './moveDraggedCard';

describe('moveDraggedCard', () => {
  it('stores the pointer position relative to the scene', () => {
    const surface = document.createElement('div');
    surface.getBoundingClientRect = () => new DOMRect(20, 50, 400, 300);
    moveDraggedCard(surface, { clientX: 120, clientY: 40 });

    expect(surface.style.getPropertyValue('--drag-x')).toBe('100px');
    expect(surface.style.getPropertyValue('--drag-y')).toBe('-10px');
  });
});
