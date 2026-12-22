import type { CreateId } from '../types/binder';

export const createIdSequence = (prefix = 'id'): CreateId => {
  let count = 0;
  return () => {
    count += 1;
    return `${prefix}-${count}`;
  };
};
