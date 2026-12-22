import { useMutation } from '@tanstack/react-query';

import { toAuthErrorCode } from '../data/toAuthErrorCode';
import type { AuthErrorCode } from '../types/auth';

export const useAuthAction = <Values = void>(
  action: (values: Values) => Promise<void>,
) => {
  const { error, isPending, isSuccess, mutate, variables } = useMutation({
    mutationFn: action,
    networkMode: 'always',
  });
  const errorCode: AuthErrorCode | null = error ? toAuthErrorCode(error) : null;

  return { errorCode, isPending, isSuccess, run: mutate, submitted: variables };
};
