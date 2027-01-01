import type { BinderLeaf, CreateId } from '../types/binder';
import { duplicateFace } from './duplicateFace';

export const duplicateLeaf = (
  { back, front }: BinderLeaf,
  createId: CreateId,
): BinderLeaf => ({
  id: createId(),
  front: duplicateFace(front, createId),
  back: duplicateFace(back, createId),
});
