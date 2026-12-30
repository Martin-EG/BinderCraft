import type { BinderTemplate } from '../types/template';

export const listNewestTemplates = (
  templates: readonly BinderTemplate[],
): readonly BinderTemplate[] =>
  templates.filter(
    ({ key, version }) =>
      !templates.some((other) => other.key === key && other.version > version),
  );
