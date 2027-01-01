import type { ReportReason } from '../types/report';

export const REPORT_REASONS = [
  'rights',
  'inappropriate',
  'personal',
  'other',
] as const satisfies readonly ReportReason[];
