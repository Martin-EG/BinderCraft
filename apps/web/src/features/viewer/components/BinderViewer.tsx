import { Canvas } from '@react-three/fiber';
import { useRef, useState } from 'react';

import type { PocketAddress } from '@bindercraft/domain';
import { getFaceSize, getSpineWidth, mmToWorldUnits } from '@bindercraft/geometry';
import { PlacedCard } from '@features/cards/components/PlacedCard';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';
import { useSpread } from '@features/workspace/hooks/useSpread';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { getCoverSize } from '../data/coverSize';
import { getViewerHint } from '../data/getViewerHint';
import { useBinderGestures } from '../hooks/useBinderGestures';
import { usePixelRatioLimit } from '../hooks/usePixelRatioLimit';
import type { BinderMotion, SceneControls } from '../types/viewer';
import { BinderScene } from './BinderScene';
import { DraggedCard, Hint, Surface, Viewer } from './BinderViewer.styles';
import { SceneCamera } from './SceneCamera';
import { ViewerControls } from './ViewerControls';

interface BinderViewerProps {
  readonly onFailure: () => void;
  readonly target?: PocketAddress | null;
}

const CAMERA = { far: 60, fov: 35, near: 0.1 };

export const BinderViewer = ({ onFailure, target = null }: BinderViewerProps) => {
  const messages = useMessages();
  const { binder, template } = useWorkspaceBinder();
  const { index } = useSpread();
  const pixelRatioLimit = usePixelRatioLimit();
  const { placedCardId, selectedAddresses } = usePlacementSelection();
  const [isOpen, setIsOpen] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lastIndex, setLastIndex] = useState(index);
  const controls = useRef<SceneControls>(null);
  const motion = useRef<BinderMotion>({
    closure: 0,
    dragPosition: null,
    position: index,
  });
  const { dropTarget, handlers, isDraggingCard } = useBinderGestures(
    controls,
    motion,
    isOpen,
  );

  if (lastIndex !== index) {
    setLastIndex(index);
    setIsOpen(true);
  }

  const coverSize = getCoverSize(getFaceSize(template.geometry));
  const spineWidth = getSpineWidth(binder.leaves.length, template.leaf.pitch);
  const content = {
    depth: mmToWorldUnits(coverSize.width + spineWidth),
    height: mmToWorldUnits(coverSize.height),
    width: mmToWorldUnits(coverSize.width * 2 + spineWidth),
  };
  const highlights = [...selectedAddresses, dropTarget, target].filter(
    (address) => address !== null,
  );
  const draggedCard =
    isDraggingCard && placedCardId ? (
      <DraggedCard aria-hidden>
        <PlacedCard cardId={placedCardId} />
      </DraggedCard>
    ) : null;
  const hint = getViewerHint(messages, { hasSelection: placedCardId !== null, isZoomed });

  return (
    <Viewer>
      <Surface $isDraggingCard={isDraggingCard} {...handlers}>
        <Canvas
          aria-label={messages.viewer.canvas(binder.name)}
          camera={CAMERA}
          dpr={[1, pixelRatioLimit]}
          flat
          frameloop="demand"
          role="img"
        >
          <SceneCamera
            content={content}
            controls={controls}
            onFailure={onFailure}
            onZoomChange={setIsZoomed}
          />
          <BinderScene highlights={highlights} isOpen={isOpen} motion={motion} />
        </Canvas>
        {draggedCard}
      </Surface>
      <Hint>{hint}</Hint>
      <ViewerControls
        isOpen={isOpen}
        isZoomed={isZoomed}
        onPan={(step) => controls.current?.pan(step)}
        onReset={() => controls.current?.resetView()}
        onToggle={() => setIsOpen(!isOpen)}
        onZoom={(factor) => controls.current?.zoom(factor)}
      />
    </Viewer>
  );
};
