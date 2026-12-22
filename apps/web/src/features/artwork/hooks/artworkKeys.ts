export const artworkKeys = {
  binder: (binderId: string) => ['binder-artwork', binderId] as const,
  saved: (faceId: string) => ['saved-design', faceId] as const,
};
