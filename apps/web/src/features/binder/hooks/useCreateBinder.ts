import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CoverColor, TemplateKey } from '@bindercraft/domain';
import { createBinder, getNewestTemplate } from '@bindercraft/domain';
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
      const template = getNewestTemplate(templateKey);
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
