import { DomainError } from '../errors/DomainError';

const MAX_NAME_LENGTH = 60;

export const normalizeBinderName = (name: string): string => {
  const normalized = name.trim().replace(/\s+/g, ' ');
  if (normalized.length === 0 || normalized.length > MAX_NAME_LENGTH) {
    throw new DomainError('INVALID_NAME');
  }
  return normalized;
};
