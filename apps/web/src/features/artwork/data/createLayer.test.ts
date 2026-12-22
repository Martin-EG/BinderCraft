import { expect, it } from 'vitest';

import { createFillLayer, createTextLayer } from './createLayer';

it('creates centered layers that are ready to edit', () => {
  const state = { isLocked: false, isVisible: true, opacity: 100, scale: 100, x: 50 };

  expect(createFillLayer('fill')).toMatchObject({ ...state, id: 'fill', kind: 'fill' });
  expect(createTextLayer('text', 'Hello')).toMatchObject({
    ...state,
    content: 'Hello',
    kind: 'text',
  });
});
