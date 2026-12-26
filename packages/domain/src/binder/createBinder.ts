import { DomainError } from '../errors/DomainError';
import type { Binder, CoverColor, CreateId } from '../types/binder';
import type { BinderTemplate } from '../types/template';
import { createLeaf } from './createLeaf';
import { normalizeBinderName } from './normalizeBinderName';

interface CreateBinderInput {
  readonly name: string;
  readonly template: BinderTemplate;
  readonly coverColor: CoverColor;
  readonly leafCount: number;
}

export const createBinder = (input: CreateBinderInput, createId: CreateId): Binder => {
  const { coverColor, leafCount, name, template } = input;
  const isValidCount =
    Number.isInteger(leafCount) && leafCount >= 1 && leafCount <= template.maxLeaves;
  if (!isValidCount) throw new DomainError('INVALID_LEAF_COUNT');

  return {
    id: createId(),
    name: normalizeBinderName(name),
    templateKey: template.key,
    templateVersion: template.version,
    coverCardId: null,
    coverColor,
    hasCoverTitle: true,
    revision: 0,
    leaves: Array.from({ length: leafCount }, () => createLeaf(createId)),
  };
};
