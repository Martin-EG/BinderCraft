export type Decision = 'block' | 'dismiss' | 'unblock';

export type ReportReason = 'inappropriate' | 'other' | 'personal' | 'rights';

export interface Report {
  readonly createdAt: string;
  readonly details: string;
  readonly id: number;
  readonly reason: ReportReason;
}

export interface ReportedBinder {
  readonly binderId: string;
  readonly binderName: string;
  readonly link: string;
  readonly ownerEmail: string | null;
  readonly reports: readonly Report[];
}

export interface BlockedBinder {
  readonly binderId: string;
  readonly binderName: string;
  readonly blockedAt: string;
  readonly ownerEmail: string | null;
}

export interface DecisionRecord {
  readonly action: Decision;
  readonly actorEmail: string | null;
  readonly binderId: string;
  readonly binderName: string | null;
  readonly createdAt: string;
  readonly id: number;
  readonly isFromEditor: boolean;
  readonly reportCount: number;
}

export interface ModerationQueue {
  readonly blocked: readonly BlockedBinder[];
  readonly cases: readonly ReportedBinder[];
  readonly decisions: readonly DecisionRecord[];
}

export interface BinderDecision {
  readonly binderId: string;
  readonly decision: Decision;
}

export interface ModerationRepository {
  readonly decide: (request: BinderDecision) => Promise<void>;
  readonly isAdmin: () => Promise<boolean>;
  readonly readQueue: () => Promise<ModerationQueue>;
}
