import type { Binder } from '../types/binder';
import type { BinderCommand } from '../types/command';
import type { BinderTemplate } from '../types/template';
import { addLeaf } from './addLeaf';
import { moveLeaf } from './moveLeaf';
import { movePlacement } from './movePlacement';
import { movePlacements } from './movePlacements';
import { placeCard } from './placeCard';
import { removeLeaf } from './removeLeaf';
import { removePlacement } from './removePlacement';
import { replaceFace } from './replaceFace';
import { setCover } from './setCover';

export const applyBinderCommand = (
  binder: Binder,
  template: BinderTemplate,
  command: BinderCommand,
): Binder => {
  switch (command.type) {
    case 'placeCard':
      return placeCard(binder, template, command);
    case 'movePlacement':
      return movePlacement(binder, template, command);
    case 'movePlacements':
      return movePlacements(binder, template, command);
    case 'removePlacement':
      return removePlacement(binder, command.address);
    case 'addLeaf':
      return addLeaf(binder, template, command.leaf, command.toIndex);
    case 'moveLeaf':
      return moveLeaf(binder, command.leafId, command.toIndex);
    case 'removeLeaf':
      return removeLeaf(binder, command);
    case 'replaceFace':
      return replaceFace(binder, command);
    case 'setCover':
      return setCover(binder, command.cover);
  }
};
