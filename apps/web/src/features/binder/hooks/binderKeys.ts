export const binderKeys = {
  all: ['binders'] as const,
  detail: (id: string) => ['binder', id] as const,
  cards: ['cards'] as const,
};
