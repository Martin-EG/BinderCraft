export class TooManyRequestsError extends Error {
  constructor() {
    super('Too many requests');
    this.name = 'TooManyRequestsError';
  }
}
