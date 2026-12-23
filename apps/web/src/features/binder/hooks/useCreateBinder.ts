import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CoverColor, TemplateKey } from '@bindercraft/domain';
import { binderTemplates, createBinder, DomainError } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';

import { binderRepository } from '../data/binderRepository';
import { binderKeys } from './binderKeys';

const INITIAL_LEAF_COUNT = 10;

interface CreateBinderValues {
  readonly name: string;
  readonly templateKey: TemplateKey;
  readonly coverColor: CoverColor;
}

export const useCreateBinder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ coverColor, name, templateKey }: CreateBinderValues) => {
      const template = binderTemplates.find(({ key }) => key === templateKey);
      if (!template) throw new DomainError('TEMPLATE_NOT_FOUND');
      return binderRepository.save(
        createBinder(
          { coverColor, leafCount: INITIAL_LEAF_COUNT, name, template },
          createId,
        ),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: binderKeys.all }),
  });
};
