export const binderKeys = {
  all: ['binders'] as const,
  detail: (id: string) => ['binder', id] as const,
  saved: (id: string) => ['saved-binder', id] as const,
  localImport: ['local-import'] as const,
  cards: ['cards'] as const,
};
