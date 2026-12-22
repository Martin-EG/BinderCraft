import type { BinderLeaf, CreateId } from '../types/binder';

export const createLeaf = (createId: CreateId): BinderLeaf => ({
  id: createId(),
  front: { id: createId(), side: 'front', placements: [] },
  back: { id: createId(), side: 'back', placements: [] },
});
