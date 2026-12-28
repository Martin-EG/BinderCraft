import { useMutation } from '@tanstack/react-query';

import { reportSharedBinder } from '../data/reportSharedBinder';
import type { BinderReport } from '../types/report';

export const useReportBinder = (token: string) =>
  useMutation({
    mutationFn: (report: BinderReport) => reportSharedBinder(token, report),
    networkMode: 'always',
  });
