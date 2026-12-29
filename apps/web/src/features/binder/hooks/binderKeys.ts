export const binderKeys = {
  all: ['binders'] as const,
  archived: ['binders', 'archived'] as const,
  detail: (id: string) => ['binder', id] as const,
  leafCopy: (id: string) => ['leaf-copy', id] as const,
  saved: (id: string) => ['saved-binder', id] as const,
  localImport: ['local-import'] as const,
};
