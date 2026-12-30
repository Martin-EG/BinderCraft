export interface RequestRule {
  readonly maxRequests: number;
  readonly scope: string;
  readonly windowMs: number;
}

export interface RateLimiter {
  /** Returns the seconds to wait, or null when the request is allowed. */
  readonly take: (address: string, rule: RequestRule) => number | null;
}
