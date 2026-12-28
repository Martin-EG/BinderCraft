export type ReportReason = 'inappropriate' | 'other' | 'personal' | 'rights';

export interface BinderReport {
  readonly details: string;
  readonly reason: ReportReason;
}
