import type { Locale } from '@i18n/types/locale';

import type { WaitlistAction, WaitlistEntry, WaitlistOutcome } from '../types/waitlist';

const methods: Readonly<Record<WaitlistAction, string>> = {
  join: 'POST',
  leave: 'DELETE',
};

export const sendWaitlistRequest = async (
  action: WaitlistAction,
  entry: WaitlistEntry & { readonly locale: Locale },
): Promise<WaitlistOutcome> => {
  const response = await fetch('/api/waitlist', {
    method: methods[action],
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  if (response.status === 429) return 'busy';
  if (!response.ok) throw new Error('Waitlist request failed');
  return 'done';
};
