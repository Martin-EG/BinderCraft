import { describe, expect, it } from 'vitest';

import { darkColors, lightColors } from '../tokens';
import { createColorDeclarations } from './createColorDeclarations';

const getVariableNames = (declarations: string) =>
  declarations.split('\n').map((line) => line.split(':')[0]);

describe('createColorDeclarations', () => {
  it('declares each semantic color', () => {
    expect(createColorDeclarations(lightColors)).toContain(
      `--color-surface-canvas: ${lightColors.surface.canvas};`,
    );
  });

  it('exposes one contract in both themes', () => {
    expect(getVariableNames(createColorDeclarations(darkColors))).toEqual(
      getVariableNames(createColorDeclarations(lightColors)),
    );
  });
});
