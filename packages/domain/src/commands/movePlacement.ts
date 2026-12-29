import type { Binder } from '../types/binder';
import type { MovePlacementCommand } from '../types/command';
import type { BinderTemplate } from '../types/template';
import { movePlacements } from './movePlacements';

export const movePlacement = (
  binder: Binder,
  template: BinderTemplate,
  { from, swap, to }: Omit<MovePlacementCommand, 'type'>,
): Binder => movePlacements(binder, template, { moves: [{ from, to }], swap });
