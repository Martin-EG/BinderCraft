import { Canvas } from '@react-three/fiber';
import { useRef, useState } from 'react';

import { getFaceSize, getSpineWidth, mmToWorldUnits } from '@bindercraft/geometry';
import { usePlacementSelection } from '@features/binder/hooks/usePlacementSelection';
import { useSpread } from '@features/binder/hooks/useSpread';
import { useWorkspaceBinder } from '@features/binder/hooks/useWorkspaceBinder';
import { messages } from '@i18n/messages';

import { getCoverSize } from '../data/coverSize';
import { useBinderGestures } from '../hooks/useBinderGestures';
import type { BinderMotion, SceneControls } from '../types/viewer';
import { BinderScene } from './BinderScene';
import { Hint, Surface, Viewer } from './BinderViewer.styles';
import { SceneCamera } from './SceneCamera';
import { ViewerControls } from './ViewerControls';

interface BinderViewerProps {
  readonly onFailure: () => void;
}

const CAMERA = { far: 60, fov: 35, near: 0.1 };
const PIXEL_RATIO: [number, number] = [1, 2];

export const BinderViewer = ({ onFailure }: BinderViewerProps) => {
  const { binder, template } = useWorkspaceBinder();
  const { index } = useSpread();
  const { selectedAddress } = usePlacementSelection();
  const [isOpen, setIsOpen] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lastIndex, setLastIndex] = useState(index);
  const controls = useRef<SceneControls>(null);
  const motion = useRef<BinderMotion>({
    closure: 0,
    dragPosition: null,
    position: index,
  });
  const { dropTarget, handlers } = useBinderGestures(controls, motion, isOpen);

  if (lastIndex !== index) {
    setLastIndex(index);
    setIsOpen(true);
  }

  const coverSize = getCoverSize(getFaceSize(template.geometry));
  const spineWidth = getSpineWidth(binder.leaves.length);
  const content = {
    height: mmToWorldUnits(coverSize.height),
    width: mmToWorldUnits(coverSize.width * 2 + spineWidth),
  };
  const highlights = [selectedAddress, dropTarget].filter((address) => address !== null);

  return (
    <Viewer>
      <Surface {...handlers}>
        <Canvas
          aria-label={messages.viewer.canvas(binder.name)}
          camera={CAMERA}
          dpr={PIXEL_RATIO}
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
      </Surface>
      <Hint>{isZoomed ? messages.viewer.zoomedHint : messages.viewer.hint}</Hint>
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
