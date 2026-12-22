import { normalizeBinderName } from '@bindercraft/domain';

export const isBinderNameValid = (name: string): boolean => {
  try {
    normalizeBinderName(name);
    return true;
  } catch {
    return false;
  }
};
