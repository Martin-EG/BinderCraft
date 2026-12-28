import type { BinderReport } from '../types/report';

export const reportSharedBinder = async (
  token: string,
  { details, reason }: BinderReport,
): Promise<void> => {
  const response = await fetch('/api/report-shared-binder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ details, reason, token }),
  });
  if (!response.ok) throw new Error('Report could not be sent');
};
