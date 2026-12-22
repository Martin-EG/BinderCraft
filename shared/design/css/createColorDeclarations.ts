import type { SemanticColors } from '../tokens';
import { toKebabCase } from './toKebabCase';

export const createColorDeclarations = (colors: SemanticColors): string =>
  Object.entries(colors)
    .flatMap(([group, values]) =>
      Object.entries(values).map(
        ([name, value]) =>
          `--color-${toKebabCase(group)}-${toKebabCase(name)}: ${String(value)};`,
      ),
    )
    .join('\n');
