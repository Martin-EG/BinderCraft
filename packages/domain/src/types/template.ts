import type { PocketGridGeometry } from '@bindercraft/geometry';

export type TemplateKey = 'standard-9' | 'compact-6' | 'compact-4';

export type VerificationStatus = 'unverified' | 'verified';

export interface BinderTemplate {
  readonly key: TemplateKey;
  readonly version: number;
  readonly name: string;
  readonly geometry: PocketGridGeometry;
  readonly maxLeaves: number;
  readonly measurementSource: string;
  readonly verificationStatus: VerificationStatus;
}
