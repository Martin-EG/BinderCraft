import type { ReactNode } from 'react';

import { isMovable } from '../data/isMovable';
import type { LayerDragInput } from '../hooks/useLayerDrag';
import { useLayerDrag } from '../hooks/useLayerDrag';
import type { EditedLayer } from '../types/layer';
import { GuideLines } from './GuideLines';
import { DragArea } from './LayerDragArea.styles';
import { LayerFrame } from './LayerFrame';
import { Overlay } from './LayerOverlay.styles';

interface LayerDragAreaProps extends LayerDragInput {
  readonly children: ReactNode;
  readonly selected: EditedLayer | null;
}

export const LayerDragArea = ({ children, selected, ...input }: LayerDragAreaProps) => {
  const { geometry, plan, stack } = input;
  const { guides, handlers } = useLayerDrag(input);
  const frame =
    plan && selected && isMovable(selected) ? (
      <LayerFrame
        geometry={geometry}
        layer={selected}
        onChange={stack.change}
        plan={plan}
      />
    ) : null;
  const guideLines =
    plan && guides ? (
      <GuideLines geometry={geometry} guides={guides} plan={plan} />
    ) : null;

  return (
    <DragArea {...handlers} $isDraggable={stack.layers.some(isMovable)}>
      {children}
      <Overlay aria-hidden>
        {guideLines}
        {frame}
      </Overlay>
    </DragArea>
  );
};
