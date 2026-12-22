import type { DomainErrorCode } from '../types/error';

export class DomainError extends Error {
  override readonly name = 'DomainError';

  constructor(readonly code: DomainErrorCode) {
    super(code);
  }
}
