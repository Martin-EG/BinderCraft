export class CardInUseError extends Error {
  constructor() {
    super('A binder uses this card');
    this.name = 'CardInUseError';
  }
}
