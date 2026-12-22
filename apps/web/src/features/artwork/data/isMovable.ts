import type { EditedLayer } from '../types/layer';

export const isMovable = ({ isLocked, isVisible, kind }: EditedLayer): boolean =>
  isVisible && !isLocked && kind !== 'fill';
