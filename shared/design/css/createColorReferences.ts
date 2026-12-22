import type { SemanticColors } from '../tokens';
import { toKebabCase } from './toKebabCase';

export const createColorReferences = (colors: SemanticColors): SemanticColors =>
  Object.fromEntries(
    Object.entries(colors).map(([group, values]) => [
      group,
      Object.fromEntries(
        Object.keys(values).map((name) => [
          name,
          `var(--color-${toKebabCase(group)}-${toKebabCase(name)})`,
        ]),
      ),
    ]),
  ) as unknown as SemanticColors;
