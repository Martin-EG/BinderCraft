import type { Binder, Spread } from '../types/binder';

export const getSpreads = ({ leaves }: Pick<Binder, 'leaves'>): Spread[] =>
  Array.from({ length: leaves.length + 1 }, (_, index) => ({
    left: leaves[index - 1]?.back ?? null,
    right: leaves[index]?.front ?? null,
  }));
