import type { BinderLeaf } from '@bindercraft/domain';

export interface LeafArtworkCopy {
  readonly binderId: string;
  readonly copies: readonly BinderLeaf[];
  readonly sources: readonly BinderLeaf[];
}
