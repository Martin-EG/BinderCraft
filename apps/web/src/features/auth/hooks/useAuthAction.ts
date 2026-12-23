import { useMutation } from '@tanstack/react-query';

import { toAuthErrorCode } from '../data/toAuthErrorCode';
import type { AuthErrorCode } from '../types/auth';

export const useAuthAction = <Values = void, Result = void>(
  action: (values: Values) => Promise<Result>,
) => {
  const {
    data: result,
    error,
    isPending,
    isSuccess,
    mutate,
    variables,
  } = useMutation({
    mutationFn: action,
    networkMode: 'always',
  });
  const errorCode: AuthErrorCode | null = error ? toAuthErrorCode(error) : null;

  return { errorCode, isPending, isSuccess, result, run: mutate, submitted: variables };
};
