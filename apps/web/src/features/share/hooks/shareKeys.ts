export const shareKeys = {
  status: (binderId: string) => ['share-status', binderId] as const,
  view: (token: string) => ['shared-binder', token] as const,
};
