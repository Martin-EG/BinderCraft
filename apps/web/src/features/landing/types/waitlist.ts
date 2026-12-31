export type WaitlistAction = 'join' | 'leave';
export type WaitlistErrorCode = 'busy' | 'unknown';
export type WaitlistOutcome = 'busy' | 'done';

export interface WaitlistEntry {
  readonly email: string;
  readonly trap: string;
}
