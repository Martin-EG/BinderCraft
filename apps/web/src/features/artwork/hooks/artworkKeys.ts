export const artworkKeys = {
  binder: (binderId: string) => ['binder-artwork', binderId] as const,
  saved: (designId: string) => ['saved-design', designId] as const,
};
