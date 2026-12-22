import { describe, expect, it } from 'vitest';

import { lightColors } from '../tokens';
import { createColorReferences } from './createColorReferences';

describe('createColorReferences', () => {
  it('maps semantic names to CSS variables', () => {
    const references = createColorReferences(lightColors);

    expect(references.text.onPrimary).toBe('var(--color-text-on-primary)');
    expect(references.surface.canvas).toBe('var(--color-surface-canvas)');
  });
});
