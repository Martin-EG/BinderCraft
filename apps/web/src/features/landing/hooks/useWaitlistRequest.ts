import { useMutation } from '@tanstack/react-query';
import { use } from 'react';

import { LocaleContext } from '@i18n/localeContext';

import { sendWaitlistRequest } from '../data/sendWaitlistRequest';
import type { WaitlistAction, WaitlistEntry, WaitlistErrorCode } from '../types/waitlist';

export const useWaitlistRequest = (action: WaitlistAction) => {
  const { locale } = use(LocaleContext);
  const { data, isError, isPending, mutate } = useMutation({
    mutationFn: (entry: WaitlistEntry) =>
      sendWaitlistRequest(action, { ...entry, locale }),
    networkMode: 'always',
  });
  const failure = isError ? 'unknown' : null;
  const errorCode: WaitlistErrorCode | null = data === 'busy' ? 'busy' : failure;

  return {
    errorCode,
    isDone: data === 'done',
    isPending,
    send: (entry: WaitlistEntry) => mutate(entry),
  };
};
