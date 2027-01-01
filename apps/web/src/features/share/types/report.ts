import type { ReportReason } from '@features/common/types/report';

export interface BinderReport {
  readonly details: string;
  readonly reason: ReportReason;
}
