import type { ReactNode } from 'react';

import { isMovable } from '../data/isMovable';
import type { LayerDragInput } from '../hooks/useLayerDrag';
import { useLayerDrag } from '../hooks/useLayerDrag';
import { DragArea } from './LayerDragArea.styles';

interface LayerDragAreaProps extends LayerDragInput {
  readonly children: ReactNode;
}

export const LayerDragArea = ({ children, ...input }: LayerDragAreaProps) => {
  const handlers = useLayerDrag(input);

  return (
    <DragArea {...handlers} $isDraggable={input.stack.layers.some(isMovable)}>
      {children}
    </DragArea>
  );
};
